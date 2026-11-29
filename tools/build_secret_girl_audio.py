#!/usr/bin/env python3
"""Build the three audio stems for "Secret Girl..." from the planned timeline.

Voice is the Edge neural TTS take. Music and effects are synthesized here (rain, knocks, bell, net,
footsteps, cups, thunder, paper, chair, low strings). No external samples, no licensing surprises.
The final loudness pass happens in the workflow after Remotion has mixed the stems.
"""
from __future__ import annotations

import json
import math
import pathlib
import subprocess
import wave

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "secret-girl"
TIMELINE = ROOT / "src" / "episodes" / "secret-girl" / "timeline.json"
SR = 48_000


def read_wav(path: pathlib.Path) -> np.ndarray:
    with wave.open(str(path), "rb") as w:
        if w.getnchannels() != 2 or w.getsampwidth() != 2:
            raise SystemExit(f"expected 16-bit stereo wav: {path}")
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        return data.reshape(-1, 2)


def write_wav(path: pathlib.Path, data: np.ndarray) -> None:
    data = np.clip(data, -0.999, 0.999)
    pcm = (data * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def env_ad(n: int, attack: float, decay: float) -> np.ndarray:
    a = max(1, int(attack * SR))
    d = max(1, int(decay * SR))
    e = np.zeros(n, dtype=np.float32)
    e[:a] = np.linspace(0, 1, a, dtype=np.float32)
    e[a:a + d] = np.exp(-np.linspace(0, 5, min(d, n - a), dtype=np.float32))
    return e


def add_at(dst: np.ndarray, t: float, sig: np.ndarray, gain: float = 1.0) -> None:
    i = int(t * SR)
    if i >= len(dst):
        return
    if sig.ndim == 1:
        sig = np.stack([sig, sig], axis=1)
    j = min(len(dst), i + len(sig))
    dst[i:j] += sig[:j - i] * gain


def knock(duration: float = 0.22, pitch: float = 92.0) -> np.ndarray:
    n = int(duration * SR)
    t = np.arange(n, dtype=np.float32) / SR
    body = np.sin(2 * math.pi * pitch * t) * np.exp(-t * 24) * 0.7
    click = (np.random.default_rng(7).standard_normal(n) * np.exp(-t * 80)) * 0.3
    return (body + click).astype(np.float32)


def bell(duration: float = 1.4, base: float = 680.0) -> np.ndarray:
    n = int(duration * SR)
    t = np.arange(n, dtype=np.float32) / SR
    sig = np.zeros(n, dtype=np.float32)
    for k, amp in [(1, 0.6), (2.01, 0.25), (3.9, 0.12), (5.4, 0.06)]:
        sig += amp * np.sin(2 * math.pi * base * k * t) * np.exp(-t * (3.2 + k))
    return sig.astype(np.float32)


def whoosh(duration: float = 0.7) -> np.ndarray:
    n = int(duration * SR)
    rng = np.random.default_rng(13)
    noise = rng.standard_normal(n).astype(np.float32)
    # one-pole low-pass, opening then closing
    out = np.zeros(n, dtype=np.float32)
    y = 0.0
    for i in range(n):
        k = 0.02 + 0.35 * math.sin(math.pi * i / n)
        y += k * (noise[i] - y)
        out[i] = y
    return (out * np.sin(math.pi * np.arange(n) / n) ** 2).astype(np.float32)


def thump(duration: float = 0.5, pitch: float = 54.0) -> np.ndarray:
    n = int(duration * SR)
    t = np.arange(n, dtype=np.float32) / SR
    return (np.sin(2 * math.pi * pitch * t) * np.exp(-t * 8)).astype(np.float32)


def lowpass(x: np.ndarray, k: float) -> np.ndarray:
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += k * (x[i] - acc)
        y[i] = acc
    return y


def main() -> None:
    tl = json.loads(TIMELINE.read_text())
    total = int(tl["total"])
    fps = int(tl["fps"])
    dur = total / fps + 1.2
    n = int(dur * SR)
    rng = np.random.default_rng(20261128)

    # Voice: decode the ElevenLabs mp3 into the exact 48k stereo bed Remotion expects.
    raw = PUBLIC / "voice.mp3"
    if not raw.exists():
        raise SystemExit(f"missing {raw}; run generate_secret_girl_vo.py first")
    voice_wav = PUBLIC / "voice.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-ar", str(SR), "-ac", "2", "-sample_fmt", "s16", str(voice_wav)],
        check=True,
    )
    voice = read_wav(voice_wav)
    if len(voice) < n:
        voice = np.pad(voice, ((0, n - len(voice)), (0, 0)))
    else:
        voice = voice[:n]

    # Rain / wind / room tone.
    white = rng.standard_normal(n).astype(np.float32)
    rain = lowpass(white, 0.10)
    rain = np.stack([rain, np.roll(rain, 37)], axis=1)
    wind = lowpass(rng.standard_normal(n).astype(np.float32), 0.0025)
    wind = np.stack([wind, np.roll(wind, 211)], axis=1)
    rain_env = np.ones(n, dtype=np.float32) * 0.10
    wind_env = np.ones(n, dtype=np.float32) * 0.20
    # rain is heavier in the storm / chase / empty-house run
    for shot in ("S11", "S12", "S13", "S14", "S15"):
        seg = next((s for s in tl["segments"] if s["shot"] == shot), None)
        if seg:
            a, b = int(seg["a"] / fps * SR), int(seg["b"] / fps * SR)
            rain_env[a:b] = 0.42
            wind_env[a:b] = 0.34
    # smooth the weather envelope
    k = int(0.8 * SR)
    kernel = np.hanning(k).astype(np.float32)
    kernel /= kernel.sum()
    rain_env = np.convolve(rain_env, kernel, mode="same")
    wind_env = np.convolve(wind_env, kernel, mode="same")
    sfx = rain * rain_env[:, None] + wind * wind_env[:, None]

    def at(shot: str) -> float:
        seg = next((s for s in tl["segments"] if s["shot"] == shot), None)
        return (seg["a"] / fps) if seg else 0.0

    # Three knocks, door to door, then the rule, the well, the storm and the last chair.
    for shot, offsets, gain, pitch in [
        ("S01", [0.02, 0.55, 1.08], 0.36, 88.0),
        ("S04", [1.10, 1.42, 1.74], 0.42, 96.0),
        ("S11", [1.70, 2.02, 2.34], 0.55, 82.0),
        ("S27", [0.55, 0.87, 1.19], 0.48, 100.0),
    ]:
        base = at(shot)
        for off in offsets:
            add_at(sfx, base + off, knock(pitch=pitch), gain)
    # bell + net + footsteps + cups + paper + chair + thunder
    add_at(sfx, at("S12") + 0.10, bell(base=740.0), 0.30)
    add_at(sfx, at("S13") + 0.38, bell(base=620.0), 0.22)
    add_at(sfx, at("S13") + 0.72, whoosh(), 0.40)
    add_at(sfx, at("S14") + 0.25, thump(), 0.34)
    add_at(sfx, at("S14") + 0.62, thump(pitch=48.0), 0.28)
    add_at(sfx, at("S14") + 0.98, thump(pitch=44.0), 0.22)
    add_at(sfx, at("S16") + 0.10, lowpass(rng.standard_normal(int(0.5 * SR)).astype(np.float32), 0.3) * np.linspace(0, 1, int(0.5 * SR)), 0.22)
    add_at(sfx, at("S17") + 0.05, lowpass(rng.standard_normal(int(0.4 * SR)).astype(np.float32), 0.25) * np.linspace(0, 1, int(0.4 * SR)), 0.18)
    add_at(sfx, at("S24") + 1.10, bell(base=1200.0, duration=0.5), 0.10)
    add_at(sfx, at("S27") + 0.42, bell(base=980.0, duration=0.7), 0.12)
    add_at(sfx, at("S29") + 0.05, lowpass(rng.standard_normal(int(0.35 * SR)).astype(np.float32), 0.12) * np.linspace(0, 1, int(0.35 * SR)), 0.22)
    add_at(sfx, at("S11") + 0.20, thump(duration=2.6, pitch=32.0), 0.30)
    add_at(sfx, at("S12") + 0.02, thump(duration=2.2, pitch=28.0), 0.22)

    # Music: a patient D-minor village theme. Low strings, a soft pulse, and a single plucked line.
    music = np.zeros((n, 2), dtype=np.float32)
    chords = [
        (146.83, 174.61, 220.00),  # Dm
        (116.54, 146.83, 174.61),  # Bb
        (130.81, 164.81, 196.00),  # C
        (146.83, 174.61, 220.00),  # Dm
    ]
    bar = 4.0
    t_all = np.arange(n, dtype=np.float32) / SR
    for i in range(0, int(dur / bar) + 1):
        t0 = i * bar
        a = int(t0 * SR)
        b = min(n, int((t0 + bar) * SR))
        if b <= a:
            continue
        tt = t_all[a:b] - t0
        chord = chords[i % len(chords)]
        pad = np.zeros(b - a, dtype=np.float32)
        for f in chord:
            pad += np.sin(2 * math.pi * f * tt) * 0.28
            pad += np.sin(2 * math.pi * f * 1.003 * tt) * 0.10
        pad *= np.minimum(1.0, tt / 0.8) * np.minimum(1.0, (bar - tt) / 0.8)
        # a low cello-like root
        root = np.sin(2 * math.pi * chord[0] / 2 * tt) * 0.22
        # soft pluck on beat 1 and 3
        pluck = np.zeros_like(pad)
        for off in (0.0, 2.0):
            p0 = int(off * SR)
            if p0 < len(pluck):
                pt = tt[p0:] - off
                pluck[p0:] += np.sin(2 * math.pi * chord[1] * 2 * pt) * np.exp(-pt * 4.0) * 0.16
        music[a:b, 0] += pad + root + pluck
        music[a:b, 1] += pad * 0.96 + root + pluck * 0.92

    # Gentle fades and stem trims.
    fade = min(n, int(1.5 * SR))
    for stem in (sfx, music):
        stem[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)[:, None]
        stem[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)[:, None]
    voice[-min(n, int(0.25 * SR)):] *= np.linspace(1, 0, min(n, int(0.25 * SR)), dtype=np.float32)[:, None]

    # Keep stems below clipping; the final loudnorm is applied after Remotion's mix.
    for stem, peak in ((voice, 0.95), (sfx, 0.72), (music, 0.38)):
        m = float(np.max(np.abs(stem))) or 1.0
        stem *= peak / m

    # A single controlled mix for Remotion; the stems stay on disk for future remixes.
    mix = voice * 0.90 + sfx * 0.28 + music * 0.12
    mix *= 0.95 / (float(np.max(np.abs(mix))) or 1.0)
    write_wav(PUBLIC / "voice.wav", voice)
    write_wav(PUBLIC / "sfx.wav", sfx)
    write_wav(PUBLIC / "music.wav", music)
    write_wav(PUBLIC / "mix.wav", mix)
    print(f"audio: {dur:.2f}s, voice {len(voice)/SR:.2f}s, sfx {np.max(np.abs(sfx)):.3f}, music {np.max(np.abs(music)):.3f}")


if __name__ == "__main__":
    main()
