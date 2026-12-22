// Which Apatani word do speakers really use for an English word? Counted in the dictionaries' example
// sentences: for every English word of a sentence, which of its possible Apatani words (ApataniLex.en)
// the Apatani side contains, compared with how often that word turns up anyway.
//   node tools/build_attest.cjs            writes js/data/attest.js
// The numbers are a bonus for ApataniLex.en(); tests/corpus-eval.cjs --cv measures them on sentences
// that were left out of the count.
const fs = require("fs"), path = require("path");

const SUF = /^(?:$|to|do|du|ne|ma|fi|ci|ki|ke|ku|kw|tw|la|pa|pe|sa|nw|bi|bw|ka|ko|ta|da|nu|te|yo|fa|ya|ja|ha|ra|ni|na|lo|di)/;
const contains = (words, root) => words.some((w) => w === root || (w.startsWith(root) && (root.length > 2 || SUF.test(w.slice(root.length)))));

function build(c, pairs) {
  const L = c.ApataniLex, X = c.ApataniContext;
  const sents = pairs.map((p) => ({
    en: [...new Set(p.en.toLowerCase().replace(/[^a-z' ]+/g, " ").split(/\s+/).filter(Boolean).flatMap((w) => [w, X.stem ? X.stem(w) : w, irregular(w)]))],
    ap: p.ap.replace(/[.,!?;:"“”()]/g, " ").split(/\s+/).filter(Boolean).map(L.loose).filter(Boolean)
  }));
  const saved = c.APATANI_ATTEST; c.APATANI_ATTEST = null;
  const bg = new Map(), rate = (r) => { if (!bg.has(r)) bg.set(r, sents.filter((s) => contains(s.ap, r)).length / sents.length); return bg.get(r); };
  const by = new Map();
  sents.forEach((s, i) => s.en.forEach((w) => { if (!by.has(w)) by.set(w, []); by.get(w).push(i); }));
  const out = {};
  for (const [w, idx] of by) {
    if (STOP.has(w)) continue;
    const roots = new Set();
    for (const c2 of L.en(w, null)) { const r = L.loose(c2.a).replace(/^-|-$/g, ""); if (r && !/^-/.test(c2.a)) roots.add(r); }
    if (roots.size < 2) continue;
    const row = [];
    for (const r of roots) {
      const hits = idx.filter((i) => contains(sents[i].ap, r)).length;
      if (!hits) continue;
      const lift = hits / idx.length - rate(r);
      const b = Math.round(10 * Math.min(12, 6 * Math.log2(1 + hits) * lift)) / 10;
      if (lift > 0.1 && b >= 1) row.push([r, b, hits]);
    }
    if (row.length) out[w] = row.sort((a, b) => b[1] - a[1]).slice(0, 6).map(([r, b]) => r + ":" + b).join(",");
  }
  c.APATANI_ATTEST = saved;
  return out;
}
// "old" (of people misi, of things xuu) is left to js/core/context.js
const STOP = new Set("old a an the of to in on at by for with from as and or but if is are was were be been am do does did have has had will would shall should can could may might must not it its he she they we you i me him her them us my your his their our this that these those what who where when why how".split(" "));
const IRR = "ate eat eaten eat went go gone go came come saw see seen see gave give given give took take taken take brought bring bought buy said say told tell knew know known know did do done do made make ran run sat sit slept sleep spoke speak spoken speak wrote write written write drank drink fell fall fallen fall broke break broken break cut cut got get kept keep lost lose met meet paid pay sold sell sent send stood stand thought think threw throw thrown throw wore wear worn wear won win caught catch taught teach felt feel found find grew grow grown grow hung hang heard hear held hold hid hide hidden hide hit hit laid lay led lead left leave lent lend lit light rode ride rose rise shot shoot sang sing sung sing stole steal stolen steal swam swim tore tear torn tear woke wake woken wake bit bite bitten bite blew blow blown blow built build burnt burn chose choose chosen choose drew draw drawn draw drove drive driven drive forgot forget forgotten forget froze freeze frozen freeze dug dig fought fight flew fly flown fly shut shut swept sweep wept weep bent bend bled bleed bred breed children child men man women woman teeth tooth feet foot people person better good best good worse bad worst bad".split(" ");
const IM = new Map(); for (let i = 0; i + 1 < IRR.length; i += 2) IM.set(IRR[i], IRR[i + 1]);
function irregular(w) {
  if (IM.has(w)) return IM.get(w);
  if (/ied$/.test(w)) return w.slice(0, -3) + "y";
  if (/([bdglmnprt])\1(?:ed|ing)$/.test(w)) return w.replace(/(.)\1(?:ed|ing)$/, "$1");
  if (/ing$/.test(w) && w.length > 5) return w.slice(0, -3);
  if (/ed$/.test(w) && w.length > 4) return w.slice(0, -2);
  return w;
}
// words whose sentences point at a narrower Apatani word (सुबह: "this morning"; लाना: "bring for someone")
const HSTOP = new Set("सुबह लाना सिखाना पाना बड़ा भाई पुराना बूढ़ा रहना होना करना ग्रहण".split(" "));
/** The same count for Hindi words: which Apatani word stands for this Hindi lexeme? */
function buildHindi(c, pairs, hi) {
  const L = c.ApataniLex, H = c.ApataniHindi, X = c.ApataniHi2Ap;
  const sents = pairs.map((p) => {
    const T = X.tokens(hi(p) || ""), ws = T.map((t) => t.w), lx = new Map();
    T.forEach((t, i) => {
      const m = H.phrase(ws, i, ws.length); if (m && m.lx.pos !== "x") lx.set(H.key(m.lx.hi) + "|" + m.lx.pos, m.lx);
      t.f.forEach((f) => { if (f.pos !== "x") lx.set(H.key(f.lx.hi) + "|" + f.pos, f.lx); });
      t.f.filter((f) => f.pos === "v").slice(0, 4).forEach((f) => { const j = H.conjunct(ws.slice(Math.max(0, i - 3), i), f.lx.stem || ""); if (j) lx.set(H.key(j.lx.hi) + "|v", j.lx); });
    });
    return { lx, ap: p.ap.replace(/[.,!?;:"“”()]/g, " ").split(/\s+/).filter(Boolean).map(L.loose).filter(Boolean) };
  });
  const bg = new Map(), rate = (r) => { if (!bg.has(r)) bg.set(r, sents.filter((s) => contains(s.ap, r)).length / sents.length); return bg.get(r); };
  const by = new Map(); sents.forEach((s, i) => s.lx.forEach((lx, k) => { if (!by.has(k)) by.set(k, { lx, idx: [] }); by.get(k).idx.push(i); }));
  const out = {};
  for (const [k, { lx, idx }] of by) {
    if (lx.keep || HSTOP.has(lx.hi)) continue;
    const roots = new Set(X.candidates(lx, lx.pos).map((x) => L.loose(x.a)).filter(Boolean));
    if (roots.size < 2) continue;
    const row = [];
    for (const r of roots) {
      const hits = idx.filter((i) => contains(sents[i].ap, r)).length; if (!hits) continue;
      const lift = hits / idx.length - rate(r), b = Math.round(10 * Math.min(12, 6 * Math.log2(1 + hits) * lift)) / 10;
      if (lift > 0.1 && b >= 1) row.push([r, b]);
    }
    if (row.length) out[k] = row.sort((a, b) => b[1] - a[1]).slice(0, 5).map(([r, b]) => r + ":" + b).join(",");
  }
  return out;
}
/** The other way: which reading (dictionary entry) of an Apatani word or root do the translations confirm? */
function buildApatani(c, pairs, hi) {
  const L = c.ApataniLex, X = c.ApataniContext, H = c.ApataniHindi, A = c.ApataniAp2En, R = c.ApataniAp2Hi;
  const saved = c.APATANI_AP_ATTEST; c.APATANI_AP_ATTEST = null;
  const W = new Map(), hk = (s) => String(s).replace(/[।.,!?;:"“”()-]/g, " ").split(/\s+/).filter(Boolean).map(H.stemKey).filter((w) => w.length > 1 && !HSMALL.has(w));
  const add = (k, id, hit) => { let r = W.get(k); if (!r) W.set(k, (r = { n: 0, m: new Map() })); r.m.set(id, (r.m.get(id) || 0) + hit); return r; };
  pairs.forEach((p) => {
    const en = new Set(p.en.toLowerCase().replace(/[^a-z' ]+/g, " ").split(/\s+/).filter(Boolean).flatMap((w) => [X.stem(w), X.stem(irregular(w))])), hw = new Set(hk((hi && hi(p)) || ""));
    const seen = new Set();
    p.ap.replace(/[.,!?;:"“”()]/g, " ").split(/\s+/).filter(Boolean).forEach((w) => {
      const k = L.loose(w); if (!k || seen.has(k)) return; seen.add(k);
      const an = A.analyzeWord(w).filter((a) => a.kind === "lex").slice(0, 24); if (!an.length) return;
      const roots = new Set(), done = new Set();
      an.forEach((a) => {
        if (done.has(a.entry.id)) return; done.add(a.entry.id);
        const g = X.words(L.glossOf(a.entry)), m = R.meaning(a.entry), hs = m ? hk(m.all.slice(0, 2).join(" ")) : [];
        const e1 = g.length ? g.filter((x) => en.has(x)).length / g.length : 0, h1 = hs.length ? hs.filter((x) => hw.has(x)).length / Math.min(hs.length, hk(m.hi).length || 1) : 0;
        const hit = Math.min(1, Math.max(e1, h1)), r = "√" + L.loose(a.entry.a);
        add(k, a.entry.id, hit); add(r, a.entry.id, hit); roots.add(r);
      });
      W.get(k).n++; roots.forEach((r) => { W.get(r).n++; });
    });
  });
  const out = {};
  W.forEach((r, k) => {
    if (r.m.size < 2) return;
    const row = [...r.m].filter(([, h]) => h >= 0.5).map(([id, h]) => [id, Math.round(10 * Math.min(7, (k[0] === "√" ? 5 : 8) * Math.log2(1 + h) * (h / r.n))) / 10]).filter(([, b]) => b >= 1).sort((a, b) => b[1] - a[1]).slice(0, 4);
    if (row.length && row[0][1] > 0) out[k] = row.map(([id, b]) => id + ":" + b).join(",");
  });
  c.APATANI_AP_ATTEST = saved;
  return out;
}
const HSMALL = new Set("है हैं हो हूँ था थी थे का के की को से में पर ने और या कि यह वह एक तो भी ही नहीं मत जा कर ले दे रह".split(" "));
module.exports = { build, buildHindi, buildApatani };

if (require.main === module) {
  const { load } = require("../tests/load.cjs"), { pairs } = require("../tests/corpus-eval.cjs");
  const c = load(), a = build(c, pairs(c));
  const f = path.join(__dirname, "..", "js", "data", "attest.js");
  fs.writeFileSync(f, "// Generated by tools/build_attest.cjs from the dictionaries' example sentences (DAL; Tanw Aguñ; Abraham 1985; Tanilogy).\n// English word -> Apatani roots that speakers use for it, with the bonus each gets.\nwindow.APATANI_ATTEST = " + JSON.stringify(a) + ";\n");
  const ex = new Map(c.APATANI_HI_EXAMPLES.split("\n").map((l) => l.split("\t"))), h = buildHindi(c, pairs(c), (p) => ex.get(p.id.replace(/\s+/g, "_")));
  const g = path.join(__dirname, "..", "js", "data", "hi_attest.js");
  fs.writeFileSync(g, "// Generated by tools/build_attest.cjs: Hindi word|part of speech -> Apatani roots that speakers use for it (see js/data/attest.js).\nwindow.APATANI_HI_ATTEST = " + JSON.stringify(h) + ";\n");
  const q = path.join(__dirname, "..", "js", "data", "ap_attest.js"), t = buildApatani(c, pairs(c), (p) => ex.get(p.id.replace(/\s+/g, "_")));
  fs.writeFileSync(q, "// Generated by tools/build_attest.cjs: Apatani word (or √root) -> dictionary entries whose meaning the translations of the example sentences confirm.\nwindow.APATANI_AP_ATTEST = " + JSON.stringify(t) + ";\n");
  console.log(Object.keys(t).length + " Apatani words, " + fs.statSync(q).size + " bytes");
  console.log(Object.keys(h).length + " Hindi words, " + fs.statSync(g).size + " bytes");
  console.log(Object.keys(a).length + " words, " + fs.statSync(f).size + " bytes");
}
