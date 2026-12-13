#!/usr/bin/env python3
"""Extract headwords, glosses and example sentence pairs from the plain-text
"Dictionary of the Apatani Language" (DAL; Apatani Language Project ed., 2009,
compiled by Pascal Bouchery) and write them as js/data/dal.js.

Usage
-----
    pdftotext -layout dal.pdf dal_layout.txt          # recommended input
    python3 -I tools/extract_dal.py dal_layout.txt [out.js]

The script also accepts plain `pdftotext dal.pdf dal.txt` output (no
-layout), but -layout is better: it keeps each entry on its own blank-line
separated paragraph and keeps the IPA on the headword line.  The default
output path is <repo>/js/data/dal.js.  Only the Python standard library is
used; /usr/share/dict/words is read if present (see "English vocabulary").

Output
------
    window.APATANI_DAL = {
      entries:  [{h, m, p, e[, s]}],   h = DAL headword, m = MRS spelling,
                                       p = part of speech, e = gloss,
                                       s = target of a "See:" cross-reference
      examples: [{ap, m, en, h}]       Apatani sentence (DAL spelling), MRS
                                       spelling, English translation, headword
    };

Heuristics (in pipeline order)
------------------------------
1. Body.  Only the text between "I - APATANI-ENGLISH DICTIONARY" and
   "II - ENGLISH-APATANI INDEX" is used (skips the preface, abbreviation
   list and the English index).  Page-number lines and letter headers
   ("A-a", "CH-ch") are dropped; the headers set the current section letter.

2. Entries.  With -layout text every entry is a blank-line separated
   paragraph.  The first paragraph after a page break is glued onto the
   previous entry unless it starts like an entry (1-6 headword tokens
   followed by [IPA], a sense number, a POS label, "See" or a domain label
   such as "(Bot.)") AND starts with the section letter (headwords are
   alphabetical).  Without -layout, such a line starts a new entry when the
   previous line ends in . ! ? ) ].  Lines are joined; a line-final hyphen is
   kept (DAL hyphens are real: compounds, suffixes like -sii).

3. Pieces.  The text after the head is cut into "pieces": sentences (split
   after . ! ? unless the token is an abbreviation such as esp. / e.g. /
   (Bot.), a POS label or an initial; "etc." and "spp." end a sentence only
   before a capital or a sub-entry), plus forced cuts before labels (Syn:,
   Var:, See:, Ant:, Usage:, Gramm:, Encycl:, Etym:, From:, Note:, also
   "Ant." / "Var :" variants) and before sense numbers ("1.", "2." ...).
   IPA brackets and editorial [Note: ...] / [lit. ...] brackets are removed;
   short English insertions such as "[Do] sit here!" are kept.

4. Piece roles (left to right, small state machine):
     label piece            -> cross-reference / note (never an example);
     sense number / POS     -> definition text of the current headword;
     "word(s) POS. gloss"   -> inline sub-entry, e.g. "ayaja adj. best": 1-5
                               headword tokens (first one not an English
                               function word; a capitalised one only before
                               n. / vt. / adj. ...), optional [IPA] and sense
                               number, then a POS label;
     first piece after POS  -> definition, whatever its case;
     lower-case piece       -> definition continuation while in the
                               definition, an example candidate inside an
                               example run, otherwise ignored;
     "(i.e. ...)" piece     -> remark attached to the preceding example;
     word lists / "1,2,3"   -> numeral-classifier paradigms, ignored;
     capitalised piece      -> example candidate.
   Consecutive example candidates form a "run"; anything else ends the run.

5. Language of each candidate sentence, Apatani (A) vs English (E).
   Stage 1: per-word log-likelihood ratio of two character 4-gram models
   (Witten-Bell smoothing) trained on DAL itself -- Apatani: headwords,
   sub-entry headwords and Syn/Var/Ant/See values; English: the definition
   texts (minus *starred Apatani cross-references) -- clipped to +/-6 so a
   few English loans ("Ngo doctor kapate medicine labiitii.") cannot outvote
   the Apatani words around them; plus closed lists of English function
   words / contractions and Apatani function words (ngo, mo, siika, hii, ho,
   mi, ka ...).  Capitalised words that are not sentence-initial (names,
   place names) are ignored.  A sentence is A or E only if the summed score
   clears a margin AND most of its scored words agree; a sentence made only
   of homographs ("No.", "So.") stays uncertain.
   Stage 2 (self-training): word-unigram statistics from the sentences that
   stage 1 labelled with a large margin replace the closed lists for every
   word seen >= 4 times (this learns that "a", "in", "me" are English and
   "no", "so", "do" mostly Apatani; loans seen in both languages become
   neutral).  Uncertain sentences fall back to grammatical words (STRICT_EN /
   STRICT_AP) and then to the alternation of the run: a weakly English
   sentence after A or E and before A (or the end) becomes E, and vice versa.
   A sentence with a missing period ("Ngo taderlama I don't understand.") is
   split at the capital where a confident A part meets a confident E part.

6. Pairing.  Within a run, a maximal block of A sentences followed by a
   maximal block of E sentences is one example pair.  To favour precision a
   pair is emitted only if the sentence before the A block is the run start
   or E, the sentence after the E block is the run end or A, and the block
   sizes are equal (1:1, 2:2 or 3:3; a 2:1 block is usually an untranslated
   extra sentence).  Leading English sentences of a run
   (continuations of Gramm:/Encycl:/Usage: notes) and everything next to an
   uncertain sentence are dropped.

7. MRS (Modified Roman Script) spelling, per word: ii->w, kh->x, ch->c,
   ny->z, ly->f, ng->q (but "ngy" = n+gy, as in the Tanw Aguñ lexicon); a
   nasal n / m / ng followed by a consonant (other than y) or by the end of
   the word is a coda and becomes ñ (apin -> apiñ, Tanii agun -> Tanw aguñ,
   alyan -> afañ, ronnge -> roñqe).  In sentences, words are left unchanged
   when they are proper names (capitalised mid-sentence, capitalised words
   seen mid-sentence elsewhere, or capitalised words that also occur in the
   English translation, e.g. "Tatung") or English loans (a hand-made loan
   list, or words of the English vocabulary below that are not DAL headwords
   and score as English).  Headwords are always converted.

English vocabulary
------------------
Words occurring in the confidently-English translations, intersected with
/usr/share/dict/words when that file exists (otherwise: translation words
seen at least twice that the character model rates as English).
"""

import collections
import json
import math
import os
import re
import sys
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_OUT = os.path.join(os.path.dirname(HERE), "js", "data", "dal.js")

ATTRIBUTION = (
    "// Dictionary of the Apatani Language, Apatani Language Project ed., 2009,\n"
    "// http://www.apatani-language-society.com — © Apatani Language Project; used for\n"
    "// private/educational, non-commercial purposes as permitted by its notice.\n"
    "// Compiled by Dr. Pascal Bouchery (University of Poitiers) with Apatani contributors.\n"
    "// Generated by tools/extract_dal.py from the pdftotext output — do not edit by hand.\n"
    "// entries: h=headword (DAL spelling), m=Modified Roman Script spelling, p=part of speech,\n"
    "//          e=English gloss (senses joined by '; '), s=headword referred to by 'See:'\n"
    "// examples: ap=Apatani sentence (DAL spelling), m=MRS spelling, en=English, h=headword\n"
)

# --------------------------------------------------------------------------
# Inventories
# --------------------------------------------------------------------------

# Part-of-speech labels as they occur after headwords (see "Abbreviated
# labels" in the DAL front matter, plus spelling variants found in the text).
POS_NAMES = (
    "int inter interr phr n v vt vi vr v-r vt-r vi-r vt-i vca vcn vphr vg cop adj adj-r adjphr "
    "adjsuff adv advphr adv.phr post part interj excl expr exp conj conj.loc "
    "pron pron.loc dem num num-r class clf suff vsuff onom np ncl nphr "
    "n:num n:qual n.qual n:time interr.tag pl"
).split()

LABELS_SHORT = {"Syn", "Var", "Variant", "See", "Ant", "From", "Cf", "Comp"}
LABELS_NOTE = {"Gramm", "Encycl", "Encyl", "Usage", "Note", "Etym", "Lit"}
LABELS = LABELS_SHORT | LABELS_NOTE

# Tokens ending in "." that do not end a sentence.
ABBREVIATIONS = {
    "esp.", "e.g.", "eg.", "i.e.", "ie.", "etc.", "lit.", "cf.", "viz.", "approx.",
    "sp.", "spp.", "syn.", "var.", "ca.", "dr.", "mr.", "mrs.", "ms.", "st.", "prof.",
    "govt.", "vs.", "fig.", "ref.", "rs.", "km.", "kg.", "no.:", "anat.", "agr.", "bot.",
    "zool.", "med.", "gramm.", "fam.", "col.", "derog.", "encycl.", "a.m.", "p.m.",
    "b.a.", "m.a.", "b.sc.", "m.sc.", "ph.d.", "u.s.", "u.k.", "sr.", "jr.", "hon.",
}
# POS labels occasionally typed without their period
BARE_POS = {"n", "vt", "vi", "adj", "adv", "vt-r", "vi-r"}
# abbreviations that may also end a sentence
ENDABLE_ABBR = {"etc.", "sp.", "spp.", "ca."}
DOMAIN_RE = re.compile(r"^\((?:Anat|Agr|Bot|Zool|Med|Gramm|Fam|Col|Derog|Lit|Rel|Myth|Mus|Ornith|Ent|Ichth)\.\)$")

# English words that are (practically) never Apatani words.
EN_FUNC = set("""
the is are was were be been being am of and or but in on at for with from by into onto
you your yours yourself yourselves he him his himself she her hers herself it it's its itself
we us our ours ourselves they them their theirs themselves this that these those
have has had having will would shall should can could may might must not don't didn't doesn't
isn't aren't wasn't weren't won't can't couldn't shouldn't wouldn't haven't hasn't let's
what where when why how who whom whose which there here there's what's that's very all some any
if as than then an out up about after before because also just only now again still already
yet more most much many too please yes going come came coming went get got give gave given
take took taken make made see saw seen eat ate eaten said say says tell told know knew want
wanted like went house child children people man men woman women father mother brother sister
water rice good bad big small one two three day days night today tomorrow yesterday time
my me mine myself other others every everyone something someone nothing anything because
while until since though although should shall being their they're you're we're i'm i'll i've
i'd he's she's we'll you'll they'll doing does did done going gone has
""".split())
# English function words that are also frequent Apatani words: no ('you'),
# so ('here'), do (existential) ...  Stage 2 of LangID learns their real use.
EN_AP_HOMOGRAPHS = set("no so do ha ah la mi ho pa ka da si ke hi ma ya ane ate ago".split())
EN_CONTRACTION_RE = re.compile(r"^[a-z]+'(?:s|t|re|ll|ve|m|d)$")

# Frequent Apatani grammatical words (DAL spelling).  English homographs
# (no, so, a, do, to, la, ah, ha) are kept out of this list.
AP_FUNC = set("""
ngo mo ngunu nunu molu ngiinyi niinyi monyi ngiika niika moka ngunuka nunuka moluka
si siika hiika inka insi hii ho mi ka pa lo da ke nii sii ano kone ako atan hokii
simi hiimi ngiimi niimi momi ngunumi nunumi molumi inko siisi siida niimpa niida
nona hu humi hupa niibo iin ayado kapato kapa yapa hime ude aki alyi yasi emo apin
ngiinyika ngiika ngiinyi kiiran inkiiso hiitampa siikii hiiko kalo bilo anyan
""".split())

# Purely grammatical words used as a tie-breaker for sentences whose
# content words are mostly loans ("Gold si khiiniinjaku metal.").
STRICT_EN = set("""
the a an is are was were am be to of in on at for from with by you your i me my he him his
she her it its we us our they them their this that these those does did don't not and or but
will would can could shall should have has had what where when why how who which there here
let's please very some any all
""".split())
STRICT_AP = set("""
ngo mo ngunu nunu molu ngiinyi si siika hiika inka insi hii ho mi ka pa lo ke nii sii ano
kone ako atan hokii simi ngiika niika moka la da ha
""".split())

# English loans that occur inside Apatani sentences; never converted to MRS.
LOAN_STOPLIST = set("""
doctor doctors school schools book books car cars market medicine medicines sir student
students pen pens bus buses chair chairs table tables ball balls sweet sweets prayer state
sport sports picnic tempo governor bank banks plane b.a. subject subjects monday tuesday
wednesday thursday friday saturday sunday office officer police station railway hospital
phone mobile tv radio computer college university teacher teachers exam exams class
football cricket film films hotel tea coffee bread biscuit biscuits chocolate cake bike
truck jeep road government minister leader party vote election army camp hall church
temple shop shops money rupee rupees bag bags shirt shirts pant pants shoe shoes cap
suitcase box boxes bottle bottles glass cup plate spoon fan light bulb pencil copy paper
letter letters news newspaper gym hostel hindi english assamese christian rice science
history maths math match team game games photo camera video song songs dance guitar
""".split())

POS_ALT = "|".join(sorted((re.escape(p) for p in POS_NAMES), key=len, reverse=True))
POS_TOKEN_RE = re.compile(r"^(?:" + POS_ALT + r")\.(?:[/+](?:" + POS_ALT + r")\.)?$")
POS_NOPERIOD_RE = re.compile(r"^(?:n:time|n:qual|n:num|n\.qual)$")
SENSE_RE = re.compile(r"^\(?\d{1,2}[.)]$")
HW_TOKEN_RE = re.compile(r"^[-*(]?[A-Za-z][A-Za-z'’()/.…*-]*[!?]?\)?$|^\.\.\.$|^…$")
LABEL_RE = re.compile(r"^(" + "|".join(sorted(LABELS)) + r"):(.*)$")
LABEL_DOT_RE = re.compile(r"^(?:Syn|Var|Ant|See)\.$")  # "Ant. beda." typed with a period
SENT_END_RE = re.compile(r"[.!?][\"'’”)\]]*\.?$")


def nfc(s):
    return unicodedata.normalize("NFC", s)


# --------------------------------------------------------------------------
# 1-2. Body and entry paragraphs
# --------------------------------------------------------------------------

PAGE_NUM_RE = re.compile(r"^\s*\f?\s*\d{1,3}\s*$")
LETTER_HDR_RE = re.compile(r"^\s*\f?\s*[A-Z][A-Za-z]?-[a-z]{1,2}\s*$")


def dictionary_body(text):
    lines = text.split("\n")
    start = end = None
    for i, line in enumerate(lines):
        s = line.replace("\f", "").strip()
        if start is None and re.match(r"^I\s*-\s*APATANI-ENGLISH DICTIONARY$", s):
            start = i + 1
        elif start is not None and re.match(r"^II\s*-\s*ENGLISH-APATANI INDEX$", s):
            end = i
            break
    if start is None or end is None:
        sys.exit("error: could not find the 'I - APATANI-ENGLISH DICTIONARY' / "
                 "'II - ENGLISH-APATANI INDEX' headings; is this the DAL text?")
    return lines[start:end]


def head_split(tokens):
    """Find the headword at the start of a token list.

    Returns (n_headword_tokens, index_after_ipa, stop_kind) or None.  The
    headword is 1-6 tokens followed by an IPA bracket, a sense number, a POS
    label, "See", "name" or a domain label like "(Bot.)".
    """
    i = 0
    while i < len(tokens) and i <= 6:
        t = tokens[i]
        if i > 0:
            if t.startswith("[") or t.startswith("{"):
                # skip the IPA bracket, which may contain spaces
                j = i
                while j < len(tokens) and not re.search(r"[\]}]$|[\]}][,.]?$", tokens[j]):
                    j += 1
                return i, j + 1, "ipa"
            if SENSE_RE.match(t):
                return i, i, "sense"
            if POS_TOKEN_RE.match(t) or POS_NOPERIOD_RE.match(t):
                return i, i, "pos"
            if t in ("See:", "See"):
                return i, i, "see"
            if t == "name":
                return i, i, "pos"
            if t in BARE_POS and i + 1 < len(tokens) and re.match(r"^[a-z(]", tokens[i + 1]):
                tokens[i] = t + "."  # "lobyo tiire n variety of ..." (period missing)
                return i, i, "pos"
            if DOMAIN_RE.match(t):
                return i, i, "domain"
        if not HW_TOKEN_RE.match(t) or (t.endswith(".") and not t.endswith("...")):
            return None
        i += 1
    return None


def looks_like_entry_start(line):
    toks = line.split()
    return bool(toks and re.match(r"^[-*]?[a-zA-Z]", toks[0]) and head_split(toks))


def in_section(line, section):
    """Main headwords are alphabetical: in the "K-k" section an entry must
    start with k (suffix entries like "-ka" are checked without the hyphen)."""
    first = line.lstrip("-*'(\"").lower()
    return not section or first.startswith(section[0])


def split_entries(body):
    """Return (entry paragraphs as lists of stripped lines, layout flag)."""
    layout = sum(1 for l in body if re.search(r"\S {4,}\S", l)) > 100
    paras, cur = [], []
    after_break = False
    section = ""
    for line in body:
        hdr = LETTER_HDR_RE.match(line)
        if hdr:
            section = line.replace("\f", "").strip().split("-")[0].lower()
        if hdr or PAGE_NUM_RE.match(line) or (layout and "\f" in line):
            if layout and cur:
                paras.append(cur)
                cur = []
            after_break = not hdr
            continue
        s = line.replace("\f", "").strip()
        if layout:
            if not s:
                if cur:
                    paras.append(cur)
                    cur = []
                continue
            if not cur and after_break and paras and not (
                    looks_like_entry_start(s) and in_section(s, section)):
                cur = paras.pop()  # entry interrupted by the page break
            after_break = False
            cur.append(s)
        else:
            if not s:
                continue
            prev_end = cur[-1][-1] if cur else "."
            if prev_end in ".!?)]}" and looks_like_entry_start(s) and in_section(s, section):
                if cur:
                    paras.append(cur)
                cur = [s]
            else:
                cur.append(s)
    if cur:
        paras.append(cur)
    return paras, layout


def join_lines(lines):
    out = ""
    for line in lines:
        line = re.sub(r"\s+", " ", line).strip()
        if not out:
            out = line
        elif re.search(r"[A-Za-z]-$", out) and re.match(r"^[a-z]", line):
            out += line  # keep the hyphen: compounds / suffixes
        else:
            out += " " + line
    # "boil.Var: x" -> "boil. Var: x"
    labels = "|".join(sorted(LABELS))
    out = re.sub(r"\b(" + labels + r") :", r"\1:", out)          # "Var : x"
    out = re.sub(r"([.!?])(" + labels + r"):", r"\1 \2:", out)  # "boil.Var: x"
    out = (out.replace("‘", "'").replace("’", "'").replace("“", '"').replace("”", '"')
           .replace("´", "'").replace(" ", " "))
    return re.sub(r"\s+", " ", out).strip()


# --------------------------------------------------------------------------
# 3. Pieces
# --------------------------------------------------------------------------

IPA_CHARS = set("ɨəŋɲʎɕʑʔãõĩũẽːˈ':ɟɉ")
NOTE_BRACKET_RE = re.compile(
    r"^\[(?:Note|lit|i\.e|Apatani|here|by adding|extract|as a|N\.B)", re.I)


def strip_brackets(text):
    """Remove IPA and editorial [...] notes; keep short English insertions
    such as "[Do] sit here!" which belong to a translation."""
    def repl(m):
        s = m.group(0)
        inner = s[1:-1]
        if NOTE_BRACKET_RE.match(s) or any(c in IPA_CHARS for c in inner):
            return " "
        return "[" + inner + "]"
    text = re.sub(r"\[[^\[\]]{0,400}[\]}]", repl, text)
    return re.sub(r"\s+", " ", text).strip()


def is_abbrev(tok):
    t = tok.lower().lstrip("(\"'")
    if t in ABBREVIATIONS:
        return True
    if DOMAIN_RE.match(tok.rstrip(",;")) or re.match(r"^\([A-Z][a-z]+\.\)$", tok):
        return True
    if POS_TOKEN_RE.match(tok):
        return True
    if re.match(r"^[A-Z]\.$", tok) or re.match(r"^(?:[A-Za-z]\.){2,}$", tok):
        return True  # initials, B.A.
    return False


def pieces_of(tokens):
    """Cut a token list into pieces (see module docstring, step 3)."""
    # glue stray punctuation ("rat ." / "Hija .") onto the previous token
    glued = []
    for t in tokens:
        if glued and re.fullmatch(r"[.,;:!?]+", t):
            glued[-1] += t
        else:
            glued.append(t)
    tokens = glued
    pieces, cur = [], []

    def flush():
        if cur:
            pieces.append(cur[:])
            cur.clear()

    i = 0
    while i < len(tokens):
        t = tokens[i]
        # forced cuts before labels and sense numbers
        if LABEL_RE.match(t) or LABEL_DOT_RE.match(t) or (
                t in LABELS and i + 1 < len(tokens) and tokens[i + 1].startswith(":")):
            flush()
            if t in LABELS:  # "See :" spelled with a space
                t = t + ":" + tokens[i + 1][1:]
                i += 1
            elif LABEL_DOT_RE.match(t):
                t = t[:-1] + ":"
            cur.append(t)  # the label value follows in the same piece
            i += 1
            continue
        if SENSE_RE.match(t):
            flush()
            pieces.append([t])
            i += 1
            continue
        cur.append(t)
        if SENT_END_RE.search(t) and not is_abbrev(t):
            flush()
        elif t in ENDABLE_ABBR and i + 1 < len(tokens) and (
                re.match(r"^[A-Z]", tokens[i + 1])
                or match_subentry(" ".join(tokens[i + 1:i + 9]))):
            flush()  # "..., etc. Pulye apito." / "Amaranthus spp. lanchan tayi haman n."
        i += 1
    flush()
    return [" ".join(p) for p in pieces]


# --------------------------------------------------------------------------
# 4. Entry parsing
# --------------------------------------------------------------------------

SUB_STOP = set("the a an of to in on at for and or with by as is are be from used one "
               "that this which who their his her its it any all some also see".split())
# POS labels trusted after a capitalised sub-entry headword ("Misan pulye n.")
STRONG_POS = {"n.", "vt.", "vi.", "adj.", "adv.", "vt-r.", "vi-r.", "nphr.", "vcn.",
              "vca.", "n:qual.", "np.", "vsuff."}


def match_subentry(piece):
    """'ayaja adj. best; the best.' -> ('ayaja', 'adj.', 'best; the best.')"""
    toks = piece.split()
    if not toks or not re.match(r"^[-*]?[A-Za-z]", toks[0]):
        return None
    hs = head_split(toks)
    if not hs:
        return None
    n, after, kind = hs
    if kind not in ("pos", "ipa", "sense") or n > 5:
        return None
    hw_toks = toks[:n]
    if hw_toks[0].lower().strip("*()") in SUB_STOP:
        return None
    rest = toks[after:]
    if rest and SENSE_RE.match(rest[0]):
        rest = rest[1:]
    if not rest or not (POS_TOKEN_RE.match(rest[0]) or POS_NOPERIOD_RE.match(rest[0])):
        return None  # "name" and bare IPA are only trusted for main entries
    if len(rest) < 2 and not (toks[0][0].islower() and n <= 3):
        return None  # "aba bankun n." whose senses follow as "1. ... 2. ..."
    if toks[0][0].isupper():
        if rest[0] not in STRONG_POS or any(t.lower() in EN_FUNC for t in hw_toks):
            return None
    gloss = rest[1:]
    if gloss and gloss[0] in ("time", "tag"):
        gloss = gloss[1:]  # "n: time", "inter. tag"
    return " ".join(hw_toks), rest[0], " ".join(gloss)


class Headword:
    __slots__ = ("h", "pos", "senses", "sub", "see", "xrefs")

    def __init__(self, h, sub):
        self.h = h
        self.pos = []
        self.senses = []
        self.sub = sub
        self.see = None
        self.xrefs = []   # Syn/Var/Ant/See values (Apatani words)


def clean_hw(h):
    h = h.replace("*", "").strip()
    h = re.sub(r"\s+", " ", h)
    return h.rstrip(",;:")


def add_pos(hwd, pos):
    pos = pos.strip()
    if pos == "name":
        pos = "np."
    if pos and not pos.endswith("."):
        pos += "."
    if pos and pos not in hwd.pos:
        hwd.pos.append(pos)


def is_comment(piece):
    """A piece wholly in parentheses: '(i.e. on your back)', '(lit. ...).'"""
    if not piece.startswith("("):
        return False
    depth = 0
    for idx, ch in enumerate(piece):
        depth += ch == "("
        depth -= ch == ")"
        if depth == 0:
            return not piece[idx + 1:].strip(" .!?;,")
    return False


def is_word_list(piece):
    """'kuye/kue, kunye, kuhinnge, kupe, ...' or '1,2,3,4,5 plate(s).'"""
    if re.search(r"\d+,\d+,\d+", piece):
        return True
    chunks = piece.split(",")
    return len(chunks) >= 5 and sum(len(c.split()) for c in chunks) <= 2 * len(chunks) + 2


PIECE_SEP = "\x1e"


def parse_entry(text):
    """Parse one entry paragraph.

    Returns (headwords, runs, status).  A run is a list of example
    candidates [headword, sentence, comment] (comment = a trailing
    parenthesised remark such as "(i.e. ...)", kept for English only).
    """
    toks = text.split()
    hs = head_split(toks)
    if not hs:
        return [], [], "nohead"
    n, after, kind = hs
    main = Headword(clean_hw(" ".join(toks[:n])), sub=False)
    headwords = [main]
    cur = main
    rest = strip_brackets(" ".join(toks[after:]))
    pieces = pieces_of(rest.split())

    runs = []
    run = []
    mode = "start"     # start | def | label | note | examples | other
    pending_sense = False

    def end_run():
        nonlocal run
        if run:
            runs.append(run)
        run = []

    for piece in pieces:
        ptoks = piece.split()
        first = ptoks[0]
        # sense number marker
        if SENSE_RE.match(piece):
            end_run()
            pending_sense = True
            mode = "def"
            continue
        # labels
        lm = LABEL_RE.match(first)
        if lm or first in ("See", "See:"):
            end_run()
            label = lm.group(1) if lm else "See"
            value = piece.split(None, 1)[1] if " " in piece else (lm.group(2) if lm else "")
            if label == "See" and mode == "start" and not cur.senses:
                cur.see = re.split(r"[;,]", value.strip().rstrip("."))[0].strip()
            if label in ("Syn", "Var", "Variant", "Ant", "See"):
                cur.xrefs.extend(re.split(r"[;,/]\s*", value.rstrip(". ")))
            mode = "note" if label in LABELS_NOTE else "label"
            pending_sense = False
            continue
        # POS at piece start (after a sense number or right after the head)
        if POS_TOKEN_RE.match(first) or POS_NOPERIOD_RE.match(first) or (
                first == "name" and mode == "start"):
            end_run()
            add_pos(cur, first)
            body = ptoks[1:]
            if body and (POS_NOPERIOD_RE.match(body[0]) or body[0] in ("time", "tag")):
                body = body[1:]  # "n: time" written with a space
            if body:
                cur.senses.append(" ".join(body))
            mode = "def"
            pending_sense = False
            continue
        if DOMAIN_RE.match(first) and (mode in ("start", "def") or pending_sense):
            end_run()
            cur.senses.append(piece)
            mode = "def"
            pending_sense = False
            continue
        # sub-entry
        sub = match_subentry(piece) if not pending_sense else None
        if sub:
            end_run()
            h, pos, gloss = sub
            cur = Headword(clean_hw(h), sub=True)
            headwords.append(cur)
            add_pos(cur, pos)
            if gloss:
                cur.senses.append(gloss)
            mode = "def"
            continue
        if pending_sense or mode == "start":
            # definition text without an explicit POS (e.g. "6. More generally, ...")
            end_run()
            cur.senses.append(piece)
            mode = "def"
            pending_sense = False
            continue
        if mode == "examples" and is_comment(piece):
            run[-1][2] = (run[-1][2] + " " + piece).strip()
            continue
        if piece.startswith("-") or any(POS_TOKEN_RE.match(t) for t in ptoks[:6]):
            # a suffix sub-entry or an unrecognised "word POS." pattern
            end_run()
            mode = "other"
            continue
        if re.match(r"^[a-z(]", piece) and mode != "examples":
            if mode == "def":
                # PIECE_SEP lets the driver drop a lower-case Apatani example
                # later ("... a little bit. iche ngarnando ka ah. It's ...")
                cur.senses[-1:] = [(cur.senses[-1] + PIECE_SEP if cur.senses else "") + piece]
            else:
                mode = "other"   # after a label: unexplained text, not an example
            continue
        if is_word_list(piece):
            end_run()      # numeral-classifier paradigm, not a sentence
            mode = "other"
            continue
        # capitalised piece, or any piece inside a run: example candidate
        run.append([cur.h, piece, ""])
        mode = "examples"
    end_run()
    return headwords, runs, "ok"


# --------------------------------------------------------------------------
# 5. Language identification
# --------------------------------------------------------------------------

class CharLM:
    """Character n-gram model with Witten-Bell interpolation."""

    def __init__(self, order=4):
        self.n = order
        self.c = [collections.defaultdict(collections.Counter) for _ in range(order)]
        self.tot = [collections.Counter() for _ in range(order)]
        self.vocab = set("$")

    def train(self, words):
        n = self.n
        for w in words:
            s = "^" * (n - 1) + w + "$"
            self.vocab.update(w)
            for i in range(n - 1, len(s)):
                ch = s[i]
                for k in range(n):
                    ctx = s[i - k:i]
                    self.c[k][ctx][ch] += 1
                    self.tot[k][ctx] += 1

    def logprob(self, w):
        n = self.n
        s = "^" * (n - 1) + w + "$"
        V = max(len(self.vocab), 30)
        lp = 0.0
        for i in range(n - 1, len(s)):
            ch = s[i]
            p = 1.0 / V
            for k in range(n):
                ctx = s[i - k:i]
                tot = self.tot[k].get(ctx, 0)
                if not tot:
                    continue
                types = len(self.c[k][ctx])
                p = (self.c[k][ctx].get(ch, 0) + types * p) / (tot + types)
            lp += math.log(p)
        return lp


def words_of(text):
    """Lower-cased scoring words of a sentence, skipping mid-sentence
    capitalised words (proper names), speaker tags ("A:") and numbers.
    'I' is kept."""
    out = []
    toks = text.split()
    for idx, tok in enumerate(toks):
        if re.fullmatch(r"[A-Z]:", tok):
            continue
        core = tok.strip("\"'()[]{},.;:!?*…")
        if not core or not re.match(r"^[A-Za-z]", core):
            continue
        if core in ("I", "I'm", "I'll", "I've", "I'd"):
            out.append(core.lower())
            continue
        if idx > 0 and core[0].isupper() and not re.fullmatch(r"[A-Z]:", toks[idx - 1]):
            continue
        for part in re.split(r"[-/]", core):
            part = part.strip("'").lower()
            if part and re.fullmatch(r"[a-z']+", part):
                out.append(part)
    return out


class LangID:
    """Apatani (negative) vs English (positive) word and sentence scores.

    Stage 1 uses character models plus closed word lists; stage 2 (after
    `adapt`) adds word-unigram statistics learned from the sentences that
    stage 1 labelled confidently, which sorts out homographs such as
    "a", "in", "go", "me" (English) or "no", "so", "do" (mostly Apatani).
    """
    CLIP = 6.0

    def __init__(self, ap_words, en_words, ap_vocab, en_vocab):
        self.A = CharLM()
        self.E = CharLM()
        self.A.train(ap_words)
        self.E.train(en_words)
        self.ap_vocab = ap_vocab
        self.en_vocab = en_vocab
        self.uni_a = self.uni_e = None
        self.cache = {}

    def adapt(self, a_sents, e_sents):
        self.uni_a = collections.Counter(w for s in a_sents for w in words_of(s))
        self.uni_e = collections.Counter(w for s in e_sents for w in words_of(s))
        self.na = sum(self.uni_a.values())
        self.ne = sum(self.uni_e.values())
        self.A.train(w for w in self.uni_a if self.uni_a[w] > self.uni_e[w])
        self.E.train(w for w in self.uni_e if self.uni_e[w] > self.uni_a[w])
        self.cache = {}

    def char_score(self, w):
        core = w.replace("'", "")
        s = self.E.logprob(core) - self.A.logprob(core)
        s = max(-self.CLIP, min(self.CLIP, s))
        if w in self.ap_vocab and w not in self.en_vocab:
            s -= 1.5
        elif w in self.en_vocab and w not in self.ap_vocab:
            s += 1.5
        if "'" in w and not EN_CONTRACTION_RE.match(w):
            s -= 2.0  # glottal-stop apostrophe: a'nge, mii'ngu
        return s

    def word_score(self, w):
        """>0 means English, <0 means Apatani."""
        if w in self.cache:
            return self.cache[w]
        if self.uni_a is not None and self.uni_a[w] + self.uni_e[w] >= 4:
            ca, ce = self.uni_a[w], self.uni_e[w]
            s = math.log((ce + 0.5) / (self.ne + 1)) - math.log((ca + 0.5) / (self.na + 1))
            s = max(-self.CLIP, min(self.CLIP, s))
        elif w == "i" or (EN_CONTRACTION_RE.match(w) and w not in self.ap_vocab):
            s = 4.0
        elif w in EN_FUNC and w not in EN_AP_HOMOGRAPHS:
            s = 4.0
        elif w in AP_FUNC:
            s = -4.0
        else:
            s = self.char_score(w)
        self.cache[w] = s
        return s

    def classify(self, sentence, margin=None):
        ws = words_of(sentence)
        if not ws or all(w in EN_AP_HOMOGRAPHS for w in ws):
            return "?", 0.0  # "No." / "So." alone could be either language
        scores = [self.word_score(w) for w in ws]
        total = sum(scores)
        n_e = sum(1 for s in scores if s > 1.0)
        n_a = sum(1 for s in scores if s < -1.0)
        n = len(scores)
        if margin is None:
            margin = 3.0 if n <= 2 else 4.0
        if total >= margin and n_e > n_a and n_e >= 0.5 * n:
            return "E", total
        if total <= -margin and n_a > n_e and n_a >= 0.5 * n:
            return "A", total
        # tie-breaker on grammatical words (loan-heavy Apatani sentences,
        # English sentences full of Apatani names or culture words)
        f_e = sum(1 for w in ws if w in STRICT_EN)
        f_a = sum(1 for w in ws if w in STRICT_AP)
        if n >= 2 and f_a >= 1 and f_e == 0 and total < 8:
            return "A", total
        if n >= 2 and f_e >= 1 and f_a == 0 and total > -8:
            return "E", total
        return "?", total

    def trim_definition(self, sense):
        """Drop a confidently Apatani tail that starts at a capitalised word."""
        toks = sense.split()
        for k in range(1, len(toks) - 1):
            if re.match(r"^[A-Z]", toks[k]) and not re.search(r"[.!?:;,(]$", toks[k - 1]):
                if self.classify(" ".join(toks[k:]), margin=6.0)[0] == "A":
                    return " ".join(toks[:k])
        return sense

    def split_mixed(self, sentence):
        """'Ngo taderlama I don't understand.' (period missing in the source)
        -> ['Ngo taderlama', "I don't understand."]; otherwise [sentence]."""
        toks = sentence.split()
        for k in range(2, len(toks) - 1):
            if not re.match(r"^[A-Z]", toks[k]) or re.search(r"[.!?:,;]$", toks[k - 1]):
                continue
            left, right = " ".join(toks[:k]), " ".join(toks[k:])
            if (self.classify(left, margin=6.0)[0] == "A"
                    and self.classify(right, margin=6.0)[0] == "E"):
                return [left, right]
        return [sentence]


def resolve_uncertain(labels, scores):
    """Give an uncertain sentence the label its own (weaker) score points to,
    when the neighbours allow it: an English sentence must follow A or E and
    precede A or the run end; an Apatani one must follow E or the run start
    and precede A or E.  A '?' next to another '?' stays uncertain."""
    out = labels[:]
    n = len(labels)
    for i, lab in enumerate(labels):
        if lab != "?":
            continue
        prev = labels[i - 1] if i > 0 else None
        nxt = labels[i + 1] if i + 1 < n else None
        if prev == "?" or nxt == "?":
            continue
        if scores[i] > 1.0 and prev in ("A", "E") and nxt in ("A", None):
            out[i] = "E"
        elif scores[i] < -1.0 and nxt in ("A", "E") and prev in ("E", None):
            out[i] = "A"
    return out


# --------------------------------------------------------------------------
# 6. Pairing
# --------------------------------------------------------------------------

ALLOWED_BLOCKS = {(1, 1), (2, 2), (3, 3)}


def pair_run(labels):
    """Return (start, mid, end) index triples: sentences start..mid-1 are the
    Apatani block, mid..end-1 the English block (docstring, step 6)."""
    i, n = 0, len(labels)
    out = []
    while i < n:
        if labels[i] != "A":
            i += 1
            continue
        j = i
        while j < n and labels[j] == "A":
            j += 1
        k = j
        while k < n and labels[k] == "E":
            k += 1
        ok = k > j
        if i > 0 and labels[i - 1] != "E":
            ok = False
        if k < n and labels[k] != "A":
            ok = False
        if (j - i, k - j) not in ALLOWED_BLOCKS:
            ok = False
        if ok:
            out.append((i, j, k))
        i = max(k, j)
    return out


# --------------------------------------------------------------------------
# 7. MRS conversion
# --------------------------------------------------------------------------

VOWELS = set("aeiou")
# DAL digraph -> (MRS letter, kind); kinds: V vowel, N nasal, C consonant, Y glide
DIGRAPHS = {"ii": ("w", "V"), "kh": ("x", "C"), "ch": ("c", "C"),
            "ny": ("z", "C"), "ly": ("f", "C"), "ng": ("ng", "N")}


def mrs_word(word):
    """Convert one DAL word (letters only) to MRS spelling."""
    if not word:
        return word
    low = word.lower()
    units = []
    i = 0
    while i < len(low):
        two = low[i:i + 2]
        # "ngy" is n + gy (dingyan -> diñgyañ), as in the Tanw Aguñ lexicon
        if two in DIGRAPHS and not (two == "ng" and low[i + 2:i + 3] == "y"):
            units.append(DIGRAPHS[two])
            i += 2
            continue
        c = low[i]
        kind = "V" if c in VOWELS else "N" if c in "nm" else "Y" if c == "y" else "C"
        units.append((c, kind))
        i += 1
    out = []
    for idx, (u, kind) in enumerate(units):
        if kind != "N" or len(units) == 1:
            out.append(u)
            continue
        nxt = units[idx + 1][1] if idx + 1 < len(units) else None
        if nxt in ("V", "Y"):
            out.append("q" if u == "ng" else u)   # onset nasal
        else:
            out.append("ñ")                       # coda nasal
    res = "".join(out)
    if word[0].isupper():
        res = res[0].upper() + res[1:]
    return res


class MRS:
    def __init__(self, ap_vocab, en_vocab, langid, names):
        self.ap_vocab = ap_vocab
        self.en_vocab = en_vocab
        self.langid = langid
        self.names = names
        self.context_names = set()
        self.context_words = set()

    def keep_as_is(self, word, sentence_initial):
        low = word.lower()
        if word[0].isupper() and (not sentence_initial or word in self.names
                                  or word in self.context_names):
            return True  # proper name / capitalised loan
        if low in LOAN_STOPLIST or not re.search(r"[aeiouy]", low):
            return True  # loan word, or an abbreviation such as "km"
        if low in self.ap_vocab:
            return False
        if low in self.en_vocab and (self.langid.word_score(low) > 0
                                     or low in self.context_words):
            return True  # English word, e.g. "ink" that also occurs in the translation
        return False

    def headword(self, h):
        return re.sub(r"[A-Za-z]+", lambda m: mrs_word(m.group(0)), h)

    def sentence(self, text, english=""):
        """Convert an Apatani sentence; capitalised words that also occur in
        its English translation (names such as Tatung, Anyo) are kept."""
        self.context_names = {w for w in re.findall(r"\b[A-Z][a-z]+\b", english)
                              if w.lower() not in EN_FUNC}
        self.context_words = set(words_of(english))
        out = []
        sentence_initial = True
        for tok in re.split(r"(\s+)", text):
            if not tok or tok.isspace():
                out.append(tok)
                continue
            core_match = re.search(r"[A-Za-z][A-Za-z'.\-/]*[A-Za-z]|[A-Za-z]", tok)
            if not core_match:
                out.append(tok)
            else:
                if re.match(r"^[\"'(]", tok):
                    sentence_initial = True  # first word of a quotation
                core = core_match.group(0)
                if "." in core or self.keep_as_is(re.split(r"[-/]", core)[0], sentence_initial):
                    conv = core
                else:
                    conv = re.sub(r"[A-Za-z]+", lambda m: mrs_word(m.group(0)), core)
                out.append(tok[:core_match.start()] + conv + tok[core_match.end():])
                sentence_initial = False
            if re.search(r"[.!?:][\"')\]]*$", tok):
                sentence_initial = True
        return "".join(out)


# --------------------------------------------------------------------------
# Driver
# --------------------------------------------------------------------------

def gloss_text(senses, limit=120):
    parts = []
    for s in senses:
        s = s.replace("*", "")
        s = re.sub(r"\((?:Anat|Agr|Bot|Zool|Med|Gramm|Fam|Col|Derog)\.\)\s*", "", s)
        # drop trailing notes that slipped into the definition
        s = re.split(r"\s(?:Gramm|Encycl|Usage|Syn|Var|See|Ant|Etym|From):", s)[0]
        s = re.sub(r"\s+", " ", s).strip().rstrip(".;:, ").strip()
        if s:
            # sentences inside one sense become "; "-separated
            s = re.sub(r"(\S+)\.\s+(?=[a-z(])",
                       lambda m: m.group(0) if (is_abbrev(m.group(1) + ".")
                                                or re.fullmatch(r"\(?[A-Z][a-z]?", m.group(1)))
                       else m.group(1) + "; ", s)
            parts.append(s)
    e = ""
    for part in parts:
        if not e:
            e = part
        elif re.search(r"\b(?:for|of|to|his|her|their|a|an|the|as|by|with)$", e):
            e += ": " + part   # "term of address for 1. grandfather 2. ..."
        else:
            e += "; " + part
    if len(e) > limit:
        cut = e[:limit]
        sp = max(cut.rfind(" "), cut.rfind(";"))
        e = cut[:sp if sp > limit // 2 else limit].rstrip(" ;,") + "…"
    return e


def headword_words(h):
    return [w.lower() for w in re.findall(r"[A-Za-z']+", h.replace("*", "")) if w.strip("'")]


def load_dict_words():
    for path in ("/usr/share/dict/words", "/usr/dict/words"):
        try:
            with open(path, encoding="utf-8", errors="ignore") as f:
                return {w.strip().lower() for w in f if w.strip()}
        except OSError:
            continue
    return None


def main(argv):
    if len(argv) < 2:
        sys.exit(__doc__.split("Output")[0])
    src = argv[1]
    out_path = argv[2] if len(argv) > 2 else DEFAULT_OUT
    with open(src, encoding="utf-8", errors="replace") as f:
        text = nfc(f.read())

    body = dictionary_body(text)
    paras, layout = split_entries(body)

    parsed = []
    nohead = 0
    for para in paras:
        t = join_lines(para)
        hws, runs, status = parse_entry(t)
        if status != "ok":
            nohead += 1
            continue
        parsed.append((hws, runs))

    # ---- vocabularies for the language models
    ap_words, en_words = collections.Counter(), collections.Counter()
    for hws, _ in parsed:
        for hw in hws:
            for w in headword_words(" ".join([hw.h] + hw.xrefs)):
                ap_words[w] += 1
            for s in hw.senses:
                for tok in s.split():
                    if tok.startswith("*") or tok.startswith("'*"):
                        continue  # *word = Apatani cross-reference
                    core = tok.strip("\"'()[]{},.;:!?…")
                    if core and core[0].islower() and re.fullmatch(r"[a-z'\-/]+", core):
                        for p in re.split(r"[-/]", core):
                            if p:
                                en_words[p.strip("'")] += 1
    ap_vocab = set(ap_words)
    en_vocab = {w for w, c in en_words.items() if c >= 2 and w not in ap_vocab}
    ap_train = list(ap_vocab | AP_FUNC)
    en_train = list(en_vocab | EN_FUNC)
    lid = LangID(ap_train, en_train, ap_vocab, en_vocab)

    all_runs = [r for _, runs in parsed for r in runs]
    sentences = [item[1] for r in all_runs for item in r]

    # stage 1, then self-training on the confidently labelled sentences
    stage1 = [lid.classify(s) for s in sentences]
    lid.adapt([s for s, (l, sc) in zip(sentences, stage1) if l == "A" and sc <= -8],
              [s for s, (l, sc) in zip(sentences, stage1) if l == "E" and sc >= 8])

    # ---- pairs
    raw_pairs = []
    n_sent = collections.Counter()
    n_split = 0
    for r_idx, run in enumerate(all_runs):
        fixed = []
        for h, sent, comment in run:
            parts = lid.split_mixed(sent)
            n_split += len(parts) > 1
            fixed.extend([h, p, ""] for p in parts)
            fixed[-1][2] = comment
        all_runs[r_idx] = run = fixed
        res = [lid.classify(item[1]) for item in run]
        labels = resolve_uncertain([l for l, _ in res], [sc for _, sc in res])
        n_sent.update(labels)
        for i, j, k in pair_run(labels):
            ap = " ".join(item[1] for item in run[i:j])
            en = " ".join((item[1] + " " + item[2]).strip() for item in run[j:k])
            if not (2 <= len(ap) <= 300 and 2 <= len(en) <= 400):
                continue
            if re.match(r"^\d+,\d", en) or not re.search(r"[A-Za-z]{2}", ap + en):
                continue  # numeral-classifier paradigms ("1,2,3,...10 stick(s).")
            raw_pairs.append((run[i][0], ap, en))

    # ---- English vocabulary for MRS loan detection
    dict_words = load_dict_words()
    trans_words = collections.Counter()
    for _, _, en in raw_pairs:
        trans_words.update(words_of(en))
    if dict_words:
        en_vocab_mrs = {w for w in trans_words if w in dict_words and len(w) > 1}
    else:
        en_vocab_mrs = {w for w, c in trans_words.items() if c >= 2 and lid.word_score(w) > 0}
    en_vocab_mrs -= AP_FUNC
    # proper names: capitalised words seen in mid-sentence position
    names = collections.Counter()
    for _, ap, en in raw_pairs:
        for text in (ap, en):
            toks = text.split()
            for a, b in zip(toks, toks[1:]):
                w = b.strip("\"'()[],.;:!?")
                if (re.fullmatch(r"[A-Z][a-z]+", w) and not re.search(r"[.!?:\"]$", a)
                        and not re.match(r"^[\"'(]", b) and w.lower() not in EN_FUNC
                        and w.lower() not in AP_FUNC and w.lower() not in STRICT_AP):
                    names[w] += 1
    mrs = MRS(ap_vocab, en_vocab_mrs, lid, set(names))

    # ---- entries; first cut definitions that run into an example sentence
    # because the source lacks a period ("... with the foot Siika pulye ...")
    for hws, _ in parsed:
        for hw in hws:
            senses = []
            for sense in hw.senses:
                parts = sense.split(PIECE_SEP)
                parts = parts[:1] + [p for p in parts[1:]
                                     if lid.classify(p, margin=6.0)[0] != "A"]
                senses.append(lid.trim_definition(" ".join(parts)))
            hw.senses = senses
    entries = []
    by_h = {}
    n_main = n_sub = 0
    for hws, _ in parsed:
        for hw in hws:
            e = gloss_text(hw.senses)
            if e and hw.h:
                rec = {"h": hw.h, "m": mrs.headword(hw.h), "p": "/".join(hw.pos), "e": e}
                entries.append(rec)
                by_h.setdefault(hw.h.lower(), rec)
                if hw.sub:
                    n_sub += 1
                else:
                    n_main += 1
    n_see = 0
    for hws, _ in parsed:
        hw = hws[0]
        if hw.see and not hw.senses:
            tgt = by_h.get(hw.see.lower().replace("*", ""))
            if tgt:
                entries.append({"h": hw.h, "m": mrs.headword(hw.h), "p": tgt["p"],
                                "e": tgt["e"], "s": tgt["h"]})
                n_see += 1

    examples = []
    seen = set()
    for h, ap, en in raw_pairs:
        ap = ap.replace("*", "")
        en = en.replace("*", "")
        key = (ap, en)
        if key in seen:
            continue
        seen.add(key)
        examples.append({"ap": ap, "m": mrs.sentence(ap, en), "en": en, "h": h})

    data = {"entries": entries, "examples": examples}
    js = ATTRIBUTION + "window.APATANI_DAL = " + json.dumps(
        data, ensure_ascii=False, separators=(",", ":")) + ";\n"
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(js)

    print(f"input: {src} ({'layout' if layout else 'plain'} pdftotext output)")
    print(f"entry paragraphs: {len(paras)}  (unparsed heads: {nohead})")
    print(f"entries: {len(entries)}  main: {n_main}  sub-entries: {n_sub}  see-refs: {n_see}")
    print(f"example runs: {len(all_runs)}  candidate sentences A/E/?: "
          f"{n_sent['A']}/{n_sent['E']}/{n_sent['?']}")
    print(f"split run-on sentences (missing period): {n_split}")
    print(f"example pairs: {len(examples)}")
    print(f"wrote {out_path} ({os.path.getsize(out_path) / 1e6:.2f} MB)")


if __name__ == "__main__":
    main(sys.argv)
