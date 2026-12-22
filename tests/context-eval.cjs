// How much does context help? Run: node tests/context-eval.cjs [--verbose]
//
// Apatani -> English: DAL example sentences whose headword has several meanings. The meaning the
// example uses is known from its English translation. Each example is left out of the context
// data while it is tested, so it cannot vote for itself.
// English -> Apatani: the English side of every DAL example is translated, and we count how often
// the output uses the Apatani word the example was written to illustrate.
"use strict";
const { load } = require("./load.cjs");
const c = load();
// These word counts come from the same example sentences, so they are left out here.
c.APATANI_AP_ATTEST = null; c.APATANI_ATTEST = null;
const L = c.ApataniLex, AP = c.ApataniAp2En, EN = c.ApataniEn2Ap, X = c.ApataniContext, nlp = c.nlp;
const D = c.APATANI_DAL, C = c.APATANI_CONTEXT;
const verbose = process.argv.includes("--verbose");
const onlyAp = process.argv.includes("--ap");
if (process.env.CTX_W) X.setWeights(JSON.parse(process.env.CTX_W));

const src = C.src.split(",");
const inv = new Map();
for (const [id, ks] of Object.entries(C.by)) for (const k of String(ks).split(",")) { if (!inv.has(+k)) inv.set(+k, []); inv.get(+k).push(id); }
const byId = new Map(L.entries.map((e) => [e.id, e]));
function enWords(text) {
  const doc = nlp(String(text).replace(/[()\[\]"“”]/g, " ")); doc.compute("root");
  return doc.json().flatMap((s) => s.terms.map((t) => X.stem(t.root || t.normal || ""))).filter(X.isContent);
}
const meaning = (e) => X.glossWords(e).first.slice(0, 2).join(" ");

// ---------------------------------------------------------------- Apatani -> English
let n = 0, base = 0, ctx = 0, fixed = 0, broke = 0, noRoot = 0;
const rows = [];
src.forEach((s, k) => {
  if (s === "t" || s === "c") return;
  const x = D.examples[+s];
  const gold = (inv.get(k) || []).map((id) => byId.get(id)).filter(Boolean);
  if (!gold.length) return;
  const cands = L.ap(x.h);
  const all = new Set(cands.map(meaning)), gm = new Set(gold.map(meaning));
  if (all.size < 2 || [...all].every((m) => gm.has(m))) return;
  const ew = new Set(enWords(x.en));
  const goldWords = new Set(gold.flatMap((e) => X.glossWords(e).all.filter((w) => ew.has(w))));
  if (!goldWords.size) return;
  const key = L.loose(x.h);
  const pick = () => {
    const items = AP.analyzeSentence(x.m || x.ap);
    const it = items.find((i) => i.kind === "lex" && i.entry && L.loose(i.entry.a) === key);
    return it ? it.entry : null;
  };
  const ok = (e) => e && (gold.some((g) => g.id === e.id) || X.glossWords(e).all.some((w) => goldWords.has(w)));
  X.exclude(k);
  X.setEnabled(false); const b = pick();
  X.setEnabled(true); const a = pick();
  X.exclude(null);
  if (!b && !a) { noRoot++; return; }
  n++;
  const ob = ok(b), oa = ok(a);
  base += ob; ctx += oa;
  if (oa && !ob) fixed++;
  if (ob && !oa) broke++;
  if (verbose && ob !== oa) rows.push(`${oa ? "FIXED" : "BROKE"}  ${x.m || x.ap}  = ${x.en}\n       ${x.h}: ${b ? b.e.slice(0, 40) : "-"}  →  ${a ? a.e.slice(0, 40) : "-"}`);
});
rows.forEach((r) => console.log(r));
console.log(`Apatani → English, ${n} sentences with an ambiguous headword (${noRoot} not segmented to that root):`);
console.log(`  right meaning without context ${(100 * base / n).toFixed(1)}%, with context ${(100 * ctx / n).toFixed(1)}%  (fixed ${fixed}, broke ${broke})`);
if (onlyAp) process.exit(0);

// ---------------------------------------------------------------- English -> Apatani
let m = 0, hb = 0, hc = 0, efix = 0, ebrk = 0;
const erows = [];
src.forEach((s, k) => {
  if (s === "t" || s === "c") return;
  const x = D.examples[+s];
  const key = L.loose(x.h);
  if (key.length < 3) return;
  const gold = (inv.get(k) || []).map((id) => byId.get(id)).filter(Boolean);
  if (!gold.length || !gold.some((e) => ["n", "v", "adj"].includes(e.p))) return;
  // only where English has a real choice: the gloss word has several Apatani candidates
  const ew = new Set(enWords(x.en));
  const gw = gold.flatMap((e) => X.glossWords(e).all.filter((w) => ew.has(w)));
  if (!gw.length || !gw.some((w) => L.en(w).length > 1)) return;
  const hit = (text) => text.split(/\s+/).some((t) => { const l = L.loose(t.replace(/[.,!?]/g, "")); return l === key || (l.startsWith(key) && l.length - key.length <= 4); });
  X.exclude(k);
  X.setEnabled(false); const b = hit(EN.translate(x.en).text);
  X.setEnabled(true); const r = EN.translate(x.en); const a = hit(r.text);
  X.exclude(null);
  m++; hb += b; hc += a;
  if (a && !b) efix++;
  if (b && !a) ebrk++;
  if (verbose && a !== b) erows.push(`${a ? "FIXED" : "BROKE"}  ${x.en}  (${x.h})  →  ${r.text}`);
});
erows.forEach((r) => console.log(r));
console.log(`English → Apatani, ${m} example sentences where the English word has several Apatani equivalents:`);
console.log(`  used the example's own Apatani word without context ${(100 * hb / m).toFixed(1)}%, with context ${(100 * hc / m).toFixed(1)}%  (fixed ${efix}, broke ${ebrk})`);
