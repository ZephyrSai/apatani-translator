// Hindi word forms, shared by both Hindi directions (js/core/hi2ap.js, js/core/ap2hi.js).
//   ApataniHindi.key(word)        spelling-insensitive key: बाज़ार = बाजार, गये = गए, हिन्दी = हिंदी, हाँ = हां
//   ApataniHindi.forms(word)      every reading of a written word: [{lx, f, g, n, p, obl}]
//   ApataniHindi.phrase(keys, i)  the longest dictionary phrase starting at a word (धान का खेत)
//   ApataniHindi.written()        every form as it is written: key -> word
//   ApataniHindi.noun/adj/conj    written forms for a sentence: noun(lx, {n, obl}), conj(stem, form, agreement)
// Words: js/data/hi_vocab.js (everyday words, by hand) and js/data/hi_gloss.js (every dictionary meaning
// in Hindi, loaded only when Hindi is used).
(function (root) {
  "use strict";

  // ------------------------------------------------------------------ spelling key
  function key(s) {
    s = String(s || "").normalize("NFD").replace(/[\u093C\u200B-\u200D\uFEFF\u0903]/g, "");
    s = s.replace(/\u0901/g, "\u0902").replace(/ॉ/g, "ा").replace(/ऑ/g, "आ").replace(/ॅ/g, "े");
    s = s.replace(/ङ्(?=[क-घ])|ञ्(?=[च-झ])|ण्(?=[ट-ढ])|न्(?=[त-ध])|म्(?=[प-भ])/g, "ं");
    s = s.replace(/([\u0900-\u097F])ये(?=$|[ंग\s-])/g, "$1ए").replace(/([\u0900-\u097F])यी(?=$|[ं\s-])/g, "$1ई").replace(/ियो(?=$|[\s-])/g, "िओ");
    return s.trim();
  }
  /** Key without the ending, so that phrases match in any agreement: धान के खेतों = धान का खेत. */
  function stemKey(w) {
    const k = key(w);
    const m = k.replace(/(?:ियों|ियां|ियो|ुओं|ुएं|ाओं|ाएं|ओं|एं|ओ|ों|ें|ो|ा|े|ी|ि|ए|ई|आ)$/, "");
    return m || k;
  }
  const isDeva = (w) => /[\u0900-\u097F]/.test(w);

  // ------------------------------------------------------------------ nouns and adjectives
  const LAST = (w) => { const p = w.split(" "); return [p.slice(0, -1).join(" "), p[p.length - 1]]; };
  /** Oblique/plural of the words before the head in a phrase: धान का खेत -> धान के खेत(ों), बड़ी बहन stays. */
  function modForm(words, g, n, obl) {
    if (!words) return "";
    return words.split(" ").map((w) => {
      if (/^(?:का|वाला)$/.test(w)) return w.slice(0, -1) + (g === "f" ? "ी" : (n === "pl" || obl) ? "े" : "ा");
      if (ADJ_A.has(key(w))) return adj(w, g, n, obl);
      return w;
    }).join(" ") + " ";
  }
  const ADJ_A = new Set(); // keys of -ā adjectives that agree

  /** Written form of a noun: o = { n: "sg"|"pl", obl } */
  function noun(lx, o) {
    const n = (o && o.n) || "sg", obl = !!(o && o.obl);
    const [mods, w] = LAST(lx.hi), g = lx.g || "m";
    const pre = modForm(mods, g, lx.pl ? "pl" : n, obl);
    return pre + nounWord(w, g, lx.mi, lx.pl, n, obl);
  }
  function nounWord(w, g, mi, pl, n, obl) {
    if (g === "f") {
      if (n === "sg" && !pl) return w;
      if (pl && !obl) return w;
      if (/िया(?:ँ|ं)$/.test(w)) return obl ? w.replace(/िया(?:ँ|ं)$/, "ियों") : w;
      if (/ी$/.test(w)) return w.slice(0, -1) + (obl ? "ियों" : "ियाँ");
      if (/ि$/.test(w)) return w + (obl ? "यों" : "याँ");
      if (/ई$/.test(w)) return w.slice(0, -1) + (obl ? "इयों" : "इयाँ");
      if (/िया$/.test(w)) return w.slice(0, -1) + (obl ? "ों" : "ाँ");
      if (/ू$/.test(w)) return w.slice(0, -1) + (obl ? "ुओं" : "ुएँ");
      if (/[ाोौे]$|[अ-औ]$/.test(w)) return w + (obl ? "ओं" : "एँ");
      if (/ें$/.test(w)) return obl ? w.replace(/ें$/, "ों") : w;
      return w + (obl ? "ों" : "ें");
    }
    if (n === "sg" && !obl && !pl) return w;
    if (pl) { // लोग, आँसू, बाल: already plural
      if (!obl) return w;
      if (/े$/.test(w)) return w.slice(0, -1) + "ों";
      if (/ू$/.test(w)) return w.slice(0, -1) + "ुओं";
      if (/ी$/.test(w)) return w.slice(0, -1) + "ियों";
      if (/ए$/.test(w)) return w.slice(0, -1) + "ओं";
      return /[ा]$/.test(w) ? w + "ओं" : w + "ों";
    }
    if (!mi && /(?:ाँ|आँ)$/.test(w)) return w.replace(/(?:ाँ|आँ)$/, (m) => (m[0] === "आ" ? (obl && n === "pl" ? "ओं" : "एँ") : (obl && n === "pl" ? "ाओं" : "ाएँ")));
    if (!mi && /या$/.test(w)) return w.slice(0, -2) + (obl && n === "pl" ? "यों" : "ये");
    if (!mi && /ा$/.test(w)) return w.slice(0, -1) + (obl && n === "pl" ? "ों" : "े");
    if (!mi && /आ$/.test(w)) return w.slice(0, -1) + (obl && n === "pl" ? "ओं" : "ए");
    if (!(obl && n === "pl")) return w;
    if (/ी$/.test(w)) return w.slice(0, -1) + "ियों";
    if (/ि$/.test(w)) return w + "यों";
    if (/ई$/.test(w)) return w.slice(0, -1) + "इयों";
    if (/ू$/.test(w)) return w.slice(0, -1) + "ुओं";
    if (/[ाोौेु]$|[अ-औ]$/.test(w)) return w + "ओं";
    return w + "ों";
  }
  /** Adjective agreement: बड़ा, बड़े, बड़ी. Words that do not end in -ā do not change. */
  function adj(w, g, n, obl) {
    const [mods, h] = LAST(w), pre = mods ? mods + " " : "";
    if (/(?:ाँ|याँ)$/.test(h)) return pre + (g === "f" ? h.replace(/ाँ$/, "ीं") : n === "pl" || obl ? h.replace(/ाँ$/, "ें") : h);
    if (/या$/.test(h)) return pre + (g === "f" ? h.slice(0, -2) + "यी" : n === "pl" || obl ? h.slice(0, -2) + "ये" : h).replace(/नयी$/, "नई").replace(/नये$/, "नए");
    if (/आ$/.test(h)) return pre + h.slice(0, -1) + (g === "f" ? "ई" : n === "pl" || obl ? "ए" : "आ");
    if (/ा$/.test(h)) return pre + h.slice(0, -1) + (g === "f" ? "ी" : n === "pl" || obl ? "े" : "ा");
    return w;
  }

  // ------------------------------------------------------------------ verbs
  const PERF = { "कर": ["किया", "किए", "की", "कीं"], "जा": ["गया", "गए", "गई", "गईं"], "ले": ["लिया", "लिए", "ली", "लीं"], "दे": ["दिया", "दिए", "दी", "दीं"], "हो": ["हुआ", "हुए", "हुई", "हुईं"] };
  const SUBJ = { "ले": ["लूँ", "ले", "लें", "लो"], "दे": ["दूँ", "दे", "दें", "दो"], "हो": ["हूँ", "हो", "हों", "हो"] };
  const POLITE = { "कर": "कीजिए", "ले": "लीजिए", "दे": "दीजिए", "पी": "पीजिए", "हो": "होइए" };
  /** [m.sg, m.pl, f.sg, f.pl] */
  function perf(st) {
    if (PERF[st]) return PERF[st];
    if (/ी$/.test(st)) { const b = st.slice(0, -1); return [b + "िया", b + "िए", st, st + "ं"]; }
    if (/ू$/.test(st)) { const b = st.slice(0, -1); return [b + "ुआ", b + "ुए", b + "ुई", b + "ुईं"]; }
    if (/[ाोे]$|[अ-औ]$/.test(st)) return [st + "या", st + "ए", st + "ई", st + "ईं"];
    return [st + "ा", st + "े", st + "ी", st + "ीं"];
  }
  /** [1sg, 2sg/3sg, 1pl/3pl, तुम] */
  function subj(st) {
    if (SUBJ[st]) return SUBJ[st];
    if (/ी$/.test(st)) { const b = st.slice(0, -1); return [b + "िऊँ", b + "िए", b + "िएँ", b + "ियो"]; }
    if (/ू$/.test(st)) { const b = st.slice(0, -1); return [b + "ुऊँ", b + "ुए", b + "ुएँ", b + "ुओ"]; }
    if (/[ाोे]$|[अ-औ]$/.test(st)) return [st + "ऊँ", st + "ए", st + "एँ", st + "ओ"];
    return [st + "ूँ", st + "े", st + "ें", st + "ो"];
  }
  function polite(st) { return POLITE[st] || (/[ाोे]$|[अ-औ]$/.test(st) ? st + "इए" : /ी$/.test(st) ? st.slice(0, -1) + "िए" : /ू$/.test(st) ? st.slice(0, -1) + "ुइए" : st + "िए"); }
  const GN = (g, n) => (g === "f" ? (n === "pl" ? 3 : 2) : n === "pl" ? 1 : 0);
  const TA = ["ता", "ते", "ती", "ती"], NA = ["ना", "ने", "नी", "नी"], RAHA = ["रहा", "रहे", "रही", "रही"], GA = ["गा", "गे", "गी", "गी"], THA = ["था", "थे", "थी", "थीं"];
  /** p: "1sg" "2pl" … ; तुम takes plural verb endings with हो. */
  const hai = (p) => ({ "1sg": "हूँ", "2sg": "हो", "2pl": "हो", "1pl": "हैं", "3pl": "हैं" }[p] || "है");
  const PN = (p) => (/^1sg/.test(p) ? 0 : /^2/.test(p) ? 3 : /pl$/.test(p) ? 2 : 1);
  function conj(st, f, a) {
    a = a || {}; const g = a.g || "m", p = a.p || "3sg", n = a.n || (/pl$/.test(p) || /^2/.test(p) ? "pl" : "sg"), i = GN(g, n);
    const pre = LAST(st), head = pre[1], lead = pre[0] ? pre[0] + " " : "";
    const w = {
      stem: () => head, inf: () => head + "ना", infObl: () => head + "ने", impf: () => head + TA[i], perf: () => perf(head)[i],
      subj: () => subj(head)[PN(p)], fut: () => (head === "हो" ? { 0: "हूँ", 1: "हो", 2: "हों", 3: "हो" }[PN(p)] : subj(head)[PN(p)]).replace(/एँ$/, "एँ") + GA[i],
      imp: () => subj(head)[3], polite: () => polite(head), kar: () => head + (head === "कर" ? "के" : "कर")
    }[f]();
    return lead + w;
  }
  const be = { hai, tha: (g, n) => THA[GN(g, n)], raha: (g, n) => RAHA[GN(g, n)], ga: (g, n) => GA[GN(g, n)], na: (g, n) => NA[GN(g, n)] };

  // ------------------------------------------------------------------ lexicon
  // Lexeme: { hi, pos: n|a|v|d|x, g, mi, pl, vt: vi|vt|vd, en: [English keys], gl: [{ k: "gloss|pos", r }], hand }
  let LEX = null, SURF = null, FORM = null, MWE = null, CONJ = null, BYHI = null, glossLoaded = false;

  function build() {
    LEX = []; BYHI = new Map(); glossLoaded = !!root.APATANI_HI_GLOSS;
    const add = (o) => {
      const k = o.pos + "|" + key(o.hi);
      const old = BYHI.get(k);
      if (old) {
        if (old.keep) return old;
        if (o.gl) (old.gl = old.gl || []).push(...o.gl);
        if (o.hand && old.hand) return old;
        if (o.en) o.en.forEach((e) => { if (!old.en.includes(e)) old.en.push(e); });
        if (o.vt && old.vt !== o.vt) old.vt2 = o.vt;
        return old;
      }
      o.en = o.en || []; LEX.push(o); BYHI.set(k, o); return o;
    };
    const V = root.APATANI_HI_VOCAB || {};
    for (const tag0 in V) {
      const tag = tag0.replace("_en", ""), loan = tag !== tag0;
      V[tag0].split(/;|\n/).map((s) => s.trim()).filter(Boolean).forEach((row) => {
        const i = row.indexOf("="); if (i < 0) return;
        const en = row.slice(i + 1).split(",").map((s) => s.trim()).filter(Boolean);
        row.slice(0, i).split("/").forEach((hi) => {
          const o = { hi: hi.trim().normalize("NFC"), en: en.slice(), hand: true, keep: !en.length }; if (loan) o.loan = true;
          if (/^(?:m|mi|mp|f|fp)$/.test(tag)) Object.assign(o, { pos: "n", g: tag[0], mi: tag === "mi", pl: tag[1] === "p" });
          else if (tag[0] === "v") Object.assign(o, { pos: "v", vt: tag });
          else o.pos = tag;
          add(o);
        });
      });
    }
    // every dictionary meaning in Hindi: "gloss|pos<TAB>Hindi, Hindi<TAB>tag"
    const GL = root.APATANI_HI_GLOSS;
    if (GL) {
      const POS = { m: "n", f: "n", mp: "n", fp: "n", a: "a", v: "v", d: "d", x: "x" };
      GL.split("\n").forEach((line) => {
        const [k, his, tag] = line.split("\t");
        if (!his || his === "-") return;
        his.split(", ").forEach((hi, r) => {
          const pos = POS[tag] || "x";
          if (pos === "v" && !/ना$/.test(hi)) return;
          const g = pos === "n" ? (r === 0 ? tag[0] : /(?:ी|ट|त|िया|ई)$/.test(hi) ? "f" : "m") : undefined;
          add({ hi, pos, g, mi: false, pl: r === 0 && tag[1] === "p", vt: undefined, gl: [{ k, r }], guess: r > 0 });
        });
      });
    }
    LEX.forEach((lx) => { if (lx.pos === "a" && /ा$|आ$/.test(lx.hi) && !lx.hi.includes(" ")) ADJ_A.add(key(lx.hi)); });
    index();
  }

  function index() {
    FORM = new Map(); MWE = new Map(); CONJ = new Map(); SURF = new Map();
    const put = (w, o) => { const k = key(w); let l = FORM.get(k); if (!l) { FORM.set(k, (l = [])); SURF.set(k, w); } l.push(o); };
    LEX.forEach((lx) => {
      const ws = lx.hi.split(" ");
      if (lx.pos === "v") {
        const st = lx.st = lx.hi.replace(/ना$/, "");
        const last = ws[ws.length - 1].replace(/ना$/, "");
        lx.stem = last;
        if (ws.length > 1) {
          const k = key(last) + "|" + stemKey(ws[ws.length - 2]);
          let l = CONJ.get(k); if (!l) CONJ.set(k, (l = [])); l.push({ lx, w: ws.slice(0, -1).map(stemKey) });
          l.sort((a, b) => b.w.length - a.w.length || (b.lx.hand ? 1 : 0) - (a.lx.hand ? 1 : 0));
          return;
        }
        if (!st) return;
        const add = (w, f, x) => put(w, Object.assign({ lx, pos: "v", f }, x));
        add(st, "stem"); add(st + "कर", "kar"); add(st + "के", "kar");
        [["ना", 0], ["नी", 0], ["ने", 1]].forEach(([e, o]) => add(st + e, "inf", { obl: !!o }));
        ["ता", "ते", "ती", "तीं"].forEach((e, i) => add(st + e, "impf", { g: i > 1 ? "f" : "m", n: i === 1 ? "pl" : "sg" }));
        perf(st).forEach((w, i) => add(w, "perf", { g: i > 1 ? "f" : "m", n: i === 1 || i === 3 ? "pl" : "sg" }));
        const P = ["1sg", "3sg", "1pl", "2sg"];
        subj(st).forEach((w, i) => { add(w, i === 3 ? "imp" : "subj", { p: P[i] }); ["गा", "गे", "गी"].forEach((ga, gi) => { if ((i === 0 || i === 1) ? gi !== 1 : gi !== 0) add(w + ga, "fut", { p: P[i], g: gi === 2 ? "f" : "m" }); }); });
        if (st === "हो") { add("होऊँ", "subj", { p: "1sg" }); add("होऊँगा", "fut", { p: "1sg", g: "m" }); }
        const pol = polite(st); add(pol, "imp", { p: "2sg", pol: true }); add(pol + "गा", "imp", { p: "2sg", pol: true, fut: true });
        return;
      }
      if (ws.length > 1) {
        const k = stemKey(ws[0]); let l = MWE.get(k); if (!l) MWE.set(k, (l = [])); l.push({ lx, w: ws.map(stemKey) });
        return;
      }
      if (lx.pos === "n") {
        const seen = new Set();
        [["sg", false], ["sg", true], ["pl", false], ["pl", true]].forEach(([n, obl]) => { const w = nounWord(lx.hi, lx.g, lx.mi, lx.pl, n, obl); if (!seen.has(w)) { seen.add(w); put(w, { lx, pos: "n", n: lx.pl ? "pl" : n, obl, g: lx.g }); } });
      } else if (lx.pos === "a") {
        const seen = new Set();
        [["m", "sg", false], ["m", "pl", true], ["f", "sg", false]].forEach(([g, n, obl]) => { const w = adj(lx.hi, g, n, obl); if (!seen.has(w)) { seen.add(w); put(w, { lx, pos: "a", g, n }); } });
        put(lx.hi.replace(/(?:ा|आ)$/, (m) => (m === "आ" ? "ओं" : "ों")), { lx, pos: "a", n: "pl", nominal: true });
      } else put(lx.hi, { lx, pos: lx.pos });
    });
    MWE.forEach((l) => l.sort((a, b) => b.w.length - a.w.length || (b.lx.hand ? 1 : 0) - (a.lx.hand ? 1 : 0)));
  }
  function ready() { if (!LEX || (!glossLoaded && root.APATANI_HI_GLOSS)) build(); }

  /** A verb met in a text that the lists do not have ("चमचमाएगा"): kept as a Hindi verb, with all its forms. */
  function addVerb(inf) { ready(); const k = "v|" + key(inf); if (BYHI.has(k)) return; const o = { hi: inf, pos: "v", en: [], met: true }; LEX.push(o); BYHI.set(k, o); index(); }
  const forms = (w) => { ready(); return FORM.get(key(w)) || []; };
  /** Longest phrase of the lexicon at position i of a list of written words. */
  function phrase(words, i, end) {
    ready();
    const l = MWE.get(stemKey(words[i] || ""));
    if (!l) return null;
    for (const m of l) {
      if (i + m.w.length > (end == null ? words.length : end)) continue;
      if (m.w.every((w, k) => stemKey(words[i + k]) === w)) return { lx: m.lx, len: m.w.length };
    }
    return null;
  }
  /** Verb made of a word + a light verb: conjunct(["काम"], "कर") -> the lexeme "काम करना" and how many words it takes. */
  function conjunct(before, stem) {
    ready();
    if (!before.length) return null;
    const l = CONJ.get(key(stem) + "|" + stemKey(before[before.length - 1]));
    if (!l) return null;
    for (const m of l) if (m.w.length <= before.length && m.w.every((w, k) => stemKey(before[before.length - m.w.length + k]) === w)) return { lx: m.lx, len: m.w.length };
    return null;
  }
  const find = (hi, pos) => { ready(); return BYHI.get(pos + "|" + key(hi)) || null; };

  // ------------------------------------------------------------------ numbers
  const N100 = ("शून्य एक दो तीन चार पाँच छह/छः/छे/छ सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह/पन्द्रह सोलह सत्रह अठारह/अट्ठारह उन्नीस बीस इक्कीस बाईस/बाइस तेईस/तेइस चौबीस पच्चीस छब्बीस सत्ताईस/सत्ताइस अट्ठाईस/अठाईस उनतीस/उन्तीस तीस " +
    "इकतीस/इकत्तीस बत्तीस तैंतीस/तेंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस/उन्तालीस चालीस इकतालीस बयालीस/बयालिस तैंतालीस/तेतालीस चौवालीस/चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास/उन्चास पचास " +
    "इक्यावन बावन तिरपन/तिरेपन चौवन/चौअन पचपन छप्पन सत्तावन अट्ठावन/अठावन उनसठ साठ इकसठ बासठ तिरसठ/तिरेसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर " +
    "इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उनासी/उन्यासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी/सतासी अट्ठासी/अठासी नवासी नब्बे " +
    "इक्यानवे/इक्यानबे बानवे/बानबे तिरानवे/तिरानबे चौरानवे/चौरानबे पचानवे/पंचानबे छियानवे/छियानबे सत्तानवे/सत्तानबे अट्ठानवे/अट्ठानबे निन्यानवे/निन्यानबे सौ").split(" ");
  const NUM = new Map();
  N100.forEach((w, i) => w.split("/").forEach((x) => NUM.set(key(x), i)));
  const ORD = new Map([["पहला", 1], ["दूसरा", 2], ["तीसरा", 3], ["चौथा", 4], ["पाँचवाँ", 5], ["छठा", 6], ["सातवाँ", 7], ["आठवाँ", 8], ["नौवाँ", 9], ["दसवाँ", 10]].flatMap(([w, n]) => ["m", "f"].flatMap((g) => ["sg", "pl"].map((x) => [key(adj(w, g, x)), n]))));
  const digits = (w) => { const d = String(w).replace(/[०-९]/g, (c) => "०१२३४५६७८९".indexOf(c)).replace(/,/g, ""); return /^\d+$/.test(d) ? +d : null; };
  /** Number starting at words[i]: { value, len } */
  function number(words, i, end) {
    let total = 0, cur = 0, j = i, any = false;
    for (; j < end; j++) {
      const k = key(words[j]);
      const d = digits(words[j]);
      if (d != null) { if (any) break; cur += d; any = true; continue; }
      if (k === "सौ") { cur = (cur || 1) * 100; any = true; continue; }
      if (k === key("हज़ार")) { total += (cur || 1) * 1000; cur = 0; any = true; continue; }
      if (k === "लाख") { total += (cur || 1) * 100000; cur = 0; any = true; continue; }
      const v = NUM.get(k);
      if (v == null || (any && cur % 100 !== 0)) break;
      cur += v; any = true;
    }
    return any ? { value: total + cur, len: j - i } : null;
  }
  const numWord = (n) => (n >= 0 && n <= 100 ? N100[n].split("/")[0] : n < 1000 ? (n % 100 ? N100[Math.floor(n / 100)].split("/")[0] + " सौ " + N100[n % 100].split("/")[0] : N100[n / 100].split("/")[0] + " सौ") : n < 100000 ? (numWord(Math.floor(n / 1000)) + " हज़ार" + (n % 1000 ? " " + numWord(n % 1000) : "")) : String(n));
  const ordWord = (n, g, x, obl) => { const w = ["", "पहला", "दूसरा", "तीसरा", "चौथा", "पाँचवाँ", "छठा"][n] || (n <= 100 ? N100[n].split("/")[0] + "वाँ" : null); return w ? adj(w, g, x, obl) : n + "वाँ"; };

  // ------------------------------------------------------------------ names in the dictionaries' sentences
  const NAMES = "टापू=Tapu कागो=Kago तागे=Tage तारा=Tara यामी=Yami तासेर=Taser तास्सेर=Tasser कान्या=Kanya दुमी=Dumi याल्यो=Yalyo कन्नो=Kanno तायुंग=Tayung ताद्दे=Tadde ओबिंग=Obing ओपी=Opi सुलू=Sulu हागे=Hage तामो=Tamo लोदेर=Loder उंका=Unka ताकी=Taki तारी=Tari आन्या=Anya आन्यो=Anyo रीचो=Richo मनु=Manu ताल्लो=Tallo रोपो=Ropo ओमो=Omo पुसांग=Pussang आम्पी=Ampi रिन्यो=Rinyo वादो=Wado यासिंग=Yasing सीरा=Sira गाम्बो=Gambo ताना=Tana दुयू=Duyu नानी=Nani हीबू=Hibu मीची=Michi पुन्यो=Punyo दानी=Dani आपा=Apa तातू=Tatu तामा=Tama कोज=Koj ज़ीरो=Ziro जीरो=Ziro ईटानगर=Itanagar इटानगर=Itanagar हापोली=Hapoli हांग=Hong होंग=Hong हारी=Hari बुल्ला=Bulla हिजा=Hija दुत्ता=Dutta मुदांग=Mudang दापोरिजो=Daporijo नाहरलागुन=Naharlagun तवांग=Tawang पासीघाट=Pasighat लिकाबाली=Likabali तानी=Tani म्योको=Myoko मुरुंग=Murun द्री=Dree सुबू=Subu अरुणाचल=Arunachal दिल्ली=Delhi असम=Assam गुवाहाटी=Guwahati भारत=India चीन=China लंदन=London तातुंग=Tatung लाम्पुंग=Lampung तापा=Tapa यामा=Yama ताबोम=Tabom तागो=Tago लोदर=Loder सुंका=Sunka मानू=Manu बाचिन=Bachin कानो=Kano याम्पी=Yampi ओम्मो=Ommo ताम=Tam लालिंग=Laling सादेर=Sader ताबिन=Tabin आंगा=Anga यादी=Yadi नागो=Nago चोबिंग=Chobing चोबिन=Chobin नोबिन=Nobin दापो=Dapo तारुन=Tarun तापी=Tapi मिरी=Miri यालू=Yalu आंकू=Aku आक्कू=Akku तालो=Talo ताका=Taka ऐश्वर्या=Aishwarya ताचो=Tacho पुन्यान=Punyan तायो=Tayo पुस्सांग=Pussang नान्या=Nanya मोपे=Mope रांका=Ranka याबो=Yabo हिंदा=Hinda याना=Yana ओबिन=Obin कोजिंग=Kojing ताचांग=Tachang राम्बो=Rambo आन्खा=Ankha चातुंग=Chatung तप्यो=Tapyo याम=Yam इपुन=Ipun तारू=Taru यान्या=Yanya लेई=Lei केहा=Keha न्यीमे=Nyime सुंकु=Sunku काजी=Kaji दिनसुंग=Dinsung दिसुंग=Disung कारी=Kari नीजी=Niji पूसी=Pusi ओपो=Opo पोपी=Popi सारमिन=Sarmin फेरो=Fero पुन्यांग=Punyang सीकी=Siki तुबिन=Tubin राम=Ram लक्ष्मण=Lakshman ताकू=Taku रुजा=Ruja नीरी=Niri सुकुन=Sukun जाल्यांग=Jalyang यांका=Yanka आखा=Akha ताबिंग=Tabing तालू=Talu पेनी=Peni ईप्यो=Ipyo आकी=Aki पोगो=Pogo गुमतो=Gumto तोम=Tom आयू=Ayu यमुना=Yamuna सुष्मिता=Sushmita काम्पु=Kampu जायोम=Jayom रिन्या=Rinya केनजोम=Kenjom सुन्या=Sunya तागिया=Tagia यामांग=Yamang तास्सो=Tasso लादी=Ladi याआपा=Yaapa नाकु=Naku बामिन=Bamin गांधी=Gandhi आबुल्या=Abulya तिनाली=Tinali सुबनसिरी=Subansiri मुंबई=Mumbai शिलांग=Shillong पाकिस्तान=Pakistan कश्मीर=Kashmir तिब्बत=Tibet अमेरिका=America जापान=Japan नेपाल=Nepal बांग्लादेश=Bangladesh म्यांमार=Myanmar मणिपुर=Manipur नागालैंड=Nagaland मेघालय=Meghalaya मिज़ोरम=Mizoram त्रिपुरा=Tripura सिक्किम=Sikkim कोलकाता=Kolkata दोईमुख=Doimukh";
  const PLACE = new Set("Ziro Itanagar Hapoli Hong Hari Bulla Hija Dutta Mudang Daporijo Naharlagun Tawang Pasighat Likabali Arunachal Delhi Assam Guwahati India China London Abulya Tinali Subansiri Mumbai Shillong Pakistan Kashmir Tibet America Japan Nepal Bangladesh Myanmar Manipur Nagaland Meghalaya Mizoram Tripura Sikkim Kolkata Doimukh".split(" "));
  const NAME = new Map(NAMES.split(" ").map((s) => { const [h, l] = s.split("="); return [key(h), { hi: h, la: l, place: PLACE.has(l) }]; }));
  const NAME_LA = new Map([...NAME.values()].reverse().map((v) => [v.la.toLowerCase(), v.hi]));

  // ------------------------------------------------------------------ Latin letters -> Devanagari (names, Apatani loans)
  function toDeva(w) {
    const known = NAME_LA.get(String(w).toLowerCase()); if (known) return known;
    if (/^[\d:.,]+$/.test(w)) return String(w);
    // Apatani spelling: w and v between consonants are the vowels ɨ and ə
    w = String(w).normalize("NFD").replace(/[\u0300-\u0304\u030C]/g, "").normalize("NFC").replace(/([^aeiouAEIOU\s-])w(?![aeiou])/g, "$1i").replace(/([^aeiouAEIOU\s-])v(?![aeiou])/g, "$1a");
    let s = String(w).toLowerCase().normalize("NFD").replace(/[\u0300\u0301\u0302\u0304\u030C'’]/g, "").normalize("NFC");
    const C = { kh: "ख", gh: "घ", ch: "च", chh: "छ", jh: "झ", th: "थ", dh: "ध", ph: "फ", bh: "भ", sh: "श", ny: "न्य", ng: "ंग", ly: "ल्य", k: "क", g: "ग", c: "च", j: "ज", t: "त", d: "द", n: "न", p: "प", b: "ब", m: "म", y: "य", r: "र", l: "ल", v: "व", w: "व", s: "स", h: "ह", z: "ज़", f: "फ़", x: "ख", q: "ंग", "ñ": "ं" };
    const V = { aa: ["आ", "ा"], ii: ["ई", "ी"], ee: ["ई", "ी"], oo: ["ऊ", "ू"], uu: ["ऊ", "ू"], ai: ["ऐ", "ै"], au: ["औ", "ौ"], a: ["आ", "ा"], i: ["इ", "ि"], u: ["उ", "ु"], e: ["ए", "े"], o: ["ओ", "ो"] };
    let out = "", cons = false;
    while (s) {
      const v = [2, 1].map((n) => s.slice(0, n)).find((x) => V[x]);
      if (v) { const last = !s.slice(v.length); out += V[v][cons ? 1 : 0].replace(/^ि$/, last ? "ी" : "ि").replace(/^ु$/, last ? "ू" : "ु").replace(/^इ$/, last ? "ई" : "इ"); s = s.slice(v.length); cons = false; continue; }
      const c = [3, 2, 1].map((n) => s.slice(0, n)).find((x) => C[x]);
      if (c) { if (cons && !/^ं/.test(C[c]) && !/ं$/.test(out)) out += "्"; out += C[c]; s = s.slice(c.length); cons = C[c] !== "ं"; continue; }
      s = s.slice(1);
    }
    return out;
  }

  root.ApataniHindi = {
    key, stemKey, isDeva, noun, adj, conj, be, perf, subj, forms, addVerb, phrase, conjunct, find, number, numWord, ordWord, ORD, NUM, digits, NAME, NAME_LA, toDeva,
    lexemes: () => { ready(); return LEX; }, written: () => { ready(); return SURF; }, reload: () => { LEX = null; }, hasGloss: () => !!root.APATANI_HI_GLOSS
  };
})(typeof window !== "undefined" ? window : globalThis);
