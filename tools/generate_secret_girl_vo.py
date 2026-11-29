#!/usr/bin/env python3
"""Generate the final voice + character alignment for "Secret Girl...".

Uses Microsoft Edge neural TTS via edge-tts. The ElevenLabs key on this account is quota-limited,
so the cloud render uses the free neural voice `en-US-AvaMultilingualNeural` with word boundaries.
The word boundaries are expanded into character timings for plan_secret_girl.py.

Runs only in GitHub Actions.
"""
from __future__ import annotations

import asyncio
import json
import pathlib

import edge_tts

ROOT = pathlib.Path(__file__).resolve().parents[1]
EPISODE = ROOT / "src" / "episodes" / "secret-girl" / "episode.json"
OUT = ROOT / "public" / "secret-girl"
VOICE = "en-US-AvaMultilingualNeural"
RATE = "+25%"


def build_alignment(text: str, words: list[dict]) -> dict:
    """Expand Edge word boundaries into monotonic character-level timings."""
    chars = list(text)
    n = len(chars)
    starts = [0.0] * n
    ends = [0.0] * n
    cursor = 0

    for word in words:
        token = word["text"]
        start = float(word["offset"]) / 10_000_000.0
        end = (float(word["offset"]) + float(word["duration"])) / 10_000_000.0
        idx = text.find(token, cursor)
        if idx < 0:
            continue
        span = len(token)
        for j in range(span):
            ci = idx + j
            starts[ci] = start + (end - start) * j / span
            ends[ci] = start + (end - start) * (j + 1) / span
        cursor = idx + span

    known = [i for i, value in enumerate(starts) if value > 0]
    if not known:
        raise SystemExit("edge-tts returned no word boundaries")

    first = known[0]
    lead = starts[first]
    for i in range(first):
        starts[i] = lead * i / first
        ends[i] = lead * (i + 1) / first

    for i in range(n):
        if starts[i] > 0:
            continue
        prev = i - 1
        nxt = next((j for j in range(i + 1, n) if starts[j] > 0), None)
        starts[i] = ends[prev] if prev >= 0 else 0.0
        ends[i] = starts[nxt] if nxt is not None else starts[i] + 0.04
        if ends[i] <= starts[i]:
            ends[i] = starts[i] + 0.04

    last = known[-1]
    tail = ends[last]
    for k, i in enumerate(range(last + 1, n), start=1):
        starts[i] = tail + 0.01 * (k - 1)
        ends[i] = tail + 0.01 * k

    for i in range(1, n):
        if starts[i] < ends[i - 1]:
            starts[i] = ends[i - 1]
        if ends[i] <= starts[i]:
            ends[i] = starts[i] + 0.01

    return {
        "characters": chars,
        "character_start_times_seconds": starts,
        "character_end_times_seconds": ends,
    }


async def synthesize(text: str) -> tuple[bytes, list[dict]]:
    last_error: Exception | None = None
    for attempt in range(1, 4):
        audio = bytearray()
        words: list[dict] = []
        try:
            communicate = edge_tts.Communicate(
                text,
                VOICE,
                rate=RATE,
                boundary="WordBoundary",
            )
            async for chunk in communicate.stream():
                if chunk["type"] == "audio":
                    audio.extend(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    words.append(chunk)
            if audio and words:
                return bytes(audio), words
            last_error = RuntimeError(f"empty audio={len(audio)} words={len(words)}")
        except Exception as exc:
            last_error = exc
        await asyncio.sleep(2 * attempt)
    raise SystemExit(f"edge-tts failed after 3 attempts: {last_error}")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    ep = json.loads(EPISODE.read_text())
    text = "\n\n".join(beat["text"].strip() for beat in ep["beats"])

    audio, words = asyncio.run(synthesize(text))
    (OUT / "voice.mp3").write_bytes(audio)
    (OUT / "voice-text.txt").write_text(text + "\n")

    alignment = build_alignment(text, words)
    (OUT / "alignment.json").write_text(json.dumps(alignment, indent=2) + "\n")

    starts = alignment["character_start_times_seconds"]
    ends = alignment["character_end_times_seconds"]
    print(f"voice.mp3 {len(audio)} bytes; voice={VOICE}; rate={RATE}")
    print(f"chars={len(alignment['characters'])} words={len(words)}")
    print(f"speech {starts[0]:.3f}s -> {ends[-1]:.3f}s")


if __name__ == "__main__":
    main()
