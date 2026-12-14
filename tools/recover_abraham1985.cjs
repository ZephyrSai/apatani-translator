// Recovers the example sentences of P. T. Abraham (1985), Apatani Grammar (CIIL), from the text of its scan.
// Used with permission (see ATTRIBUTION.md). Run from the repository root:
//
//   node tools/recover_abraham1985.cjs     reads  local/sources/abraham1985_grammar_ocr_ia203.txt (main reading)
//                                                 local/sources/abraham1985_grammar_ocr_dli.txt   (second reading)
//                                          writes local/data/abraham1985_examples.json
//   node tools/build_extra.cjs             adds them to js/data/extra.js
//
// The grammar prints each example as three lines: Apatani, a word-by-word gloss, and the English in quotes.
// The scan's text garbles Abraham's spelling in regular ways, which are undone here:
//   - ɨ was read as t, l, r or 1 ("nytmt" = nyɨmɨ "girl", "ktle" = kɨle "river"), and ŋ as n ("no" = ŋo "I").
//     Each uncertain letter is tried both ways, and the spelling the dictionaries or the word analyser know is kept.
//   - The gloss settles first-person forms (I, I-gen., our → q-), and pronouns and case words that the scan turned
//     into other real words (ho for no), when the gloss is in step with the words.
//   - Names come from the gloss (Kago, Dumi, Wado), and a word garbled in one reading is taken from the other.
// Abraham's spelling is then converted to the ALDC alphabet (ɨ w, ŋ q/ñ, ny z, ly f, ch c, kh x); his tone marks
// mean something different from the ALDC's and are dropped. Only sentences whose every word is recognised are kept,
// minus fragments of wrapped lines, duplicates and the few listed in EXCLUDE.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const { load } = require(path.join(ROOT, "tests/load.cjs"));
const c = load(); const A = c.ApataniAp2En, L = c.ApataniLex;

// examples read wrongly in ways the checks above cannot see (English text as printed)
const EXCLUDE = new Set([
  "pig is not small",                       // "attr" for atu
  "they two",                               // a glossed phrase, not a sentence
  "I put the book down", "the boy kept the sword in front of the house", // "attt" garbled
  "intermittent rain",                      // a set phrase split over two lines
  "where did you catch the cattle",         // "s1" for the word for cattle
  "I took money from him",                  // "ttttko" garbled
]);

// ---- 1. triples: Apatani line, gloss line, 'English'
function triples(file) {
  const lines = fs.readFileSync(file, "utf8").split("\n").map((l) => l.replace(/\s+$/, ""));
  const out = [];
  lines.forEach((l, i) => {
    const s = l.trim();
    if (!s || !/^['‘’`"]/.test(s)) return;
    let tr = s, j = i;
    while (!/['‘’`"]\s*[.)]?\s*$/.test(tr.slice(1)) && lines[j + 1] && lines[j + 1].trim() && j - i < 3) { j++; tr += " " + lines[j].trim(); }
    const prev = [];
    for (let k = i - 1; k >= 0 && k > i - 6 && prev.length < 2; k--) if (lines[k].trim()) prev.push(lines[k].trim());
    if (prev.length === 2) out.push({ line: i + 1, gl: prev[0], ap: prev[1], en: tr });
  });
  return out;
}

// ---- 2. spelling
const toAldc = (a) => a.replace(/kh/g, "x").replace(/ch/g, "c").replace(/ly/g, "f").replace(/ny/g, "z")
  .replace(/ng(?=[aeiouyW])/g, "q").replace(/ng/g, "ñ").replace(/ñ(?=[aeiouW])/g, "q").replace(/W/g, "w").replace(/ii/g, "w");
const isV = (ch) => "aeiouW".includes(ch);
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function score(w) {
  if (!w) return 0;
  const r = A.analyzeWord(w) || [];
  return (r.length ? Math.max(...r.map((x) => x.score || 0)) : 0) + (L.hasAp(w) ? 15 : 0);
}
const norm = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’‘`“"]/g, "'")
  .replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, "").replace(/^'+/, "");
function candidates(t) {
  const opts = [];
  for (let i = 0; i < t.length; i++) {
    const ch = t[i], prev = i ? t[i - 1] : "", nxt = t[i + 1] || "";
    if (ch === "1") opts.push(["i", "W"]);
    else if (ch === "n" && nxt !== "y" && (i === 0 || isV(prev)) && "aeiou".includes(nxt || "#")) opts.push(["n", "q"]);
    else if (ch === "n" && nxt !== "y" && isV(prev) && !"aeiou".includes(nxt || "#")) opts.push(["n", "ñ"]);
    else if ((ch === "t" || ch === "l" || ch === "r") && prev && !isV(prev) && prev !== "'" && !"aeiouy1".includes(nxt || "#") && !(ch === "l" && nxt === "y"))
      opts.push(ch === "r" ? [ch, "W"] : ["W", "i", ch]);
    else opts.push([ch]);
  }
  let out = [""];
  for (const o of opts) { const n = []; for (const p of out) for (const x of o) n.push(p + x); out = n; if (out.length > 300) break; }
  return out;
}
function recoverToken(raw) {
  const t0 = norm(raw);
  if (!t0) return null;
  const t = t0.toLowerCase().replace(/'{2,}/g, "'");
  if (/[^a-z1']/.test(t)) return { w: t, ok: false };
  let best = null;
  candidates(t).forEach((cand, k) => { const w = toAldc(cand), s = score(w) - k * 0.01; if (!best || s > best.s) best = { w, s }; });
  return { w: best.w, ok: best.s >= 55 };
}

// ---- 3. sentences
const enKey = (s) => new Set(s.toLowerCase().replace(/[^a-z ]/g, " ").split(/\s+/).filter((w) => w.length > 1));
const second = triples(path.join(ROOT, "local/sources/abraham1985_grammar_ocr_dli.txt")).map((d) => ({ d, k: enKey(d.en) }));
function secondReading(en, n) {
  const k = enKey(en); let best = null;
  for (const x of second) {
    const inter = [...k].filter((w) => x.k.has(w)).length, sim = inter / (new Set([...k, ...x.k]).size || 1);
    const toks = x.d.ap.trim().split(/\s+/).filter((t) => norm(t));
    if (toks.length === n && sim >= 0.6 && (!best || sim > best.sim)) best = { sim, toks };
  }
  return best && best.toks;
}
const EN_FIX = [[/^l[Tt] /, (m) => (m[1] === "T" ? "I " : "It ")], [/^t /, "I "], [/\b1s\b/g, "is"], [/\bhiger\b/g, "higher"], [/\bingide\b/g, "inside"],
  [/\bche[yv]\b/g, "they"], [/\bthev\b/g, "they"], [/\bvou\b/g, "you"], [/^ho sat\b/, "he sat"], [/\bout leader\b/, "our leader"], [/\bvmtil\b/g, "until"]];
const FIX = { I: "qo", he: "mo", she: "mo", him: "mo", her: "mo", they: "molu", "acc.": "mi", "loc.": "ho" };
const STOP = /^(the|a|an|is|are|am|was|were|to|of|be)$/;

const NAMES = new Set(["Ziro"]);
const res = [], seenEn = new Set(), seenAp = new Set();
for (const x of triples(path.join(ROOT, "local/sources/abraham1985_grammar_ocr_ia203.txt"))) {
  let en = (x.en.match(/^\s*["'‘’`]+(.*?)["'‘’`!|]*\s*[.)]?\s*$/) || [])[1];
  if (!en) continue;
  en = en.replace(/[’'!|:]+$/, "").replace(/['’]\s*:?\s*$/, "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  for (const [re, to] of EN_FIX) en = en.replace(re, to);
  if (!en || en.length > 140 || /\b(is added|added to|used (as|to|in)|indicate|meaning)\b/.test(en) || /[‘|]/.test(en)) continue;
  if (/[‘]|(^|\s)'/.test(x.ap) || /:/.test(x.ap)) continue;
  const at = x.ap.trim().split(/\s+/).filter((t) => norm(t)), gt = x.gl.trim().split(/\s+/);
  if (at.length < 2 || at.length > 14 || Math.abs(at.length - gt.length) > 2) continue;
  if (!/\b(acc|loc|gen|det|neg|p\.t|p\.c|fut|exist|adv|pl|soc|temp|pur|asp|imp|quo|cl|I|he|she|they|we|you)\b/.test(x.gl)) continue;
  const toks = at.map(recoverToken);
  if (toks.some((t) => !t)) continue;
  const inStep = at.length === gt.length;
  if (inStep) {
    // names: as the gloss spells them
    toks.forEach((t, i) => { const g = gt[i].replace(/[^A-Za-z]/g, ""); if (/^[A-Z][a-z]{2,}$/.test(g) && !/\./.test(gt[i]) && lev(norm(at[i]).toLowerCase(), g.toLowerCase()) <= 2) { t.w = g; t.ok = true; t.name = true; NAMES.add(g); } });
    // pronouns and case words
    const key = (g) => { g = g.replace(/[,;:’']$/, ""); return /^i$/i.test(g) ? "I" : g; };
    const pos = gt.map((g, i) => ({ i, f: FIX[key(g)] })).filter((p) => p.f);
    const bare = (w) => w.replace(/'/g, "").toLowerCase();
    const good = pos.filter((p) => bare(toks[p.i].w) === p.f).length;
    if (pos.length >= 2 && good >= pos.length - good) for (const p of pos) {
      const o = norm(at[p.i]).toLowerCase().replace(/[^a-z]/g, "");
      if (bare(toks[p.i].w) !== p.f && lev(o, p.f) <= 1) Object.assign(toks[p.i], { w: p.f, ok: true });
    }
    // first person: ŋ
    toks.forEach((t, i) => {
      if (/^(I|i|we|our|us|me|my)([-.,]|$)/.test(gt[i]) && /^n/.test(t.w) && !/^ny/.test(norm(at[i]).toLowerCase())) {
        const q = "q" + t.w.slice(1), s1 = score(q);
        if (s1 >= 55 || /^n[ow]/.test(t.w)) { t.w = q; t.ok = s1 >= 55 || t.ok; }
      }
    });
  }
  if (toks.some((t) => !t.ok)) {
    const alt = secondReading(en, at.length);
    if (alt) toks.forEach((t, i) => { if (!t.ok) { const r = recoverToken(alt[i]); if (r && r.ok) toks[i] = r; } });
  }
  if (toks.some((t) => !t.ok || /www/.test(t.w))) continue;
  // the scan reads ŋo "I" and no "you" alike: the English decides when it has only one of them
  const E = " " + en.toLowerCase().replace(/[^a-z' ]/g, " ") + " ";
  const first = /\s(i|my|me)\s/.test(E), second = /\s(you|your)\s/.test(E);
  if (first && !second) toks.forEach((t) => { if (/^no'?$/.test(t.w)) t.w = "qo"; else if (t.w === "nwka") t.w = "qwka"; else if (t.w === "nwmi") t.w = "qwmi"; });
  // names: as the English spells them (Wado, not Mado), and in the English as in the Apatani
  const enWords = en.match(/[A-Za-z]{3,}/g) || [];
  for (const t of toks) {
    if (!t.name) continue;
    const m = enWords.find((w) => w.toLowerCase() !== t.w.toLowerCase() && w.toLowerCase().slice(1) === t.w.toLowerCase().slice(1) && w.length === t.w.length);
    if (m) t.w = m.charAt(0).toUpperCase() + m.slice(1);
    en = en.replace(new RegExp("\\b" + t.w + "\\b", "i"), t.w);
  }
  en = en.replace(/\s*\([^)]*$/, "");
  en = en.charAt(0).toUpperCase() + en.slice(1);
  const enContent = en.toLowerCase().replace(/\(.*?\)/g, " ").match(/[a-z']+/g).filter((w) => !STOP.test(w)).length;
  if (toks.length < 0.45 * enContent) continue; // the end of a wrapped line
  const ap = toks.map((t) => t.w).join(" ");
  const ek = en.toLowerCase().replace(/[^a-z ]/g, "").trim();
  if (EXCLUDE.has(en.replace(/^./, (m) => m.toLowerCase())) || EXCLUDE.has(en) || seenEn.has(ek) || seenAp.has(ap)) continue;
  seenEn.add(ek); seenAp.add(ap);
  const q = /\?$/.test(en) || /\b(ha|hwla|peya|eha)$/.test(ap);
  res.push({ ap: ap.charAt(0).toUpperCase() + ap.slice(1) + (q ? "?" : "."), en: en.replace(/[?.]$/, "") + (q ? "?" : "."), gloss: x.gl, printed: x.ap, line: x.line });
}
// names seen anywhere, capitalised everywhere
for (const r of res) r.ap = r.ap.split(" ").map((w) => { const b = w.replace(/[.?]$/, ""), n = [...NAMES].find((x) => x.toLowerCase() === b.toLowerCase()); return n ? n + w.slice(b.length) : w; }).join(" ");
fs.writeFileSync(path.join(ROOT, "local/data/abraham1985_examples.json"), JSON.stringify(res, null, 1));
console.log(res.length, "example sentences");
