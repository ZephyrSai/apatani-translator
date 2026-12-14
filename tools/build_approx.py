#!/usr/bin/env python3
"""Build js/data/approx.js: for English words the Apatani dictionaries do not
have, the nearest English words they do have, taken from Princeton WordNet 3.0.

Usage
-----
    # 1. list the English words the engine can already translate
    node tools/dump_en_keys.cjs > en_keys.json
    # 2. download WordNet 3.0 (https://wordnetcode.princeton.edu/3.0/WordNet-3.0.tar.gz) and unpack it
    python3 -I tools/build_approx.py WordNet-3.0/dict en_keys.json js/data/approx.js

Relations kept (in this order), each only if the target word is translatable:
  s  same meaning: another word of the first sense (first two for nouns), or a similar adjective
  b  broader meaning: the parent concept of the first sense (for nouns also the
     grandparent), only for concrete things and physical actions, and only if
     that concept is specific enough (not "entity", "message", ...)
Only words in WordNet's sense-tagged corpus are included, to keep the file small.
A word with no such neighbour is left out: the translator then keeps the
English word as a labelled loan.
"""
import json
import re
import sys
from pathlib import Path

POS = {"noun": "n", "verb": "v", "adj": "a", "adv": "r"}
# Concepts too general to stand in for a more specific word.
GENERIC = set("""
entity object thing whole unit artifact artefact abstraction matter substance organism being
animal plant person people individual someone act action activity event state condition quality
property attribute group part piece kind type sort form structure device instrumentality
instrument container material place location area region time period measure amount quantity
relation communication message cognition feeling process phenomenon change content information
idea concept body system way manner means work worker product
be have do make get cause act take give put set let keep become seem
""".split())
MIN_NOUN_DEPTH = 5   # e.g. dog is 13 levels deep, message 3
# A broader word only stands in for a concrete thing or a physical action
# (WordNet lexicographer files): animals, artifacts, body, food, objects, people, plants,
# substances; motion, consumption, contact, body and perception verbs.
BROADER_OK = {"n": {5, 6, 8, 13, 17, 18, 20, 27}, "v": {29, 34, 35, 38, 39}}


def read_index(path):
    idx = {}
    for line in open(path, encoding="latin-1"):
        if line.startswith(" "):
            continue
        f = line.split()
        lemma, pcnt = f[0], int(f[3])
        tagged = int(f[5 + pcnt])
        offs = f[4 + pcnt + 2:]
        idx[lemma] = (offs, tagged)
    return idx


def read_data(path):
    data = {}
    for line in open(path, encoding="latin-1"):
        if line.startswith(" "):
            continue
        head = line.split("|")[0].split()
        off, lexfile, ss_type = head[0], int(head[1]), head[2]
        wcnt = int(head[3], 16)
        words = [head[4 + 2 * i].lower() for i in range(wcnt)]
        words = [re.sub(r"\(.*\)$", "", w) for w in words]
        k = 4 + 2 * wcnt
        pcnt = int(head[k])
        ptrs = []
        for i in range(pcnt):
            sym, toff, tpos = head[k + 1 + 4 * i], head[k + 2 + 4 * i], head[k + 3 + 4 * i]
            ptrs.append((sym, toff, "a" if tpos == "s" else tpos))
        data[off] = (words, ptrs, lexfile)
    return data


def main(wn_dir, keys_path, out_path):
    wn = Path(wn_dir)
    keys = json.load(open(keys_path))
    have = {p: set(keys[p]) for p in "nvar"}
    idx, data = {}, {}
    for name, p in POS.items():
        idx[p] = read_index(wn / f"index.{name}")
        data[p] = read_data(wn / f"data.{name}")

    depth_cache = {}

    def depth(p, off, seen=()):
        if (p, off) in depth_cache:
            return depth_cache[(p, off)]
        hyps = [t for s, t, tp in data[p][off][1] if s in ("@", "@i") and tp == p and t not in seen]
        d = 0 if not hyps else 1 + min(depth(p, h, seen + (off,)) for h in hyps)
        depth_cache[(p, off)] = d
        return d

    def words_of(p, off):
        return [w.replace("_", " ") for w in data[p][off][0]]

    def hypernyms(p, off):
        return [t for s, t, tp in data[p][off][1] if s in ("@", "@i") and tp == p]

    out = {p: {} for p in "nvar"}
    for p in "nvar":
        for lemma, (offs, tagged) in idx[p].items():
            # only words seen in WordNet's sense-tagged corpus: common enough to be typed
            if not tagged or "_" in lemma or not re.fullmatch(r"[a-z][a-z'-]{1,}", lemma) or lemma in have[p]:
                continue
            cands = []

            def add(ws, rel, tp=p):
                for w in ws:
                    if w != lemma and w in have[tp] and not any(c[0] == w for c in cands):
                        cands.append((w, rel))

            senses = offs[:2] if p == "n" else offs[:1]  # verbs and adjectives drift fast across senses
            for k, off in enumerate(senses):
                # a synonym counts only if this meaning is a main meaning of that word too:
                # "question" shares a rare sense with "head" ("the question at issue"), but head is a body part
                add([w for w in words_of(p, off) if w.replace(" ", "_") in idx[p] and off in idx[p][w.replace(" ", "_")][0][: (3 if k == 0 else 1)]], "s")
                if p == "a":
                    for s, t, tp in data[p][off][1]:
                        if s == "&" and tp == "a":
                            add(words_of("a", t), "s")
                if p == "r":
                    for s, t, tp in data[p][off][1]:
                        if s == "\\" and tp == "a":
                            add(words_of("a", t), "s", "r")
            if p in "nv" and data[p][offs[0]][2] in BROADER_OK[p]:
                broader = [(h, "b") for h in hypernyms(p, offs[0])]
                if p == "n":
                    broader += [(g, "b") for h in hypernyms(p, offs[0]) for g in hypernyms(p, h)]
                for off, rel in broader:
                    if p == "n" and depth(p, off) < MIN_NOUN_DEPTH:
                        continue
                    add([w for w in words_of(p, off) if w not in GENERIC], rel)
            if cands:
                out[p][lemma] = ",".join(f"{w}:{r}" for w, r in cands[:3])

    # Nouns that name an act, event, feeling, state or thought and are also verbs ("hope", "worry"):
    # with no noun entry, the translator may build the noun from the verb + -nwñ ("the act of …").
    # Object nouns ("watch", "can", "file") are left out: the verb would give the wrong meaning.
    EVENTIVE = {4, 9, 10, 11, 12, 16, 22, 26}  # noun.act cognition communication event feeling motive process state
    out["nv"] = " ".join(sorted(
        lemma for lemma, (offs, tagged) in idx["n"].items()
        if tagged and re.fullmatch(r"[a-z]{3,}", lemma) and lemma in idx["v"] and data["n"][offs[0]][2] in EVENTIVE
    ))

    header = (
        "// Nearest translatable English words, for English words the Apatani dictionaries do not have.\n"
        "// Generated by tools/build_approx.py from Princeton WordNet 3.0 — do not edit by hand.\n"
        "// WordNet 3.0 Copyright 2006 by Princeton University. All rights reserved. Used under the WordNet licence:\n"
        "// https://wordnet.princeton.edu/license-and-commercial-use\n"
        "// Format: {pos: {word: 'target:rel,...'}}, pos n/v/a/r; rel s = same meaning, b = broader meaning.\n"
        "// nv: nouns of action, feeling or state that are also verbs (may be built as verb + -nwñ).\n"
    )
    body = json.dumps(out, separators=(",", ":"), ensure_ascii=False)
    Path(out_path).write_text(header + "window.APATANI_APPROX = " + body + ";\n", encoding="utf-8")
    print({p: len(v) if isinstance(v, dict) else len(v.split()) for p, v in out.items()}, "bytes:", len(body))


if __name__ == "__main__":
    main(*sys.argv[1:4])
