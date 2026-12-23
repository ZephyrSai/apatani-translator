// Hindi -> Apatani, directly: no English step, no download, no network.
//
// Hindi and Apatani put a sentence together in much the same way (subject, time, place, object, verb;
// little words after the noun; participles chained before the last verb), so a Hindi sentence is read into
// the same clause structure that js/core/en2ap.js uses and the same generator writes the Apatani.
//   words   js/core/hindi.js  (forms, spelling variants) + js/data/hi_vocab.js, hi_gloss.js, hi_examples.js
//   verbs   verbComplex()     जा रहा हूँ, खा लिया था, करना पड़ेगा, जाने लगा, मत जाओ …
//   phrases chunks()          noun phrases with ने, को, से, में, के लिए, के साथ …; time words; questions
//   roles   build()           who does what: मुझे भूख लगी है -> I am hungry; मेरे पास घर है -> I have a house
// A word that neither dictionary has stays in Hindi (source "hindi").
(function (root) {
  "use strict";
  const H = root.ApataniHindi, E = root.ApataniEn2Ap, K = E.core, L = root.ApataniLex, G = root.APATANI_GRAMMAR, FW = G.functionWords;
  const k = H.key, W = K.W, NP = (o) => K.makeNP(o || {});
  const set = (s) => new Set(s.trim().split(/\s+/).map(k));
  const table = (o) => { const m = new Map(); for (const v in o) o[v].trim().split(/\s*\/\s*/).forEach((w) => m.set(k(w), v)); return m; };

  // ------------------------------------------------------------------ closed classes
  const PR = new Map();
  const addPron = (p, nom, erg, dat, obl, gen, x) => {
    const put = (w, c) => w.split(" ").filter(Boolean).forEach((f) => { if (!PR.has(k(f))) PR.set(k(f), Object.assign({ p, c }, x)); });
    put(nom, "nom"); put(erg, "erg"); put(dat, "dat"); put(obl, "obl");
    gen.split(" ").filter(Boolean).forEach((g) => { put(g + "ा", "gen"); put(g + "े", "gen"); put(g + "ी", "gen"); });
  };
  addPron("1sg", "मैं मै", "मैंने मैने", "मुझे मुझको मेरेको मेको", "मुझ", "मेर");
  addPron("1pl", "हम", "हमने", "हमें हमे हमको", "हम", "हमार");
  addPron("2sg", "तुम तू", "तुमने तूने", "तुम्हें तुम्हे तुमको तुझे तुझको तेरेको", "तुझ", "तुम्हार तेर");
  addPron("2sg", "आप", "आपने", "आपको", "", "आपक");
  addPron("3sg", "वह वो", "उसने", "उसे उसको", "उस", "उसक", { far: true });
  addPron("3sg", "यह", "इसने", "इसे इसको", "इस", "इसक", { near: true });
  addPron("3pl", "वे", "उन्होंने उन्होने उनने", "उन्हें उन्हे उनको", "उन", "उनक", { far: true });
  addPron("3pl", "ये", "इन्होंने इन्होने इनने", "इन्हें इन्हे इनको", "इन", "इनक", { near: true });
  addPron("3sg", "कौन", "किसने किन्होंने", "किसे किसको किन्हें", "किस किन", "किसक किनक", { who: true });
  addPron("3sg", "जो", "जिसने जिन्होंने", "जिसे जिसको जिन्हें", "जिस जिन", "जिसक जिनक", { rel: true });
  [["यही", "यह"], ["वही", "वह"], ["इसी", "इस"], ["उसी", "उस"], ["इन्हीं", "इन"], ["उन्हीं", "उन"], ["हमीं", "हम"], ["तुम्हीं", "तुम"]].forEach(([a, b]) => PR.set(k(a), Object.assign({ only: true }, PR.get(k(b)))));
  ["अपना", "अपने", "अपनी"].forEach((w) => PR.set(k(w), { own: true, c: "gen" }));

  const NEG = set("नहीं नही न ना मत"), PART = set("ही भी तो जी"), KA = set("का के की");
  const HAI = new Map([["है", "3sg"], ["हैं", "3pl"], ["हूँ", "1sg"], ["हू", "1sg"], ["हुं", "1sg"], ["हो", "2sg"], ["हे", "3sg"]].map(([a, b]) => [k(a), b]));
  const THA = new Map([["था", "sg"], ["थे", "pl"], ["थी", "sg"], ["थीं", "pl"]].map(([a, b]) => [k(a), b]));
  const HOGA = new Map([["होगा", "3sg"], ["होगी", "3sg"], ["होंगे", "3pl"], ["होंगी", "3pl"], ["होगे", "2sg"], ["होओगे", "2sg"], ["हूँगा", "1sg"], ["हूँगी", "1sg"], ["होऊँगा", "1sg"], ["होऊँगी", "1sg"]].map(([a, b]) => [k(a), b]));
  const RAHA = set("रहा रहे रही रहीं"), CHAHIE = set("चाहिए चाहिएं");
  const LIGHT = set("ले दे जा पड़ बैठ उठ डाल रख आ निकल मार छोड़ चल पा");
  const PLACE = table({ here: "यहाँ/यहा/इधर/यहीं/यहाँ पर", there: "वहाँ/वहा/उधर/वहीं" });
  const VERY = set("बहुत काफ़ी बेहद इतना इतनी इतने खूब ज़्यादा अधिक थोड़ा और सबसे बिलकुल बिल्कुल कितना कितनी कितने");
  const MANY = set("बहुत कई अनेक ढेर काफ़ी ज़्यादा अधिक इतने इतना इतनी खूब"), ALL = set("सब सभी सारा सारे सारी पूरा पूरे पूरी समस्त"), SOME = set("कुछ थोड़ा थोड़ी थोड़े ज़रा कम");
  const EVERY = set("हर प्रत्येक हरेक");
  const POLITE = set("कृपया प्लीज़ प्लीज मेहरबानी");
  const ONLY = set("सिर्फ़ केवल");
  const WHO = { };
  const WH = table({ where: "कहाँ/किधर/कहा पर/कहाँ पर", when: "कब", why: "क्यों/क्यूँ/क्यू/क्यो/किसलिए/काहे", how: "कैसे", kaisa: "कैसा/कैसी", howmany: "कितना/कितने/कितनी" });
  const DAY = new Map("सोमवार मंगलवार बुधवार गुरुवार/बृहस्पतिवार/वीरवार शुक्रवार शनिवार रविवार/इतवार जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर/अक्तूबर नवंबर दिसंबर".split(" ").flatMap((s) => s.split("/").map((w) => [k(w), w])));
  const DAYEN = "monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december".split(" ");
  const dayEn = (w) => { const all = "सोमवार मंगलवार बुधवार गुरुवार/बृहस्पतिवार/वीरवार शुक्रवार शनिवार रविवार/इतवार जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर/अक्तूबर नवंबर दिसंबर".split(" "); return DAYEN[all.findIndex((s) => s.split("/").some((x) => k(x) === k(w)))]; };

  // what follows का/के/की (or मेरे, उसके …) and makes a postposition with it
  const REST = [["बारे में", "about"], ["बीच में", "middle"], ["चारों ओर", "loc"], ["चारों तरफ़", "loc"], ["वजह से", "because"], ["लिए", "for"], ["वास्ते", "for"], ["साथ", "with"], ["संग", "with"], ["पास", "near"], ["नज़दीक", "near"], ["बगल में", "near"], ["बाद", "after"], ["पहले", "beforeN"],
    ["नीचे", "under"], ["ऊपर", "above"], ["अंदर", "inside"], ["भीतर", "inside"], ["बाहर", "outside"], ["सामने", "front"], ["आगे", "front"], ["पीछे", "behind"], ["बीच", "middle"], ["तरफ़", "to"], ["ओर", "to"], ["बिना", "without"], ["बग़ैर", "without"], ["कारण", "because"], ["मारे", "because"], ["चलते", "because"],
    ["द्वारा", "by"], ["ज़रिए", "by"], ["तरह", "like"], ["जैसा", "like"], ["जैसे", "like"], ["जैसी", "like"], ["समान", "like"], ["यहाँ", "at"], ["किनारे", "near"], ["पार", "across"], ["दौरान", "in"], ["समय", "in"], ["वक़्त", "in"], ["अलावा", "except"], ["सिवा", "except"], ["बदले", "for"], ["मुक़ाबले", "than"], ["पीछे", "behind"]].map(([w, c]) => [w.split(" ").map(k), c]);
  // one-word postpositions and those that need no का
  const POST = [["में से", "from"], ["के द्वारा", "by"], ["से पहले", "beforeN"], ["से बाहर", "outside"], ["से ऊपर", "above"], ["से नीचे", "under"], ["से लेकर", "from"], ["ने", "erg"], ["को", "ko"], ["से", "se"], ["में", "in"], ["मे", "in"], ["पर", "on"], ["पे", "on"], ["तक", "until"], ["सहित", "with"], ["समेत", "with"], ["जैसा", "like"], ["जैसे", "like"], ["जैसी", "like"], ["बिना", "without"]].map(([w, c]) => [w.split(" ").map(k), c]);

  const HUMANKEYS = new Set("person people man men woman women boy girl child baby mother father parent parents brother sister son daughter friend teacher student doctor farmer aunt uncle wife husband grandmother grandfather king queen chief priest guest neighbour neighbor family police minister villager leader elder youth nurse driver soldier owner servant hunter enemy thief orphan ancestor grandson granddaughter nephew niece widow widower stranger worker labourer blacksmith tailor witness".split(" "));
  const PLACEKEYS = new Set("house home school market village town city field farm paddy field jungle forest hospital office temple church garden road path river mountain hill bridge room shop college country pond station airport granary kitchen verandah courtyard bazaar place".split(" "));
  const MOTION = new Set("go come return arrive reach walk run travel climb go out come out enter descend climb down move fly run away".split(" "));

  // ------------------------------------------------------------------ tokens
  const TYPO = new Map([["नही", "नहीं"], ["मै", "मैं"], ["यहा", "यहाँ"], ["वहा", "वहाँ"], ["क्यु", "क्यों"], ["क्यू", "क्यों"], ["हुँ", "हूँ"], ["हू", "हूँ"], ["हे", "है"], ["पानि", "पानी"], ["लड़कि", "लड़की"], ["रहि", "रही"], ["किताव", "किताब"], ["वोह", "वह"], ["चाहिये", "चाहिए"], ["सर्दियों", "जाड़े"], ["सर्दियाँ", "जाड़ा"]].map(([a, b]) => [k(a), b]));
  function tokens(text) {
    const T = [];
    const re = /[\u0900-\u0963\u0966-\u097F\u200C\u200DA-Za-z0-9'’]+(?:-[\u0900-\u0963\u0966-\u097FA-Za-z0-9]+)*|[,;:–—]|\d+/g;
    (text.match(re) || []).forEach((w) => {
      if (/^[,;:–—]$/.test(w)) { if (T.length) T[T.length - 1].brk = true; return; }
      const push = (x, o) => { const typo = x !== "ओर" && TYPO.get(k(x)); T.push(Object.assign({ text: x, w: typo || x, k: k(typo || x), brk: false }, o)); };
      if (/-/.test(w) && !H.forms(w).length) {
        const p = w.split("-");
        if (p.length === 2 && k(p[0]) === k(p[1])) { push(p[0], { redup: true, text: w }); return; }
        p.forEach((x, i) => push(x, i < p.length - 1 ? { hy: true } : null)); return;
      }
      push(w);
    });
    // "बच्चोंको", "घरमें": a postposition written together with its noun
    for (let i = 0; i < T.length; i++) {
      const t = T[i];
      if (!H.isDeva(t.w) || known(t)) continue;
      const m = t.w.match(/^(.{2,}?)(को|ने|से|में|का|की|के|पर)$/);
      if (m && (H.forms(m[1]).length || H.NAME.has(k(m[1])) || PR.has(k(m[1])) && PR.get(k(m[1])).c !== "gen")) { T.splice(i, 1, { text: m[1], w: m[1], k: k(m[1]), brk: false }, { text: m[2], w: m[2], k: k(m[2]), brk: t.brk }); }
    }
    T.forEach((t, i) => {
      if (known(t) || !H.isDeva(t.w)) return;
      const nx = T[i + 1], copula = nx && (HAI.has(nx.k) || THA.has(nx.k)), last = !nx || t.brk || CONJ.has(nx.k);
      const m = t.w.match(/^(.{2,}?)(?:(ाऊँगा|ाऊँगी|ाएगा|ाएगी|ाएँगे|ाएँगी|ाओगे|ाओगी)|(ूँगा|ूँगी|ेगा|ेगी|ेंगे|ेंगी|ोगे|ोगी)|(ता|ते|ती)|(कर)|(ाओ|ाइए)|(ने))$/);
      if (!m || !(m[2] || m[3] || m[4] && copula || m[5] || m[6] && last || m[7] && nx && (nx.k === k("के") || nx.k === k("वाला") || nx.k === k("वाले") || nx.k === k("वाली")))) return;
      H.addVerb(m[1] + (m[2] || m[6] ? "ा" : "") + "ना");
    });
    T.forEach((t) => { t.f = H.forms(t.w); if (/ॉ/.test(t.w) && MANY.has(t.k)) { t.k += "~"; t.f = t.f.filter((x) => x.pos === "n"); if (!t.f.length) t.f = [{ lx: H.find("कॉफ़ी", "n") || { hi: "कॉफ़ी", pos: "n", en: ["coffee"] }, pos: "n", n: "sg" }]; } });
    // an unknown word with an adjective's ending before a noun: सरकारी स्कूल, राष्ट्रीय दिवस
    T.forEach((t, n) => {
      const nx = T[n + 1];
      if (t.f.length || t.brk || !nx || known(t) || !H.isDeva(t.w) || !/(?:ी|ई|ीय|िक|दार|मय|हीन|पूर्ण|शील)$/.test(t.w)) return;
      if (nx.f.some((x) => x.pos === "n") || !known(nx) && H.isDeva(nx.w)) t.f = [{ lx: { hi: t.w, pos: "a", guess: true }, pos: "a" }];
    });
    return T;
  }
  const CLOSED = new Set([...PR.keys(), ...NEG, ...PART, ...KA, ...HAI.keys(), ...THA.keys(), ...HOGA.keys(), ...RAHA, ...CHAHIE, ...PLACE.keys(), ...VERY, ...MANY, ...ALL, ...SOME, ...EVERY, ...POLITE, ...ONLY, ...WH.keys(), ...DAY.keys(), ...set("किसी ने को से में पर तक बाद बारे वाला वाले वाली सा से सी ऐसा ऐसे ऐसी वैसा वैसे वैसी बिना वगैरह यूँ दोनों तीनों चारों क्या बजे")]);
  const known = (t) => CLOSED.has(t.k) || H.forms(t.w).length > 0 || H.NAME.has(t.k) || H.NUM.has(t.k) || H.ORD.has(t.k) || CONJ.has(t.k) || TIMEW.has(t.k);

  const CONJ = new Map([["और", "and"], ["तथा", "and"], ["एवं", "and"], ["या", "or"], ["लेकिन", "but"], ["मगर", "but"], ["परंतु", "but"], ["किंतु", "but"], ["पर", "but"], ["जबकि", "but"], ["क्योंकि", "because"], ["क्यूँकि", "because"], ["चूँकि", "since"], ["इसलिए", "so"], ["इसीलिए", "so"], ["तो", "to"], ["फिर", "then"], ["तब", "tab"], ["कि", "ki"], ["अगर", "if"], ["यदि", "if"], ["जब", "when"], ["ताकि", "purpose"], ["हालाँकि", "although"], ["वरना", "or"], ["वर्ना", "or"], ["जहाँ", "where"]].map(([a, b]) => [k(a), b]));
  const TIMEW = new Map([["आज", "today"], ["कल", "kal"], ["परसों", "parso"], ["अब", "now"], ["अभी", "now"], ["आजकल", "nowadays"], ["हमेशा", "always"], ["सदा", "always"], ["रोज़", "every day"], ["रोज़ाना", "every day"], ["प्रतिदिन", "every day"], ["सुबह", "morning"], ["सवेरे", "morning"], ["शाम", "evening"], ["रात", "night"], ["दोपहर", "afternoon"]].map(([a, b]) => [k(a), b]));
  const KW = (s) => s.split(" ").map(k);
  const at = (T, i, words, end) => i + words.length <= end && words.every((w, n) => T[i + n].k === w);

  // ------------------------------------------------------------------ words for the generator
  /** A Hindi word as a token of the clause structure. */
  function tok(lx, text, x) {
    const key0 = lx.en && lx.en[0] || (lx.gl && lx.gl[0] && headWord(lx.gl[0].k)) || "";
    return Object.assign({ text, n: key0 || k(text), lemma: key0 || k(text), hi: text, hiBase: lx.hi, lx, tags: new Set(["Noun"]), post: "", cap: false }, x);
  }
  const headWord = (gk) => { const g = gk.replace(/\|\w+$/, "").replace(/[,(].*$/, "").trim().split(" "); return /\|v$/.test(gk) ? g[0] : g[g.length - 1]; };
  function nameTok(t) {
    const n = H.NAME.get(t.k);
    return { text: n.la, n: n.la.toLowerCase(), lemma: n.la.toLowerCase(), hiName: n.hi, tags: new Set(["Noun", "ProperNoun", n.place ? "Place" : "Person"]), post: "", cap: true, _mid: true };
  }
  const latinTok = (t) => ({ text: t.text, n: t.text.toLowerCase(), lemma: t.text.toLowerCase(), tags: new Set(["Noun"]), post: "", cap: /^[A-Z]/.test(t.text) });
  const pick = (fs, pos) => { const c = fs.filter((f) => f.pos === pos); return c.sort((a, b) => (b.lx.hand ? 1 : 0) - (a.lx.hand ? 1 : 0) || (a.lx.guess ? 1 : 0) - (b.lx.guess ? 1 : 0))[0] || null; };
  const isHumanLx = (lx) => !!lx && ((lx.en || []).some((e) => HUMANKEYS.has(e)) || (lx.gl || []).some((g) => HUMANKEYS.has(headWord(g.k))));
  const isPlaceTok = (tk) => !!tk && (tk.tags.has("Place") || (tk.lx && (tk.lx.en || []).some((e) => PLACEKEYS.has(e))));
  const npHuman = (np) => !!np && (np.pron ? np.pron.c !== "it" : !!(np.head && np.head.tok && (np.head.tok.tags.has("Person") || isHumanLx(np.head.tok.lx))));

  // ------------------------------------------------------------------ dictionary lookup for Hindi words
  let BYGLOSS = null;
  function byGloss(gk) {
    if (!BYGLOSS) {
      BYGLOSS = new Map();
      L.entries.forEach((e) => {
        if (/^-|-$/.test(e.a)) return;
        const g = L.glossOf(e); if (!g) return;
        const p = ["n", "v", "adj", "adv"].includes(e.p) ? e.p : "o";
        [g + "|" + p, g + "|*"].forEach((x) => { let l = BYGLOSS.get(x); if (!l) BYGLOSS.set(x, (l = [])); l.push(e); });
      });
    }
    return BYGLOSS.get(gk) || BYGLOSS.get(gk.replace(/\|\w+$/, "|*")) || [];
  }
  const POSMAP = { n: "n", v: "v", a: "adj", d: "adv", x: null };
  /** Apatani entries whose meaning, in Hindi, is this word: the closest first. */
  function fromGloss(lx, pos, extra) {
    if (!lx.gl) return [];
    const want = POSMAP[pos];
    const out = new Map();
    lx.gl.forEach(({ k: gk, r }) => byGloss(gk).forEach((e) => {
      if (!!e.extra !== !!extra) return;
      const same = e.p === want || (want === "adj" && e.p === "v") || (want === "v" && e.p === "adj") || (want === "adv" && e.p === "adj");
      const full = String(e.e).split(/\s*[;|]\s*/)[0];
      let s = 10 - r * 2.5 + (same ? 4 : -4) - (e.src === "DAL" ? 1 : 0) + Math.log2(1 + (e.f || 0)) * 0.6 + (e.au ? 0.3 : 0);
      if (/\b(?:variety|kind|type|species|sort|breed) of\b|\bterm of (?:address|reference)\b|\bmythical\b|\britual\b|\bdeity\b/.test(full)) s -= 6;
      if (/\(|\besp\./.test(full)) s -= 1.5;
      s -= Math.max(0, gk.replace(/\|\w+$/, "").split(" ").length - 2) * 0.8;
      const old = out.get(e.a); if (!old || old.s < s) out.set(e.a, { e, s, r });
    }));
    return [...out.values()].sort((a, b) => b.s - a.s);
  }
  const isWord = (w) => w && !/^-|-$/.test(w.ap) && (w.src === "TA" || w.src === "DAL" || w.src === "grammar" || (w.src && /^x-/.test(w.src)));
  function look(t, pos, direct) {
    const w = look0(t, pos, direct), X = root.ApataniContext;
    if (!w || !w.choices || !X) return w;
    // the word shown is the first of its choices, and a meaning picked before in a sentence like this one wins
    const cx = K.context(), key = w.lemma || w.en, self = X.pickKey(key);
    const others = new Set(cx ? [...cx.words.keys()].filter((x) => x !== self) : []);
    const c = X.picked("en", key, w.choices, others);
    const at = String(w.root || w.ap).replace(/ mw$/, "");
    const now = c || w.choices.find((q) => q.a === at) || w.choices.find((q) => L.loose(q.a) === L.loose(at));
    if (!now) return w;
    const choices = [now].concat(w.choices.filter((q) => q !== now));
    if (!c || c.a === at) return Object.assign(w, { choices });
    const e = (L.ap(c.a) || []).find((x) => x.a === c.a && x.e === c.e) || {};
    return W(c.a + (pos === "v" && e.p === "n" ? " mw" : ""), w.en, c.src, w.role, c.e, { hi: true, lemma: w.lemma, enLemma: w.enLemma, au: e.au, ctx: "you chose it before", choices });
  }
  function look0(t, pos, direct) {
    const lx = t.lx || { hi: t.hi }, en = lx.en || [];
    const label = lx.hi || t.hi;
    const done = (w, x) => Object.assign(w, { en: label, hi: true }, x);
    const gl = (x) => {
      const c = fromGloss(lx, pos, x); if (!c.length || c[0].s < 4) return null;
      const e = c[0].e, verbFromNoun = pos === "v" && e.p !== "v" && e.p !== "adj";
      if (verbFromNoun && !/ करना$| होना$/.test(lx.hi)) return null;
      return W(verbFromNoun ? e.a + " mw" : e.a, label, e.src, { n: "noun", v: "verb", a: "adj", d: "adv" }[pos] || "", e.e, { hi: true, lemma: label, enLemma: en[0], au: e.au, inferred: verbFromNoun || undefined, choices: c.slice(0, 6).map((q) => ({ a: q.e.a, e: q.e.e, sense: q.e.e, src: q.e.src })) });
    };
    const viaEnglish = (x) => { for (const e of en) { const w = direct(e, x); if (isWord(w) && !(w.src === "grammar" && w.role === "")) return done(w); } return null; };
    const w = viaEnglish(false) || gl(false) || viaEnglish(true) || gl(true);
    // what speakers use for this Hindi word in the dictionaries' sentences (js/data/hi_attest.js)
    const seen = attested(lx, pos);
    // (not when the rest of the sentence already chose: कपड़े धोना ase, हाथ धोना yasw')
    if (w && seen && !w.ctx && w.src !== "grammar") {
      const b0 = seen.get(L.loose(w.root || w.ap)) || 0;
      let top = null; // a noun must mean this Hindi word itself, not something narrower (पौधा is not eñdi 'rice plant')
      const own = new Set((lx.gl || []).filter((g) => g.r <= 1).flatMap((g) => byGloss(g.k)).map((e) => L.loose(e.a)));
      candidates(lx, pos).forEach((c) => { if (pos === "n" && lx.gl && !own.has(L.loose(c.a))) return; const b = seen.get(L.loose(c.a)) || 0; if (b > (top ? top.b : 0)) top = { c, b }; });
      // "mwdó hu" (rain + fall) already holds the attested "hu": keep the whole expression
      const holds = top && L.loose(w.root || w.ap).split(" ").includes(L.loose(top.c.a));
      if (top && !holds && top.b - b0 >= ATT) { const e = top.c; return W(e.a, label, e.src, w.role, e.e, { hi: true, lemma: label, enLemma: en[0], au: e.au, inferred: false, seen: true, choices: w.choices }); }
    }
    return w;
  }
  const ATT = 3;
  function attested(lx, pos) {
    const v = root.APATANI_HI_ATTEST && root.APATANI_HI_ATTEST[k(lx.hi) + "|" + pos];
    return v ? new Map(v.split(",").map((x) => { const i = x.lastIndexOf(":"); return [x.slice(0, i), +x.slice(i + 1)]; })) : null;
  }
  /** Every Apatani word that could stand for this Hindi word (through its English keys or the Hindi meanings). */
  function candidates(lx, pos) {
    const want = POSMAP[pos], out = new Map();
    (lx.en || []).forEach((e) => (L.en(e, want) || []).forEach((c) => { const p = c.entry.p; if (!/^-|-$/.test(c.a) && (p === want || (want === "adj" && p === "v") || (want === "v" && p === "adj") || !want || (want === "adv"))) out.set(c.a, { a: c.a, src: c.entry.src, e: c.entry.e, au: c.entry.au }); }));
    fromGloss(lx, pos, false).forEach(({ e }) => { if (!out.has(e.a) && (e.p === want || !want || want === "adj" && e.p === "v")) out.set(e.a, { a: e.a, src: e.src, e: e.e, au: e.au }); });
    return [...out.values()];
  }
  const enTok = (e, t) => ({ text: e, n: e, lemma: e, tags: new Set(["Noun"].concat(t && t.pl ? ["Plural"] : [])), cap: false, post: "" });
  const adjTok = (e, t) => ({ text: e, n: e, lemma: e, tags: new Set(["Adjective"].concat(t._most ? ["Superlative"] : [], t._more ? ["Comparative"] : [])), _most: t._most, cap: false, post: "" });
  const HI = {
    noun(t) {
      const d = (e, x) => K.lexNoun0({ tok: enTok(e, t), lemma: e }, x);
      return look(t, "n", d) || ((t.lx && t.lx.en) || []).map((e) => K.nounFromVerb(e)).find(Boolean) || null;
    },
    verb(t) {
      const d = (e, x) => K.lexVerb0(e, null, x);
      const w = look(t, "v", d);
      if (w) return w;
      const base = (t.lx && t.lx.hi) || t.hi, m = base.match(/^(.*\S)\s+(करना|होना)$/);
      const nw = t.lx && t.lx.noun && HI.noun(t.lx.noun);
      if (nw) return Object.assign(nw, { ap: nw.ap + " mw", en: base, role: "verb", inferred: true, note: (nw.note || "") + " + mw 'do'" });
      const o = K.hindiWord({ hi: m ? m[1] : base }, "verb");
      return Object.assign(o, { ap: (m ? m[1] : base) + " mw", en: base, inferred: true, note: "No Apatani verb in our sources: the Hindi word + mw 'do', the way speakers borrow verbs (DAL: cheat mwfido, join mwdopa)" });
    },
    adj(t) {
      const d = (e, x) => K.lexAdj0(adjTok(e, t), x);
      const w = look(t, "a", d);
      if (w && t._most && !w.superlative) { w.ap = E.attach(w.ap, "ja"); w.superlative = true; }
      return w;
    },
    adv(t) {
      const d = (e, x) => K.lexAdv0({ n: e, text: e, lemma: e, tags: new Set(["Adverb"]) }, x);
      return look(t, "d", d);
    }
  };
  K.setHindi(HI);

  // ------------------------------------------------------------------ verb complexes
  // verbComplex(T, i, end) reads the verb group that starts at word i. It returns null when word i is not a verb there.
  //   nf: null (a finite verb: the clause ends here) | kar | purpose | after | before | when | because | until | without | wala | part | ger
  const vf = (t, f) => (t ? t.f.filter((x) => x.pos === "v" && (!f || x.f === f) && !(x.f === "inf" && NOTINF.has(t.k))) : []);
  const NOTINF = set("पानी नानी रानी");
  const best = (l) => l.slice().sort((a, b) => (b.lx.hand ? 1 : 0) - (a.lx.hand ? 1 : 0) || (a.lx.guess ? 1 : 0) - (b.lx.guess ? 1 : 0))[0];
  const stemIs = (t, s) => vf(t).some((x) => k(x.lx.stem) === k(s));
  function aux(T, j, end, st) { // है, था, होगा after a participle
    let i = j;
    while (i < end && (NEG.has(T[i].k) || k("ही") === T[i].k || k("भी") === T[i].k || k("तो") === T[i].k) && i + 1 < end && (HAI.has(T[i + 1].k) || THA.has(T[i + 1].k) || HOGA.has(T[i + 1].k))) { if (NEG.has(T[i].k)) st.neg = true; i++; }
    if (i < end) {
      const w = T[i].k;
      if (HAI.has(w)) return { t: "hai", p: HAI.get(w), j: i + 1 };
      if (THA.has(w)) return { t: "tha", j: i + 1 };
      if (HOGA.has(w)) return { t: "hoga", p: HOGA.get(w), j: i + 1 };
    }
    return { t: null, j };
  }
  function skipNeg(T, j, end, st) { let i = j; while (i < end && (NEG.has(T[i].k) || (PART.has(T[i].k) && T[i].k !== k("जी"))) && i + 1 < end && (vf(T[i + 1]).length || HAI.has(T[i + 1].k) || CHAHIE.has(T[i + 1].k) || RAHA.has(T[i + 1].k))) { if (NEG.has(T[i].k)) st.neg = true; i++; } return i; }
  const KNOWHOW = 1;

  function verbComplex(T, i, end, over) {
    const t = T[i]; if (!t || i >= end) return null;
    const vg = { aux: [], neg: false, modal: null, tense: null, prog: false, perf: false, passive: false, going: false, main: null, mainLemma: null, copula: false, have: false, advs: [], catenative: null, letSubj: null };
    const r = { i, j: i + 1, lx: null, vg, agr: null, nf: null, type: null };
    const st = { neg: false };
    const fin = (j, x) => { Object.assign(r, { j }, x); if (st.neg) vg.neg = true; return r; };
    // copula alone
    if (!over) {
      const ho = t.k === k("हो") && i + 1 < end && !t.brk && (RAHA.has(T[i + 1].k) || vf(T[i + 1]).some((x) => x.f !== "stem" && LIGHT.has(k(x.lx.stem)) || k(x.lx.stem) === k("सक") || k(x.lx.stem) === k("चुक")));
      if (HAI.has(t.k) && !ho) { vg.copula = true; return fin(i + 1, { agr: HAI.get(t.k), cop: true }); }
      if (THA.has(t.k)) { vg.copula = true; vg.tense = "past"; return fin(i + 1, { cop: true }); }
      if (HOGA.has(t.k)) { vg.copula = true; vg.modal = "will"; return fin(i + 1, { agr: HOGA.get(t.k), cop: true, hoga: true }); }
      if (CHAHIE.has(t.k)) { const a = aux(T, i + 1, end, st); vg.want = true; if (a.t === "tha") vg.tense = "past"; return fin(a.j, { lx: H.find("चाहना", "v"), dat: true, want: true }); }
    }
    const setLx = (f) => { r.lx = over || f.lx; };
    const F = vf(t); if (!F.length) return null;

    // stem + …
    const S = F.filter((x) => x.f === "stem");
    if (S.length) {
      const n = skipNeg(T, i + 1, end, st), nt = n < end ? T[n] : null;
      if (nt && !t.brk) {
        if (RAHA.has(nt.k)) {
          setLx(best(S)); vg.prog = true; const a = aux(T, n + 1, end, st);
          if (a.t === "tha") vg.tense = "past"; else if (a.t === "hoga") vg.modal = "may";
          return fin(a.j, { agr: a.p });
        }
        if (stemIs(nt, "सक") || (stemIs(nt, "पा") && !vf(nt, "inf").length)) { setLx(best(S)); const s2 = verbComplex(T, n, end, r.lx); if (s2) { s2.vg.modal = "can"; s2.noErg = true; if (st.neg) s2.vg.neg = true; return Object.assign(s2, { i }); } }
        if (stemIs(nt, "चुक")) { setLx(best(S)); const s2 = verbComplex(T, n, end, r.lx); if (s2) { s2.vg.perf = true; s2.noErg = true; if (st.neg) s2.vg.neg = true; return Object.assign(s2, { i }); } }
        if (nt.k === k("कर") || nt.k === k("के")) { if (!(nt.k === k("कर") && n + 1 < end && (RAHA.has(T[n + 1].k)))) { setLx(best(S)); return fin(n + 1, { nf: "kar" }); } }
        const lv = vf(nt).find((x) => LIGHT.has(k(x.lx.stem)));
        if (lv && !(t.k === k("कर") && k(lv.lx.stem) === k("कर"))) {
          // "ले जाओ", "भाग गया", "ले आया" are words of their own
          const both = H.find(t.w + " " + lv.lx.hi, "v") || (lv.lx.hi === "जाना" || lv.lx.hi === "आना" ? H.find(best(S).lx.hi.replace(/ना$/, "") + " " + lv.lx.hi, "v") : null);
          const s2 = verbComplex(T, n, end, (both && both.hand) ? both : (over || best(S).lx));
          if (s2) { s2.light = k(lv.lx.stem); if (st.neg) s2.vg.neg = true; return Object.assign(s2, { i }); }
        }
      }
    }
    if (F.some((x) => x.f === "kar") && t.k !== k("करके") || t.k === k("करके")) { const f = best(F.filter((x) => x.f === "kar")); if (f) { setLx(f); return fin(i + 1, { nf: "kar" }); } }

    // infinitive + …
    const I = F.filter((x) => x.f === "inf");
    if (I.length) {
      setLx(best(I)); const obl = I.some((x) => x.obl) && /े$/.test(t.k);
      const n = skipNeg(T, i + 1, end, st), nt = n < end ? T[n] : null;
      const carry = (s2, x) => { if (!s2) return null; if (st.neg) s2.vg.neg = true; Object.assign(s2.vg, x); s2.lx = r.lx; return Object.assign(s2, { i }); };
      if (nt && (!obl || CHAHIE.has(nt.k) || stemIs(nt, "पड़") || HAI.has(nt.k) || THA.has(nt.k) || HOGA.has(nt.k))) {
        if (CHAHIE.has(nt.k)) { const a = aux(T, n + 1, end, st); vg.modal = "should"; if (a.t === "tha") vg.tense = "past"; return fin(a.j, { dat: true }); }
        if (stemIs(nt, "पड़")) return Object.assign(carry(verbComplex(T, n, end, r.lx), { modal: "must", prog: false }), { dat: true });
        if (stemIs(nt, "चाह")) return carry(verbComplex(T, n, end, r.lx), { catenative: "want" });
        if (stemIs(nt, "आ") && vf(nt, "impf").length) return Object.assign(carry(verbComplex(T, n, end, r.lx), { catenative: "knowhow" }), { dat: true });
        if (stemIs(nt, "जान") && vf(nt, "impf").length) return carry(verbComplex(T, n, end, r.lx), { catenative: "knowhow" });
        if (stemIs(nt, "सीख")) return fin(i + 1, { nf: "ger" });
        if (nt.k === k("पसंद")) { const v2 = verbComplex(T, n + 1, end, null); if (v2) { const s2 = carry(v2, { catenative: "like", copula: false }); return Object.assign(s2, { dat: !/कर/.test((T[n + 1] || {}).k), cop: false }); } }
        if (nt.k === k("शुरू") && T[n + 1]) { const v2 = verbComplex(T, n + 1, end, r.lx); if (v2) return carry(v2, { catenative: "start" }); }
        if (nt.k === k("बंद") && T[n + 1]) { const v2 = verbComplex(T, n + 1, end, r.lx); if (v2) return carry(v2, { catenative: "stop" }); }
        if (nt.k === k("भूल")) { const v2 = verbComplex(T, n, end, null); if (v2) return Object.assign(fin(i + 1, { nf: "ger" }), {}); }
        if ((HAI.has(nt.k) || THA.has(nt.k) || HOGA.has(nt.k))) { const a = aux(T, n, end, st); vg.modal = "must"; if (a.t === "tha") vg.tense = "past"; return fin(a.j, { dat: true, infHai: true }); }
      }
      if (obl && nt) {
        if (stemIs(nt, "लग")) { const s2 = carry(verbComplex(T, n, end, r.lx), { catenative: "start" }); if (s2) s2.noErg = true; return s2; }
        if (stemIs(nt, "दे")) return Object.assign(carry(verbComplex(T, n, end, r.lx), {}), { let: true });
        if (["वाला", "वाले", "वाली"].map(k).includes(nt.k)) {
          const a = aux(T, n + 1, end, st);
          if (a.t) { vg.going = true; if (a.t === "tha") vg.tense = "past"; return fin(a.j, { agr: a.p }); }
          return fin(n + 1, { nf: "wala" });
        }
        const two = T[n + 1] ? T[n + 1].k : "", three = T[n + 2] ? T[n + 2].k : "";
        if ((nt.k === k("के") && two === k("लिए")) || (nt.k === k("के") && two === k("वास्ते"))) return fin(n + 2, { nf: "for" });
        if (nt.k === k("के") && two === k("बाद")) return fin(n + 2 + (T[n + 2] && T[n + 2].k === k("ही") ? 1 : 0), { nf: "after" });
        if ((nt.k === k("से") || nt.k === k("के")) && two === k("पहले")) return fin(n + 2, { nf: "before" });
        if (nt.k === k("के") && (two === k("बिना") || two === k("बग़ैर"))) return fin(n + 2, { nf: "without" });
        if (nt.k === k("के") && (two === k("समय") || two === k("वक़्त") || two === k("दौरान"))) return fin(n + 2, { nf: "when" });
        if ((nt.k === k("के") && two === k("कारण")) || (nt.k === k("की") && two === k("वजह") && three === k("से"))) return fin(n + (two === k("वजह") ? 3 : 2), { nf: "because" });
        if (nt.k === k("की") && two === k("कोशिश")) { const v2 = verbComplex(T, n + 2, end, null); if (v2) return carry(v2, { catenative: "try" }); }
        if (nt.k === k("में")) return fin(n + 1, { nf: "ger", loc: true });
        if (nt.k === k("पर")) return fin(n + 1, { nf: "when" });
        if (nt.k === k("तक")) return fin(n + 1, { nf: "until" });
        if (nt.k === k("से")) return fin(n + 1, { nf: "because" });
        if (nt.k === k("को")) return fin(n + 1, { nf: "for" });
        if (KA.has(nt.k)) return fin(n + 1, { nf: "gen" });
        // "ख़रीदने गया", "देखने बाज़ार जाऊँगा": purpose
        // "सोने जा रहा हूँ": about to, unless a place says where the person is going
        if (stemIs(nt, "जा") && T[n + 1] && RAHA.has(T[n + 1].k) && !T.slice(0, i).some((x) => PLACE.has(x.k) || x.f.some((y) => y.pos === "n" && isPlaceTok({ tags: new Set(), lx: y.lx })))) { const s2 = carry(verbComplex(T, n, end, r.lx), { going: true, prog: false }); if (s2) return s2; }
        return fin(i + 1, { nf: "for" });
      }
      if (obl) return fin(i + 1, { nf: "for" });
      if (over) return fin(i + 1, { type: "imp", fut: true });
      // at the very end: "कल ज़रूर आना" (a request), "धूप में धान सुखाना" (naming an action)
      if (!nt || t.brk) return fin(i + 1, { infEnd: true });
      return fin(i + 1, { nf: "ger" });
    }

    // imperfective: करता है, करता था, करते हुए, करता (if)
    const M = F.filter((x) => x.f === "impf");
    if (M.length) {
      setLx(best(M)); const n = i + 1 < end ? T[i + 1] : null;
      if (n && [k("हुए"), k("हुआ"), k("हुई")].includes(n.k)) { const a = aux(T, i + 2, end, st); if (a.t) { vg.prog = true; if (a.t === "tha") vg.tense = "past"; return fin(a.j, { agr: a.p }); } return fin(i + 2, { nf: "kar", hua: true }); }
      if (n && /ते$/.test(t.k) && [k("समय"), k("वक़्त"), k("वक्त")].includes(n.k)) return fin(i + 2, { nf: "when" });
      if (t.redup) return fin(i + 1, { nf: "kar" });
      if (n && n.k === k("ही") && /ते$/.test(t.k)) return fin(i + 2, { nf: "when" });
      if (n && stemIs(n, "रह") && !t.brk) { const s2 = verbComplex(T, i + 1, end, r.lx); if (s2) { s2.vg.prog = true; return Object.assign(s2, { i }); } }
      const a = aux(T, i + 1, end, st);
      if (a.t === "tha") vg.tense = "past"; else if (a.t === "hoga") vg.modal = "may"; else if (!a.t) r.bare = true;
      return fin(a.j, { agr: a.p, impf: true });
    }
    // perfective: किया, किया है, किया था, किया गया, बैठा हुआ है
    const P = F.filter((x) => x.f === "perf");
    if (P.length) {
      setLx(best(P)); const n = i + 1 < end ? T[i + 1] : null; r.g = best(P).g;
      if (n && !t.brk && [k("हुआ"), k("हुए"), k("हुई"), k("हुयी")].includes(n.k)) { const a = aux(T, i + 2, end, st); if (a.t) { vg.stative = true; if (a.t === "tha") vg.tense = "past"; return fin(a.j, { agr: a.p }); } return fin(i + 2, { nf: "part" }); }
      if (n && !t.brk && stemIs(n, "जा") && !over && r.lx.hi !== "जाना" && r.lx.vt !== "vi") { const m = skipNeg(T, i + 1, end, st); const s2 = verbComplex(T, m, end, r.lx); if (s2) { s2.vg.passive = true; if (st.neg) s2.vg.neg = true; return Object.assign(s2, { i }); } }
      if (n && !t.brk && !over && k("करता") === n.k) { const s2 = verbComplex(T, i + 1, end, r.lx); if (s2) return Object.assign(s2, { i }); }
      const a = aux(T, i + 1, end, st);
      if (a.t === "hai") vg.perf = true; else if (a.t === "tha") { vg.tense = "past"; vg.perf = true; } else if (a.t === "hoga") vg.modal = "may"; else vg.tense = "past";
      return fin(a.j, { agr: a.p, perf: true });
    }
    const U = F.filter((x) => x.f === "fut");
    if (U.length) { const f = best(U); setLx(f); vg.modal = "will"; return fin(i + 1, { agr: f.p }); }
    const J = F.filter((x) => x.f === "imp");
    if (J.length) { const f = best(J); setLx(f); return fin(i + 1, { type: "imp", fut: f.fut }); }
    const Q = F.filter((x) => x.f === "subj");
    if (Q.length) { const f = best(Q); setLx(f); return fin(i + 1, { type: "subj", agr: f.p }); }
    if (S.length) { setLx(best(S)); return fin(i + 1, { type: "imp", bareStem: true }); }
    return null;
  }

  const plainPair = (words, i, m) => m.len === 2 && !m.lx.hand && H.forms(words[i]).some((x) => x.pos === "a" && x.lx.hand) && H.forms(words[i + 1]).some((x) => x.pos === "n" && x.lx.hand);
  const phraseAt = (words, i, end) => { const m = H.phrase(words, i, end); return m && m.lx.pos !== "x" && !plainPair(words, i, m) && !(PR.has(k(words[i])) && !m.lx.hand) ? m : null; };
  /** Is there a verb at word i? Words that can also be nouns or adjectives count only where a verb fits. */
  function verbAt(T, i, end) {
    const t = T[i];
    if (KA.has(t.k) && t.k !== k("की")) return null;
    if (H.NAME.has(t.k) && !t.f.some((x) => x.pos === "v" && x.lx.hand)) return null;
    if (t.k === k("बजे") && i > 0 && (H.NUM.has(T[i - 1].k) || H.digits(T[i - 1].w) != null || /^कितन/.test(T[i - 1].k))) return null;
    if (i > 0 && (KA.has(T[i - 1].k) || PR.has(T[i - 1].k) && PR.get(T[i - 1].k).c === "gen") && !T[i - 1].brk && REST.some(([w]) => at(T, i, w, T.length))) return null;
    // "लाल गाड़ी है", "नई गाड़ी थी": after an adjective, a noun that looks like a participle (गाड़ना, बोलना) is the noun
    if (i > 0 && !T[i - 1].brk && T[i - 1].f.some((x) => x.pos === "a") && !T[i - 1].f.some((x) => x.pos === "n" && x.lx.hand) && t.f.some((x) => x.pos === "n" && x.lx.hand) && !vf(t, "stem").length) {
      const nx = T[i + 1];
      if (i + 1 >= end || !nx || t.brk || HAI.has(nx.k) || THA.has(nx.k) || HOGA.has(nx.k) || NEG.has(nx.k)) return null;
    }
    const v = verbComplex(T, i, end);
    if (!v) return null;
    if (v.cop || v.want) return v;
    if (CONJ.has(t.k) && t.k !== k("कि") || PR.has(t.k) || H.NUM.has(t.k) && !(i > 0 && vf(T[i - 1], "stem").length) && i + 1 < end && !T[i].brk && nounish(T, i + 1, end)) return null;
    const next = v.j < end ? T[v.j] : null, edge = !next || T[v.j - 1].brk || CONJ.has(next.k) || NEG.has(next.k) || PR.has(next.k) && !v.nf || next.k === k("क्या") || TIMEW.has(next.k) || WH.has(next.k);
    const other = t.f.some((x) => x.pos === "n" || x.pos === "a" || x.pos === "d") || t.k === k("की") || MWEat(T, i, end);
    const single = v.j === i + 1;
    if (t.k === k("की")) { const c = i > 0 ? H.conjunct([T[i - 1].w], "कर") : null; return (edge || !single) && (c || !nounish(T, i + 1, end)) ? v : null; }
    if (single && v.bareStem) return edge && !other && i > 0 || (edge && !other && T.length <= 2) ? v : null;
    if (other) {
      const inf = t.f.some((x) => x.pos === "v" && x.f === "inf");
      if (inf) {
        // खाना, गाना, सोना: a verb when something else is its object or a verb ending follows
        if (v.infHai) { const pv = i > 0 ? T[i - 1] : null; return pv && (isNounTok(pv) || PR.has(pv.k) && PR.get(pv.k).c === "dat" || pv.k === k("को") || NEG.has(pv.k) || PLACE.has(pv.k) || TIMEW.has(pv.k)) ? v : null; }
        if (v.nf === "ger" || v.infEnd) { const pv = i > 0 ? T[i - 1] : null; return v.infEnd && pv && (NEG.has(pv.k)) ? v : v.nf === "ger" && pv && t.k === pv.k ? v : null; }
        return single && !edge && v.nf !== "for" ? null : v;
      }
      const hn = pick(t.f, "n"), cop = (x) => HAI.has(x.k) || THA.has(x.k) || HOGA.has(x.k);
      if (hn && hn.lx.hand && !single && (cop(T[i + 1]) || NEG.has(T[i + 1].k) && T[i + 2] && cop(T[i + 2]))) {
        const pv = i > 0 ? T[i - 1] : null, vb = best(t.f.filter((x) => x.pos === "v"));
        if (!vb.lx.hand || pv && !pv.brk && (KA.has(pv.k) || PR.has(pv.k) && (PR.get(pv.k).c === "gen" || PR.get(pv.k).c === "nom" && /^3/.test(PR.get(pv.k).p)) || H.NUM.has(pv.k) || pv.f.some((x) => x.pos === "a" && x.lx.hand))) return null;
      }
      const isAdj = pick(t.f, "a");
      if (isAdj && !single && (HAI.has(T[i + 1].k) || THA.has(T[i + 1].k) || HOGA.has(T[i + 1].k)) && isAdj.lx.hand) return null; // थका है, टूटा है
      if (isAdj && v.nf === "part" && isAdj.lx.hand) return null;
      if (single && !edge) return null;
      if (single && t.f.some((x) => x.pos === "v" && x.f === "stem") && !t.f.some((x) => x.pos === "v" && x.f !== "stem")) return null;
    }
    return v;
  }
  const isNounTok = (t) => !!t && (t.f.some((x) => x.pos === "n") || H.NAME.has(t.k) || (!t.f.length && !known(t)));
  const MWEat = (T, i, end) => { const m = phraseAt(T.map((x) => x.w), i, end); return !!m && m.lx.pos !== "v"; };
  const BIG = set("हज़ार लाख करोड़");
  function nounish(T, i, end) {
    const t = T[i]; if (!t || i >= end) return false;
    if (KA.has(t.k) || NEG.has(t.k) || PART.has(t.k) || HAI.has(t.k) || THA.has(t.k) || HOGA.has(t.k) || CHAHIE.has(t.k)) return false;
    if (POST.some(([w]) => w.length === 1 && w[0] === t.k)) return false;
    if (PR.has(t.k) || PLACE.has(t.k) || WH.has(t.k) || CONJ.has(t.k) || TIMEW.has(t.k)) return false;
    return isNounTok(t) || t.f.some((x) => x.pos === "a") || H.NUM.has(t.k) || BIG.has(t.k) || H.ORD.has(t.k) || MWEat(T, i, end);
  }

  /** Is there a noun after the adjectives, numbers and amounts at i? */
  function headAhead(T, i, end) {
    if (timeAt(T, i, end)) return false;
    for (let j = i; j < end; j++) {
      const t = T[j];
      if (verbAt(T, j, end)) return false;
      if (PR.has(t.k)) { if (PR.get(t.k).c !== "gen") return false; continue; }
      if (MWEat(T, j, end)) { if (phraseAt(T.map((x) => x.w), j, end).lx.pos === "n") return true; continue; }
      if (t.f.some((x) => x.pos === "n") && !(pick(t.f, "a") && pick(t.f, "a").lx.hand && !pick(t.f, "n").lx.hand)) return true;
      if (H.NAME.has(t.k) || (!t.f.length && !known(t))) return true;
      if (t.f.some((x) => x.pos === "a") || VERY.has(t.k) || MANY.has(t.k) || SOME.has(t.k) || ALL.has(t.k) || H.NUM.has(t.k) || H.ORD.has(t.k) || H.digits(t.w) != null) { if (t.brk) return false; continue; }
      return false;
    }
    return false;
  }

  // ------------------------------------------------------------------ time
  function timeAt(T, i, end, past) {
    if (i >= end || !T[i]) return null;
    const t = T[i], w = t.k, w2 = i + 1 < end ? T[i + 1].k : "", w3 = i + 2 < end ? T[i + 2].k : "";
    const ko = (j) => (j < end && (T[j].k === k("को") || T[j].k === k("में") && !nounish(T, j + 1, end) || T[j].k === k("में")) ? j + 1 : j);
    const K1 = (key, j, x) => ({ time: Object.assign({ key, toks: [], tok: hiTok(T.slice(i, j).map((q) => q.text).join(" ")) }, x), j });
    if (H.digits(t.w) != null || H.NUM.has(w)) { const n = H.number(T.map((x) => x.w), i, end); if (n && i + n.len < end && [k("बजे"), k("बज")].includes(T[i + n.len].k)) return { time: { clock: String(n.value) }, j: i + n.len + 1 }; }
    if (/^कितन/.test(w) && w2 === k("बजे")) return { time: { raw: [W("nehe baji", "कितने बजे", "DAL", "wh", "DAL: Nehe baji do? 'What time is it?'"), W("ho", "पर", "grammar", "case")] }, j: i + 2, wh: true };
    if (EVERY.has(w) && DAY.has(w2)) return { time: { raw: [W(dayEn(T[i + 1].w).replace(/^./, (c) => c.toUpperCase()), T[i + 1].text, "hindi", "time"), W("karmyañ", "हर", "DAL", "quant", "DAL: Sunday karmyañ mi church iñto! 'Go to church every Sunday!'"), W("mi", "को", "grammar", "case")] }, j: ko(i + 2) };
    if (DAY.has(w)) { const e = dayEn(t.w); return { time: { day: { n: e, hi: t.text, hiBase: t.text } }, j: ko(i + 1) }; }
    if ((w === k("दिन") || w === k("रात")) && w2 === k("भर")) return { time: { raw: [W(w === k("दिन") ? "alo" : "ayò", t.text, "TA", "time"), W("mwlañ", "भर", "TA", "quant")] }, j: i + 2 };
    if (w === k("एक") && w2 === k("बार")) return K1("once", i + 2);
    if (w === k("दो") && w2 === k("बार")) return K1("twice", i + 2);
    if (w === k("कभी") && (t.redup || w2 === k("कभी"))) return K1("sometimes", t.redup ? i + 1 : i + 2);
    if (w === k("अभी") && t.redup) return { time: null, j: i + 1 };
    if (w === k("बाद") && w2 === k("में")) return K1("later", i + 2);
    if ((w === k("हर") && [k("दिन"), k("रोज़")].includes(w2))) return K1("every day", i + 2);
    if ([k("पिछले"), k("पिछली"), k("अगले"), k("अगली"), k("इस"), k("गत")].includes(w) && [k("साल"), k("महीने"), k("हफ़्ते"), k("सप्ताह"), k("वर्ष")].includes(w2)) {
      const rel = w === k("इस") ? "this" : /^अग/.test(w) ? "next" : "last", unit = { [k("साल")]: "year", [k("वर्ष")]: "year", [k("महीने")]: "month", [k("हफ़्ते")]: "week", [k("सप्ताह")]: "week" }[w2];
      return { time: { rel, unit, tok: hiTok(t.text + " " + T[i + 1].text) }, j: ko(i + 2) };
    }
    if (w === k("पहले") && (w2 === k("ही") || w2 === k("से") && w3 === k("ही"))) return { time: null, j: i + (w2 === k("ही") ? 2 : 3) }; // "already": the verb ending -ku says it
    if (w === k("इस") && w2 === k("समय") || w === k("इस") && w2 === k("वक़्त")) return K1("now", i + 2);
    const v = TIMEW.get(w); if (!v) return null;
    const part = { morning: 1, evening: 1, night: 1, afternoon: 1 };
    if (part[TIMEW.get(w2)] && !part[v] && !t.brk) {
      const p2 = TIMEW.get(w2), j = ko(i + 2);
      if (v === "today") { if (p2 === "morning") return K1("this morning", j); if (p2 === "night") return K1("tonight", j); return { time: { key: "today" }, more: { part: p2 }, j }; }
      if (v === "kal") { if (p2 === "morning") return K1(past ? "yesterday morning" : "tomorrow morning", j); if (past && p2 === "night") return K1("last night", j); if (past && p2 === "evening") return K1("yesterday evening", j); return { time: { key: past ? "yesterday" : "tomorrow" }, more: { part: p2 }, j }; }
    }
    if (part[v]) {
      if (KA.has(w2)) return null;
      if (w2 === k("से") || w2 === k("तक")) return null;
      return { time: { part: v }, j: ko(i + 1) };
    }
    if (KA.has(w2)) return null;
    if (v === "kal") return K1(past ? "yesterday" : "tomorrow", ko(i + 1));
    if (v === "parso") return { time: { key: "परसों", tok: hiTok(t.text) }, j: ko(i + 1) };
    if (v === "now" && w2 === k("तक") && end - i <= 3) return { time: { raw: [W("swsi", "अब", "TA", "time"), W("fihepa", "तक", "DAL", "case", "DAL: Swsi fihepa 'until now'")] }, j: i + 2 };
    if (v === "now" && w2 === k("तक")) return { time: { key: "still" }, still: true, j: i + 2 };
    return K1(v, i + 1);
  }
  const hiTok = (s) => ({ text: s, n: s, hi: s, hiBase: s, lx: { hi: s, en: [] }, tags: new Set() });

  // ------------------------------------------------------------------ phrases
  function postAt(T, i, end, afterGen) {
    if (i >= end) return null;
    if (afterGen) { for (const [w, c] of REST) if (at(T, i, w, end)) { const j = i + w.length; return { c, j: skipPar(T, j, end, c) }; } return null; }
    if (KA.has(T[i].k)) { for (const [w, c] of REST) if (at(T, i + 1, w, end)) { const j = i + 1 + w.length; return { c, j: skipPar(T, j, end, c) }; } return { c: "gen", j: i + 1 }; }
    for (const [w, c] of POST) if (at(T, i, w, end)) return { c, j: i + w.length };
    return null;
  }
  // "के ऊपर से", "के पास में"
  const skipPar = (T, j, end, c) => (j < end && T[j].k === k("में") || j < end && T[j].k === k("से") && c !== "with" ? j + 1 : j);

  /** "प्रार्थना की अगुवाई", "राम का घर": does the phrase start with a possessor (which takes का)? */
  const firstPart = (np) => !!(np.poss && np.poss.np && !np.dem);
  /** One noun phrase starting at i, with the postposition after it. */
  function nounPhrase(T, i, end) {
    let np = NP(), j = i, any = false;
    const words = T.map((x) => x.w);
    const close = (c, jj) => {
      if (!any) return null;
      if (!np.head && !np.pron) {
        if (np.quant) np.head = { quantPron: np.quant };
        else if (np.num != null) { np.head = { num: true }; np.numOnly = true; }
        else if (np.dem) np.head = { demPron: np.dem };
        else if (np.adjs.length || np.poss) np.headless = true;
      }
      return { np, c: c || null, j: jj, from: i, brk: jj > 0 && T[jj - 1].brk };
    };
    while (j < end) {
      const t = T[j];
      if (any && T[j - 1].brk && (np.head || np.pron)) return close(null, j);
      // pronouns
      const p = PR.get(t.k);
      if (p && !np.head && !np.pron) {
        if (p.own) { const only = j + 1 < end && T[j + 1].k === k("ही"), each = t.redup || j + 1 < end && PR.get(T[j + 1].k) && PR.get(T[j + 1].k).own; np.poss = { own: true, self: only || each }; np.det = "the"; any = true; j += each && !t.redup || only ? 2 : 1; const post = postAt(T, j, end, true); if (post) { np.poss = null; np.pron = { p: "own", c: "nom", n: t.text }; np.ownPron = true; return close(post.c, post.j); } continue; }
        if (p.c === "gen") {
          const post = postAt(T, j + 1, end, true);
          if (post && !(post.c === "at")) { np.pron = { p: p.p, c: "nom", n: t.text }; any = true; np.ref = p; return close(post.c, post.j); }
          const bare = /े$/.test(t.k) && !p.who ? postAt(T, j + 1, end, false) : null;
          if (bare && ["ko", "se", "in", "on", "until"].includes(bare.c) && !(PR.get(t.k).p === "2sg" && t.k === k("आपके") && 0)) { np.pron = { p: p.p, c: "nom", n: t.text }; any = true; np.ref = p; return close(bare.c, bare.j); }
          np.poss = p.who ? null : { pron: p.p }; if (p.who) np.wh = "whose"; if (p.rel) np.relSlot = "gen"; any = true; j++; if (p.who) np.whoseTok = t; continue;
        }
        let nextNoun = j + 1 < end && !t.brk && headAhead(T, j + 1, end);
        if (nextNoun && p.c === "nom" && (p.near || p.far) && PR.has(T[j + 1].k) && PR.get(T[j + 1].k).c === "gen") nextNoun = false; // यह मेरी किताब है
        if (nextNoun && p.c === "nom" && (p.near || p.far) && /^3/.test(p.p)) { const nx = nounPhrase(T, j + 1, end); if (nx && nx.np && (nx.c && nx.c !== "gen")) nextNoun = false; else if (nx && nx.np && firstPart(nx.np)) { nx.np.dem = p.near ? "this" : "that"; nx.np.demRef = p; if (p.p === "3pl") nx.np.demPl = true; return Object.assign(nx, { from: i }); } }
        if (p.who) {
          if (t.k === k("कौन") && j + 1 < end && [k("सा"), k("सी"), k("से")].includes(T[j + 1].k)) { np.wh = "which"; any = true; j += 2; continue; }
          if ((p.c === "obl") && nextNoun) { np.wh = "which"; any = true; j++; continue; }
          np.pron = null; np.who = true; any = true; np.head = { who: true };
          const c = p.c === "erg" ? "erg" : p.c === "dat" ? "ko" : null;
          if (c) return close(c, j + 1);
          const post = postAt(T, j + 1, end); return close(post ? post.c : null, post ? post.j : j + 1);
        }
        const both = j + 1 < end && T[j + 1].k === k("दोनों"), people = both || j + 1 < end && [k("लोग"), k("लोगों")].includes(T[j + 1].k);
        if (people && p.rel) { np.relSlot = "det"; np.head = { tok: tok(H.find("लोग", "n") || H.find("आदमी", "n"), T[j + 1].text), lemma: "person" }; np.plural = true; any = true; j += 2; return withPost(); }
        if (people && !(both && headAhead(T, j + 2, end) && /^3/.test(p.p))) {
          np.pron = { p: p.p[0] + (both ? "du" : "pl"), c: "nom", n: t.text + (both ? " दोनों" : "") }; any = true; np.ref = p; const post = postAt(T, j + 2, end);
          if (post && post.c === "gen") { const poss = np; np = NP({ poss: { pron: poss.pron.p } }); j = post.j; continue; }
          return close(post ? post.c : null, post ? post.j : j + 2);
        }
        if ((p.near || p.far || p.rel) && (p.c === "nom" || p.c === "obl") && nextNoun) { if (p.rel) np.relSlot = "det"; else { np.dem = p.near ? "this" : "that"; np.demRef = p; } if (p.p === "3pl") np.demPl = true; any = true; j++; continue; }
        any = true; np.ref = p; if (p.rel) np.relSlot = "pron";
        np.pron = { p: p.p, c: "nom", n: t.text };
        if (p.c === "erg") return close("erg", j + 1);
        if (p.c === "dat") return close("ko", j + 1);
        const post = postAt(T, j + 1, end);
        if (post && post.c === "gen") { const q = np.pron; np = NP({ poss: { pron: q.p } }); j = post.j; continue; }
        return close(post ? post.c : null, post ? post.j : j + 1);
      }
      if (p) break;
      if (np.pron) break;
      // numbers, quantities
      if (!np.head) {
        const n = H.number(words, j, end);
        if (n && !(CONJ.has(t.k))) { np.num = n.value; any = true; j += n.len; if (j < end && [k("जन"), k("लोग"), k("लोगों")].includes(T[j].k)) { np.head = { tok: tok(H.find("आदमी", "n"), T[j].text), lemma: "person" }; np.plural = n.value > 1; j++; return withPost(); } continue; }
        if (t.k === k("दोनों") || t.k === k("तीनों") || t.k === k("चारों")) { np.num = { [k("दोनों")]: 2, [k("तीनों")]: 3, [k("चारों")]: 4 }[t.k]; np.plural = true; any = true; j++; continue; }
        if (H.ORD.has(t.k) && !(t.k === k("दूसरा") && 0)) { np.ord = H.ORD.get(t.k); any = true; j++; continue; }
        if (ALL.has(t.k)) { np.quant = "all"; any = true; j++; if (j < end && [k("लोग"), k("लोगों"), k("कुछ")].includes(T[j].k)) { j++; np.head = { quantPron: "all" }; return withPost(); } continue; }
        if (EVERY.has(t.k)) { np.every = true; any = true; j++; continue; }
        if (t.k === k("कोई")) { np.someone = true; any = true; j++; if (j < end && NEG.has(T[j].k)) return close(null, j); continue; }
        if (t.k === k("किसी")) { np.someone = true; any = true; j++; continue; }
        if (VERY.has(t.k) || MANY.has(t.k)) {
          let q = j + 1; while (q < end && ([k("सारा"), k("सारे"), k("सारी"), k("ही"), k("ज़्यादा"), k("से")].includes(T[q].k)) && !(T[q].k === k("से") && t.k === k("सबसे"))) q++;
          const nx = T[q];
          if (nx && q < end && nx.f.some((x) => x.pos === "a") && (!(pick(nx.f, "n") && !nounish(T, q + 1, end)) || q + 1 >= end && pick(nx.f, "a").lx.hand)) { if (t.k === k("सबसे")) np.most = true; else if (q > j + 1 && T[q - 1].k === k("ज़्यादा") || t.k === k("ज़्यादा") && T[q - 1].k === k("ही")) np.excess = true; else if (t.k === k("ज़्यादा") || t.k === k("अधिक")) np.more = true; else if (t.k !== k("और") && t.k !== k("थोड़ा")) np.very = true; else if (t.k === k("और")) np.more = true; any = true; j = q; continue; }
          if (MANY.has(t.k) && nx && q < end && nounish(T, q, end) && !verbAt(T, q, end)) { np.quant = "many"; any = true; j = q; continue; }
        }
        if (SOME.has(t.k) && j + 1 < end && (nounish(T, j + 1, end) || [k("सा"), k("सी"), k("और")].includes(T[j + 1].k)) && !verbAt(T, j + 1, end)) { np.quant = k("कुछ") === t.k ? "some" : "little"; any = true; j++; if ([k("सा"), k("सी"), k("और")].includes(T[j].k)) j++; continue; }
      }
      if (!np.head && /^कितन/.test(t.k) && j + 1 < end && nounish(T, j + 1, end)) { np.wh = "howmany"; any = true; j++; continue; }
      const ph = phraseAt(words, j, end);
      const a = ph ? (ph.lx.pos === "a" ? ph : null) : (() => { const f = pick(t.f, "a"); return f && { lx: f.lx, len: 1 }; })();
      const n = ph ? (ph.lx.pos === "n" ? ph : null) : (() => { const f = pick(t.f, "n"); return f && { lx: f.lx, len: 1, f }; })();
      if (a && !np.head) {
        const q = j + a.len, nx = T[q];
        const more = nx && q < end && !T[q - 1].brk && (nounish(T, q, end) || nx.k === k("और") && T[q + 1] && T[q + 1].f.some((x) => x.pos === "a")) && !verbAt(T, q, end);
        if (more && (!n || a.lx.hand || !n.lx.hand)) { const at0 = tok(a.lx, words.slice(j, q).join(" ")); if (np.most) at0._most = true; np.adjs.push(at0); any = true; j = nx.k === k("और") ? q + 1 : q; continue; }
        if (!n || a.lx.hand && q >= end && !np.dem && !np.poss && np.num == null && !np.quant && (i > 0 || np.very || np.more || np.most) && !t.f.some((x) => x.pos === "n" && x.obl && x.n === "pl") || (a.lx.hand && !n.lx.hand) || a.lx.hand && !postAt(T, q, end) && !(n.lx.hand && !t.f.some((x) => x.nominal))) {
          if (any && !np.dem && !np.poss && np.num == null && !np.quant && !np.very && !np.excess && !np.most && !np.more && !np.adjs.length) break;
          // a predicate adjective: ends the phrase
          const at0 = tok(a.lx, words.slice(j, q).join(" ")); if (np.most) at0._most = true;
          if (np.dem || np.poss || np.num != null || np.quant || np.adjs.length) { if (postAt(T, q, end)) { np.adjs.push(at0); any = true; j = q; continue; } break; }
          return { adj: at0, very: np.very, most: np.most, more: np.more, excess: np.excess, j: q, from: i };
        }
      }
      if (n && !np.head) {
        const q = j + n.len, text = words.slice(j, q).join(" ");
        np.head = { tok: tok(n.lx, text), lemma: "" }; np.head.lemma = np.head.tok.lemma;
        const f = n.f || null;
        np.plural = !!(np.demPl || (np.num != null && np.num > 1) || n.lx.pl || np.quant === "many" || np.quant === "all" || (f && f.n === "pl" && !t.f.some((x) => x.pos === "n" && x.lx === f.lx && x.n === "sg")));
        any = true; j = q; return withPost();
      }
      if (H.NAME.has(t.k) && j + 1 < end && !t.brk && !H.NAME.has(T[j + 1].k) && pick(T[j + 1].f, "n") && pick(T[j + 1].f, "n").lx.hand && !verbAt(T, j + 1, end) && !timeAt(T, j + 1, end) && /^(?:village|town|city|country|festival|river|language|person|people|man|school|market|house|forest|mountain|hill|road)$/.test((pick(T[j + 1].f, "n").lx.en || [])[0] || "")) { np.mods.push(nameTok(t)); any = true; j++; continue; }
      if (H.NAME.has(t.k)) {
        np.head = { tok: nameTok(t), lemma: t.w, proper: true }; any = true; j++;
        if (j < end && H.NAME.has(T[j].k) && !T[j - 1].brk && !H.NAME.get(t.k).place && !H.NAME.get(T[j].k).place && !postAt(T, j + 1, end)) { np.head.tok.text += " " + H.NAME.get(T[j].k).la; j++; }
        if (j < end && [k("जी"), k("साहब"), k("भाई")].includes(T[j].k)) j++;
        return withPost();
      }
      if (!H.isDeva(t.w) && /[A-Za-z]/.test(t.w)) { np.head = { tok: latinTok(t), lemma: t.w.toLowerCase() }; any = true; j++; return withPost(); }
      if (!t.f.length && !known(t)) { np.head = { tok: Object.assign(tok({ hi: t.text, en: [] }, t.text), { unk: true }), lemma: "" }; any = true; j++; return withPost(); }
      // a verb form used as a noun, an adverb used as a noun …
      if (np.dem || np.poss || np.num != null || np.adjs.length || np.quant || np.wh) { const f = t.f[0]; if (f && f.pos !== "v" && !postAt(T, j, end)) { np.head = { tok: tok(f.lx, t.text), lemma: "" }; np.head.lemma = np.head.tok.lemma; any = true; j++; return withPost(); } }
      break;
    }
    if (np.headless || (any && !np.head && !np.pron)) { const post = postAt(T, j, end); return close(post ? post.c : null, post ? post.j : j); }
    return close(null, j);

    function withPost() {
      if (np.demPl || (np.num != null && np.num > 1)) np.plural = true;
      // "N वाला M": N as a modifier
      if (j < end && [k("वाला"), k("वाले"), k("वाली")].includes(T[j].k) && !T[j - 1].brk && nounish(T, j + 1, end)) { const m = np.head.tok; const keep = np; np = NP({ dem: keep.dem, poss: keep.poss, num: keep.num, adjs: [] }); np.mods.push(m); np.modText = true; j++; const rest = nounPhrase(T, j, end); if (rest && rest.np && rest.np.head) { rest.np.mods.unshift(m); rest.np.dem = rest.np.dem || keep.dem; rest.np.poss = rest.np.poss || keep.poss; return Object.assign(rest, { from: i }); } }
      while (j < end && [k("ही"), k("भी")].includes(T[j].k) && postAt(T, j + 1, end)) { if (T[j].k === k("भी")) np.also = true; j++; }
      const hyphen = T[j - 1].hy;
      const post = hyphen ? null : postAt(T, j, end);
      if (post && post.c === "gen") {
        // possessor of the next noun
        const rest = post.j < end && !T[post.j - 1].brk ? nounPhrase(T, post.j, end) : null;
        if (rest && rest.np && (rest.np.head && !rest.np.head.demPron || rest.np.headless) && !rest.np.pron) {
          let q = rest.np; while (q.poss && q.poss.np) q = q.poss.np;
          if (!q.poss) q.poss = { np };
          return Object.assign(rest, { from: i });
        }
        if (rest && rest.adj) return close("gen", post.j);
        return close("gen", post.j);
      }
      // "X और Y", "X या Y", "माँ-बाप"
      const c = j < end ? CONJ.get(T[j].k) : null;
      if (!post && (hyphen || c === "and" && T[j].k !== k("तथा") || c === "and" || c === "or") && (hyphen || !T[j - 1].brk)) {
        const q = hyphen ? j : j + 1;
        const ok = q < end && (nounish(T, q, end) || PR.has(T[q].k)) && !verbAt(T, q, end);
        const rest = ok ? nounPhrase(T, q, end) : null;
        if (rest && rest.np && (rest.np.head || rest.np.pron) && !rest.np.headless) { np.coord = { conj: c === "or" ? "or" : "and", np: rest.np }; np.plural = true; return { np, c: rest.c, j: rest.j, from: i, brk: rest.brk }; }
      }
      // comma lists: "चावल, दाल और नमक"
      if (!post && T[j - 1].brk && j < end && nounish(T, j, end) && !verbAt(T, j, end)) {
        let q = j; while (q < end && !CONJ.has(T[q].k) && !verbAt(T, q, end)) q++;
        if (q < end && CONJ.get(T[q].k) === "and" && q - j <= 3 && nounish(T, q + 1, end) && !verbAt(T, q + 1, end)) { const rest = nounPhrase(T, j, end); if (rest && rest.np && rest.np.coord) { np.coord = { conj: "and", np: rest.np }; np.plural = true; return { np, c: rest.c, j: rest.j, from: i, brk: rest.brk }; } }
      }
      return close(post ? post.c : null, post ? post.j : j);
    }
  }

  /** बस: a bus, or "just"? A bus comes, goes, stops, has a time or a postposition. */
  const busAt = (T, i, b) => !!postAt(T, i + 1, b) || i + 1 < T.length && (WH.has(T[i + 1].k) || NEG.has(T[i + 1].k) || TIMEW.has(T[i + 1].k) || H.NUM.has(T[i + 1].k) || /^कितन/.test(T[i + 1].k) || (HAI.has(T[i + 1].k) || vf(T[i + 1]).some((x) => /^(?:आ|जा|रुक|छूट|चल|निकल|पहुँच)$/.test(x.lx.stem)))) || i > 0 && (PR.has(T[i - 1].k) || H.NUM.has(T[i - 1].k));
  /** The words of a clause before its verb, as phrases. verbs: non-finite verbs inside it. */
  function chunks(T, a, b, past) {
    const C = []; let i = a; const flags = { neg: false, polite: false, only: false };
    const words = T.map((x) => x.w);
    let i0 = i, n0 = 0;
    const place = () => { for (; n0 < C.length; n0++) { C[n0].from = i0; C[n0].j = i; } i0 = i; };
    while (i < b) {
      place();
      const t = T[i], prev = C[C.length - 1];
      // आपस में, एक-दूसरे को/से: V-sw "each other"
      if (t.k === k("आपस") || t.k === k("एक") && i + 1 < b && /^दूसर/.test(T[i + 1].k) && (t.hy || i + 2 < b && postAt(T, i + 2, b))) { let j = i + (t.k === k("आपस") ? 1 : 2); const p = postAt(T, j, b, false); if (p) j = p.j; flags.recip = true; i = j; continue; }
      if (t.k === k("खुद") || t.k === k("ख़ुद") || t.k === k("स्वयं")) { flags.self = true; i++; continue; }
      if (/^(?:गलत|गलती)$/.test(t.k) && (t.k === k("ग़लत") ? i + 1 >= b : i + 1 < b && T[i + 1].k === k("से"))) { flags.wrongly = true; i += t.k === k("ग़लत") ? 1 : 2; continue; }
      if (NEG.has(t.k)) { flags.neg = true; if (t.k === k("मत")) flags.mat = true; i++; continue; }
      if (t.k === k("भी")) { if (prev) prev.also = true; i++; continue; }
      if (t.k === k("ही") || t.k === k("तो") || t.k === k("जी") || t.k === k("ना")) { i++; continue; }
      if (POLITE.has(t.k)) { flags.polite = true; i++; continue; }
      if (ONLY.has(t.k) || t.k === k("बस") && !busAt(T, i, b)) { flags.only = C.length; i++; continue; }
      if (t.k === k("क्या")) {
        const nn = i + 1 < b && nounish(T, i + 1, b) && !verbAt(T, i + 1, b);
        C.push({ t: "kya", i, first: C.length === 0, noun: nn }); i++; continue;
      }
      const wh = /^कितन/.test(t.k) && i + 1 < b && T[i + 1].k === k("बजे") ? null : WH.get(t.k);
      if (wh && wh !== "howmany") { let j = i + 1; const p = postAt(T, j, b); let kind = wh; if (wh === "where" && p && p.c === "se") { kind = "wherefrom"; j = p.j; } else if (wh === "where" && p && (p.c === "on" || p.c === "in" || p.c === "until")) j = p.j; else if (wh === "when" && p && p.c === "se") j = p.j; C.push({ t: "wh", wh: kind }); i = j; continue; }
      if (wh === "howmany") {
        const nx = i + 1 < b ? T[i + 1] : null;
        if (nx && nx.f.some((x) => x.pos === "a") && !nx.f.some((x) => x.pos === "n")) { C.push({ t: "wh", wh: "howAdj", adj: tok(pick(nx.f, "a").lx, nx.text) }); i += 2; continue; }
        const r = i + 1 < b && nounish(T, i + 1, b) ? nounPhrase(T, i + 1, b) : null;
        if (r && r.np) { r.np.wh = "howmany"; C.push({ t: "np", np: r.np, c: r.c, whN: true }); i = r.j; continue; }
        C.push({ t: "wh", wh: "howmuch" }); i++; continue;
      }
      const tm = timeAt(T, i, b, past);
      if (tm && tm.wh) flags.askTime = true;
      if (tm) { if (tm.time && !tm.still) C.push({ t: "time", time: tm.time }); if (tm.more) C.push({ t: "time", time: tm.more }); i = tm.j; continue; }
      const pl = PLACE.get(t.k);
      if (pl) {
        let j = i + 1, c = "at"; const p = postAt(T, j, b);
        if (p && p.c !== "gen" && p.c !== "erg") { c = p.c; j = p.j; }
        if (p && p.c === "gen") { const r = nounPhrase(T, p.j, b); if (r && r.np && r.np.head) { r.np.poss = { place: pl }; C.push({ t: "np", np: r.np, c: r.c }); i = r.j; continue; } }
        C.push({ t: "place", pl, c }); i = j; continue;
      }
      // non-finite verbs
      const v = verbAt(T, i, b);
      if (v && v.nf) { C.push({ t: "verb", v }); i = v.j; continue; }
      const ph = phraseAt(words, i, b);
      const adv = ph ? (ph.lx.pos === "d" ? ph : null) : (() => { const f = pick(t.f, "d"); return f && (f.lx.hand || !t.f.some((x) => x.pos === "n" || x.pos === "a")) && !(postAt(T, i + 1, b) && t.f.some((x) => x.pos === "n")) ? { lx: f.lx, len: 1 } : null; })();
      if (adv && !(adv.len === 1 && t.f.some((x) => x.pos === "a" && x.lx.hand) && nounish(T, i + 1, b))) {
        let j = i + adv.len; while (j < b && [k("से"), k("में"), k("की"), k("तरफ़"), k("ओर")].includes(T[j].k) && adv.len === 1) j++;
        C.push({ t: "adv", tok: tok(adv.lx, words.slice(i, i + adv.len).join(" ")) }); i = j; continue;
      }
      if (VERY.has(t.k) && !(i + 1 < b && (nounish(T, i + 1, b) || VERY.has(T[i + 1].k) || MANY.has(T[i + 1].k) || T[i + 1].k === k("सारे") || T[i + 1].k === k("सारी") || T[i + 1].k === k("सारा")))) { C.push({ t: "very", w: t.text }); i++; continue; }
      if (MANY.has(t.k) && i + 1 >= b) { C.push({ t: "very", w: t.text }); i++; continue; }
      const r = nounPhrase(T, i, b);
      if (r && r.adj) { C.push({ t: "adj", tok: r.adj, very: r.very, most: r.most, more: r.more, excess: r.excess }); i = r.j; continue; }
      if (r && r.j > i) { C.push({ t: "np", np: r.np, c: r.c, brk: r.brk }); i = r.j; continue; }
      if (CONJ.has(t.k) || KA.has(t.k)) { i++; continue; }
      const f = t.f[0];
      if (f && f.pos === "x" && f.lx.gl) C.push({ t: "adv", tok: tok(f.lx, t.text) });
      else if (POST.some(([w]) => w[0] === t.k) || VERY.has(t.k) || SOME.has(t.k)) { if (SOME.has(t.k)) C.push({ t: "adv", tok: tok({ hi: "थोड़ा", en: [] }, t.text), little: true }); }
      else C.push({ t: "np", np: NP({ head: { tok: tok(f ? f.lx : { hi: t.text, en: [] }, t.text), lemma: "" } }), c: null });
      i++;
    }
    place();
    return { C, flags };
  }

  // ------------------------------------------------------------------ who does what
  // Words that, with है or होना, describe the person marked को: मुझे भूख है, उसे पता है
  const STATE = table({ "adj:hungry": "भूख", "adj:thirsty": "प्यास", "adj:cold": "ठंड/ठंडी/सर्दी", "adj:hot": "गर्मी/गरमी", "adj:sleepy": "नींद", "v:fear": "डर", "adj:angry": "गुस्सा/ग़ुस्सा", "adj:happy": "ख़ुशी", "adj:sad": "दुख/अफ़सोस",
    "v:like": "पसंद", "v:know": "पता/मालूम/ख़बर", "v:remember": "याद", "want": "ज़रूरत/आवश्यकता" });
  const TALK = new Set(["ask", "tell", "say", "speak", "talk", "meet", "marry", "love", "fear", "hate", "believe", "trust", "be afraid", "praise"]);
  const PEOPLE_WITH = new Set(["fight", "quarrel", "play", "chat"]);
  const NOERG = new Set(["खेलना", "बोलना", "भूलना", "लाना", "समझना", "हारना", "जीतना", "मिलना", "पार करना", "ले आना", "ले जाना"]); // no ने in the past
  const WHATN = set("नाम काम समय बात मतलब दाम कीमत उम्र हाल चीज़ नंबर");
  const mainTok = (lx) => tok(lx, lx.hi, { tags: new Set(["Verb"]) });
  const enVerb = (hi, en) => tok({ hi, en: [en] }, hi, { tags: new Set(["Verb"]) });
  const strip = (np) => { const q = Object.assign({}, np); q.poss = null; return q; };

  /** "काम करना", "मेरी मदद करो": join the verb with the word it belongs to. Returns the phrases that are left. */
  function joinVerb(T, a, i, v, C) {
    if (v.cop && v.hoga) { const w = []; for (let j = a; j < i; j++) if (!NEG.has(T[j].k) && !PART.has(T[j].k)) w.push(T[j].w); const m = H.conjunct(w, "हो"); if (m && m.lx.hand && m.lx.vt === "vi") { v.cop = false; v.vg.copula = false; v.lx = H.find("होना", "v") || m.lx; v.lx = Object.assign({}, v.lx, { stem: "हो" }); } }
    if (!v.lx || v.cop) return C;
    const idx = []; for (let j = a; j < i; j++) if (!NEG.has(T[j].k) && !PART.has(T[j].k) && !VERY.has(T[j].k)) idx.push(j);
    const ws = idx.slice(-4).map((j) => T[j].w), stem = v.lx.stem || v.lx.st;
    let m = H.conjunct(ws, stem);
    if (!m && v.lx.hi === "होना") { const c = H.conjunct(ws, "कर"); if (c && !STATE.has(k(ws[ws.length - 1]))) { m = c; v.became = true; } }
    if (!m) {
      const c = C[C.length - 1], b4 = C[C.length - 2], sk = k(stem);
      if ((sk === k("कर") || sk === k("हो")) && c && c.t === "np" && !c.c && c.np.head && c.np.head.tok && !c.np.adjs.length && c.np.num == null && !c.np.quant && !c.np.poss && !c.np.dem && !c.np.wh && !c.np.coord && !c.np.head.proper &&
          b4 && b4.t === "np" && b4.np && !b4.np.who && (b4.c === "ko" || b4.c === "gen" || !b4.c && !b4.np.pron) && !(sk === k("हो") && !b4.c)) {
        const hi = c.np.head.tok.text + (sk === k("कर") ? " करना" : " होना"); v.lx = { hi, st: hi, stem, pos: "v", vt: sk === k("कर") ? "vt" : "vi", en: [], noun: c.np.head.tok };
        if (b4.c === "gen") b4.c = "ko";
        return C.slice(0, -1);
      }
      return C;
    }
    if (!m.lx.hand) { const w = HI.verb(mainTok(m.lx)); if (!w || / mw$/.test(w.ap) && w.inferred) { const own = v.lx.hi !== "करना" && v.lx.hi !== "होना" && HI.verb(mainTok(v.lx)); if (own && !own.inferred || T[idx[idx.length - m.len]].f.some((x) => x.pos === "n" && x.lx.hand)) return C; } }
    const from = idx[idx.length - m.len], last = C[C.length - 1];
    if (!m.lx.hand && m.len === 1 && /^(?:जा|आ|पहुंच|चल|लौट)$/.test(k(stem)) && T[from].f.some((x) => x.pos === "n" && isPlaceTok({ tags: new Set(), lx: x.lx }))) return C;
    const hit = C.filter((c) => c.from >= from), part = C.find((c) => c.from < from && c.j > from);
    if (part) {
      if (part.t !== "np" || part.np.adjs.length || part.np.num != null || part.np.quant || part.np.wh || part.np.dem || part.np.coord) return C;
      if (!part.np.poss || part.np.poss.own || part.np.poss.place) return C;
      v.lx = m.lx;
      return C.filter((c) => c.from < from && c !== part).concat([{ t: "np", np: part.np.poss.pron ? NP({ pron: { p: part.np.poss.pron, c: "nom", n: "" } }) : part.np.poss.np, c: "ko", from: part.from, j: part.j }]);
    }
    const many = hit.length === 1 && hit[0].np && hit[0].np.quant === "many" && !hit[0].np.adjs.length ? hit[0] : null;
    if (many) { many.np.quant = null; v.very = true; if (many.np.poss) { v.lx = m.lx; const o = many.np.poss; return C.filter((c) => c !== many).concat([{ t: "np", np: o.pron ? NP({ pron: { p: o.pron, c: "nom", n: "" } }) : o.np, c: "ko", from: many.from, j: many.j }]); } }
    if (hit.some((c) => c.t === "np" && c.np && (c.np.num != null || c.np.quant || c.np.wh || c.np.adjs.length)) && !(m.lx.hand && !hit.some((c) => c.np && c.np.adjs.length))) return C;
    if (!m.lx.hand && m.len === 1 && /^(?:जा|आ|पहुंच|चल|लौट)$/.test(k(stem)) && T[from].f.some((x) => x.pos === "n" && isPlaceTok({ tags: new Set(), lx: x.lx }))) return C;
    if (!m.lx.hand && last && last.t === "np" && m.len === 1 && m.lx.gl && m.lx.gl[0].r > 0) return C;
    v.lx = m.lx;
    // आग जलाना, छेद बंद करना: a verb that names its own object still takes it (DAL: Yamu mi pagito, Ubu mi jipiñto)
    if (/^(?:सूरज|चाँद) /.test(m.lx.hi)) return C.filter((c) => c.from <= from);
    if (!m.lx.hand) {
      const w0 = T[from], own = k(stem) === k("कर") || k(stem) === k("हो") ? m.len > 1 : !/^(?:दे|ले|लग|लगा|मार|खा|आ|जा|रख|पड)$/.test(k(stem)), nn = pick(w0.f, "n");
      const ap = HI.verb(mainTok(m.lx)), inner = T.slice(from, i).some((x) => POST.some(([w]) => w.length === 1 && w[0] === x.k) || KA.has(x.k));
      if (own && nn && v.lx.vt !== "vi" && !/ना$/.test(w0.w) && !inner && !(ap && / /.test(ap.ap.replace(/ mw$/, "")))) return C.filter((c) => c.from < from).concat(C.filter((c) => c.from === from && c.t === "np").slice(0, 1));
    }
    // "घर की सफ़ाई करना": what the word belongs to is the object
    const rest = C.filter((c) => c.from < from);
    const g = rest[rest.length - 1]; if (g && g.t === "np" && g.c === "gen") g.c = "ko";
    return rest;
  }

  /** Phrases + verb -> clause (the structure js/core/en2ap.js generates from). */
  function build(T, a, v, extra, opts) {
    opts = opts || {};
    const past = v.vg.tense === "past" || v.vg.perf;
    let { C, flags } = chunks(T, a, v.i, past);
    C.forEach((c) => { if (c.from == null) c.from = 0; });
    C = joinVerb(T, a, v.i, v, C);
    if (extra) { const x = chunks(T, extra[0], extra[1], past);
      const co = CONJ.get(T[extra[0]].k), o = C.filter((c) => c.t === "np" && c.np.head).pop();
      if ((co === "or" || co === "and") && o && !o.np.coord && x.C.length === 1 && x.C[0].t === "np" && x.C[0].np.head) { o.np.coord = { conj: co, np: x.C[0].np }; x.C = []; } C = C.concat(x.C); if (x.flags.neg) flags.neg = true; if (x.flags.polite) flags.polite = true; if (x.flags.recip) flags.recip = true; }
    return assign(C, v, flags, opts);
  }

  const SUBK = { kar: "and", for: "for", after: "after", before: "before", when: "when", because: "because", until: "until", without: "without", gen: "for" };
  function assign(C, v, flags, opts) {
    const vg = v.vg; if (flags.neg) vg.neg = true;
    if (!v.cop && v.lx && !(v.lx.hi === "होना")) { if (flags.recip || flags.self) vg.recip = flags.self ? "by oneself" : "each other"; if (flags.wrongly) vg.wrongly = true; }
    const cl = { subj: null, vg, obj: null, iobj: null, pps: [], time: [], advs: [], predAdj: null, predNP: null, wh: null, whRole: null, type: "stmt", there: false, compl: null, inf: null, stray: [], polite: flags.polite, than: null, rel: null, gapRole: null, pre: [], very: false };
    // ---- verbs inside the clause: खाकर, ख़रीदने, जाने से पहले, गाँव में रहने वाला
    const items = [];
    C.forEach((c, ci) => {
      if (c.t !== "verb") { items.push(c); return; }
      const mine = [], keep = [];
      const sv = c.v; const its = joinSub(items, sv);
      its.forEach((x, n) => {
        const isFirst = n === 0;
        const subjLike = x.t === "np" && ((x.c === "erg") || (x.c === "ko" && x.np.pron && sv.nf !== "wala") || (!x.c && x.np.pron && !x.np.relSlot) || (!x.c && !x.np.headless && isFirst && npHuman(x.np) && its.length > 1) || (!x.c && isFirst && npHuman(x.np) && sv.nf !== "wala"));
        if (x.t === "time" || x.t === "kya" || x.t === "wh" || subjLike || x.t === "sub") keep.push(x); else mine.push(x);
      });
      if (sv.nf === "wala" || sv.nf === "part") { const cut = keep.concat(); keep.length = 0; keep.push(...cut); }
      const sc = assign(mine.map((x) => (x.t === "np" && (x.c === "gen" || (x.np.headless && x.np.poss && !x.np.head)) ? { t: "np", np: x.np.headless && x.np.poss ? (x.np.poss.pron ? NP({ pron: { p: x.np.poss.pron, c: "nom", n: "" } }) : x.np.poss.np) : x.np, c: "subj" } : x)), sv, { neg: sv.vg.neg }, { sub: true });
      items.length = 0; items.push(...keep);
      if (sv.nf === "wala" || sv.nf === "part") items.push({ t: "relv", clause: sc, v: sv });
      else if (sv.nf === "ger") items.push({ t: "np", np: NP({ head: { clause: sc, tok: null, lemma: "" }, det: "the" }), c: sv.loc ? "in" : null, ger: true });
      else items.push({ t: "sub", kind: SUBK[sv.nf], clause: sc });
    });
    // "रहने वाला आदमी": the clause describes the next noun
    for (let n = 0; n < items.length; n++) {
      if (items[n].t !== "relv") continue;
      const nx = items[n + 1], rc = items[n].clause; rc.gapRole = items[n].v.nf === "part" && items[n].v.lx.vt !== "vi" ? "obj" : "subj";
      if (rc.gapRole === "subj") rc.subj = null;
      if (nx && nx.t === "np" && nx.np.head && !nx.np.pron) { nx.np.rel = rc; nx.np.det = "the"; items.splice(n, 1); n--; }
      else if (nx && nx.t === "adj" || !nx || true) { items[n] = { t: "np", np: NP({ head: { tok: tok(H.find("आदमी", "n"), "आदमी"), lemma: "person" }, rel: rc }), c: null, wala: true }; }
    }

    if (v.lx) { vg.main = mainTok(v.lx); vg.mainLemma = vg.main.lemma; }
    const nps = [];
    let adjItem = null, who = null;
    items.forEach((c, n) => {
      switch (c.t) {
        case "time": cl.time.push(c.time); break;
        case "adv": cl.advs.push(c.tok); break;
        case "very": cl.veryAdv = true; break;
        case "place": cl.pps.push(c.c === "se" ? { raw: [W(c.pl === "here" ? "sokw" : "íñho hokw", c.pl === "here" ? "from here" : "from there", c.pl === "here" ? "DAL" : "inferred", "place", c.pl === "here" ? "DAL: Sokw la ado dope ha? 'Is it too far from here?'" : "")] } : { prep: c.pl, np: null }); break;
        case "wh": if (c.wh === "howAdj") { cl.wh = "howAdj"; cl.whAdj = c.adj; } else if (!cl.wh) cl.wh = c.wh; break;
        case "sub": cl.pre.push({ kind: c.kind, clause: c.clause }); break;
        case "adj": adjItem = c; break;
        case "kya": {
          const after = items.slice(n + 1).filter((x) => x.t !== "adv" && x.t !== "very");
          const nx = after[0];
          if (nx && nx.t === "np" && c.noun && (nx.np.head && nx.np.head.tok && WHATN.has(k(nx.np.head.tok.text))) && (!c.first || after.length === 1)) { nx.np.wh = "what"; }
          else if (c.first && after.length) cl.type = "q";
          else cl.wh = cl.wh || "what";
          break;
        }
        case "np": if (c.np.who) { who = c; nps.push(c); } else nps.push(c); break;
        default: break;
      }
      if (c.also) cl.alsoItem = c;
    });
    if (flags.askTime) cl.wh = "other";
    if (opts.q || cl.wh || who) cl.type = "q";
    nps.forEach((c) => { if (c.np.wh === "howmany" || c.np.wh === "what" || c.np.wh === "which" || c.np.wh === "whose") cl.type = "q"; });
    const isNom = (c) => !c.c && !c.used, nom = () => nps.filter(isNom);
    const take = (c) => { if (c) c.used = true; return c ? c.np : null; };
    const byCase = (x) => nps.find((c) => c.c === x && !c.used);
    const erg = byCase("erg") || nps.find((c) => c.c === "subj" && !c.used);
    if (erg) cl.subj = take(erg);
    const setWh = (c, role) => { if (c.np.who) { cl.wh = "who"; cl.whRole = role; return true; } if (["howmany", "what", "which", "whose"].includes(c.np.wh)) { cl.whNP = c.np; cl.wh = { howmany: "howmany", what: "whatN", which: "whichN", whose: "whoseN" }[c.np.wh]; cl.whRole = role; return true; } return false; };
    const asSubj = (c) => { c.used = true; if (setWh(c, "subj")) return; cl.subj = c.np; };
    if (erg && erg.np.who) { cl.subj = null; cl.wh = "who"; cl.whRole = "subj"; }

    if (vg.modal === "can" && v.lx && (v.lx.hi === "होना" || /होना$/.test(v.lx.hi)) && !nps.some((c) => npHuman(c.np))) vg.modal = "may";
    const HO = v.lx && v.lx.hi === "होना";
    if (v.cop || HO) return stative(cl, v, items, nps, adjItem, { take, byCase, nom, setWh, asSubj, opts });

    const N0 = nom;
    // ---- states told with a verb: मुझे भूख लगी है, मुझे घर याद आता है
    const key0 = vg.mainLemma;
    const dat = nps.find((c) => c.c === "ko" && !c.used);
    const lxhi = v.lx ? v.lx.hi : "";
    const experience = (/(?:लगना|आना)$/.test(lxhi) || /होना$/.test(lxhi) && dat && !N0().length) && lxhi.includes(" ") && !/^(?:वापस|ले) /.test(lxhi);
    if (experience && dat && !cl.subj) { cl.subj = take(dat); if (vg.perf) vg.perf = false; else if (vg.tense === "past" && v.perf) vg.tense = "past"; }
    else if (experience && vg.perf) vg.perf = false;
    if (experience && !cl.obj) { const g = nps.find((c) => (c.c === "se" || c.c === "gen") && !c.used && (c.c === "gen" || npHuman(c.np) || !isPlaceTok(c.np.head && c.np.head.tok))); if (g && cl.subj) { cl.obj = take(g); cl.obj.det = "the"; } }
    if (experience) { const en = (v.lx.en || []); if (en.length) { const w = en[en.length - 1]; vg.main = tok({ hi: lxhi, en: en.slice().reverse() }, lxhi); vg.mainLemma = w; } }
    if (v.want) { vg.catenative = null; vg.main = enVerb("चाहिए", "want"); vg.mainLemma = "want"; if (dat && !cl.subj) cl.subj = take(dat); vg.modal = null; }
    else if (v.dat && dat && !cl.subj) cl.subj = take(dat);
    if (!cl.subj && dat && lxhi === "लगना") { // मुझे लगता है (कि) …, मुझे अच्छा लगता है
      cl.subj = take(dat);
      if (adjItem && k(adjItem.tok.hiBase) === k("अच्छा")) { vg.main = enVerb("अच्छा लगना", "like"); vg.mainLemma = "like"; adjItem = null; }
      else if (adjItem) { vg.copula = true; cl.predAdj = adjItem.tok; adjItem = null; vg.main = null; }
      else if (nps.length && STATE.has(k((nps[nps.length - 1].np.head && nps[nps.length - 1].np.head.tok || {}).text || ""))) return stative(cl, v, items, nps, adjItem, { take, byCase, nom, setWh, asSubj, opts });
      else { vg.main = enVerb("लगना", "think"); vg.mainLemma = "think"; }
    }
    if (!cl.subj && dat && (lxhi === "मिलना") && (nom().length || cl.wh === "what" || !byCase("se"))) { cl.subj = take(dat); vg.main = enVerb("मिलना", "get"); vg.mainLemma = "get"; }
    if (!cl.subj && dat && (lxhi === "आना") && nom().length && !v.vg.catenative) { cl.subj = take(dat); vg.main = enVerb("आना", "know"); vg.mainLemma = "know"; }

    const motion = MOTION.has(vg.mainLemma), vi = v.lx && v.lx.vt === "vi";
    if (vg.stative && !cl.subj && nom().length === 1) { asSubj(nom()[0]); if (!vi) vg.resultative = true; }
    const pastTrans = !v.noErg && !NOERG.has(lxhi) && v.perf && !vi && !vg.passive;
    // ---- nominative phrases
    let N = nom();
    const splitDem = (c) => { const p = c.np.demRef; c.np.dem = null; cl.subj = NP({ pron: { p: p.p, c: "nom", n: "" }, ref: p }); };
    if (!cl.subj && !dat && v.type !== "imp" && N.length && N[0].np.dem && N[0].np.demRef && N[0].np.demRef.c === "nom" && (!npHuman(N[0].np) || N[0].np.poss && N[0].np.poss.np) && !vg.passive && cl.whRole !== "subj" &&
        ((N.length === 1 && v.lx && v.lx.vt !== "vi" && !pastTrans) || (N.length === 1 && cl.wh !== "where" && motion && isPlaceTok(N[0].np.head && N[0].np.head.tok)))) splitDem(N[0]);
    if (v.let) { const s = nps.find((c) => c.c === "ko" && !c.used) || (N[0] && N[0].np.pron ? N[0] : null); vg.letSubj = s ? take(s) : NP({ pron: { p: "3sg", c: "acc", n: "" } }); vg.catenative = "let"; vg.modal = null; }
    if (!cl.subj && cl.whRole !== "subj") {
      const p = N.find((c) => c.np.pron || c.np.who && !vg.passive);
      if (p) asSubj(p);
      else if (N.length >= 2 || (N.length === 1 && cl.wh === "what" && !vi)) { if (!(N.length === 2 && isPlaceTok(N[0].np.head && N[0].np.head.tok) && motion && !npHuman(N[0].np))) asSubj(N[0]); }
      else if (N.length === 1 && !vg.passive) {
        const c = N[0], tk = c.np.head && c.np.head.tok, human = npHuman(c.np);
        const personal = v.type === "imp" || flags.mat || (v.agr && /^[12]/.test(v.agr)) || v.dat && cl.subj;
        if (vi && motion && isPlaceTok(tk) && !human && !/^where/.test(cl.wh || "")) { /* destination */ }
        else if (vi && !personal) asSubj(c);
        else if (vi && personal) { /* place or time without a marker */ }
        else if (!personal && (human || c.np.wh) && !pastTrans && v.type !== "subj" && !opts.sub) asSubj(c);
      }
    }
    if (!cl.subj && cl.whRole !== "subj" && !vg.passive) { const c = nom()[0]; if (c && c.np.head && c.np.head.quantPron === "all" && (dat || nom().length > 1)) asSubj(c); }
    N = nom();
    if (N.length) {
      const c = N[N.length - 1];
      if (motion && !cl.obj && (vi || !v.lx.vt) && !c.ger) { N.forEach((x) => { if (setWhLoc(x)) return; cl.pps.push({ prep: "to", np: take(x) }); }); }
      else { c.used = true; if (!setWh(c, null)) cl.obj = c.np; N.slice(0, -1).forEach((x) => { x.used = true; if (!cl.subj && !vg.passive && !opts.sub) cl.subj = x.np; else cl.pps.push({ prep: "bare", np: x.np }); }); }
    }
    function setWhLoc(x) { return false; }
    // ---- को
    nps.filter((c) => c.c === "ko" && !c.used).forEach((c) => {
      const np = c.np; c.used = true;
      if (c.np.who) { if (!cl.wh) cl.wh = "whom"; return; }
      if (motion && isPlaceTok(np.head && np.head.tok)) { cl.pps.push({ prep: "to", np }); return; }
      if (cl.obj || cl.wh === "what" || cl.whNP && cl.whRole !== "subj" || v.lx && v.lx.vt === "vd") { if (!cl.iobj) { cl.iobj = np; return; } }
      if (!cl.obj) { cl.obj = np; np.det = "the"; return; }
      cl.pps.push({ prep: "for", np });
    });
    ["obj", "iobj"].forEach((f) => { const o = cl[f]; if (o && o.pron && o.ref && (o.ref.near || o.ref.far && o.ref.c === "nom") && f === "obj") cl[f] = NP({ head: { demPron: o.ref.near ? "this" : "that" }, det: "the" }); });
    cases(cl, nps, vg.mainLemma, motion);
    if (adjItem) { if (v.lx && lxhi === "लगना") { vg.copula = true; cl.predAdj = adjItem.tok; } else if (vg.copula) cl.predAdj = adjItem.tok; else cl.advs.push(adjItem.tok); }
    if (cl.veryAdv || v.very) cl.advs.push(tok({ hi: "बहुत", en: ["very"] }, "बहुत"));
    if (cl.alsoItem) cl.also = cl.alsoItem.np && cl.alsoItem.np === cl.subj ? "subj" : true;
    // ---- sentence type
    if (vg.passive && cl.subj && !cl.obj) { cl.obj = cl.subj; cl.subj = null; }
    if (v.let && v.type === "imp") { cl.type = "let"; }
    else if (v.type === "imp" || flags.mat) {
      if (cl.wh || opts.q && !flags.mat) { vg.modal = "will"; cl.type = "q"; }
      else { cl.type = "imp"; if (vg.modal) vg.modal = null; vg.prog = false; cl.keepSubj = !!(cl.subj && cl.subj.pron && cl.subj.pron.p[0] === "2" && !cl.iobj); if (v.fut) cl.future = true; }
    } else if (v.type === "subj" || opts.hort) {
      const p = cl.subj ? (cl.subj.pron ? cl.subj.pron.p : "3sg") : v.agr;
      if (cl.type === "q" || opts.mild) { vg.modal = vg.modal || "will"; }
      else if (p === "1pl" || opts.hort) { cl.type = "hort"; cl.subj = null; }
      else if (/^3/.test(p) && cl.subj) { cl.type = "let"; vg.letSubj = cl.subj; vg.catenative = "let"; cl.subj = null; }
      else vg.modal = vg.modal || "will";
    } else if (v.infEnd) {
      if (cl.subj && cl.subj.pron && cl.subj.pron.p[0] === "2" || cl.time.length || flags.polite || flags.neg || motion && (cl.pps.length || cl.advs.length)) { cl.type = "imp"; cl.subj = null; cl.future = true; }
      else cl.type = "cite";
    }
    setPerson(cl, v, opts); ownWords(cl);
    return cl;
  }
  /** अपना: speakers say "my", "your", "his" for it; ato stays for "one's very own" and "each one's own". */
  function ownWords(cl) {
    const s = cl.subj, p = cl.type === "imp" ? "2sg" : cl.type === "hort" ? "1pl" : s && s.pron ? s.pron.p : s || cl.whRole === "subj" ? "3sg" : cl.person || null;
    const fix = (np) => { if (!np) return; if (np.poss && np.poss.own && !np.poss.self && p) np.poss.pron = p; if (np.ownPron) np.pron.p = p || "3sg"; if (np.poss && np.poss.np) fix(np.poss.np); if (np.coord) fix(np.coord.np); };
    [cl.obj, cl.iobj, cl.predNP, ...cl.pps.map((x) => x.np)].forEach(fix);
    cl.pre.forEach((x) => { const c = x.clause; if (!c.subj) [c.obj, c.iobj, ...c.pps.map((y) => y.np)].forEach(fix); });
  }

  /** The verb inside a clause takes its word too: "काम करके", "मदद करने के लिए". */
  function joinSub(items, sv) {
    const last = items[items.length - 1];
    if (!last || !sv.lx) return items.slice();
    const text = last.t === "np" && !last.c && last.np.head && last.np.head.tok ? last.np.head.tok.text : last.t === "adj" || last.t === "adv" ? last.tok.text : null;
    if (!text) return items.slice();
    const m = H.conjunct(text.split(" "), sv.lx.stem || sv.lx.st);
    if (!m || last.np && (last.np.adjs.length || last.np.num != null || last.np.quant || last.np.coord)) return items.slice();
    sv.lx = m.lx;
    const rest = items.slice(0, -1);
    if (last.np && last.np.poss && !last.np.poss.own && !last.np.poss.place) rest.push({ t: "np", np: last.np.poss.pron ? NP({ pron: { p: last.np.poss.pron, c: "nom", n: "" } }) : last.np.poss.np, c: "ko", from: last.from });
    return rest;
  }

  function cases(cl, nps, key0, motion) {
    nps.filter((c) => c.c && !c.used).forEach((c) => {
      c.used = true; const np = c.np, tk = np.head && np.head.tok;
      if (np.who) { if (c.c === "se" && TALK.has(key0) || c.c === "gen") cl.wh = cl.wh || "whom"; else { cl.pps.push({ raw: [W(FW.who.form, "who", "grammar", "wh"), W({ with: "agiñ ho", for: "pa", se: "hokw" }[c.c] || "ho", c.c, "grammar", "case")] }); cl.wh = cl.wh || "other"; } cl.type = "q"; return; }
      if (c.c === "se") {
        if (npHuman(np) && TALK.has(key0)) { if (!cl.obj && cl.wh !== "what") { cl.obj = np; np.det = "the"; } else cl.iobj = cl.iobj || np; return; }
        if (npHuman(np) && PEOPLE_WITH.has(key0)) { cl.pps.push({ prep: "with", np }); return; }
        if (npHuman(np) || motion && !(tk && /^(?:foot|car|bus|bicycle|train|jeep)$/.test(tk.lemma)) || isPlaceTok(tk) || (tk && TIMEW.has(k(tk.text))) || (tk && /^(?:tree|well|river|sky|ground|market)$/.test(tk.lemma))) { cl.pps.push({ prep: "from", np }); return; }
        cl.pps.push({ prep: "by", np }); return;
      }
      if (c.c === "near" && motion) { cl.pps.push({ prep: "to", np }); return; }
      if (c.c === "gen") { cl.pps.push({ prep: "of", np }); return; }
      if (c.c === "ko") { cl.pps.push({ prep: "for", np }); return; }
      if (c.c === "except") { cl.pps.push({ raw: K.genNP(np, null, {}).concat([W("ya", "except", "DAL", "case", "DAL ya 'instead; except'")]) }); return; }
      if (c.c === "erg" || c.c === "subj") { if (!cl.subj) cl.subj = np; return; }
      cl.pps.push({ prep: c.c === "than" ? "than" : c.c, np });
    });
    // "than" and "bare" (a phrase without a marker) are not places
    cl.pps = cl.pps.filter((p) => { if (p.prep === "bare") { p.raw = K.genNP(p.np, null, {}); } return true; });
  }

  /** है, था, होना: being, being somewhere, having, feeling. */
  function stative(cl, v, items, nps, adjItem, u) {
    const vg = cl.vg, { take, byCase, nom, setWh, opts } = u;
    vg.copula = true; vg.main = null; vg.mainLemma = "be";
    if (vg.perf) { vg.perf = false; vg.tense = "past"; }
    if (v.lx && v.vg.prog) vg.prog = false;
    const se = nps.find((c) => c.c === "se" && !c.used);
    const finish = () => {
      if (cl.obj && cl.obj.pron && cl.obj.ref && cl.obj.ref.c === "nom" && /^3/.test(cl.obj.pron.p)) cl.obj = NP({ head: { demPron: cl.obj.ref.near ? "this" : "that" }, det: "the" });
      cases(cl, nps, "be", false);
      if (cl.veryAdv) cl.very = true;
      if (cl.alsoItem) cl.also = cl.alsoItem.np && cl.alsoItem.np === cl.subj ? "subj" : true;
      if (v.type === "imp" && !cl.wh && cl.type !== "q" && cl.predAdj && !v.cop) { cl.type = "imp"; }
      setPerson(cl, v, opts); ownWords(cl); return cl;
    };
    const have = (owner, thing) => { vg.copula = false; vg.have = true; vg.main = mainTok(H.find("होना", "v") || { hi: "होना", en: [] }); vg.mainLemma = "have"; cl.subj = owner; if (thing) { thing.used = true; if (!setWh(thing, null)) cl.obj = thing.np; } return finish(); };
    const near = byCase("near"), dat = byCase("ko");
    let N = nom();
    const textOf = (c) => k((c && c.np && c.np.head && c.np.head.tok && c.np.head.tok.text) || "");
    // क्या हुआ? क्या हो रहा है?
    if (v.lx && cl.wh === "what" && !N.length && !dat && !near) { vg.copula = false; vg.main = mainTok(H.find("होना", "v") || { hi: "होना", en: [] }); vg.main.lx = { hi: "होना", en: ["happen", "occur"] }; vg.mainLemma = "happen"; cl.whRole = "subj"; return finish(); }
    if (near && (near.np.pron || npHuman(near.np)) && (N.length || cl.wh)) return have(take(near), N[N.length - 1]);
    if (dat) {
      const x = N[N.length - 1], s = adjItem ? k(adjItem.tok.text) : textOf(x);
      const st = STATE.get(s);
      if (st) {
        cl.subj = take(dat); if (x && !adjItem) x.used = true;
        const [kind, en] = st.split(":");
        const label = adjItem ? adjItem.tok.text : x.np.head.tok.text;
        if (kind === "adj") { cl.predAdj = tok({ hi: label, en: [en] }, label); return finish(); }
        vg.copula = false; vg.main = enVerb(label, kind === "want" ? "want" : en); vg.mainLemma = vg.main.lemma;
        const o = nom()[0]; if (o) cl.obj = take(o);
        if (!cl.obj && x && x.np.demRef) cl.obj = NP({ head: { demPron: x.np.dem }, det: "the" }); // उन्हें यह पसंद नहीं
        const g = nps.find((c) => (c.c === "gen" || c.c === "se") && !c.used); if (g && !cl.obj) { cl.obj = take(g); cl.obj.det = "the"; }
        if (x && x.np.poss && !cl.obj) cl.obj = x.np.poss.pron ? NP({ pron: { p: x.np.poss.pron, c: "nom", n: "" } }) : x.np.poss.np;
        return finish();
      }
      if (adjItem) { cl.subj = take(dat); cl.predAdj = adjItem.tok; return finish(); }
      if (N.length) return have(take(dat), x);
    }
    if (!adjItem && !cl.wh && N.length === 1 && !N[0].np.who) { const n = cl.advs.findIndex((a) => HI.adj(a) && (HI.adv(a) || 1) && /^(?:far|near|late|alone|together|different|early)$/.test(a.lemma)); if (n >= 0) { adjItem = { tok: cl.advs.splice(n, 1)[0], very: cl.veryAdv }; } }
    // "भूरे रंग का है": the colour itself is what is said
    if (!adjItem) { const g = nps.find((c) => c.c === "gen" && !c.used && c.np.adjs.length && c.np.head && c.np.head.tok && c.np.head.tok.lemma === "colour"); if (g && N.length) { g.used = true; adjItem = { tok: g.np.adjs[g.np.adjs.length - 1] }; } }
    if (adjItem) {
      const subj = N[0]; if (subj) { subj.used = true; if (!setWh(subj, "subj")) cl.subj = subj.np; }
      if (cl.wh === "who" || cl.wh === "whatN" || cl.wh === "whichN") { cl.whSubjAdj = true; }
      cl.predAdj = adjItem.tok; cl.very = cl.very || adjItem.very; if (adjItem.excess) cl.very = cl.excess = true; if (adjItem.most) { cl.predAdj._most = true; cl.mostAdj = true; }
      const than = se || byCase("than");
      if (than && !byCase("than") && /^(?:angry|happy|sad|afraid|shy)$/.test(cl.predAdj.lemma)) cl.pps.push({ raw: K.genNP(take(than), "acc", {}) });
      else if (than) cl.than = take(than);
      if (adjItem.more && !cl.than) { if (vg.neg || vg.tense === "past") cl.very = true; else cl.predAdj._more = true; }
      return finish();
    }
    if (cl.wh === "kaisa" || cl.wh === "how") { cl.wh = "how"; if (N[0]) cl.subj = take(N[0]); return finish(); }
    if (cl.wh === "howAdj") { if (N[0]) cl.subj = take(N[0]); return finish(); }
    if (cl.wh === "howmuch") { if (N[0]) { const x = take(N[0]); cl.pps.push({ raw: K.genNP(x.pron && x.ref && (x.ref.near || x.ref.far) && x.pron.p === "3sg" ? NP({ head: { demPron: x.ref.near ? "this" : "that" }, det: "the" }) : x, "acc", {}) }); } cl.price = true; return finish(); }
    if (cl.wh === "where" || cl.wh === "wherefrom") { if (N[0]) cl.subj = take(N[0]); return finish(); }
    const loc = nps.find((c) => !c.used && c.c && !["ko", "gen", "se", "erg", "like", "than", "for", "about"].includes(c.c)) || items.find((c) => c.t === "place");
    const from = se && !N.some((c) => c.np.pron == null && c !== N[0]) ? se : null;
    if (cl.wh === "what" && N.length) { cl.subj = take(N[0]); demAlone(cl); return finish(); }
    if (N.length === 1 && N[0].np.who) { N[0].used = true; cl.wh = "who"; return finish(); }
    if (N.length === 1 && (cl.veryAdv || cl.advs.some((a) => a.lemma === "थोड़ा")) && !cl.wh && N[0].np.head && N[0].np.head.tok && !N[0].np.quant) { N[0].np.quant = cl.veryAdv ? "many" : "little"; cl.veryAdv = false; cl.advs = cl.advs.filter((a) => a.lemma !== "थोड़ा"); }
    // "पानी ज़्यादा है", "लोग कम हैं": the amount is said of the thing
    if (N.length >= 2) { const l = N[N.length - 1], q = l.np, h = N[N.length - 2].np; if (q.quant && (!q.head || q.head.quantPron) && h.head && h.head.tok) { l.used = true; h.quant = q.quant; N = nom(); } }
    if (N.length >= 2) { const l = N[N.length - 1], q = l.np; if (q.head && q.head.tok && hindiOnly(q.head.tok) && !q.adjs.length && !q.poss && !q.dem && q.num == null && N[0].np.pron && !cl.wh) { l.used = true; cl.predAdj = q.head.tok; cl.subj = take(N[0]); return finish(); } }
    if (N.length >= 2) {
      const [s, p] = [N[0], N[N.length - 1]]; s.used = p.used = true;
      if (p.np.who) { cl.wh = "who"; cl.subj = s.np; demAlone(cl); return finish(); }
      if (s.np.who) { cl.wh = "who"; cl.subj = p.np; demAlone(cl); return finish(); }
      if (setWh(p, null)) { cl.subj = s.np; if (p.np.wh === "howmany") cl.there = false; demAlone(cl); return finish(); }
      if (setWh(s, "subj")) { cl.predNP = p.np; cl.whRole = null; return finish(); }
      cl.subj = s.np; cl.predNP = p.np.headless && p.np.poss ? possOnly(p.np) : p.np; if (!opts.afterRel) demAlone(cl); return finish();
    }
    if (N.length === 1) {
      const c = N[0], np = c.np; const owner = np.poss && (np.poss.pron ? NP({ pron: { p: np.poss.pron, c: "nom", n: "" } }) : np.poss.np);
      const before = loc && items.indexOf(loc) < items.indexOf(c);
      if (np.wh) { c.used = true; if (np.wh === "howmany" && owner) { np.poss = null; return have(owner, c); } setWh(c, null); if (np.wh === "howmany") cl.there = true; return finish(); }
      if (loc) { c.used = true; cl.subj = np; if (before && !np.pron) cl.there = true; return finish(); }
      if (from) { cl.subj = take(c); return finish(); }
      if (np.headless && np.poss) { cl.predNP = possOnly(np); c.used = true; return finish(); }
      if (opts.afterRel && !np.dem) { c.used = true; cl.predNP = np; return finish(); }
      if (owner && !np.dem && (np.num != null || np.quant || (vg.neg && !np.adjs.length) || npHuman(np))) { c.used = true; cl.subj = null; const t = { np: strip(np), used: false }; vg.copula = false; vg.have = true; vg.main = mainTok(H.find("होना", "v") || { hi: "होना", en: [] }); vg.mainLemma = "have"; cl.subj = owner; cl.obj = t.np; return finish(); }
      if (np.pron) { cl.subj = take(c); if (cl.type === "q" || true) { if (!cl.pps.length) cl.there = false; } if (!nps.some((q) => q.c && !q.used)) { cl.there = true; } return finish(); }
      if (np.dem && np.demRef && np.head && np.head.tok && !np.adjs.length && hindiOnly(np.head.tok)) { c.used = true; cl.subj = NP({ pron: { p: np.demRef.p, c: "nom", n: "" }, ref: np.demRef }); cl.predAdj = np.head.tok; return finish(); }
      if (np.dem && np.head && np.head.tok && (npHuman(np) || np.demRef && np.demRef.p === "3pl" && !cl.advs.length)) { c.used = true; cl.subj = NP({ pron: { p: np.demRef ? np.demRef.p : "3sg", c: "nom", n: "" }, ref: np.demRef }); cl.predNP = Object.assign({}, np, { dem: null }); return finish(); }
      if (np.dem && !np.poss && np.head && np.head.tok && !vg.neg) { c.used = true; cl.subj = NP({ head: { demPron: np.dem } }); cl.predNP = Object.assign({}, np, { dem: null }); return finish(); }
      if (HO_(v) && (cl.time.length || nps.some((q) => q.c && !q.used))) { c.used = true; cl.subj = np; cl.there = true; return finish(); }
      if (owner || np.adjs.length || c.wala) { c.used = true; cl.predNP = np; return finish(); }
      c.used = true; cl.subj = np; cl.there = true; return finish();
    }
    return finish();
  }
  const hindiOnly = (tk) => tk.unk || !!tk.lx && !tk.lx.hand && !tk.cap && !HI.noun(tk);
  const HO_ = (v) => !v.cop && v.lx && v.lx.hi === "होना";
  const possOnly = (np) => NP({ possOnly: np.poss.pron ? NP({ pron: { p: np.poss.pron, c: "nom", n: "" } }) : np.poss.np });
  /** "यह क्या है", "यह मेरा घर है": the pronoun points at a thing -> si / hwka; people stay mò. */
  function demAlone(cl) {
    const s = cl.subj; if (!s || !s.pron || !s.ref || !/^3/.test(s.pron.p)) return;
    if (s.ref.near) cl.subj = NP({ head: { demPron: "this" } });
    else if (s.ref.far && s.pron.p === "3sg" && cl.predNP && !npHuman(cl.predNP) && !(cl.predNP.head && cl.predNP.head.tok && hindiOnly(cl.predNP.head.tok)) || cl.wh === "what") cl.subj = NP({ head: { demPron: "that" } });
  }

  function setPerson(cl, v, opts) {
    if (cl.subj || cl.there || cl.type === "imp" || cl.type === "hort" || cl.type === "cite" || opts.sub || cl.whRole === "subj" || cl.wh === "who") return;
    let p = v.agr;
    if (v.dat) p = null; else if (p === "3pl" || p === "1pl") p = v.vg.modal === "will" ? (cl.type === "q" ? "2sg" : "1pl") : p === "1pl" ? "1pl" : "3pl";
    if (!p && (v.dat || (v.perf && v.lx && v.lx.vt !== "vi"))) p = cl.type === "q" ? "2sg" : "1sg";
    if (p) cl.person = p;
  }

  // ------------------------------------------------------------------ sentences
  const LEADS = [["जैसे ही", "when"], ["जब भी", "when"], ["जब तक", "until"], ["तब तक", "tab"], ["नहीं तो", "or"], ["फिर भी", "but"], ["और फिर", "then"], ["इस लिए", "so"], ["भले ही", "although"], ["इसके बाद", "then"], ["उसके बाद", "then"], ["तो भी", "but"]].map(([w, l]) => [KW(w), l]);
  const HELLO = set("नमस्ते नमस्कार हैलो हेलो हाय प्रणाम");
  const SKIP = set("अरे ओ हे अच्छा देखो सुनो भाई हाँ जी");

  function clauses(T) {
    const n = T.length, out = []; let start = 0, i = 0;
    const words = T.map((x) => x.w);
    while (i < n) {
      const v = verbAt(T, i, n);
      if (v && !v.nf) {
        // "जो आदमी आया", "चलो, …": keep going; the clause ends with this verb
        out.push({ a: start, v }); start = i = v.j; continue;
      }
      if (v) { i = v.j; continue; }
      const m = phraseAt(words, i, n); i += m && m.lx.pos !== "v" ? m.len : 1;
    }
    let tail = start < n ? [start, n] : null;
    return { out, tail };
  }

  function parse(T, q) {
    let { out, tail } = clauses(T);
    const n = T.length; let tag = false;
    if (tail) { // "…न?", "… क्या?", "खाना खाया तुमने?"
      let a = tail[0], b = tail[1];
      while (b > a && (NEG.has(T[b - 1].k) || T[b - 1].k === k("क्या") || PART.has(T[b - 1].k))) { if (out.length) { q = q || T[b - 1].k !== k("ही"); b--; } else break; }
      tail = a < b ? [a, b] : null;
    }
    const cs = [];
    out.forEach((c, x) => {
      let a = c.a, link = null; const mark = [];
      for (;;) {
        const lead = LEADS.find(([w]) => at(T, a, w, c.v.i));
        if (lead) { mark.push(lead[1]); a += lead[0].length; continue; }
        if (T[a].k === k("फिर") && a + 1 < c.v.i && T[a + 1].k === k("से")) break;
        const co = a < c.v.i ? CONJ.get(T[a].k) : a === c.v.i && CONJ.get(T[a].k);
        if (co && a < c.v.i && !(co === "but" && T[a].k === k("पर") && a > 0 && !T[a - 1].brk && x === 0)) { mark.push(co); a++; continue; }
        break;
      }
      // "मैं जब आया", "तुम अगर जाओ"
      let drop = -1;
      for (let j = a + 1; j < Math.min(a + 4, c.v.i); j++) { const co = CONJ.get(T[j].k); if (co === "when" || co === "if") { mark.push(co); drop = j; break; } }
      if (drop >= 0) { T.splice(drop, 1); const sh = (o) => { if (o.i > drop) o.i--; if (o.j > drop) o.j--; }; out.forEach((o, y) => { if (y >= x) { if (y > x && o.a > drop) o.a--; sh(o.v); } }); if (tail) tail = [tail[0] - 1, tail[1] - 1]; }
      link = mark.includes("because") ? "because" : mark.includes("ki") ? "ki" : mark[mark.length - 1] || null;
      if (mark.includes("if")) link = "if"; else if (mark.includes("when")) link = "when";
      cs.push({ a, v: c.v, link, extra: x === out.length - 1 && tail && tail[0] >= c.v.j ? tail : null, brk: c.v.j > 0 && T[c.v.j - 1].brk });
    });
    // "चलो, खाना खाएँ"
    let hort = false;
    if (cs.length > 1 && cs[0].a === cs[0].v.i && ["चलो", "चलिए", "चलें", "आओ", "आइए"].map(k).includes(T[cs[0].a].k) && (cs[1].v.type === "subj" || cs[1].v.impf && cs[1].v.agr === "3pl" && !PR.has(T[cs[1].a].k))) { hort = true; cs[1].a = cs[0].v.j; cs.shift(); if (CONJ.has(T[cs[0].a].k)) cs[0].a++; }

    cs.forEach((c, x) => {
      const relAt = (() => { for (let j = c.a; j < c.v.i; j++) { const p = PR.get(T[j].k); if (p && p.rel) return j; } return -1; })();
      const last = x === cs.length - 1;
      if (relAt >= 0) { c.rel = true; if (relAt > c.a) { const h = nounPhrase(T, c.a, relAt); if (h && h.np && h.np.head && h.np.head.tok && h.c !== "erg" && h.j >= relAt - 1) { c.head = h; c.a = relAt; } } }
      c.cl = build(T, c.a, c.v, c.extra, { q: q && last, hort, afterRel: x > 0 && cs[x - 1].rel, mild: ["if", "when", "purpose", "ki", "until"].includes(c.link) });
    });
    // relative clauses
    for (let x = 0; x < cs.length; x++) {
      const c = cs[x]; if (!c.rel) continue;
      const cl = c.cl; let slot = null, gap = "subj";
      if (cl.subj && cl.subj.relSlot) { slot = cl.subj; cl.subj = null; } else if (cl.obj && cl.obj.relSlot) { slot = cl.obj; cl.obj = null; gap = "obj"; } else if (cl.iobj && cl.iobj.relSlot) { slot = cl.iobj; cl.iobj = null; gap = "obj"; } else { const pi = cl.pps.findIndex((p) => p.np && p.np.relSlot); if (pi >= 0) { slot = cl.pps[pi].np; cl.pps.splice(pi, 1); gap = "loc"; } }
      cl.gapRole = gap; cl.type = "stmt";
      let head = c.head ? c.head.np : slot && slot.head && slot.head.tok ? slot : null;
      if (!head) head = NP({ head: { tok: tok(H.find("आदमी", "n"), "आदमी"), lemma: "person" } });
      head.relSlot = null; head.rel = cl; head.det = "the"; if (head.dem && c.head) head.dem = null;
      const attach = (m, h, cs0) => {
        const far = (np) => np && !np.rel && np.ref && np.ref.far && np.pron && /^3/.test(np.pron.p);
        const far2 = (np) => np && np.head && np.head.tok && np.dem === "that";
        for (const f of ["subj", "obj", "iobj"]) if (far(m[f])) { m[f] = h; return true; }
        for (const p of m.pps) if (far(p.np)) { p.np = h; return true; }
        for (const f of ["subj", "obj", "iobj"]) if (far2(m[f])) { m[f].rel = h.rel; m[f].dem = null; m[f].det = "the"; return true; }
        if (cs0 === "erg" || !m.subj && m.whRole !== "subj") { if (m.there) { m.there = false; } m.subj = h; m.person = null; return true; }
        if (!m.obj) { m.obj = h; return true; }
        return false;
      };
      if (x + 1 < cs.length && (!c.head || c.head.c == null || true) && x < cs.length - 1) { const m = cs[x + 1].cl; if (c.head && c.head.c === "ko" && !m.obj) m.obj = head; else attach(m, head, c.head && c.head.c); if (m.type === "stmt" && m.vg.copula && m.predNP && m.subj !== head && !m.subj) m.subj = head; cs[x + 1].link = c.link; }
      else if (x > 0) { const m = cs[x - 1].cl; const t = [m.obj, m.predNP, m.subj, ...m.pps.map((p) => p.np)].filter(Boolean); const g = t.find((np) => np.dem === "that") || t.find((np) => np.head && np.head.tok); if (g) { g.rel = cl; g.det = "the"; g.dem = null; } else { m.obj = head; } }
      else { c.fragHead = head; continue; }
      cs.splice(x, 1); x--;
    }
    return { cs, tail, q, hort };
  }

  function order(cs) {
    const O = [];
    cs.forEach((c, x) => {
      const o = { p: { clause: c.cl, toks: [], rest: [] }, role: null, person: c.cl.person || null };
      const prev = O[O.length - 1], hasSubj = !!(c.cl.subj || c.cl.whRole === "subj" || c.cl.type === "imp");
      switch (c.link) {
        case "if": case "when": case "until": case "although":
          o.role = c.link; if (c.link === "until") c.cl.vg.neg = false;
          if (x === cs.length - 1 && prev) { O.pop(); O.push(o, prev); return; }
          break;
        case "because": o.role = "because"; if (prev) { O.pop(); O.push(o, prev); return; } break;
        case "since": o.role = "because"; break;
        case "ki": if (prev) { prev.p.clause.compl = c.cl; return; } break;
        case "purpose": if (prev) { prev.p.clause.pre.push({ kind: "for", clause: c.cl }); return; } break;
        case "to": if (prev && !prev.role) prev.role = "if"; break;
        case "tab": case "where": break;
        case "so": case "but": case "or": case "then": if (!(prev && ["if", "when", "because", "although"].includes(prev.role))) o.role = c.link; break;
        default:
          if (prev && !["if", "when", "because", "although", "until"].includes(prev.role)) {
            // "मुझे लगता है वह आएगा", "उसने कहा, …"
            const m = prev.p.clause.vg.mainLemma;
            if (!c.link && ["think", "say", "know", "see", "ask", "tell"].includes(m) && !prev.p.clause.obj && !prev.p.clause.compl) { prev.p.clause.compl = c.cl; return; }
            o.role = "and"; o.shared = !hasSubj && !!prev.p.clause.subj && c.cl.type === prev.p.clause.type && !c.cl.there && !prev.p.clause.vg.neg;
          }
      }
      if (o.shared) o.person = null;
      if (o.role && o.role !== "and" && !hasSubj && prev && prev.p.clause.subj && c.cl.type === "stmt" && !c.cl.there && !c.cl.vg.copula) { c.cl.person = null; o.shared = true; }
      O.push(o);
    });
    return O;
  }

  /** No verb: "अच्छा घर", "मेरा नाम तातू", "कहाँ?" */
  function fragment(T, q) {
    const { C } = chunks(T, 0, T.length, false);
    const content = C.filter((c) => c.t === "np" || c.t === "adj" || c.t === "wh" || c.t === "kya" || c.t === "place");
    if (content.length >= 2 && content.some((c) => c.t === "np" && !c.c) && !(content.every((c) => c.t === "np" && !c.np.pron && !c.np.poss && !c.np.dem && !c.np.who)) && content[0].t !== "adj") {
      const v = { i: T.length, j: T.length, lx: null, vg: { aux: [], neg: false, modal: null, tense: null, copula: true, advs: [], catenative: null, main: null, mainLemma: "be" }, agr: null, nf: null, cop: true };
      return K.assemble([{ p: { clause: build(T, 0, v, null, { q }), toks: [], rest: [] }, role: null }], { q, excl: false }).words;
    }
    const w = [];
    C.forEach((c) => {
      if (c.t === "np" && c.c && !["gen", "ko", "erg"].includes(c.c)) w.push(...K.genPP({ prep: { se: "from", in: "in", on: "on" }[c.c] || c.c, np: c.np }, { rel: null }));
      else if (c.t === "np") { if (c.np.who) w.push(W(FW.who.form, "who", "grammar", "wh")); else w.push(...K.genNP(c.np, null, {})); if (c.c && c.c !== "gen") { const cs = { ko: "acc", in: "loc", on: "loc", se: "abl", from: "abl", until: "till", for: "dat", by: "ins", to: "loc", at: "loc" }[c.c]; const t = NP({}); if (cs) w.push(...K.genNP(Object.assign(t, { head: null }), cs, {})); } }
      else if (c.t === "adj") { const a = HI.adj(c.tok) || K.hindiWord(c.tok, "adj"); if (c.very) w.push(W(FW.very.form, "very", "grammar", "adv")); w.push(C.length <= 1 && a.src !== "hindi" ? Object.assign(a, { ap: E.attach(a.ap, "do"), note: (a.note || "") + " · adjective used as a stative verb + -do" }) : a); }
      else if (c.t === "adv") w.push(HI.adv(c.tok) || K.hindiWord(c.tok, "adv"));
      else if (c.t === "time") w.push(...K.genTime([c.time]));
      else if (c.t === "place") w.push(W(c.pl === "here" ? "so" : "íñho", c.pl, "TA", "place"));
      else if (c.t === "wh") w.push(W({ where: FW.where.form, wherefrom: FW.whereFrom.form, when: FW.whenFut.form, why: FW.why.form, how: FW.how.form, kaisa: FW.how.form, howmuch: FW.howMany.form }[c.wh] || FW.how.form, c.wh, "grammar", "wh"));
      else if (c.t === "kya") w.push(W(FW.what.form, "what", "grammar", "wh"));
      else if (c.t === "very") w.push(W(FW.very.form, "very", "grammar", "adv"));
      else if (c.t === "verb") { const v = HI.verb(mainTok(c.v.lx)); w.push(v); }
    });
    return w;
  }

  // ------------------------------------------------------------------ whole sentences that are already translated
  const normH = (s) => tokens2(s).join(" ");
  const tokens2 = (s) => (String(s).match(/[\u0900-\u0963\u0966-\u097FA-Za-z0-9]+/g) || []).map((w) => k(TYPO.get(k(w)) && w !== "ओर" ? TYPO.get(k(w)) : w).toLowerCase());
  const PHRASES = [
    ["तुम कैसे हो / आप कैसे हैं / कैसे हो / कैसे हैं आप / क्या हाल है / तुम ठीक हो / आप ठीक हैं", "No aya swdo lo?"], ["मैं ठीक हूँ / मैं अच्छा हूँ / मैं अच्छी हूँ / ठीक हूँ", "Qo aya swdu."], ["धन्यवाद / शुक्रिया / आपका धन्यवाद / बहुत धन्यवाद / बहुत बहुत धन्यवाद / बहुत शुक्रिया", "Aro' paco."],
    ["कहाँ जा रहे हो / तुम कहाँ जा रहे हो / आप कहाँ जा रहे हैं / कहाँ जा रही हो / तुम कहाँ जा रही हो", "No, no iñpa?"], ["क्या कर रहे हो / तुम क्या कर रहे हो / आप क्या कर रहे हैं / तुम क्या कर रही हो", "No nw mwdu?"],
    ["खाना खाया / क्या तुमने खाना खाया / क्या आपने खाना खाया / तुमने खाना खाया / क्या तुमने खाना खा लिया / खाना खा लिया क्या / खाना खाया क्या / आपने खाना खाया", "Apiñ dwtwku ha?", "?"], ["माफ़ करो / माफ़ कीजिए / मुझे माफ़ करो / मुझे माफ़ कर दो / मुझे माफ़ कीजिए / माफ़ कर दो", "Qwmi helo pe!"], ["सुप्रभात / शुभ प्रभात", "Aro aya."],
    ["तुम कहाँ से हो / आप कहाँ से हैं", "No no hokw?"], ["मैं ज़ीरो से हूँ", "Qo Ziro hokw."], ["क्या तुम अपातानी हो / क्या आप अपातानी हैं / तुम अपातानी हो", "No Tanw atu sw ha?"], ["यह क्या है / ये क्या है", "Si nw na?"], ["वे कब आएँगे / वे लोग कब आएँगे", "Molu nw da áakiñdo?"], ["वह क्यों नहीं आया", "Mò nwmpa áamane?"], ["यह किसकी कमीज़ है", "Hukw tarw na?"],
    ["तुमने क्या किया / तुमने क्या किया है", "No nw mwtw?"], ["यहाँ आओ / इधर आओ / यहाँ आइए / यहाँ आ जाओ", "So áato."], ["कल जल्दी आना / कल जल्दी आओ", "Koñda áakuñfa a."], ["मत खाओ / मत खाना", "Dwyo!"], ["पहले खाना खाएँ / चलो पहले खाना खाएँ / पहले खा लें", "Dwpyosa!"], ["मुझे सोने दो", "Qwmi imikwneñ pe!"], ["जल्दी खाओ", "Aga dwto a!"], ["वह गाँव में रहता है", "Mò lemba ho dùudo."], ["वे खाना चाहते हैं", "Molu apiñ dwnañdo."], ["मैं यह कर सकता हूँ / मैं कर सकता हूँ", "Qo mwlakeñdo."],
    ["मैं ठीक हूँ, और आप / मैं ठीक हूँ, और तुम / मैं ठीक हूँ और आप / मैं ठीक हूँ, आप कैसे हैं / मैं ठीक हूँ, तुम कैसे हो", "Qo aya swdu. No aya swdo lo?"],
    ["यह यामी का घर नहीं है क्या / क्या यह यामी का घर नहीं है", "Si Yami ka udema po?"], ["मैं गलत जगह आ गया / मैं गलत जगह आ गया हूँ", "Qo áagya'bwdo."],
    ["घर में बिल्ली नहीं है", "Ude ho áamì zima."], ["उसके तीन बेटे हैं", "Mòkw oho milo hiñe dùu."], ["वह बोला", "Mò lune."], ["वह नहीं आया", "Mò áamane."], ["क्या तुम वापस आ गए / वापस आ गए", "No áakurfi ha?"],
    ["यह कितने का है / कितने का है / इसका दाम क्या है / इसकी कीमत क्या है / यह कितने में है / कितना दाम है / कितना हुआ / कितने पैसे हुए", "Simi ne xwdu?"], ["तुम्हारा नाम क्या है / आपका नाम क्या है / तेरा नाम क्या है", "Nwka armyañ nwhw la pe?"], ["कितने बजे हैं / क्या समय हुआ है / कितना बजा है / क्या टाइम हुआ है", "Nehe baji do?"],
    ["मेरा नाम कन्नो है", "Qwka armyañ hww Kanno."], ["तागे कहाँ है / तागे कहाँ हैं", "Tage no ho na?"], ["पास आओ, मैं तुम्हें कुछ बताऊँगा", "So áadeto, qoya ako lukoso."], ["सब लोग यहाँ इकट्ठा हो जाओ / सब लोग यहाँ इकट्ठा हो", "Mwlañja'hw so áakuñto."], ["उसे दरवाज़े पर इंतज़ार करने दो", "Mò mi áagyá ho da'fakwne to."], ["मैं बोलूँगा, ठीक है", "Qo lucike a!"], ["क्या यह यामी का घर नहीं है? मैं ग़लत जगह आ गया हूँ", "Si Yami ka udema po? Qo áagya'bwdo."], ["क्या यह गाँव के अंदर जाने का रास्ता है", "Lemba uraho áako si pe ha?"],
    ["हाँ / हां जी / जी हाँ / जी", "Wñ."], ["नहीं / जी नहीं / ना", "Ma."], ["ठीक है / अच्छा / ठीक", "Aju."], ["स्वागत है / आपका स्वागत है / तुम्हारा स्वागत है", "Ayapa ato."], ["तुम कौन हो / आप कौन हैं", "No, hu ya pe?"], ["बैठो / बैठिए / बैठ जाओ / कृपया बैठिए", "Dùuto."], ["तुम्हारी उम्र क्या है / तुम कितने साल के हो / आपकी उम्र क्या है", null]
  ];
  let TM = null;
  /** The dictionaries' example sentences with their Hindi: [{ alts: [Apatani…], hi, src, h }] */
  function examples() {
    const X = root.APATANI_HI_EXAMPLES, out = []; if (!X) return out;
    const byId = new Map();
    ((root.APATANI_DAL && root.APATANI_DAL.examples) || []).forEach((x, i) => byId.set("DAL" + i, { ap: String(x.m || x.ap), src: "DAL dictionary", h: x.h }));
    L.entries.forEach((e) => (e.src === "TA" && e.rec && e.rec.x || []).forEach(([ap], i) => byId.set(("TA" + e.a + i).replace(/\s+/g, "_"), { ap, src: "Tanw Aguñ dictionary", h: e.a })));
    (root.APATANI_EXTRA_EXAMPLES || []).forEach((x, i) => byId.set((x.src + i).replace(/\s+/g, "_"), { ap: x.ap, src: x.note || x.src }));
    X.split("\n").forEach((l) => { const i = l.indexOf("\t"), e = i < 0 ? null : byId.get(l.slice(0, i)); if (e) out.push({ alts: e.ap.split(/\s*\/\s*(?=[A-Z])/), hi: l.slice(i + 1), src: e.src, h: e.h }); });
    return out;
  }
  function memory() {
    if (TM) return TM;
    TM = new Map();
    const put = (h, v) => { const key = normH(h); if (key && !TM.has(key)) TM.set(key, v); };
    PHRASES.forEach(([hs, ap]) => { if (ap) hs.split(" / ").forEach((h) => put(h, { ap, note: "Everyday phrase (grammar sources: Post & Kanno 2013; DAL; Tanw Aguñ)" })); });
    examples().forEach(({ alts, hi, src, h }) => {
      const ap = (/\?\s*$/.test(hi) && alts.find((a) => /\?\s*$/.test(a))) || alts[0];
      put(hi, { ap, hi, note: "Example sentence from the " + src + (h ? " (s.v. " + h + ")" : "") + (alts.length > 1 ? ". Also said: " + alts.filter((a) => a !== ap).join(" / ") : "") });
    });
    (root.ApataniStorage && root.ApataniStorage.getCorrections ? root.ApataniStorage.getCorrections() : []).forEach((c) => { if (H.isDeva(c.en)) TM.set(normH(c.en), { ap: c.ap, note: "Your saved correction" }); });
    return TM;
  }

  // ------------------------------------------------------------------ public API
  // Hindi labels for the words the generator adds (shown under each Apatani word)
  const LABEL = { "in/at/to": "में/पर/को", "from": "से", "with/by": "से", "for": "के लिए", "until": "तक", "through": "से होकर", "together with": "के साथ", "(object)": "को", "of": "का", "'s": "का", "has": "के पास", "(topic)": "—", "(this/that)": "—", "and": "और", "or": "या", "but": "लेकिन", "if": "अगर", "when/while": "जब", "after": "के बाद", "before": "से पहले", "because": "क्योंकि", "(and) so": "इसलिए", "so": "इसलिए", "then": "फिर", "that": "वह", "although": "हालाँकि", "very": "बहुत", "all": "सब", "many": "बहुत", "again": "फिर से", "also": "भी", "only": "सिर्फ़", "who": "कौन", "whom": "किसे", "whose": "किसका", "what": "क्या", "which": "कौन सा", "where": "कहाँ", "where from": "कहाँ से", "when": "कब", "why": "क्यों", "how": "कैसे", "how many": "कितने", "?": "?", "(plural)": "लोग/बहुवचन", "this": "यह", "that ": "वह", "here": "यहाँ", "there": "वहाँ", "from here": "यहाँ से", "from there": "वहाँ से", "does not have": "नहीं है", "there is no": "नहीं है", "there is": "है", "is (there)": "है", "is": "है", "was": "था", "am/are": "हूँ/हैं", "has (animate)": "है", "has (thing)": "है", "is not": "नहीं है", "own": "अपना", "like": "जैसा", "about": "के बारे में", "without": "के बिना", "because of": "की वजह से", "behind": "के पीछे", "under": "के नीचे", "above": "के ऊपर", "near": "के पास", "inside": "के अंदर", "outside": "के बाहर", "front": "के सामने", "middle": "के बीच", "o'clock": "बजे", "at": "पर", "on": "को", "half": "आधा", "(subject of relative clause)": "का", "or ": "या", "me": "मुझे", "than": "से", "(than)": "से", "a little": "थोड़ा", "something": "कुछ", "every": "हर", "be": "होना", "yes": "हाँ", "no": "नहीं", "not": "नहीं",
    "today": "आज", "yesterday": "कल", "tomorrow": "कल", "now": "अभी", "tonight": "आज रात", "this morning": "आज सुबह", "last night": "कल रात", "yesterday morning": "कल सुबह", "yesterday evening": "कल शाम", "tomorrow morning": "कल सुबह", "next month": "अगले महीने", "last month": "पिछले महीने", "this month": "इस महीने", "next year": "अगले साल", "last year": "पिछले साल", "this year": "इस साल", "always": "हमेशा", "sometimes": "कभी-कभी", "every day": "रोज़", "once": "एक बार", "twice": "दो बार", "later": "बाद में", "nowadays": "आजकल", "morning": "सुबह", "evening": "शाम", "night": "रात", "afternoon": "दोपहर" };
  const PLABEL = { "1sg": ["मैं", "मुझे", "मेरा", "मेरे लिए", "मेरे पास"], "2sg": ["तुम", "तुम्हें", "तुम्हारा", "तुम्हारे लिए", "तुम्हारे पास"], "3sg": ["वह", "उसे", "उसका", "उसके लिए", "उसके पास"], "1pl": ["हम", "हमें", "हमारा", "हमारे लिए", "हमारे पास"], "2pl": ["तुम लोग", "तुम लोगों को", "तुम लोगों का", "तुम लोगों के लिए", "तुम लोगों के पास"], "3pl": ["वे", "उन्हें", "उनका", "उनके लिए", "उनके पास"] };
  const PFORM = new Map(); for (const p in PLABEL) ["nom", "acc", "gen", "dat", "poss"].forEach((c, i) => PFORM.set(G.pronouns[p][c], PLABEL[p][i]));
  function label(w) {
    const pf = w.src === "grammar" && PFORM.get(w.ap[0].toLowerCase() + w.ap.slice(1));
    if (w.hi || H.isDeva(w.en)) return w;
    if (pf && /^(?:pron|poss|rel)/.test(w.role || "")) { w.en = pf; return w; }
    if (!w.en) return w;
    if (w.role === "comp") w.en = "कि";
    else if (LABEL[w.en]) w.en = LABEL[w.en];
    else if (w.src === "name") { const h = H.NAME_LA.get(String(w.en).toLowerCase()); if (h) w.en = h; }
    else if (/^\d+$/.test(w.en)) w.en = H.numWord(+w.en);
    return w;
  }

  // "तुम कितने साल के हो?" -> "तुम्हारी उम्र कितनी है?"
  const OWN = { "तुम": "तुम्हारी", "आप": "आपकी", "वह": "उसकी", "वो": "उसकी", "यह": "इसकी", "तू": "तुम्हारी" };
  // "पैर में चोट लगी है" is said as "there is a wound on the leg"
  const recast = (t) => t.replace(/(चोट|घाव|दर्द) (?:लगी|लगा|लग गई|लग गया|आई|हो रहा|हो रही) (?:हुई |हुआ )?(है|था|थी)/g, "$1 $2").replace(/^(\S+) कितने (?:साल|बरस|वर्ष) (?:का|के|की) (?:हो|हैं|है|हूँ)/, (m, a) => (OWN[a] || a + " की") + " उम्र कितनी है")
    .replace(/^(\S+(?: \S+)?) (\S+) (?:साल|बरस|वर्ष) (?:का|के|की) (?:हूँ|है|हैं|हो)(?=\s*[।.?!]?$)/, (m, a, n) => (H.number([n], 0, 1) ? (a === "मैं" ? "मेरी" : OWN[a] || a + " की") + " उम्र " + n + " साल है" : m));
  function translateSentence(s, opts) {
    const T = tokens(recast(s.text)); if (!T.length) return null;
    const m = opts && opts.noMemory ? null : memory().get(normH(s.text));
    if (m) return { words: [Object.assign(W(m.ap, s.text, "memory", "sentence", m.note), { hi: true })], text: m.ap, memory: true };
    // "हाँ, …" / "नहीं, …"
    let lead = null;
    if (T.length > 1 && T[0].brk && [k("हाँ"), k("नहीं")].includes(T[0].k)) { lead = T.shift().k === k("हाँ") ? W("wñ", "yes", "TA", "interjection") : W("ma", "no", "TA", "interjection"); }
    else if (T.length > 1 && T[0].brk && HELLO.has(T[0].k)) lead = K.hindiWord({ hi: T.shift().text }, "interjection");
    if (lead) { const m2 = opts && opts.noMemory ? null : memory().get(T.map((t) => t.k).join(" ").toLowerCase()); if (m2) return { words: [lead, W(",", "", "grammar", "punct"), Object.assign(W(m2.ap, T.map((t) => t.text).join(" "), "memory", "sentence", m2.note), { hi: true })], text: K.cap(lead.ap) + ", " + m2.ap, memory: true }; }
    while (T.length > 1 && T[0].brk && SKIP.has(T[0].k)) T.shift();
    if (T.length > 1 && T[0].k === k("अरे")) T.shift();
    const en = T.flatMap((t) => t.f.slice(0, 2).flatMap((f) => (f.lx.en || []).slice(0, 1))).filter(Boolean);
    return K.withContext(en, () => {
      const p = parse(T, s.q);
      let words, text;
      if (p.cs.length === 1 && p.cs[0].fragHead) {
        words = K.genNP(p.cs[0].fragHead, null, {}); text = K.cap(words.map((w) => w.ap).join(" ")) + ".";
      } else if (!p.cs.length) {
        words = fragment(T, s.q); text = words.map((w) => w.ap).join(" ") + (s.q ? "?" : s.excl ? "!" : s.stop || words.length > 2 ? "." : ""); text = K.cap(text);
      } else {
        const sent = { q: p.q || p.cs[p.cs.length - 1].cl.type === "q", excl: s.excl };
        const r = K.assemble(order(p.cs), sent); words = r.words; text = r.text;
      }
      if (lead) { words.unshift(lead, W(",", "", "grammar", "punct")); text = K.cap(lead.ap) + ", " + text[0].toLowerCase() + text.slice(1); }
      // an English word nobody has an Apatani word for ("admission") stays as it was typed, like a Hindi one
      words.forEach((w) => { if (w.src === "unknown" && /^[A-Za-z][A-Za-z'’-]*$/.test(w.en || "") && T.some((x) => x.text.toLowerCase() === w.en.toLowerCase())) { const shown = w.ap; w.ap = w.en; w.src = "hindi"; w.note = ""; text = text.split(shown).join(w.en); } });
      return { words: words.map(label), text: K.cap(text), memory: false };
    });
  }

  function sentences(text) {
    const out = [];
    (String(text).replace(/(\d)[.:](\d)/g, "$1\u2024$2").match(/[^।॥.!?\n]+[।॥.!?]*/g) || []).forEach((s) => { const t = s.replace(/\u2024/g, ".").trim(); if (/[\u0900-\u097FA-Za-z0-9]/.test(t)) out.push({ text: t, q: /\?/.test(t.slice(-3)), excl: /!/.test(t.slice(-3)), stop: /[।.]\s*$/.test(t) }); });
    return out;
  }

  function translate(text, opts) {
    const result = { input: text, direction: "hi-ap", sentences: [], words: [], text: "", notes: [], coverage: 1, unknown: [], approx: [], kept: [] };
    if (!text || !text.trim()) return result;
    sentences(text).forEach((s) => {
      const r = translateSentence(s, opts); if (!r) return;
      result.sentences.push({ en: s.text, ap: r.text, words: r.words, memory: r.memory });
      result.words.push(...r.words);
    });
    result.text = result.sentences.map((s) => s.ap).join(" ");
    const content = result.words.filter((w) => !["punct", "q"].includes(w.role));
    const kept = content.filter((w) => w.src === "hindi"), unk = content.filter((w) => w.src === "unknown");
    result.kept = [...new Set(kept.map((w) => w.en))]; result.unknown = unk.map((w) => w.en);
    result.coverage = content.length ? 1 - (unk.length + kept.length) / content.length : 1;
    const apx = content.filter((w) => w.approx); result.approx = apx.map((w) => ({ en: w.en, via: w.approx.via, rel: w.approx.rel, ap: w.ap }));
    if (kept.length) result.notes.push({ id: "kept", words: result.kept });
    if (apx.length) result.notes.push({ id: "approx", words: [...new Set(apx.map((w) => w.en))] });
    if (content.some((w) => w.inferred || w.src === "inferred")) result.notes.push({ id: "inferred", words: [] });
    return result;
  }

  root.ApataniHi2Ap = { translate, tokens, parse, chunks, verbAt, normH, resetMemory: () => { TM = null; }, resetIndex: () => { TM = null; }, _HI: HI, fromGloss, candidates, isKnown: known,
    PHRASES, examples, LABEL, HUMANKEYS, PLACEKEYS, headWord };
})(typeof window !== "undefined" ? window : globalThis);
