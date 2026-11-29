import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]
EPISODE = ROOT / "src" / "episodes" / "secret-girl" / "episode.json"
ALIGNMENT = ROOT / "public" / "secret-girl" / "alignment.json"
OUT = ROOT / "public" / "secret-girl"

GLUE = set(
    "a an the of to in on at for with and or but by from as into onto is was are were his her its their my "
    "your our yang di ke dari dan atau untuk dengan si sang para itu ini pada oleh akan sudah juga tapi".split()
)


def load():
    ep = json.loads(EPISODE.read_text())
    raw = json.loads(ALIGNMENT.read_text())
    chars = raw.get("characters", [])
    if isinstance(chars, str):
        chars = list(chars)
    starts = [float(x) for x in raw.get("character_start_times_seconds", [])]
    ends = [float(x) for x in raw.get("character_end_times_seconds", [])]
    if not chars or len(chars) != len(starts) or len(chars) != len(ends):
        raise SystemExit("bad alignment")
    return ep["beats"], chars, starts, ends


def word_timings(beats, chars, starts, ends):
    full = "".join(chars)
    cursor = 0
    out = []
    for beat in beats:
        text = beat["text"].strip()
        idx = full.find(text, cursor)
        if idx < 0:
            cursor += len(text) + 2
            continue
        cursor = idx + len(text)
        for m in re.finditer(r"\S+", text):
            token = m.group(0)
            first = idx + m.start()
            last = idx + m.end() - 1
            out.append({
                "w": token,
                "s": round(starts[first], 3),
                "e": round(ends[last], 3),
                "beat": beat["n"],
            })
    return out


def chunk_words(words):
    phrases = []
    current = []
    for word in words:
        if current and (
            re.search(r"[.,!?;:]$", current[-1]["w"])
            or word["s"] - current[-1]["e"] > 0.30
        ):
            phrases.append(current)
            current = []
        current.append(word)
    if current:
        phrases.append(current)

    chunks = []
    for phrase in phrases:
        i = 0
        while i < len(phrase):
            j = min(i + 3, len(phrase))
            tail = re.sub(r"[^\w]", "", phrase[j - 1]["w"]).lower()
            if j < len(phrase) and tail in GLUE:
                j -= 1
            if j <= i:
                j = min(i + 3, len(phrase))
            part = phrase[i:j]
            chunks.append({
                "text": " ".join(x["w"] for x in part),
                "s": part[0]["s"],
                "e": part[-1]["e"] + 0.25,
            })
            i = j
    return chunks


def srt_time(seconds):
    ms = max(0, round(seconds * 1000))
    hours, ms = divmod(ms, 3600000)
    minutes, ms = divmod(ms, 60000)
    secs, ms = divmod(ms, 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{ms:03d}"


def main():
    beats, chars, starts, ends = load()
    words = word_timings(beats, chars, starts, ends)
    if not words:
        raise SystemExit("no words aligned")

    (OUT / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=1) + "\n")

    chunks = chunk_words(words)
    srt = []
    for i, chunk in enumerate(chunks, 1):
        srt.extend([
            str(i),
            f"{srt_time(chunk['s'])} --> {srt_time(chunk['e'])}",
            chunk["text"],
            "",
        ])
    (OUT / "captions.srt").write_text("\n".join(srt) + "\n")

    upload = (
        "Title: Secret Girl... — The Chair That Was Never Empty\n"
        "Subtitle: A village learns the knocks were a question, not a warning.\n"
        "Description: In a rain-soaked village, three knocks after midnight send everyone searching. "
        "The small figure they fear is not a ghost, but a child who borrowed rice, water, and warmth "
        "while the village was too busy to notice.\n"
        "Hashtags: #Shorts #Storytime #FolkTale\n"
        "Captions: upload captions.srt as English subtitles. captions_green.mp4 and captions_alpha.mov "
        "are separate editor deliverables; no text is burned into the film.\n"
    )
    (OUT / "upload.md").write_text(upload)

    print(f"words {len(words)}; chunks {len(chunks)}")
    print(f"speech {words[0]['s']:.2f}s -> {words[-1]['e']:.2f}s")
    print(f"wrote {OUT / 'words.json'}, {OUT / 'captions.srt'}, {OUT / 'upload.md'}")


if __name__ == "__main__":
    main()
