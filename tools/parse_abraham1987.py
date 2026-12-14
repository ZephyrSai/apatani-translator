"""P. T. Abraham (1987), Apatani-English-Hindi Dictionary (CIIL): parse the Internet Archive OCR text.

    python3 -I tools/parse_abraham1987.py local/sources/abraham1987_dict_ocr.txt local/data/abraham1987.json
    node tools/build_extra.cjs

(c) CIIL 1987, used with permission: see ATTRIBUTION.md. The OCR text and this intermediate output
stay in local/ (ignored by git); the app uses js/data/extra.js, built from them by build_extra.cjs.

The OCR interleaves the Roman headwords with garbled Devanagari (the Hindi glosses). An entry is
"<headword words> <pos>. <English gloss>". The headword is the run of words just before the pos label
that look like Apatani syllables; if the word right before the label does not, the entry is dropped.
Tone marks are mostly lost in the OCR, so none are kept. Spelling: Abraham's (ii, ng, ny, kh, ch),
converted to ALDC in the JS loader the same way as DAL.
"""
import json, re, sys

POS = {"n": "n", "v": "v", "vt": "v", "vi": "v", "adj": "adj", "adv": "adv", "pron": "pron", "postp": "postp",
       "conj": "conj", "interj": "interj", "num": "num", "part": "part", "cl": "clf", "pref": "pref", "suff": "suff"}
# one Apatani syllable in Abraham's Roman spelling (onset, glide, vowel(s), coda)
SYL = r"(?:kh|ch|ny|ng|ly|[pbtdkgcjmnlszhrywx])?[yr]?(?:ii|[aeiou]){1,2}(?:ng|n|m|r|t|k|p|b|')?"
WORD = re.compile(r"^(?:%s)+$" % SYL)
STOP = set("a an the of to in for and or with by from as is are be at on it its this that which who usually used made like".split())


def looks_apatani(tok):
    t = tok.lower().strip("'’")
    return bool(t) and tok == tok.lower() and t not in STOP and bool(WORD.match(t)) and len(t) <= 14


def to_aldc(h):
    """Abraham's spelling -> ALDC: kh x, ch c, ly f, ny z, ii w; ng q before a vowel, ñ at a syllable's end."""
    a = h.replace("kh", "x").replace("ch", "c").replace("ly", "f").replace("ny", "z")
    a = re.sub(r"ng(?=[aeiouy])", "q", a).replace("ng", "ñ")
    return a.replace("ii", "w")


def clean_gloss(gloss, english):
    """Keep the comma-separated parts of a gloss whose words are all English; stop at the first that is not."""
    parts = []
    for part in gloss.split(","):
        toks = re.findall(r"[A-Za-z]+", part)
        if not toks or not all(t.lower() in english for t in toks):
            break
        parts.append(part.strip())
    g = ", ".join(parts).strip()
    return "" if g.endswith("-") else g


def main(src, out):
    english = set(open(__file__.rsplit("/", 2)[0] + "/local/data/en_words.txt", encoding="utf-8").read().split())
    text = open(src, encoding="utf-8", errors="replace").read()
    text = text.replace("¬\n", "").replace("-\n", "")
    text = re.sub(r"\s+", " ", text)
    res, seen = [], set()
    for m in re.finditer(r"(?<![A-Za-z])(n|v|vt|vi|adj|adv|pron|postp|conj|interj|num|part|cl)\. ([A-Za-z][^.;:\[\]{}]{1,90})", text):
        before = text[max(0, m.start() - 80):m.start()].split()
        words = []
        for tok in reversed(before):
            if looks_apatani(tok):
                words.append(tok.lower().strip("'’"))
            else:
                break
            if len(words) == 4:
                break
        if not words:
            continue
        head = " ".join(reversed(words))
        gloss = m.group(2)
        # the English gloss ends where the garbled Hindi starts: a token with symbols, digits or odd capitals
        g = []
        for tok in gloss.split():
            if re.search(r"[^A-Za-z,'()/-]", tok) or (re.search(r"[A-Z]", tok[1:]) and not tok.isupper()):
                break
            g.append(tok)
        gloss = " ".join(g).strip(" ,(")
        gloss = clean_gloss(re.sub(r",\s*$", "", gloss), english)
        while words and len(words[-1]) == 1:   # a stray letter from the OCR ("i dipu")
            words.pop()
        if not words:
            continue
        head = " ".join(reversed(words))
        if not gloss or len(gloss) < 2 or not re.search(r"[a-z]{2}", gloss):
            continue
        key = (head, gloss.lower())
        if key in seen:
            continue
        seen.add(key)
        res.append({"h": head, "a": to_aldc(head), "e": gloss, "p": POS[m.group(1)]})
    json.dump(res, open(out, "w", encoding="utf-8"), ensure_ascii=False)
    print(len(res), "entries")


if __name__ == "__main__":
    main(*sys.argv[1:3])
