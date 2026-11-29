#!/usr/bin/env python3
"""Generate the final ElevenLabs voice + character alignment for "Secret Girl...".

Runs only in GitHub Actions. One request for the whole script keeps the performance natural; the
with-timestamps response gives us the exact character times used by plan_secret_girl.py.
"""
from __future__ import annotations

import base64
import json
import os
import pathlib
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
EPISODE = ROOT / "src" / "episodes" / "secret-girl" / "episode.json"
OUT = ROOT / "public" / "secret-girl"
API = "https://api.elevenlabs.io/v1/text-to-speech"


def api_key() -> str:
    env = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if env:
        return env
    path = pathlib.Path("/home/putera/animation/apikeyelevenlabs.txt")
    if path.exists():
        lines = [line.strip() for line in path.read_text().splitlines() if line.strip()]
        for line in lines:
            if line.startswith("sk_"):
                return line
    raise SystemExit("ELEVENLABS_API_KEY is not set")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    ep = json.loads(EPISODE.read_text())
    voice = ep["voice"]
    text = "\n\n".join(beat["text"].strip() for beat in ep["beats"])
    body = {
        "text": text,
        "model_id": voice["model"],
        "voice_settings": voice["settings"],
    }
    request = urllib.request.Request(
        f"{API}/{voice['id']}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode("utf-8"),
        headers={
            "xi-api-key": api_key(),
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=300) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")
        raise SystemExit(f"ElevenLabs HTTP {exc.code}: {detail[:1200]}") from exc

    audio = payload.get("audio_base64")
    if not audio:
        raise SystemExit(f"No audio_base64 in response keys={sorted(payload)}")
    mp3 = base64.b64decode(audio)
    (OUT / "voice.mp3").write_bytes(mp3)

    alignment = payload.get("alignment") or payload.get("normalized_alignment")
    if not alignment:
        raise SystemExit(f"No alignment in response keys={sorted(payload)}")
    (OUT / "alignment.json").write_text(json.dumps(alignment, indent=2) + "\n")
    (OUT / "voice-text.txt").write_text(text + "\n")

    chars = alignment.get("characters", [])
    starts = alignment.get("character_start_times_seconds", [])
    ends = alignment.get("character_end_times_seconds", [])
    print(f"voice.mp3 {len(mp3)} bytes; chars={len(chars)} start={len(starts)} end={len(ends)}")
    if starts and ends:
        print(f"speech {float(starts[0]):.3f}s -> {float(ends[-1]):.3f}s")


if __name__ == "__main__":
    main()
