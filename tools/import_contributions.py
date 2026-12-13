#!/usr/bin/env python3
"""Import contribution files sent from the app's "Help train" tab.

Usage
-----
    python3 -I tools/import_contributions.py FILE.zip [FILE2.zip ...] [--out collected]

For each file this
  * checks it is a Tanw Aguñ contribution and that the helper gave consent,
  * extracts it to collected/<helper id>/<date>/ (only the expected files),
  * converts every recording to 16 kHz mono WAV next to the original (needs ffmpeg),
  * merges the records into collected/sentences.jsonl, words.jsonl and own.jsonl
    (a later file from the same helper replaces their earlier answer to the same item),
  * prints a summary, including how often the app's own translation was rated right.

collected/ holds people's voices: keep it out of git and share it only as the helpers agreed.
"""
import json
import re
import shutil
import subprocess
import sys
import zipfile
from collections import Counter
from pathlib import Path

ALLOWED = re.compile(r"^(contribution\.json|README\.txt|audio/(sentences|words|own)/[A-Za-z0-9._-]+\.(webm|ogg|m4a))$")


def loose(s):
    s = (s or "").lower()
    s = re.sub(r"[^\w\s]", "", s)
    for a, b in (("kh", "x"), ("ch", "c"), ("ly", "f"), ("ny", "z"), ("ñ", "n"), ("ng", "q"), ("ii", "w")):
        s = s.replace(a, b)
    s = re.sub(r"[̀-ͯ]", "", __import__("unicodedata").normalize("NFD", s))
    return re.sub(r"(\w)\1+", r"\1", re.sub(r"\s+", " ", s)).strip()


def to_wav(src: Path):
    if not shutil.which("ffmpeg"):
        return None
    dst = src.with_suffix(".16k.wav")
    r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-ac", "1", "-ar", "16000", "-sample_fmt", "s16", str(dst)],
                       capture_output=True, text=True)
    return dst if r.returncode == 0 else None


def read_jsonl(p: Path):
    if not p.exists():
        return {}
    out = {}
    for line in p.read_text(encoding="utf-8").splitlines():
        if line.strip():
            r = json.loads(line)
            out[(r["helper"], r["id"])] = r
    return out


def write_jsonl(p: Path, rows):
    p.write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in sorted(rows.values(), key=lambda r: (r["helper"], r["id"]))), encoding="utf-8")


def main(args):
    out = Path("collected")
    files = []
    i = 0
    while i < len(args):
        if args[i] == "--out":
            out = Path(args[i + 1]); i += 2; continue
        files.append(Path(args[i])); i += 1
    if not files:
        print(__doc__); return 1
    out.mkdir(parents=True, exist_ok=True)
    tables = {k: read_jsonl(out / f"{k}.jsonl") for k in ("sentences", "words", "own")}
    ratings, matches, compared = Counter(), 0, 0

    for f in files:
        with zipfile.ZipFile(f) as z:
            names = z.namelist()
            if "contribution.json" not in names:
                print(f"SKIP {f}: no contribution.json"); continue
            data = json.loads(z.read("contribution.json").decode("utf-8"))
            if data.get("format") != "tanw-agun-contribution":
                print(f"SKIP {f}: not a Tanw Agun contribution"); continue
            if not data.get("consent", {}).get("agreed"):
                print(f"SKIP {f}: the helper did not give consent"); continue
            helper = re.sub(r"[^A-Za-z0-9_-]", "", data["contributor"].get("id") or "unknown")
            dest = out / helper / data["created"][:19].replace(":", "-")
            dest.mkdir(parents=True, exist_ok=True)
            for n in names:
                if not ALLOWED.match(n):
                    print(f"  ignored unexpected file in {f.name}: {n!r}"); continue
                target = dest / n
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(z.read(n))
                if n.startswith("audio/"):
                    to_wav(target)
        c = data["contributor"]
        who = {"helper": helper, "name": c.get("name") or "", "village": c.get("village") or "", "age": c.get("age") or "",
               "speaker": c.get("speaker") or "", "spelling": c.get("spelling") or "", "file": f.name}

        def audio_paths(rel):
            if not rel:
                return None, None
            p = dest / rel
            w = p.with_suffix(".16k.wav")
            return str(p), (str(w) if w.exists() else None)

        for s in data.get("sentences", []):
            a, w = audio_paths(s.get("audio"))
            tables["sentences"][(helper, s["id"])] = {**who, **{k: s.get(k) for k in ("id", "pack", "en", "hi", "ap", "notes", "sure", "app", "appRating", "seconds", "at")}, "audio": a, "wav16k": w}
            if s.get("appRating"):
                ratings[s["appRating"]] += 1
            if s.get("ap") and s.get("app"):
                compared += 1
                matches += any(loose(v) == loose(s["app"]) for v in s["ap"].splitlines())
        for x in data.get("words", []):
            a, w = audio_paths(x.get("audio"))
            tables["words"][(helper, x["id"])] = {**who, **{k: x.get(k) for k in ("id", "ap", "en", "status", "saidAs", "seconds", "at")}, "audio": a, "wav16k": w}
        for x in data.get("own", []):
            a, w = audio_paths(x.get("audio"))
            tables["own"][(helper, x["id"])] = {**who, **{k: x.get(k) for k in ("id", "ap", "en", "hi", "seconds", "at")}, "audio": a, "wav16k": w}
        n = data.get("counts", {})
        print(f"OK   {f.name}: helper {who['name'] or helper} ({who['village'] or 'village not given'}), "
              f"{n.get('sentences', 0)} sentences, {n.get('words', 0)} words, {n.get('own', 0)} own, {n.get('recordings', 0)} recordings")

    for k, rows in tables.items():
        write_jsonl(out / f"{k}.jsonl", rows)
    print(f"\nTotals in {out}/: {len(tables['sentences'])} sentences, {len(tables['words'])} words, {len(tables['own'])} own sentences "
          f"from {len({h for h, _ in tables['sentences']} | {h for h, _ in tables['words']} | {h for h, _ in tables['own']})} helpers")
    if ratings:
        print("App's translations rated by helpers (this import): " + ", ".join(f"{k} {v}" for k, v in ratings.most_common()))
    if compared:
        print(f"App's translation matched the helper's exactly (ignoring spelling style and tone marks): {matches} of {compared}")
    if not shutil.which("ffmpeg"):
        print("ffmpeg not found: recordings were kept as sent, without WAV copies.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
