// How close is the engine's Apatani to the Apatani that speakers wrote? Compares it, with whole-sentence
// matches switched off, to every example sentence in the dictionaries (DAL, Tanw Aguñ, Abraham 1985, Tanilogy).
//   node tests/corpus-eval.cjs [--src DAL|TA|ABR85|TNL] [--show 20] [--diff] [--cv] [--hi] [--rev]
// --hi uses the Hindi versions of the sentences; --rev goes the other way, from Apatani to English (or Hindi).
// Scores: word = share of words in common (F1 on whole words, spelling differences ignored),
//         chr  = share of 1-4 letter sequences in common (credits a right root with a wrong ending).
const { load } = require("./load.cjs");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : (process.argv[i + 1] && !/^--/.test(process.argv[i + 1]) ? process.argv[i + 1] : true); };

function pairs(c) {
  const out = [];
  const ok = (en, ap) => en && ap && !/\b[AB]:/.test(en) && !/lit\.|\.\.\.|…/.test(en) && en.split(/\s+/).length >= 2;
  c.APATANI_DAL.examples.forEach((x, i) => { const ap = String(x.m || x.ap).split(/\s*\/\s*(?=[A-Z])/)[0]; if (ok(x.en, ap)) out.push({ id: "DAL" + i, src: "DAL", ap, en: x.en }); });
  c.APATANI_LEXICON.forEach((e) => (e.x || []).forEach(([ap, en], i) => { if (ok(en, ap)) out.push({ id: "TA" + e.a + i, src: "TA", ap, en }); }));
  (c.APATANI_EXTRA_EXAMPLES || []).forEach((x, i) => { if (ok(x.en, x.ap)) out.push({ id: x.src + i, src: x.src.replace("x-", ""), ap: x.ap, en: x.en }); });
  const seen = new Set();
  return out.filter((p) => { p.en = p.en.replace(/\s*\([^)]*\)/g, "").replace(/\s*\[[^\]]*\]/g, "").trim(); const k = p.ap + "|" + p.en; return p.en && !seen.has(k) && seen.add(k); });
}
const f1 = (a, b) => {
  const m = new Map(); let hit = 0;
  a.forEach((x) => m.set(x, (m.get(x) || 0) + 1));
  b.forEach((x) => { const n = m.get(x) || 0; if (n) { hit++; m.set(x, n - 1); } });
  return a.length + b.length ? (2 * hit) / (a.length + b.length) : 0;
};
const grams = (s) => { const t = " " + s + " ", o = []; for (let n = 1; n <= 4; n++) for (let i = 0; i + n <= t.length; i++) o.push(t.slice(i, i + n)); return o; };
function score(c, got, want) {
  const K = (s) => String(s).replace(/[.,!?;:⟨⟩"“”()]/g, " ").split(/\s+/).filter(Boolean).map((w) => c.ApataniLex.loose(w)).filter(Boolean);
  const g = K(got), w = K(want);
  return { word: f1(g, w), chr: f1(grams(g.join(" ")), grams(w.join(" "))), g, w };
}
/** The same two scores for English or Hindi output (endings ignored). */
function scoreText(c, got, want, hi) {
  const N = c.ApataniHindi, K = (s) => String(s).replace(/[.,!?;:⟨⟩"“”()।]/g, " ").toLowerCase().split(/\s+/).filter(Boolean).map((w) => (hi ? N.stemKey(w) : c.ApataniContext.stem(w) || w));
  const g = K(got), w = K(want);
  return { word: f1(g, w), chr: f1(grams(g.join(" ")), grams(w.join(" "))), g, w };
}
module.exports = { pairs, score, scoreText, f1 };

// The work is shared between a few processes (--jobs 1 turns that off).
const FOLDS = 5, JOBS = Math.min(FOLDS, +arg("jobs", FOLDS)), SHARD = process.env.EVAL_SHARD;
if (require.main === module && JOBS > 1 && SHARD == null) {
  const { fork } = require("child_process"), parts = [];
  for (let i = 0; i < JOBS; i++) {
    const p = fork(__filename, process.argv.slice(2), { env: Object.assign({}, process.env, { EVAL_SHARD: i + "/" + JOBS }) });
    p.on("message", (r) => { parts.push(r); if (parts.length === JOBS) report(parts.flat().sort((a, b) => a.i - b.i)); });
    p.on("exit", (code) => { if (code) { console.error("part " + i + " failed"); process.exitCode = 1; } });
  }
} else if (require.main === module) {
  const c = load(), all = pairs(c), only = arg("src", null);
  // --cv: the word-choice counts (js/data/attest.js) are rebuilt without the sentences they are tested on
  const rev = arg("rev", false), cv = arg("cv", false), fold = new Map(all.map((p, i) => [p, i % FOLDS]));
  const BA = require("../tools/build_attest.cjs"), H0 = c.APATANI_HI_EXAMPLES ? new Map(c.APATANI_HI_EXAMPLES.split("\n").filter(Boolean).map((l) => l.split("\t"))) : new Map();
  // tables are built when first needed: with one process per fold, each process builds its own only
  const lazy = (f) => { const m = []; return new Proxy([], { get: (_, k) => m[k] || (m[k] = f(+k)) }); };
  const apTables = cv && rev ? lazy((f) => BA.buildApatani(c, all.filter((p) => fold.get(p) !== f), (p) => H0.get(p.id.replace(/\s+/g, "_")))) : null;
  const tables = cv && !rev ? lazy((f) => BA.build(c, all.filter((p) => fold.get(p) !== f))) : null;
  // --hi: the same sentences from Hindi (js/data/hi_examples.js)
  const hi = arg("hi", false) ? new Map(c.APATANI_HI_EXAMPLES.split("\n").filter(Boolean).map((l) => l.split("\t"))) : null;
  if (hi) all.forEach((p) => { p.hi = hi.get(p.id.replace(/\s+/g, "_")); });
  const hiTables = cv && hi && !rev ? lazy((f) => BA.buildHindi(c, all.filter((p) => fold.get(p) !== f), (p) => p.hi)) : null;
  const [si, sn] = SHARD ? SHARD.split("/").map(Number) : [0, 1];
  all.forEach((p, i) => { p.i = i; });
  const rows = all.filter((p) => (!only || p.src === only) && p.i % sn === si).map((p) => {
    if (tables) c.APATANI_ATTEST = tables[fold.get(p)];
    if (hiTables) c.APATANI_HI_ATTEST = hiTables[fold.get(p)];
    if (apTables) c.APATANI_AP_ATTEST = apTables[fold.get(p)];
    if (rev) { let got = ""; try { got = (hi ? c.ApataniAp2Hi : c.ApataniAp2En).translate(p.ap, { noMemory: true, debug: true }).text; } catch (e) { got = "ERR " + e.message; } return Object.assign({}, p, { got }, scoreText(c, got, hi ? p.hi : p.en, !!hi)); }
    let got = ""; try { got = hi ? c.ApataniHi2Ap.translate(p.hi, { noMemory: true }).text : c.ApataniEn2Ap.translate(p.en, { noMemory: true }).text; } catch (e) { got = "ERR " + e.message; }
    return Object.assign({}, p, { got }, score(c, got, p.ap));
  });
  if (SHARD) process.send(rows); else report(rows);
}
function report(rows) {
  const hi = arg("hi", false), rev = arg("rev", false);
  const errs = rows.filter((r) => /^ERR/.test(r.got)); if (errs.length) console.log(errs.length + " errors, first: " + errs[0].ap + " " + errs[0].got);
  const by = {};
  rows.forEach((r) => { for (const k of [r.src, "all"]) { const b = by[k] = by[k] || { n: 0, word: 0, chr: 0, exact: 0 }; b.n++; b.word += r.word; b.chr += r.chr; if (r.word === 1) b.exact++; } });
  for (const k in by) console.log(`${k.padEnd(6)} ${String(by[k].n).padStart(5)} sentences · word ${(100 * by[k].word / by[k].n).toFixed(1)}% · chr ${(100 * by[k].chr / by[k].n).toFixed(1)}% · same words ${by[k].exact}`);
  if (arg("diff", false)) {
    const miss = new Map(), extra = new Map();
    rows.forEach((r) => { const m = r.w.slice(), e = []; r.g.forEach((x) => { const i = m.indexOf(x); if (i >= 0) m.splice(i, 1); else e.push(x); }); m.forEach((x) => miss.set(x, (miss.get(x) || 0) + 1)); e.forEach((x) => extra.set(x, (extra.get(x) || 0) + 1)); });
    const top = (m) => [...m].sort((a, b) => b[1] - a[1]).slice(0, 45).map(([k, n]) => k + " " + n).join(", ");
    console.log("\nmissing from ours: " + top(miss) + "\n\nonly in ours: " + top(extra));
  }
  const n = +arg("show", 0);
  if (n) { const step = Math.max(1, Math.floor(rows.length / n)); rows.filter((_, i) => i % step === 0).forEach((r) => console.log(rev ? `\n${r.ap}  | ${r.en}\n  real: ${hi ? r.hi : r.en}\n  ours: ${r.got}   ${Math.round(r.word * 100)}%` : `\n${hi ? r.hi + "  | " : ""}${r.en}\n  real: ${r.ap}\n  ours: ${r.got}   ${Math.round(r.word * 100)}%`)); }
}
