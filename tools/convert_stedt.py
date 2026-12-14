"""STEDT Apatani records (Sun 1993's retranscription of Abraham 1985 and Simon 1972) -> ALDC spelling.

    python3 -I tools/convert_stedt.py local/sources/stedt_apt.csv local/data/stedt.json
    node tools/build_extra.cjs

The source CSV (the Apatani records of STEDT, github.com/larc-iu/stedt) and this intermediate output
stay in local/ (ignored by git); the app uses js/data/extra.js, built from them by build_extra.cjs.
Used with the permission of the rights holders: see ATTRIBUTION.md.

Sun's notation -> ALDC (Apatani Modified Roman Script):
  ɯ -> w   ə -> v   ŋ -> q   ñ (palatal nasal) -> z   lj -> f (ʎ)   j -> y   ǰ -> j   č(ʰ) -> c
  kʰ -> x  (other aspiration dropped)   ʔ -> '   vowel + tilde -> vowel + ñ   ɣ -> g   glide w -> u
Tone accents are dropped: Abraham's and the ALDC's accents mean different things.
Editorial marks are removed: | ◦ * (loan) "rhyme!"; for "a ~ b" the first variant is kept, for
"a < b" the form before "<"; parenthesised optional parts are left out. Records with ? are skipped.
"""
import csv, json, re, sys, unicodedata

def convert(form):
    f = unicodedata.normalize("NFC", form)
    if "?" in f or not f.strip():
        return None
    f = re.sub(r"\s*rhyme!?", "", f).replace("!", "")
    f = f.split("<")[0].split("~")[0].split("/")[0]
    f = re.sub(r"\([^)]*\)", "", f)
    f = f.replace("|", "").replace("◦", "").replace("*", "").replace("[", "").replace("]", "").replace("+", "")
    f = f.replace("ñ", "Z")                                    # Sun's ñ is the palatal nasal: protect it from NFD
    f = unicodedata.normalize("NFD", f)
    f = f.replace("́", "").replace("̀", "")          # tones
    f = re.sub(r"([aeiouɯə])̃", r"\1ñ", f)                # nasal vowel
    f = f.replace("̃", "")
    f = unicodedata.normalize("NFC", f)
    f = f.replace("čʰ", "c").replace("č", "c").replace("ǰ", "J").replace("kʰ", "x").replace("ʰ", "")
    f = f.replace("lj", "f")                                    # ʎ
    f = re.sub(r"Z(?=$|[^aeiouɯə])", "ñ", f)                    # a palatal nasal with no vowel after it is a nasal coda
    f = f.replace("w", "u").replace("j", "y").replace("J", "j").replace("Z", "z")
    f = re.sub(r"ŋ(?=$|[-\s]|[^aeiouɯə])", "ñ", f)              # ALDC: ŋ ending a syllable is ñ (apiñ, iñ), starting one is q (qo)
    f = f.replace("ɯ", "w").replace("ə", "v").replace("ŋ", "q").replace("ʔ", "'").replace("ɣ", "g")
    f = f.replace("-", "").replace("X", "x")
    f = re.sub(r"\s+", " ", f).strip().lower()
    if not re.fullmatch(r"[a-zñ' ]+", f):
        return None
    return f

POS = {"v": "v", "n": "n", "adj": "adj", "adv": "adv"}

def main(src, out):
    rows = list(csv.DictReader(open(src, encoding="utf-8")))
    res, seen, skipped = [], set(), 0
    for r in rows:
        if "Weidert" in r["original_source"]:
            skipped += 1
            continue
        a = convert(r["form"])
        e = re.sub(r"\s+", " ", r["english"]).strip()
        if not a or not e or "rhyme" in e:
            skipped += 1
            continue
        key = (a, e.lower())
        if key in seen:
            continue
        seen.add(key)
        variety = "Abraham 1985" if "Abraham" in r["original_source"] else "Simon 1972"
        res.append({"a": a, "e": e, "p": POS.get((r.get("pos") or "").strip().lower(), ""), "o": r["form"], "s": variety})
    json.dump(res, open(out, "w", encoding="utf-8"), ensure_ascii=False)
    print(len(res), "entries;", skipped, "skipped")

if __name__ == "__main__":
    main(*sys.argv[1:3])
