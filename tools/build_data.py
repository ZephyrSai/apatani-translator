#!/usr/bin/env python3
"""Build the app's lexicon (js/data/lexicon.js) and word audio (audio/w/*.mp3)
from the open-source Tanw Aguñ dictionary (ALDC Apatani-English, CC BY 4.0).

Source:  https://github.com/hacksparrow/language.apatani.org  (branch gh-pages)
Licence: Creative Commons Attribution 4.0 International — attribution is shown
         in the app footer, README.md and ATTRIBUTION.md.

Usage:
  git clone -b gh-pages https://github.com/hacksparrow/language.apatani.org /path/to/tanw
  python3 tools/build_data.py /path/to/tanw            # lexicon only
  python3 tools/build_data.py /path/to/tanw --audio    # lexicon + transcode audio (needs ffmpeg)
  python3 tools/build_data.py /path/to/tanw --freq dal.txt
      # add f = how often each headword occurs in a plain-text corpus (e.g. the text of the
      # Dictionary of the Apatani Language). Only counts are stored, never corpus text; the
      # translator uses them to choose between synonyms.
"""
import argparse
import concurrent.futures as cf
import glob
import json
import os
import re
import subprocess
import sys
import unicodedata as ud

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

ENTRY_RE = re.compile(r"^__(?P<w>.+?)__\s*(?:/(?P<ipa>[^/]*)/)?\s*(?P<rest>.*)$")
META_RE = re.compile(r"\[\s*_(syn|var|ant|or|cf|see|lit|pl)\._\s*([^\]]*)\]")
EXAMPLE_RE = re.compile(r"_(?P<ap>[^_]+?)_\s*\.?\s*\[(?P<en>[^\]]+)\]")

POS_FIX = {"n": "n.", "vr": "vr.", "inter.": "int."}


def nfc(s):
    return ud.normalize("NFC", s)


def tone_key(s):
    """Lower-case, NFC, tone marks removed, ñ kept, apostrophes unified."""
    s = nfc(s).lower().replace("’", "'").replace("ñ", "\x00")
    s = "".join(c for c in ud.normalize("NFD", s) if not 0x300 <= ord(c) <= 0x36F)
    return nfc(s.replace("\x00", "ñ")).strip()


def fix_letters(s):
    """A few source headwords use IPA letters; respell them in ALDC letters."""
    for a, b in (("ɨ", "w"), ("ə", "v"), ("ŋ", "q"), ("ɲ", "z"), ("ʔ", "'")):
        s = s.replace(a, b)
    return s


def to_everyday(word):
    """ALDC spelling -> community spelling used by DAL and most printed text."""
    s = tone_key(word).replace("'", "")
    for a, b in (("ww", "ii"), ("w", "ii"), ("v", "e"), ("q", "ng"), ("z", "ny"), ("f", "ly"),
                 ("x", "kh"), ("c", "ch"), ("ñ", "n")):
        s = s.replace(a, b)
    return s


def corpus_counts(path):
    text = nfc(open(path, encoding="utf-8", errors="ignore").read()).lower()
    counts = {}
    for tok in re.findall(r"[a-zñ']+", text):
        tok = tok.replace("'", "")
        counts[tok] = counts.get(tok, 0) + 1
    return counts


def parse_dictionary(repo):
    entries = []
    for path in sorted(glob.glob(os.path.join(repo, "dictionary", "*.md"))):
        text = open(path, encoding="utf-8").read()
        body = text.split("---", 2)[2] if text.startswith("---") else text
        for chunk in re.split(r"\n\s*\n", body):
            chunk = " ".join(line.strip() for line in chunk.strip().splitlines())
            if not chunk.startswith("__"):
                continue
            m = ENTRY_RE.match(chunk)
            if not m:
                continue
            word = fix_letters(nfc(m["w"].strip()).replace("’", "'"))
            ipa = nfc((m["ipa"] or "").strip())
            rest = m["rest"].strip()
            pos = ""
            pm = re.match(r"_(?P<p>[^_]+?)_\s*(?P<r>.*)$", rest)
            if pm and len(pm["p"]) < 12:
                pos, rest = pm["p"].strip(), pm["r"]
            pos = POS_FIX.get(pos, pos)
            meta = {}
            for mm in META_RE.finditer(rest):
                vals = [fix_letters(nfc(v.strip())) for v in re.sub(r"_", "", mm[2]).split(",") if v.strip()]
                meta.setdefault(mm[1], []).extend(vals)
            rest = META_RE.sub("", rest)
            examples = [[nfc(e["ap"].strip()), e["en"].strip()] for e in EXAMPLE_RE.finditer(rest)]
            # The gloss ends where the first italic example (" _Xyz") or a dangling "[_tag" starts.
            gloss = re.split(r"(?:\.\s*|\s+)_(?=[^\s_])", rest, maxsplit=1)[0]
            gloss = re.sub(r"\[\s*_?\w*\.?.*$", "", gloss)
            gloss = re.sub(r"[\t ]+", " ", gloss.replace("_", "")).strip().rstrip(".;,").strip()
            if not gloss or not pos or not re.match(r"^[a-z.]+$", pos):
                # malformed source line; keep what we can but flag it
                pos = pos if re.match(r"^[a-z.]+$", pos or "") else "?"
            e = {"a": word, "i": ipa, "p": pos, "e": gloss}
            for k_src, k_out in (("syn", "syn"), ("var", "var"), ("ant", "ant"), ("or", "orig")):
                if meta.get(k_src):
                    e[k_out] = meta[k_src]
            if examples:
                e["x"] = examples
            entries.append(e)
    return entries


def index_audio(repo):
    """Map tone_key(word) -> absolute mp3 path (male voice, which covers ~all words)."""
    found = {}
    for path in glob.glob(os.path.join(repo, "sounds", "words", "*", "m", "*.mp3")):
        word = nfc(os.path.basename(path)[:-4]).replace("’", "'")
        found.setdefault(word, path)
    return found


def transcode(src, dst):
    if os.path.exists(dst) and os.path.getsize(dst) > 0:
        return True
    trim = ("silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.03,"
            "areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.06,areverse,"
            "afade=t=in:d=0.005")
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", src, "-ac", "1", "-ar", "22050",
           "-af", trim, "-codec:a", "libmp3lame", "-b:a", "40k", dst]
    return subprocess.run(cmd).returncode == 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("repo", help="path to a gh-pages checkout of language.apatani.org")
    ap.add_argument("--audio", action="store_true", help="also transcode word audio")
    ap.add_argument("--freq", help="plain-text corpus to count headword frequency in")
    args = ap.parse_args()

    entries = parse_dictionary(args.repo)
    audio = index_audio(args.repo)
    by_word = {}
    for w, p in audio.items():
        by_word.setdefault(w, p)
    by_key = {}
    for w, p in audio.items():
        by_key.setdefault(tone_key(w), p)

    # Assign stable audio ids in sorted order of source filename
    audio_ids = {}
    for i, path in enumerate(sorted(set(audio.values()))):
        audio_ids[path] = "w%04d" % (i + 1)

    linked = 0
    for e in entries:
        path = by_word.get(e["a"]) or by_key.get(tone_key(e["a"]))
        if path:
            e["au"] = audio_ids[path]
            linked += 1

    if args.freq:
        counts = corpus_counts(args.freq)
        ex_counts = {}
        for e in entries:
            for ap_, _ in e.get("x", []):
                for tok in re.findall(r"[^\s.,!?;:]+", tone_key(ap_)):
                    ex_counts[tok] = ex_counts.get(tok, 0) + 1
        # The corpus mixes Apatani with English prose, so a headword whose community
        # spelling is also an English word ("in", "ha", "do") cannot be counted there.
        english = set()
        for e in entries:
            english.update(re.findall(r"[a-z]+", e["e"].lower()))
            for _, en in e.get("x", []):
                english.update(re.findall(r"[a-z]+", en.lower()))
        for e in entries:
            ev = to_everyday(e["a"])
            n = (0 if ev in english else counts.get(ev, 0)) + ex_counts.get(tone_key(e["a"]), 0)
            if n:
                e["f"] = n

    out_js = os.path.join(ROOT, "js", "data", "lexicon.js")
    header = (
        "// Apatani–English lexicon generated by tools/build_data.py — do not edit by hand.\n"
        "// Source: Tanw Aguñ, the ALDC Apatani dictionary (Tage Kanno, Hage Yaapa et al.),\n"
        "// https://github.com/hacksparrow/language.apatani.org — licensed CC BY 4.0\n"
        "// (https://creativecommons.org/licenses/by/4.0/). Spelling: Apatani Modified Roman Script (ALDC).\n"
        "// Fields: a=Apatani, i=IPA, p=part of speech, e=English gloss, syn/var/ant/orig=cross-references,\n"
        "// x=[Apatani, English] example pairs, au=audio clip id (audio/w/<au>.mp3, native male speaker),\n"
        "// f=corpus frequency (word count only) used to rank synonyms.\n"
    )
    with open(out_js, "w", encoding="utf-8") as f:
        f.write(header)
        f.write("window.APATANI_LEXICON = ")
        json.dump(entries, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    print(f"lexicon: {len(entries)} entries, {linked} linked to audio -> {out_js}")

    if args.audio:
        out_dir = os.path.join(ROOT, "audio", "w")
        os.makedirs(out_dir, exist_ok=True)
        jobs = [(src, os.path.join(out_dir, aid + ".mp3")) for src, aid in audio_ids.items()]
        ok = 0
        with cf.ThreadPoolExecutor(max_workers=os.cpu_count() or 4) as pool:
            for res in pool.map(lambda j: transcode(*j), jobs):
                ok += bool(res)
        print(f"audio: {ok}/{len(jobs)} clips -> {out_dir}")
        if ok != len(jobs):
            sys.exit(1)


if __name__ == "__main__":
    main()
