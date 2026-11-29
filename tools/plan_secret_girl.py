#!/usr/bin/env python3
"""Turn the Edge neural TTS character alignment into the episode timeline.

The committed timeline is an estimate. This script replaces it in the cloud with the real speech
boundaries, then adds one frame of air around each beat so cuts do not clip consonants.
"""
from __future__ import annotations

import json
import pathlib
from typing import Any

ROOT = pathlib.Path(__file__).resolve().parents[1]
EPISODE = ROOT / "src" / "episodes" / "secret-girl" / "episode.json"
ALIGNMENT = ROOT / "public" / "secret-girl" / "alignment.json"
TIMELINE = ROOT / "src" / "episodes" / "secret-girl" / "timeline.json"
FPS = 30


def load_alignment() -> tuple[list[str], list[float], list[float]]:
    raw = json.loads(ALIGNMENT.read_text())
    chars = raw.get("characters", [])
    if isinstance(chars, str):
        chars = list(chars)
    starts = [float(x) for x in raw.get("character_start_times_seconds", [])]
    ends = [float(x) for x in raw.get("character_end_times_seconds", [])]
    if not chars or len(chars) != len(starts) or len(chars) != len(ends):
        raise SystemExit(f"bad alignment: chars={len(chars)} starts={len(starts)} ends={len(ends)}")
    return chars, starts, ends


def beat_ranges(beats: list[dict[str, Any]], chars: list[str], starts: list[float], ends: list[float]) -> list[tuple[float, float]]:
    full = "".join(chars)
    ranges: list[tuple[float, float]] = []
    cursor = 0
    for beat in beats:
        text = beat["text"].strip()
        idx = full.find(text, cursor)
        if idx < 0:
            # Fallback: proportional to the remaining speech, only if normalization changed the text.
            idx = cursor
            span = max(1, len(text))
        else:
            cursor = idx + len(text)
            span = len(text)
        first = min(idx, len(chars) - 1)
        last = min(idx + span - 1, len(chars) - 1)
        ranges.append((starts[first], ends[last]))
    return ranges


def main() -> None:
    ep = json.loads(EPISODE.read_text())
    beats = ep["beats"]
    chars, starts, ends = load_alignment()
    raw = beat_ranges(beats, chars, starts, ends)

    # Pad each beat, but never into its neighbours. A short lead-in and a longer tail make the edit breathe.
    padded: list[tuple[float, float]] = []
    prev_end = 0.0
    for i, (start, end) in enumerate(raw):
        start = max(prev_end + 0.02, start - 0.10)
        end = max(start + 1.10, end + 0.24)
        if i + 1 < len(raw):
            end = min(end, max(start + 1.05, raw[i + 1][0] - 0.03))
        padded.append((start, end))
        prev_end = end

    segments: list[dict[str, Any]] = []
    shots: list[dict[str, Any]] = []
    for i, ((start, end), beat) in enumerate(zip(padded, beats), start=1):
        sid = f"S{i:02d}"
        a = round(start * FPS)
        b = max(a + 1, round(end * FPS))
        length = b - a
        look = None
        if 11 <= i <= 14:
            look = "rain"
        elif i == 20:
            look = "memory"
        elif 29 <= i <= 32:
            look = "reveal"
        elif i in (4, 5, 7, 8, 17, 18, 27):
            look = "clue"
        segments.append({"shot": sid, "a": a, "b": b, "t0": 0, "t1": length, "look": look, "line": beat["text"]})
        shots.append({
            "id": sid,
            "size": beat["size"],
            "key": max(1, round(length * 0.42)),
            "len": length,
            "first": a,
            "line": beat["text"],
            "note": beat["picture"],
        })

    def frame(n: int) -> int:
        return segments[n - 1]["a"] if 1 <= n <= len(segments) else 0

    fx = [
        {"f": frame(4), "kind": "flash", "color": "#DCEAEA", "o": 0.35},
        {"f": frame(7), "kind": "shake", "len": 6, "amp": 8},
        {"f": frame(11), "kind": "flash", "color": "#EAF4F4", "o": 0.9},
        {"f": frame(11) + 8, "kind": "flash", "color": "#FFE7B0", "o": 0.7},
        {"f": frame(12), "kind": "shake", "len": 10, "amp": 16},
        {"f": frame(13), "kind": "shake", "len": 14, "amp": 22},
        {"f": frame(13) + 4, "kind": "flash", "color": "#FFFFFF", "o": 0.7},
        {"f": frame(18), "kind": "flash", "color": "#FFE7B0", "o": 0.35},
        {"f": frame(27), "kind": "flash", "color": "#FFFFFF", "o": 0.5},
        {"f": frame(29), "kind": "flash", "color": "#FFF3DC", "o": 0.85},
        {"f": frame(29) + 2, "kind": "flash", "color": "#FFFFFF", "o": 0.35},
        {"f": frame(29) + 3, "kind": "shake", "len": 10, "amp": 12},
    ]

    total = max(1, round((padded[-1][1] + 0.90) * FPS))
    timeline = {
        "slug": "secret-girl",
        "title": "SECRET GIRL...",
        "fps": FPS,
        "total": total,
        "segments": segments,
        "shots": shots,
        "fx": fx,
        "audio": {
            "voice": "secret-girl/mix.wav",
            "voiceVol": 1.0,
        },
    }
    TIMELINE.write_text(json.dumps(timeline, indent=2) + "\n")
    print(f"timeline: {len(segments)} beats, {total} frames, {total / FPS:.2f}s")
    print(f"speech: {padded[0][0]:.2f}s -> {padded[-1][1]:.2f}s")


if __name__ == "__main__":
    main()
