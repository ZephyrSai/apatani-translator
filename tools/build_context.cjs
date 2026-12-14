#!/usr/bin/env node
// Build js/data/context.js: the example sentences of both dictionaries, reduced to the words
// that surround each dictionary entry, for choosing between meanings by context.
//
//   node tools/build_context.cjs [words-out.json] [--contrib collected]
//
// For each DAL example (DAL gives only the headword it illustrates, not which of its meanings),
// the meaning is found by matching the example's English translation against the glosses of
// every entry with that spelling. Examples that match no gloss are attached to the DAL entry
// they were listed under when that is unambiguous, and dropped otherwise.
// Each example is stored once, as English base forms (content words only) and Apatani roots
// (spelling-insensitive keys); entries point to the examples that illustrate them.
// With a path argument it also writes every English word the context module may meet, which
// tools/build_semclass.py turns into semantic classes.
"use strict";
const fs = require("fs"), path = require("path");
const { load } = require("../tests/load.cjs");
const c = load();
const L = c.ApataniLex, AP = c.ApataniAp2En, nlp = c.nlp, X = c.ApataniContext;
const D = c.APATANI_DAL;

const ROOT = path.join(__dirname, "..");
const lemmaCache = new Map();
/** English content words as stemmed base forms. */
function enWords(text) {
  const key = String(text || "");
  if (lemmaCache.has(key)) return lemmaCache.get(key);
  const doc = nlp(key.replace(/[()\[\]"“”]/g, " "));
  doc.compute("root");
  const out = [];
  for (const s of doc.json()) for (const t of s.terms) {
    const w = X.stem(t.root || t.normal || "");
    if (X.isContent(w)) out.push(w);
  }
  lemmaCache.set(key, out);
  return out;
}
const glossWords = (e) => [...new Set(enWords(String(e.e || "").replace(/\b(var|syn|see|cf)\.\s*\S+/gi, " ")))];

/** Apatani roots of a sentence (spelling-insensitive keys), skipping function words. */
function apRoots(sentence) {
  const out = [];
  for (const raw of String(sentence || "").split(/\s+/)) {
    const w = raw.replace(/[.,!?;:"“”()]/g, "");
    if (!w) continue;
    const an = AP.analyzeWord(w);
    const lex = an.find((a) => a.kind === "lex");
    if (an.length && !lex) continue;           // function word, case marker, particle
    out.push(L.loose(lex ? lex.entry.a : w));
  }
  return out;
}

const vocab = new Map();
const V = (w) => { if (!vocab.has(w)) vocab.set(w, vocab.size); return vocab.get(w); };
const examples = [];          // [enIdx[], apIdx[]]
const byEntry = new Map();    // entry id -> example indices
const attach = (id, k) => { if (!byEntry.has(id)) byEntry.set(id, []); byEntry.get(id).push(k); };
let matched = 0, listed = 0, dropped = 0, ambiguousSpellings = 0;

const dalByH = new Map();
L.entries.forEach((e) => { if (e.src === "DAL") { const h = e.rec.h; if (!dalByH.has(h)) dalByH.set(h, []); dalByH.get(h).push(e); } });

const srcIdx = [];             // DAL example index, or "t" for Tanw Aguñ (used by tests/context-eval.cjs)
function addExample(en, ap, headKey, targets, src) {
  const ew = [...new Set(enWords(en))];
  const ar = [...new Set(apRoots(ap))].filter((r) => r && r !== headKey);
  const k = examples.length;
  examples.push([ew.map(V), ar.map(V)]);
  srcIdx.push(src);
  targets.forEach((e) => attach(e.id, k));
}

// Tanw Aguñ examples belong to their entry.
L.entries.filter((e) => e.src === "TA" && e.rec.x).forEach((e) => e.rec.x.forEach(([ap, en]) => addExample(en, ap, L.loose(e.a), [e], "t")));

// DAL examples: find the meaning from the English translation.
for (const [xi, x] of D.examples.entries()) {
  const cands = new Map();
  [...L.ap(x.h), ...(dalByH.get(x.h) || [])].forEach((e) => cands.set(e.id, e));
  const list = [...cands.values()];
  if (!list.length) { dropped++; continue; }
  const ew = new Set(enWords(x.en));
  const scored = list.map((e) => ({ e, n: glossWords(e).filter((w) => ew.has(w)).length }));
  const best = Math.max(...scored.map((s) => s.n));
  const meanings = new Set(list.map((e) => glossWords(e).slice(0, 2).join(" ")));
  if (meanings.size > 1) ambiguousSpellings++;
  let targets;
  if (best > 0) { targets = scored.filter((s) => s.n === best).map((s) => s.e); matched++; }
  else if ((dalByH.get(x.h) || []).length === 1) { targets = dalByH.get(x.h); listed++; }
  else { dropped++; continue; }
  addExample(x.en, x.m || x.ap, L.loose(x.h), targets, xi);
}

// Sentences from speakers (Help train), after tools/import_contributions.py:
//   node tools/build_context.cjs [words.json] --contrib collected
// Each content word is attached to the meaning its English translation points to, as for DAL.
let contrib = 0;
const ci = process.argv.indexOf("--contrib");
if (ci > 0) {
  const dir = path.resolve(process.argv[ci + 1] || "collected");
  for (const f of ["sentences.jsonl", "own.jsonl"]) {
    const p = path.join(dir, f);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, "utf8").split("\n").filter(Boolean)) {
      const r = JSON.parse(line);
      const en = r.en || "", apLines = String(r.ap || "").split(/\n/).filter(Boolean);
      if (!en || !apLines.length) continue;
      const ew = new Set(enWords(en));
      for (const ap of apLines) {
        const targets = new Map();
        for (const raw of ap.split(/\s+/)) {
          const w = raw.replace(/[.,!?;:"“”()]/g, "");
          const lex = w && AP.analyzeWord(w).find((a) => a.kind === "lex");
          if (!lex) continue;
          const cands = L.ap(lex.entry.a);
          const scored = cands.map((e) => ({ e, n: glossWords(e).filter((x) => ew.has(x)).length }));
          const best = Math.max(0, ...scored.map((x) => x.n));
          if (best > 0) scored.filter((x) => x.n === best).forEach((x) => targets.set(x.e.id, x.e));
        }
        if (targets.size) { addExample(en, ap, "", [...targets.values()], "c"); contrib++; }
      }
    }
  }
}

const out = {
  v: 1,
  check: { ta: L.stats().ta, dal: L.stats().dal },
  vocab: [...vocab.keys()].join(" "),
  ex: examples.map(([e, a]) => e.join(",") + "|" + a.join(",")).join(";"),
  by: Object.fromEntries([...byEntry].map(([id, ks]) => [id, ks.join(",")])),
  src: srcIdx.join(",")
};
const js = "// Generated by tools/build_context.cjs from the dictionaries' example sentences. Do not edit.\n" +
  "window.APATANI_CONTEXT = " + JSON.stringify(out) + ";\n";
fs.writeFileSync(path.join(ROOT, "js/data/context.js"), js);
console.error(`examples: ${examples.length} (DAL matched by gloss ${matched}, by listing ${listed}, dropped ${dropped}; on spellings with several meanings ${ambiguousSpellings})`);
console.error(`entries with examples: ${byEntry.size}, vocabulary ${vocab.size}, ${(js.length / 1024).toFixed(0)} KB${ci > 0 ? `; speakers' sentences added: ${contrib}` : ""}`);

if (process.argv[2] && !process.argv[2].startsWith("--")) {
  // every English word the context module may need classes for
  const words = new Set();
  for (const w of vocab.keys()) if (/^[a-z]/.test(w)) words.add(w);
  L.entries.forEach((e) => glossWords(e).forEach((w) => words.add(w)));
  L.enKeys().forEach((k) => { if (!k.includes(" ")) words.add(X.stem(k)); });
  const extra = fs.readFileSync(path.join(ROOT, "tests/sentences_en.txt"), "utf8") + " " +
    (c.APATANI_TRAIN ? "" : "");
  enWords(extra).forEach((w) => words.add(w));
  fs.writeFileSync(process.argv[2], JSON.stringify([...words].filter((w) => /^[a-z][a-z'-]*$/.test(w))));
  console.error(`words for classes: ${words.size}`);
}
