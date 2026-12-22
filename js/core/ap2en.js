// Apatani -> English translator.
//
// 1. Normalise spelling: ALDC (qo, qwka, dwtwku) and community/DAL spelling (ngo, ngiika, diitiiku),
//    with or without tone marks and glottal stops, meet on ApataniLex.loose().
// 2. Analyse each word: function-word table, whole-word dictionary match, or root + suffix chain
//    (suffixes from grammar.js, stripped right to left, nasal sandhi undone).
// 3. Build an interlinear gloss, then English: Apatani is SOV, so the generator reorders into
//    Subject Verb Object Place Time and conjugates the English verb from the tense/person suffixes.
(function (root) {
  "use strict";

  const G = root.APATANI_GRAMMAR;
  const L = root.ApataniLex;
  const NUM = root.ApataniNumbers;
  const K = (s) => L.loose(s);

  // Roots attested in everyday DAL/TA sentences get a prior over rare homographs.
  const CORE = new Set(Object.values(L.PREFER).map((a) => L.toneKey(a)).concat(["áa", "iñ", "dw", "bi", "ka", "kapa", "lu", "luko", "mw", "dùu", "imi", "puri", "ke", "ciñ", "rww", "tañ", "pyu'", "laa", "pu", "hu", "ca", "to", "nu", "heñ", "ha", "dw", "dùu", "xww", "ri", "gai'"]).map((x) => L.toneKey(x)));
  // English nouns Apatani speakers use as loans (DAL: chair, school, pen, ball, car, bank …)
  // Personal names that occur in DAL / P&K example sentences (so they are not read as words).
  const NAMES = new Set("tamo tara tage yami akku anya kano obin taki tapu naku nanya yalu kanno hage tallo punyo tadu koj kago hibu nending rubu chobin".split(" "));
  const LOANS = new Set("school chair table pen pencil car gari bus truck phone mobile computer doctor hospital office bank market bazar ball tea coffee bicycle train plane television tv radio police government governor minister college university class exam ticket film movie video bottle hotel shop church temple station road bridge medicine photo camera football cricket marble frame".split(" "));

  // ------------------------------------------------------------------ closed classes
  const FUNC = new Map();
  function fw(forms, info) { [].concat(forms).forEach((f) => FUNC.set(K(f), Object.assign({ form: f }, info))); }

  const PERSON_EN = { "1sg": ["I", "me", "my", "mine"], "2sg": ["you", "you", "your", "yours"], "3sg": ["he", "him", "his", "his"], "1du": ["we two", "us two", "our", "ours"], "2du": ["you two", "you two", "your", "yours"], "3du": ["they two", "them", "their", "theirs"], "1pl": ["we", "us", "our", "ours"], "2pl": ["you all", "you all", "your", "yours"], "3pl": ["they", "them", "their", "theirs"] };
  Object.entries(G.pronouns).forEach(([p, f]) => {
    const en = PERSON_EN[p];
    fw(f.nom, { kind: "pron", p, cs: "nom", en: en[0] });
    fw(f.acc, { kind: "pron", p, cs: "acc", en: en[1] });
    fw(f.gen, { kind: "pron", p, cs: "gen", en: en[2] });
    fw(f.dat, { kind: "pron", p, cs: "dat", en: "for " + en[1] });
    fw(f.poss, { kind: "pron", p, cs: "poss", en: en[3] });
  });
  // community spellings that the loose key does not reach
  fw(["ngo", "ngu"], { kind: "pron", p: "1sg", cs: "nom", en: "I" });
  fw(["ngiika", "ngika"], { kind: "pron", p: "1sg", cs: "gen", en: "my" });
  fw(["ngiimi"], { kind: "pron", p: "1sg", cs: "acc", en: "me" });
  fw(["ngiikii", "qwkw"], { kind: "pron", p: "1sg", cs: "poss", en: "mine" });
  fw(["niika", "nwka"], { kind: "pron", p: "2sg", cs: "gen", en: "your" });
  fw(["niimi", "nwmi"], { kind: "pron", p: "2sg", cs: "acc", en: "you" });
  fw(["mo", "moo"], { kind: "pron", p: "3sg", cs: "nom", en: "he" });
  fw(["moka", "mooka"], { kind: "pron", p: "3sg", cs: "gen", en: "his" });
  fw(["momi"], { kind: "pron", p: "3sg", cs: "acc", en: "him" });
  fw(["mokii", "mokw"], { kind: "pron", p: "3sg", cs: "poss", en: "his" });
  fw(["ngunu", "qunu"], { kind: "pron", p: "1pl", cs: "nom", en: "we" });
  fw(["ngunuka"], { kind: "pron", p: "1pl", cs: "gen", en: "our" });
  fw(["ngunumi"], { kind: "pron", p: "1pl", cs: "acc", en: "us" });
  fw(["nunu"], { kind: "pron", p: "2pl", cs: "nom", en: "you all" });

  fw(["si"], { kind: "dem", en: "this", pron: true });
  fw(["swka", "siika", "sika"], { kind: "dem", en: "this" });
  fw(["íñka", "inka", "hwka", "hiika"], { kind: "dem", en: "that" });
  fw(["íñsi", "insi", "hii"], { kind: "dem", en: "that", pron: true });

  fw(["mi"], { kind: "case", cs: "acc", en: "(object)" });
  fw(["pa"], { kind: "case", cs: "dat", en: "for" });
  fw(["ho"], { kind: "case", cs: "loc", en: "in/at" });
  fw(["so"], { kind: "case", cs: "here", en: "here" });
  fw(["ko"], { kind: "case", cs: "at", en: "at (the place of)" });
  fw(["daka"], { kind: "case", cs: "loc", en: "on/in" });
  fw(["hokw", "hokii", "hoki"], { kind: "case", cs: "abl", en: "from" });
  fw(["hoopa", "hopa"], { kind: "conj", en: "so", link: "so" });
  fw(["agiñ", "agin"], { kind: "case", cs: "com", en: "with" });
  fw(["ka"], { kind: "case", cs: "gen", en: "'s" });
  fw(["kw", "kii"], { kind: "case", cs: "poss", en: "has" });
  fw(["hww", "hii", "hɨɨ"], { kind: "case", cs: "top", en: "(topic)" });
  fw(["fihe", "lyihe"], { kind: "case", cs: "till", en: "until" });
  fw(["atañ", "atan"], { kind: "plural", en: "(plural)" });
  fw(["la"], { kind: "conj", en: "and", link: "and" });
  fw(["nyi"], { kind: "conj", en: "and", link: "and" });
  fw(["hela"], { kind: "conj", en: "and then", link: "then" });
  fw(["hojalo"], { kind: "conj", en: "but", link: "but" });
  fw(["jalo"], { kind: "conj", en: "although", link: "although" });
  fw(["ma'lo", "malo"], { kind: "conj", en: "or", link: "or" });
  fw(["koda"], { kind: "conj", en: "if", link: "if" });
  fw(["hokoda"], { kind: "conj", en: "then", link: "then" });
  fw(["ha", "ah", "an"], { kind: "part", q: "yn", en: "?" });
  fw(["na", "nâ"], { kind: "part", q: "wh", en: "?" });
  fw(["lo"], { kind: "part", q: "tag", en: "(right?)", alt: { kind: "case", cs: "ins", en: "with" } });
  fw(["a"], { kind: "part", en: "(ok!)" });
  fw(["pe"], { kind: "part", en: "(please, for me)", impme: true });
  fw(["ke", "cho", "byo", "po", "yuke"], { kind: "part", en: "" });
  fw(["hu"], { kind: "wh", en: "who" });
  fw(["humi"], { kind: "wh", en: "whom" });
  fw(["hukw", "huka"], { kind: "wh", en: "whose" });
  fw(["nw", "nii"], { kind: "wh", en: "what" });
  fw(["nwmpa", "niimpa", "nwmopa"], { kind: "wh", en: "why" });
  fw(["nwtañpà", "niitampa", "nwtañpa"], { kind: "wh", en: "how" });
  fw(["ne"], { kind: "wh", en: "how many" });
  fw(["niido"], { kind: "wh", en: "when", past: true });
  fw(["niida"], { kind: "wh", en: "when" });
  fw(["wñ", "iin"], { kind: "interj", en: "yes" });
  fw(["aju"], { kind: "interj", en: "OK" });
  fw(["sw", "sii"], { kind: "cop", en: "is" });
  fw(["tw", "tii"], { kind: "cop", en: "was", past: true });
  fw(["zima", "nyima"], { kind: "exist", neg: true, en: "there is no" });
  fw(["dùu", "du"], { kind: "exist", anim: true, en: "is (there)" });
  fw(["do", "doo"], { kind: "exist", en: "is (there)" });
  fw(["da'", "da"], { kind: "exist", en: "is (standing there)" });
  fw(["anoo"], { kind: "adv", en: "very" });
  fw(["mwlañ", "miilan"], { kind: "quant", en: "all" });
  fw(["mwlañja", "miilanja"], { kind: "quant", en: "everyone", pron: true });
  Object.entries(G.timeWords).forEach(([en, ap]) => fw(ap, { kind: "time", en }));
  fw(["siilo", "silo"], { kind: "time", en: "today" });
  fw(["billyo", "biilyo"], { kind: "time", en: "yesterday" });
  fw(["arda"], { kind: "time", en: "tomorrow" });

  // Small words read from the example sentences (DAL), where the dictionaries list a rarer homograph
  fw(["simi"], { kind: "dem", en: "this", pron: true, cs: "acc" });
  fw(["íñmi", "íñsimi", "hwmi"], { kind: "dem", en: "that", pron: true, cs: "acc" });
  fw(["hoka"], { kind: "case", cs: "loc", en: "in/at" });                       // Yapuñ hoka jomu 'the clouds in the sky'; after a verb: when
  fw(["kokw"], { kind: "case", cs: "abl", en: "from" });
  fw(["ma"], { kind: "cop", neg: true, en: "is not" });                         // Mo Tapu ma 'he is not Tapu'
  fw(["masw"], { kind: "cop", neg: true, en: "is not" });
  fw(["doye"], { kind: "exist", past: true, en: "was (there)" });
  fw(["mwlanru"], { kind: "quant", en: "all" });
  fw(["nwñpa"], { kind: "wh", en: "why" });
  fw(["nooho", "nohopa"], { kind: "wh", en: "where" });
  fw(["nwhw", "nwbo"], { kind: "wh", en: "which" });
  fw(["zañ", "yu", "aha", "ya", "añ"], { kind: "part", en: "" });               // emphasis: Mò Tubin zañ 'he is Tubin'
  // The everyday meaning of a root when it has several (matched on the dictionary meaning)
  const USUAL = new Map(Object.entries({ "adóo": /^(?:distant|far)/, "kapyo": /good looking|beautiful/, "heñpyo": /^happy/, "atúu": /^small|be small/, "aruñ": /near|vicinity/, "ahì": /fruit/, "puri": /^(?:to )?(?:read|study)/, "sokuñ": /play/, "pa": /^(?:to )?cut/, "har": /^to bathe/, "gyo'": /call/, "tacin": /understand/, "aju'": /weak|sick/, "so": /^to play/, "lu": /^(?:to )?(?:speak|say)/, "apo": /come into/, "puu": /flower/, "aya": /^good/, "mida": /^marriage/, "dw": /^(?:to )?eat/ }).map(([a, re]) => [K(a), re]));

  const SPELT = new Set(["sww"].map((w) => L.toneKey(w))); // "sww" = cow, "sw" = is
  const NUMWORD = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  // borrowed words in Apatani spelling (written by the English/Hindi -> Apatani side): bañs garw = bus
  const LOAN_AP = new Map(Object.entries({ "bañs garw": "bus", "bañs": "bus", "haspatvr": "hospital", "gari": "car", "garw": "car", "uskul": "school", "iskul": "school", "sarw": "teacher", "bwjvr": "market", "dukañ": "shop", "tebul": "table", "kursi": "chair" }).map(([a, e]) => [K(a), e]));

  // two-word function expressions
  const MULTI = new Map();
  function mw(forms, info) { [].concat(forms).forEach((f) => MULTI.set(K(f), Object.assign({ form: f }, info))); }
  mw(["no ho", "nooho"], { kind: "wh", en: "where" });
  mw(["no hokw", "no hokii"], { kind: "wh", en: "where from" });
  mw(["nw da", "nii da"], { kind: "wh", en: "when" });
  // "next month", "last month" (DAL: Inekunw pwlo)
  [["hwba'", "next"], ["hwba", "next"], ["inekunw", "last"], ["swka", "this"]].forEach(([a, r]) => { mw([a + " pwlo", a + " pwlò"], { kind: "time", en: r + " month" }); if (r !== "this") mw([a + " azañ"], { kind: "time", en: r + " year" }); });
  mw(["nehe baji"], { kind: "wh", en: "what time" });
  mw(["nw do", "nii do"], { kind: "wh", en: "when", past: true });
  mw(["agiñ ho", "agin ho"], { kind: "case", cs: "com", en: "with" });
  mw(["hwka hoopa", "hiika hopa", "íñka hoopa"], { kind: "conj", en: "so", link: "so" });
  mw(["aro' paco", "aro paco", "paya paco", "paya-pacho"], { kind: "interj", en: "thank you" });
  mw(["atañ si", "atañ hw", "atañ hww"], { kind: "plural", en: "(plural)" });
  mw(["anoo ahi", "anoo ácì"], { kind: "adv", en: "very" });
  mw(["mwdó hu", "miido hu"], { kind: "verbroot", en: "rain", root: "mwdó hu" });

  // ------------------------------------------------------------------ suffixes
  // gloss, slot (lower = closer to root), and what they mean for English generation
  const SUF = [
    // endings counted in the example sentences (js/data/dal.js) that the grammars do not list separately
    ["marañpa", { t: "before", neg: false, g: "before", slot: 8 }], ["marañ", { t: "notyet", g: "not yet", slot: 8 }], ["mapa", { t: "without", g: "without", slot: 8 }],
    ["fihepa", { t: "until", g: "until", slot: 8 }], ["kuma", { t: "pastneg", g: "did not", slot: 8 }], ["lakuma", { d: "can", t: "pastneg", g: "could not", slot: 8 }],
    ["ladwma", { d: "can", t: "maynot", neg: true, g: "may not be able to", slot: 8 }], ["lama", { d: "can", neg: true, g: "cannot", slot: 6 }], ["lakema", { d: "can", neg: true, g: "cannot", slot: 6 }], ["lakemane", { d: "can", t: "pastneg", g: "could not", slot: 8 }], ["lakiñ", { d: "can", g: "can", slot: 2 }], ["la'", { d: "can", g: "can", slot: 2, bare: true }],
    ["totwka", { t: "imp", g: "command", slot: 8 }], ["twka", { t: "imp", g: "command", slot: 8 }], ["dorañ", { t: "prog", g: "still -ing", slot: 7 }], ["tama", { t: "futneg", g: "will not", slot: 7 }],
    ["haja", { d: "too", g: "too much", slot: 3 }], ["ja", { d: "most", g: "most / first", slot: 2 }], ["bw", { d: "compl", g: "completely", slot: 3 }], ["za", { d: "pl", g: "(they)", slot: 2 }], ["nw", { t: "nmlz", g: "(the one) that", slot: 8 }],
    ["kwle", { t: "when", g: "when", slot: 9 }], ["kwneñdo", { t: "let3", g: "let (him/her)", slot: 8 }], ["jalo", { t: "though", g: "even if", slot: 9 }],
    ["kiñmane", { t: "mustnot", g: "must not", slot: 8 }], ["keñmane", { t: "mustnot", g: "must not", slot: 8 }],
    ["kwneñ", { t: "letme", g: "let (me)", slot: 8 }], ["kwneto", { t: "let3", g: "let (him/her)", slot: 8 }], ["kwneñto", { t: "let3", g: "let (him/her)", slot: 8 }],
    ["sw", { d: "cop", g: "be", slot: 3 }],
    ["kiñdo", { t: "fut", g: "will", slot: 7 }], ["keñdo", { t: "fut", g: "will", slot: 7 }],
    ["lakeñ", { d: "can", g: "can", slot: 2 }], ["laken", { d: "can", g: "can", slot: 2 }],
    ["tafi", { t: "fut1", g: "will (I)", slot: 7 }], ["twku", { t: "perf", g: "has done", slot: 7 }],
    ["neku", { t: "perf", g: "has done", slot: 7 }], ["mane", { t: "pastneg", g: "did not", slot: 7 }],
    ["lado", { t: "prog", g: "is -ing", slot: 7 }], ["nedo", { t: "may", g: "may", slot: 7 }], ["todo", { t: "may", g: "may", slot: 7 }],
    ["tema", { t: "futneg", g: "will not", slot: 7 }], ["kima", { t: "futneg", g: "will not", slot: 7 }], ["kema", { t: "futneg", g: "will not", slot: 7 }], ["fayo", { t: "proh", g: "don't (later)", slot: 8 }], ["yoka", { t: "proh", g: "you may not", slot: 8 }],
    ["duran", { t: "prog", g: "still -ing", slot: 7 }],
    ["nañ", { d: "want", g: "want to", slot: 2 }], ["ciñ", { d: "knowhow", g: "know how to", slot: 2 }],
    ["kiñ", { d: "should", g: "should", slot: 3 }], ["keñ", { d: "should", g: "should", slot: 3 }],
    ["nwñ", { t: "nmlz", g: "(the one) that", slot: 8 }], ["pyo", { d: "first", g: "first / easily", slot: 2 }],
    ["du", { t: "pres", g: "present", slot: 7 }], ["do", { t: "pres", g: "present", slot: 7 }],
    ["to", { t: "past1|imp", g: "past (I) / command", slot: 7 }], ["ne", { t: "past", g: "past", slot: 7 }], ["te", { t: "past", g: "past (went and)", slot: 7 }],
    ["tw", { t: "perf", g: "has done", slot: 7 }], ["ku", { t: "already", g: "already", slot: 8 }],
    ["ci", { t: "fut1", g: "will (I)", slot: 7 }], ["fi", { t: "going", g: "going to", slot: 7 }],
    ["ma", { neg: true, g: "not", slot: 6 }], ["yo", { t: "proh", g: "don't", slot: 8 }], ["sa", { t: "hort", g: "let's", slot: 8 }],
    ["pe", { t: "impme", g: "please (for me)", slot: 9 }], ["fa", { t: "imppol", g: "please (later)", slot: 8 }], ["qe", { t: "imp", g: "command", slot: 8 }],
    ["pa", { t: "purp", g: "in order to", slot: 8 }], ["la", { t: "seq", g: "and (then)", slot: 8 }],
    ["ke", { t: "", g: "(new information)", slot: 10, part: true }],
    ["bi", { d: "ben", g: "for (someone)", slot: 1 }], ["ko", { d: "pass", g: "passive", slot: 1 }], ["ya", { d: "comp", g: "more", slot: 1 }]
  ].filter(([, info]) => !info.bare).map(([f, info]) => Object.assign({ f, k: K(f) }, info)).sort((a, b) => b.k.length - a.k.length);

  // ------------------------------------------------------------------ word analysis
  function entriesFor(key, preferPos) {
    const list = L.ap(key);
    return list;
  }

  function sandhiVariants(stem) {
    const v = [stem];
    if (/n$/.test(stem)) v.push(stem);                // ñ written n before t/d is the same in the loose key
    if (/m$/.test(stem)) v.push(stem.slice(0, -1) + "n");
    if (/q$/.test(stem)) v.push(stem.slice(0, -1) + "n");
    v.push(stem + "n");                               // ñ dropped before m/n/l/r/y
    return [...new Set(v)];
  }

  const memo = new Map();
  function analyzeWord(raw) {
    const word = raw.replace(/[.,!?;:"“”()]/g, "");
    const key = K(word);
    if (!key) return [];
    if (memo.has(key + "|" + word)) return memo.get(key + "|" + word);
    const out = [];
    const f = FUNC.get(key);
    // "sww" (cow) is not "sw" (is): a longer spelling that the dictionary has as its own word comes first
    if (f) out.push({ word, kind: f.kind, fw: f, score: SPELT.has(L.toneKey(word)) ? 40 : 100 });
    const whole = L.ap(word);
    whole.forEach((e) => out.push({ word, kind: "lex", entry: e, sufs: [], score: 52 + (L.toneKey(e.a) === L.toneKey(word) ? 6 : 0) + Math.log2(1 + (e.f || 0)) * 0.7 + (e.src === "TA" ? 2 : 0) + (CORE.has(L.toneKey(e.a)) ? 6 : 0) - (e.extra ? 14 : 0) }));
    // suffix stripping
    const seen = new Set();
    const rawWord = String(word).normalize("NFC").toLowerCase();
    function strip(stem, sufs, depth) {
      if (depth > 4 || stem.length < 1) return;
      for (const s of SUF) {
        if (!stem.endsWith(s.k) || stem.length <= s.k.length) continue;
        // suffix order: each new (inner) suffix must sit in a lower slot than the one after it
        if (sufs.length && (s.slot > sufs[0].slot || s.slot === 7 && sufs[0].slot === 7)) continue; // one tense ending only
        const rest = stem.slice(0, -s.k.length);
        const chain = [s].concat(sufs);
        for (const r of sandhiVariants(rest)) {
          const id = r + "|" + chain.map((c) => c.f).join("-");
          if (seen.has(id)) continue;
          seen.add(id);
          const ents = L.ap(r);
          ents.forEach((e) => {
            const verbal = chain.some((c) => c.t || c.d || c.neg);
            const posFit = e.p === "v" ? 10 : e.p === "adj" ? 8 : e.p === "n" ? (chain.length === 1 && (chain[0].neg || chain[0].t === "pres") ? 3 : chain.some((c) => c.t && c.t !== "pres" && c.t !== "past") ? -12 : -2) : -6;
            const score = 44 + posFit - chain.length * 2 + Math.min(r.length, 6) * 0.5 + Math.log2(1 + (e.f || 0)) * 0.8 + (e.src === "TA" ? 2 : 0) - (r.length <= 1 && chain.length > 2 ? 4 : 0) + (CORE.has(L.toneKey(e.a)) ? 14 : 0) + (rawWord.startsWith(String(e.a).normalize("NFC").toLowerCase()) && /[^\x00-\x7f']|(.)\1/.test(e.a) ? 8 : 0) - (e.extra ? 14 : 0); // extra sources only as a fallback
            out.push({ word, kind: "lex", entry: e, sufs: chain, score, verbal });
          });
          // function-word roots (existentials, copula) with suffixes: dùu-ne, sw-do, zima…
          const fr = FUNC.get(r);
          if (fr && (fr.kind === "exist" || fr.kind === "cop")) out.push({ word, kind: fr.kind, fw: fr, sufs: chain, score: 70 - chain.length });
        }
        strip(rest, chain, depth + 1);
      }
    }
    strip(key, [], 0);
    // numbers
    out.sort((a, b) => b.score - a.score);
    memo.set(key + "|" + word, out);
    return out;
  }

  // ------------------------------------------------------------------ English helpers
  function nlpConj(verb) {
    const words = String(verb).split(" ");
    const head = words[0];
    let c = null;
    try { c = root.nlp && root.nlp(head).verbs().conjugate()[0]; } catch (e) { c = null; }
    const rest = words.slice(1).join(" ");
    const f = (x) => (x ? x + (rest ? " " + rest : "") : verb);
    const irregular = { be: { PresentTense: "is", PastTense: "was", Participle: "been", Gerund: "being", Infinitive: "be" }, have: { PresentTense: "has", PastTense: "had", Participle: "had", Gerund: "having", Infinitive: "have" } };
    const C = irregular[head] || c || {};
    return {
      inf: f(C.Infinitive || head), pres3: f(C.PresentTense || head + "s"), past: f(C.PastTense || head + "ed"),
      ger: f(C.Gerund || head + "ing"), part: f(C.Participle || C.PastTense || head + "ed")
    };
  }

  const GLOSS_PREF = L.GLOSS_PREF, glossOf = L.glossOf;

  function cleanNounGloss(g) {
    return g.replace(/^(a|an|the) /, "");
  }

  // ------------------------------------------------------------------ sentence analysis
  function splitSentences(text) {
    return String(text).split(/(?<=[.!?।])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  }

  function tokenizeAp(s) {
    return s.replace(/(\d):(\d)/g, "$1\u2024$2").replace(/([,;:])/g, " $1 ").replace(/\u2024/g, ":").split(/\s+/).filter(Boolean);
  }

  /** Readings that the dictionaries' example sentences confirm for this word or root (js/data/ap_attest.js). */
  function attested(an) {
    const T = root.APATANI_AP_ATTEST;
    if (!an.length) return an;
    const get = (k) => { const v = T && Object.prototype.hasOwnProperty.call(T, k) ? T[k] : null; return v ? new Map(v.split(",").map((x) => { const i = x.lastIndexOf(":"); return [x.slice(0, i), +x.slice(i + 1)]; })) : null; };
    const w = get(K(an[0].word || "")), roots = new Map();
    return an.map((a) => {
      if (a.kind !== "lex") return a;
      const r = K(a.entry.a), u = USUAL.get(r); if (u && u.test(a.entry.e) && (a.entry.p !== "v" || (a.sufs || []).length)) a = Object.assign({}, a, { score: a.score + 16 });
      if (!T) return a;
      if (!roots.has(r)) roots.set(r, get("√" + r));
      const b = Math.max((w && w.get(a.entry.id)) || 0, (roots.get(r) && roots.get(r).get(a.entry.id)) || 0);
      return b ? Object.assign({}, a, { score: a.score + b }) : a;
    }).sort((x, y) => y.score - x.score);
  }

  function rescore(an, final, nextKind, owned) {
    return an.map((a) => {
      let sc = a.score;
      const sufs = a.sufs || [];
      const tense = sufs.some((x) => x.t && !["nmlz", "seq", "purp"].includes(x.t)) || sufs.some((x) => x.neg);
      if (a.kind === "lex") {
        if (owned && !sufs.length && a.entry.p === "n") sc += 14; // "my mother": a noun follows
        if (final) {
          if (tense || a.entry.p === "v" || a.entry.p === "adj") sc += 14;
          if (!sufs.length && a.entry.p === "n") sc -= 4;
        } else {
          if (tense && !["conj", "punct"].includes(nextKind)) sc -= 12;
          if (!sufs.length && a.entry.p === "n") sc += 5;
          if (!sufs.length && a.entry.p === "v" && nextKind !== "conj") sc -= 3;
        }
      }
      if ((a.kind === "exist" || a.kind === "cop") && final) sc += 10;
      return Object.assign({}, a, { score: sc });
    }).sort((x, y) => y.score - x.score);
  }

  function nextKindOf(raw, i) {
    const n = raw[i + 1];
    if (!n) return "end";
    if (/^[,;:]$/.test(n)) return "punct";
    const f = FUNC.get(K(n.replace(/[.,!?]/g, "")));
    if (f && (f.kind === "part")) return f.q === "tag" && raw[i + 2] ? "other" : "part";
    if (f && f.kind === "conj") return "conj";
    return "other";
  }

  /** Analyse one Apatani sentence into tagged items. */
  // ------------------------------------------------------------------ nearest spelling
  // A word neither dictionary knows is matched to the closest dictionary spelling, either as a
  // whole word or as a root followed by known suffixes (one letter off, two for long words).
  // With nothing that close the word is left as it is, in ⟨brackets⟩.
  let AP_KEYS = null;
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let rowMin = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < rowMin) rowMin = cur[j];
      }
      if (rowMin > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  function nearestKey(k, max) {
    AP_KEYS = AP_KEYS || L.apKeys().filter((x) => x.length >= 2 && !/\s/.test(x));
    let bd = max + 1, ties = [];
    for (const c of AP_KEYS) {
      if (c === k || Math.abs(c.length - k.length) > bd) continue;
      const d = lev(k, c, bd);
      if (d < bd) { bd = d; ties = [c]; } else if (d === bd) ties.push(c);
    }
    if (!ties.length || bd > max) return null;
    // equally close: same first letter, same length (a changed letter rather than a lost one),
    // then the more common, recorded, Tanw Aguñ word
    const score = (c) => {
      const es = L.ap(c);
      const f = Math.max(0, ...es.map((e) => e.f || 0));
      return (c[0] === k[0] ? 4 : 0) + (c.length === k.length ? 2 : 0) + (es.some((e) => e.src === "TA") ? 1 : 0) + (es.some((e) => e.au) ? 0.5 : 0) + Math.log2(1 + f) * 0.3;
    };
    ties.sort((a, b) => score(b) - score(a));
    return { key: ties[0], d: bd };
  }
  const nearMemo = new Map();
  function nearestAnalysis(word) {
    const k = K(word);
    if (nearMemo.has(k)) return nearMemo.get(k);
    let found = null;
    const tryCand = (cand, d, split) => {
      if (found && d >= found.d) return;
      const an = analyzeWord(cand).filter((a) => a.kind === "lex");
      if (an.length) found = { an, d, cand, split };
    };
    // everyday spelling writes long i as "ii", which the ALDC reading takes as w (ɨ)
    const raw = String(word).toLowerCase();
    if (/ii/.test(raw)) tryCand(raw.replace(/ii/g, "i"), 0.5, false);
    if (found || k.length < 4) { nearMemo.set(k, found); return found; }
    const whole = nearestKey(k, k.length >= 7 ? 2 : 1);
    if (whole) tryCand(whole.key, whole.d, false);
    for (const s of SUF) {
      if (!k.endsWith(s.k) || k.length - s.k.length < 3) continue;
      const r = k.slice(0, -s.k.length);
      if (L.hasAp(r)) continue; // root already known: the suffix was the problem, not the root
      const n = nearestKey(r, r.length >= 6 ? 2 : 1);
      if (n) tryCand(n.key + s.k, n.d, true);
    }
    nearMemo.set(k, found);
    return found;
  }

  function analyzeSentence(s) {
    const raw = tokenizeAp(s);
    const items = [];
    for (let i = 0; i < raw.length; i++) {
      const w = raw[i], bare0 = w.replace(/[.,!?]/g, "");
      // a Hindi word kept inside an Apatani sentence
      if (/[\u0900-\u097F]/.test(w)) { items.push({ kind: "loan", deva: true, word: w.replace(/[.,!?।"“”()]/g, "") }); continue; }
      if (/^[,;:]$/.test(w)) { items.push({ kind: "punct", word: w }); continue; }
      // multiword function expressions
      if (i + 1 < raw.length) {
        const loanAp = (x) => (LOAN_AP.get(x) || null), la2 = loanAp(K(bare0 + " " + raw[i + 1].replace(/[.,!?]/g, "")));
        if (la2) { items.push({ kind: "loan", word: la2 }); i++; continue; }
        const two = K(w.replace(/[.,!?]/g, "") + " " + raw[i + 1].replace(/[.,!?]/g, ""));
        const m = MULTI.get(two);
        if (m) { items.push({ kind: m.kind, fw: m, word: w + " " + raw[i + 1], sufs: [] }); i++; continue; }
        // (two-word entries from extra sources are left out: "aji ho" would swallow ají + ho 'at the farm')
        const lex2 = /^[,;:]$/.test(raw[i + 1]) || /[.,!?]$/.test(w) ? [] : L.ap(w.replace(/[.,!?]/g, "") + " " + raw[i + 1].replace(/[.,!?]/g, "")).filter((e) => !e.extra);
        // a verb of two words with its ending: "imi nandu" = imi nañ + du
        if (!lex2.length && K(bare0) !== K("apiñ") && !/^[,;:]$/.test(raw[i + 1]) && !/[.,!?]$/.test(w) && !FUNC.has(K(bare0)) && !FUNC.has(K(raw[i + 1].replace(/[.,!?]/g, "")))) {
          const a2 = analyzeWord(bare0 + " " + raw[i + 1].replace(/[.,!?]/g, "")).filter((a) => a.kind === "lex" && (a.sufs || []).length && !a.entry.extra && a.entry.p === "v" && /\s/.test(a.entry.a) && !/^\W*(?:by|of) (?:the )?(?:sun|moon|rain|water)/.test(a.entry.e))[0];
          if (a2) { items.push(Object.assign({}, a2, { word: w + " " + raw[i + 1].replace(/[.,!?]/g, ""), alts: [], fixed: true, final: i + 2 >= raw.length })); i++; continue; }
        }
        if (lex2.length) { items.push({ kind: "lex", entry: lex2[0], word: w + " " + raw[i + 1], sufs: [], alts: [] }); i++; continue; }
      }
      // numerals
      if (/^\d+:\d+/.test(w)) { items.push({ kind: "name", word: w.replace(/[.,!?]/g, "") }); continue; }
      if (/^\d+$/.test(w.replace(/[.,!?]/g, ""))) { items.push({ kind: "num", value: +w.replace(/[.,!?]/g, ""), word: w.replace(/[.,!?]/g, "") }); continue; }
      const num = NUM.parseApatani(raw.slice(i, i + 5).map((x) => x.replace(/[.,!?]/g, "")));
      const HUMAN_NUM = { kone: 1, anyi: 2, hiñe: 3, hinhe: 3, hinnge: 3 };
      const hn = HUMAN_NUM[L.toneKey(w.replace(/[.,!?]/g, ""))];
      if (hn) { items.push({ kind: "num", value: hn, word: w }); continue; }
      if (num && (num.used > 1 || /^(ako|azì|hiq|pwfe|yaqo|xw|kanu|pi'zi|koha|afañ|koa|anye|kone)$/i.test(L.toneKey(w.replace(/[.,!?]/g, ""))))) {
        items.push({ kind: "num", value: num.value, word: raw.slice(i, i + num.used).join(" ") }); i += num.used - 1; continue;
      }
      // classifier + numeral compounds (dorzi 'two (animals)')
      const cn = clfNumber(w);
      if (cn) { items.push({ kind: "num", value: cn.value, clf: cn.clf, word: w }); continue; }
      const bare = w.replace(/[.,!?]/g, "");
      if (LOAN_AP.has(K(bare)) && !FUNC.has(K(bare))) { items.push({ kind: "loan", word: LOAN_AP.get(K(bare)), said: bare }); continue; }
      if ((LOANS.has(bare.toLowerCase()) || (root.APATANI_LOANS && root.APATANI_LOANS[bare.toLowerCase()])) && !FUNC.has(K(bare))) { items.push({ kind: "loan", word: bare }); continue; }
      // proper names: capitalised mid-sentence and not a function word, or a known personal name
      if ((i > 0 && /^[A-Z]/.test(w) && !FUNC.has(K(bare))) || (/^[A-Z]/.test(w) && NAMES.has(bare.toLowerCase()))) { items.push({ kind: "name", word: bare }); continue; }
      const prev0 = items[items.length - 1];
      if (K(bare) === K("no") && (items.some((x) => x.kind === "pron" && x.fw.cs === "nom") || prev0 && (prev0.kind === "dem" && prev0.fw.pron || prev0.kind === "case" && prev0.fw.cs === "top")) && i + 1 < raw.length) { items.push({ kind: "wh", fw: { kind: "wh", en: "where" }, word: bare }); continue; }
      const nk = nextKindOf(raw, i), prev = items[items.length - 1], bk = K(bare);
      // "… xedo nw?" (after the verb) only asks; "V lala" = after V-ing; "da" and "ma" depend on their place
      if (bk === "nw" && nk === "end" && prev && (prev.kind === "exist" || prev.kind === "cop" || (prev.sufs || []).some((x) => x.t))) { items.push({ kind: "part", fw: { kind: "part", q: "wh", en: "?" }, word: bare }); continue; }
      if (bk === "lala" && prev && prev.kind === "lex" && prev.entry.p !== "n") { prev.sufs = (prev.sufs || []).concat({ f: "lala", t: "after", g: "after", slot: 9 }); prev.word += " " + bare; prev.fixed = true; continue; }
      if (bk === "da" && nk === "other" && prev) { items.push({ kind: "part", fw: { kind: "part", en: "" }, word: bare }); continue; }
      if (bk === "ma" && !prev) { items.push({ kind: "interj", fw: { kind: "interj", en: "no" }, word: bare }); continue; }
      if (bk === "ma" && nk !== "end" && nk !== "punct" && nk !== "part") { items.push({ kind: "part", fw: { kind: "part", en: "" }, word: bare }); continue; }
      if (bk === "malo" && prev && (prev.kind === "lex" || prev.kind === "loan") && /^(?:gwnwbo|mi|ho|ka|si|hw|simi)$/.test(K((raw[i + 1] || "").replace(/[.,!?]/g, "")))) { const roof = L.ap("malo").find((e) => /roof/.test(e.e)); if (roof) { items.push({ kind: "lex", entry: roof, word: bare, sufs: [], alts: [] }); continue; } }
      if (bk === "si" && prev && prev.kind === "plural") { continue; }
      const final = nk === "end" || nk === "punct" || nk === "part" || (nk === "conj" && K(raw[i + 1]) === K("koda"));
      let an = analyzeWord(w);
      if (!an.length && /^[A-Z]/.test(w)) { items.push({ kind: "name", word: bare }); continue; }
      let near = null;
      if (!an.length && (near = nearestAnalysis(bare))) an = near.an.map((a) => Object.assign({}, a, { word: bare, approx: { from: bare, to: near.cand } }));
      if (!an.length) { items.push({ kind: "unknown", word: bare }); continue; }
      const pv = items[items.length - 1], owned = !!pv && (pv.kind === "pron" && pv.fw.cs === "gen" || pv.kind === "dem" && !pv.fw.pron);
      an = attested(rescore(an, final, nk, owned));
      let top = an[0];
      // 'lo' in mid-sentence is the instrumental postposition, not the question particle
      if (top.kind === "part" && top.fw.q === "tag" && !final) { items.push({ kind: "case", fw: { kind: "case", cs: "ins", en: "with" }, word: bare }); continue; }
      // the word before settles a few roots: Afe' gito 'open the door', … mi dayo 'don't beat …', aya bwsido 'sings well'
      if (top.kind === "exist" && prev && prev.kind === "case" && prev.fw.cs === "acc" && /^da(?:to|yo|ne|do)$/.test(bk)) { const hit = analyzeWord("dañ" + bk.slice(2)).find((a) => a.kind === "lex"); if (hit) top = Object.assign({}, hit, { word: bare }); }
      if (top.kind === "lex" && (top.sufs || []).some((x) => x.t)) {
        // fish and a verb in ha-: "catch", not "come"
        if (K(top.entry.a) === "ha" && items.some((x) => x.entry && /^fish\b/.test(x.entry.e))) { const hit = (L.ap("ha'") || []).find((e) => /catch/.test(e.e)); if (hit) top = Object.assign({}, top, { fixed: true, entry: Object.assign({}, hit, { p: "v", e: "catch" }) }); }
        const root1 = K(top.entry.a), seen = items.slice(-3).filter((x) => x.entry).map((x) => x.entry.e).join(" ");
        if (root1 === "gi" && /\b(?:door|gate|window)\b/.test(seen)) top = Object.assign({}, top, { entry: Object.assign({}, L.ap("gi").find((e) => e.id === "ta1040") || top.entry, { e: "open" }) });
        else if (root1 === "nu" && /\b(?:cloth|clothes|clothing|shirt|garment|blanket|shawl|skirt|dress)\b/.test(seen)) { const hit = (L.ap("nu") || []).find((e) => /^to wash cloth/.test(e.e)); if (hit) top = Object.assign({}, top, { fixed: true, entry: Object.assign({}, hit, { p: "v", e: "wash" }) }); }
        // bunando "wants (to have)": DAL Qo gari bunando 'I wish to own a car'; bagwto: "bring"
        else if (root1 === "bu" && (top.sufs || []).some((x) => x.d === "want")) top = Object.assign({}, top, { fixed: true, entry: Object.assign({}, top.entry, { p: "v", e: "want" }), sufs: top.sufs.filter((x) => x.d !== "want") });
        else if (root1 === "bagw") top = Object.assign({}, top, { fixed: true, entry: Object.assign({}, top.entry, { p: "v", e: "bring" }) });
        // tama-: "not hear", unless there is something to drink
        else if (/^(?:to )?drink/.test(top.entry.e) && /^ta(?!ñ|n)/.test(bk) && !/\b(?:water|tea|beer|milk|liquor|wine|juice|coffee|medicine|soup|drink)\b/.test(seen)) { const hit = (L.ap("ta") || []).find((e) => /^listen/.test(e.e)); if (hit) top = Object.assign({}, top, { fixed: true, entry: Object.assign({}, hit, { e: "listen" }) }); }
        // a hen and pw-: "lay an egg"; food or fruit and amiñ-: "be cooked, ripe" (not ami'- "put out a fire")
        else if (root1 === "pw" && /\b(?:hen|chicken|fowl|duck|bird)\b/.test(seen)) top = Object.assign({}, top, { fixed: true, entry: Object.assign({}, top.entry, { p: "v", e: "lay an egg" }) });
        else if (root1 === "ami" && /\b(?:rice|fruit|mango|banana|vegetables?|meat|food|apple|plum|peach|curry|grain|crop)\b/.test(seen)) { const hit = (L.ap("amiñ") || []).find((e) => /cooked/.test(e.e)); if (hit) top = Object.assign({}, top, { fixed: true, entry: Object.assign({}, hit, { p: "v", e: "ripen" }) }); }
        // sa mwdo: "make tea"
        else if (root1 === "mw" && items.length && K(items[items.length - 1].word) === "sa") { const tea = (L.ap("sa") || []).find((e) => e.e === "tea" && e.p === "n"); if (tea) items[items.length - 1] = { kind: "lex", word: items[items.length - 1].word, entry: tea, sufs: [], alts: items[items.length - 1].alts, fixed: true }; }
        else if (root1 === "bwsi") top = Object.assign({}, top, { entry: Object.assign({}, top.entry, { p: "v", e: "sing" }) });
      }
      if (top.kind === "lex" && top.entry.p === "num" && !(top.sufs || []).length) { const v = NUMWORD[(String(top.entry.e).match(/[a-z]+/i) || [""])[0].toLowerCase()]; if (v) { items.push({ kind: "num", value: v, word: bare, entry: top.entry }); continue; } } // azì, hime …
      items.push(Object.assign({}, top, { alts: an.slice(1, 9), final }));
    }
    // choose between meanings of the same spelling by the rest of the sentence
    if (root.ApataniContext) root.ApataniContext.disambiguateAp(items);
    return items;
  }

  function clfNumber(w) {
    const k = K(w);
    const roots = G.numerals.clfRoots;
    for (const c of G.classifiers) {
      const ck = K(c.clf);
      if (!k.startsWith(ck)) continue;
      const rest = k.slice(ck.length);
      for (const [n, r] of Object.entries(roots)) if (K(r) === rest) return { value: +n, clf: c.clf };
      const ALT = { ye: 1, e: 1, ze: 2, nye: 2, nyi: 2, hine: 3, hinhe: 3, hiñe: 3, pe: 4, pye: 4, qohe: 5, ngo: 5, xe: 6, khe: 6, khii: 6 };
      for (const [a, n] of Object.entries(ALT)) if (K(a) === rest) return { value: n, clf: c.clf };
      if (rest === K("fañ")) return { value: 10, clf: c.clf };
    }
    return null;
  }

  // ------------------------------------------------------------------ English generation
  function personOfItem(it) {
    if (!it) return "3sg";
    if (it.kind === "pron") return it.fw.p;
    return it.plural ? "3pl" : "3sg";
  }

  /** Group items into phrases: NPs (with their case), verbs, adverbials. */
  function phrases(items) {
    const out = [];
    let np = null;
    const flush = () => { if (np) { out.push(np); np = null; } };
    const newNP = () => (np = np || { kind: "np", words: [], cs: "nom", mods: [], gen: [], num: null, plural: false, items: [] });
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const nx = items[i + 1];
      if (it.kind === "punct") { flush(); out.push(it); continue; }
      if (it.kind === "conj" && K(it.word || "") === K("nyi")) {
        flush();
        const b = out[out.length - 1], a = out[out.length - 2];
        if (a && b && a.kind === "np" && b.kind === "np" && a.cs === "nom" && b.cs === "nom") {
          out.splice(out.length - 2, 2, Object.assign({}, a, { words: [npEnglish(a, "subj"), "and", npEnglish(b, "subj")], gen: [], det: null, proper: true, plural: true }));
        }
        continue;
      }
      if (it.kind === "conj" && it.fw.link === "and" && np && np.words.length && nx && (nx.kind === "name" || nx.kind === "loan" || nx.kind === "pron" || (nx.kind === "lex" && !(nx.sufs || []).length && nx.entry.p === "n"))) {
        np.words.push("and"); np.coordPending = true; np.plural = true; continue;
      }
      if (it.kind === "pron") {
        if (it.fw.cs === "gen") { if (np && np.words.length) flush(); newNP(); np.gen.push(it.fw.en); np.items.push(it); continue; }
        flush(); out.push({ kind: "np", pron: it.fw, words: [it.fw.en], cs: it.fw.cs, items: [it], person: it.fw.p }); continue;
      }
      if (it.kind === "dem") {
        if (it.fw.pron && it.fw.cs && np && np.words.length) { np.cs = it.fw.cs; np.items.push(it); flush(); continue; } // swka tarw simi: "this shirt" (object)
        if (it.fw.pron && (it.fw.cs || !(nx && (nx.kind === "lex" && nx.entry.p === "n" && !(nx.sufs || []).length)))) { flush(); out.push({ kind: "np", words: [it.fw.en], cs: it.fw.cs || "nom", items: [it], dem: true }); continue; }
        newNP(); np.det = it.fw.en; np.items.push(it); continue;
      }
      if (it.kind === "case") {
        if (it.fw.cs === "gen" && np) { np.gen.push(np.words.join(" ") + "'s"); np.words = []; np.items.push(it); continue; }
        if (it.fw.cs === "here") { flush(); out.push({ kind: "adv", en: "here" }); continue; }
        if (np) { np.cs = it.fw.cs; np.items.push(it); flush(); continue; }
        const prev = out[out.length - 1];
        if (prev && prev.kind === "np") { if (it.fw.cs !== "top") prev.cs = it.fw.cs; continue; }
        out.push({ kind: "np", words: [], cs: it.fw.cs, items: [it] });
        continue;
      }
      if (it.kind === "plural") { if (np) { np.plural = true; np.items.push(it); flush(); } else { const p = out[out.length - 1]; if (p && p.kind === "np") p.plural = true; } continue; }
      if (it.kind === "num") { if (np) { np.num = it.value; } else { const p = out[out.length - 1]; if (p && p.kind === "np") p.num = it.value; else { newNP(); np.num = it.value; } } continue; }
      if (it.kind === "quant") { if (it.fw.pron) { flush(); out.push({ kind: "np", words: [it.fw.en], cs: "nom", items: [it] }); } else if (np) np.quant = it.fw.en; else { const p = out[out.length - 1]; if (p && p.kind === "np") p.quant = it.fw.en; } continue; }
      if (it.kind === "name") { if (np && np.words.length && !np.coordPending) flush(); if (np) np.coordPending = false; newNP(); np.words.push(it.word); np.proper = true; np.items.push(it); continue; }
      if (it.kind === "loan") { if (np && np.words.length) flush(); newNP(); np.words.push(it.word.toLowerCase()); np.items.push(it); continue; }
      if (it.kind === "lex") {
        const e = it.entry;
        const sufs = it.sufs || [];
        const isVerbish = sufs.length > 0 && sufs.some((s) => s.t || s.neg || s.d) && !(sufs.length === 1 && sufs[0].t === "nmlz" && false);
        if (isVerbish && !(e.p === "n" && sufs.every((s) => s.neg) && !nx)) {
          // nominaliser -nwñ after a noun phrase = relative clause modifying that noun
          if (sufs[sufs.length - 1].t === "nmlz") {
            flush();
            // [head NP] [object NP] V-nwñ  →  "the head who/that V-s object"
            const pre = [];
            while (pre.length < 2 && out.length && out[out.length - 1].kind === "np" && out[out.length - 1].cs === "nom" && !out[out.length - 1].pron && !out[out.length - 1].relBuilt) pre.unshift(out.pop());
            if (pre.length === 1 && pre[0].compound && pre[0].gen.length === 1 && !pre[0].items.some((x) => x.kind === "pron")) {
              // "Zimw hamañ pyu'nwñ": two bare nouns were read as a compound; they are head + object
              const c0 = pre[0];
              pre.splice(0, 1,
                { kind: "np", words: [c0.gen[0]], cs: "nom", mods: [], gen: [], num: null, items: c0.items.slice(0, 1) },
                Object.assign({}, c0, { gen: [], compound: false, items: c0.items.slice(1) }));
            }
            if (pre.length) {
              const head = pre[0], inner = pre[1] || null;
              const V = nlpConj(glossOf(e));
              const neg = sufs.some((x) => x.neg);
              const genP = head.items.find((x) => x.kind === "pron" && x.fw.cs === "gen");
              const SUBJ = { my: "I", your: "you", his: "he", her: "she", our: "we", their: "they" };
              let text;
              if (genP && !inner) {
                // a genitive subject inside the relative clause: Qwka akì kanwñ = the dog that I saw
                const who = SUBJ[genP.fw.en] || genP.fw.en, third = /^(he|she)$/.test(who);
                const H = npEnglish(Object.assign({}, head, { gen: head.gen.filter((g) => g !== genP.fw.en) }), "subj");
                text = `${H} that ${who} ${neg ? (third ? "does not " : "do not ") + V.inf : third ? V.pres3 : V.inf}`;
              } else {
                const pl = isPl(head);
                const vt = neg ? (pl ? "do not " : "does not ") + V.inf : pl ? V.inf : V.pres3;
                let O = "";
                if (inner) { O = npEnglish(inner, "obj").replace(/^the /, ""); if (!inner.num && !inner.det && !(inner.gen || []).length && !inner.proper) O = pluralize(O); }
                text = `${npEnglish(head, "subj")} ${isHumanNP(head) ? "who" : "that"} ${vt}${O ? " " + O : ""}`;
              }
              out.push({ kind: "np", words: [text], cs: "nom", mods: [], gen: [], num: null, items: head.items.concat(inner ? inner.items : [], [it]), proper: true, plural: isPl(head), relBuilt: true });
              continue;
            }
            out.push({ kind: "rel", it });
            continue;
          }
          flush(); out.push({ kind: "verb", it }); continue;
        }
        if (e.p === "adj" && np && np.words.length) { np.mods.push(glossOf(e)); np.items.push(it); continue; }
        if (!(it.sufs || []).length && /^alo kamya[ñn]$/.test(L.toneKey(e.a))) { flush(); out.push({ kind: "time", fw: { en: "every day" }, it }); continue; }
        // adjective right before a verb works as an adverb: Aga dwto 'eat quickly'
        if (e.p === "adj" && !np && nx && nx.kind === "lex" && (nx.sufs || []).length) {
          const g = glossOf(e).split(/[;,]/)[0].trim();
          out.push({ kind: "adv", en: /ly$/.test(g) ? g : g.replace(/y$/, "i").replace(/le$/, "l") + "ly", it }); continue;
        }
        if (e.p === "adj" && !np) { out.push({ kind: "np", words: [glossOf(e)], cs: "nom", items: [it], adjPred: true }); continue; }
        if (e.p === "adv") { flush(); out.push({ kind: "adv", en: glossOf(e), it }); continue; }
        if (e.p === "v" && !nx) { flush(); out.push({ kind: "verb", it }); continue; }
        if (e.p === "v" && nx && (nx.kind === "part" || nx.kind === "punct")) { flush(); out.push({ kind: "verb", it }); continue; }
        if (np && np.coordPending) { np.coordPending = false; np.words.push(cleanNounGloss(glossOf(e))); np.items.push(it); continue; }
        const g2 = cleanNounGloss(glossOf(e));
        if (np && np.words.length && !np.proper && /^(male|female|man|woman|small|big)$/.test(g2)) {
          const head = np.words.pop();
          np.words.push(g2 === "male" && /child|offspring/.test(head) ? "son" : (g2 === "female" || g2 === "woman") && /child|offspring/.test(head) ? "daughter" : g2 + " " + head);
          np.items.push(it); continue;
        }
        // a person noun, then a noun that takes a place marker: subject + place, not a compound
        // (Hime atañ ají ho sohdo 'the children play in the field')
        if (np && np.words.length && !np.proper && isHumanNP(np) && nx && nx.kind === "case" && !["gen", "top", "acc"].includes(nx.fw.cs) &&
            !out.some((p) => p.kind === "np" && (p.cs === "nom" || p.cs === "top"))) flush();
        if (np && np.words.length && !np.proper) { np.gen.push(np.words.join(" ")); np.words = []; np.compound = true; }
        if (np && np.proper && np.words.length) flush();
        newNP(); np.words.push(cleanNounGloss(glossOf(e))); np.items.push(it); np.entry = e;
        if (/\batañ$/.test(L.toneKey(e.a))) { np.plural = true; np.words = np.words.map((w) => w.replace(/s$/, "")); }
        continue;
      }
      if ((it.kind === "exist") && (it.sufs || []).some((x) => x.t && x.t !== "pres" || x.d)) {
        flush(); out.push({ kind: "verb", it: Object.assign({}, it, { kind: "lex", entry: { a: it.fw.form, e: it.fw.anim ? "stay; live; sit" : "be (there); lie", p: "v", src: "grammar" } }) }); continue;
      }
      if (it.kind === "exist" || it.kind === "cop") { flush(); out.push({ kind: it.kind, it }); continue; }
      // an unrecognised word keeps its place in the sentence as a noun phrase, shown as it is
      if (it.kind === "unknown") { if (np && np.words.length) flush(); newNP(); np.words.push("⟨" + it.word + "⟩"); np.proper = true; np.items.push(it); continue; }
      flush();
      out.push(it);
    }
    flush();
    return out;
  }

  function npEnglish(np, role) {
    if (!np) return "";
    if (np.pron) {
      const P = PERSON_EN[np.pron.p];
      if (!P) return np.words.join(" ");
      return role === "obj" ? P[1] : role === "gen" ? P[2] : P[0];
    }
    let head = np.words.join(" ");
    if (np.dem) return head;
    const count = np.num != null ? np.num : null;
    if ((np.plural || (count && count > 1)) && head && !np.proper) head = pluralize(head);
    let s = "";
    const gens = np.gen || [];
    if (np.compound && gens.length) { head = gens.join(" ") + " " + head; }
    else if (gens.length) s += gens.join(" ") + " ";
    if (np.det) s += (np.plural || (count && count > 1) ? (np.det === "this" ? "these" : "those") : np.det) + " ";
    else if (!gens.length && !np.proper && count == null && role !== "pred" && head && !np.quant) s += (np.plural ? "the " : "the ");
    if (np.quant) s += np.quant + " ";
    if (count != null) s += (["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][count] || String(count)) + " ";
    if (np.mods && np.mods.length) s += np.mods.join(" ") + " ";
    s += head;
    return s.replace(/\s+/g, " ").trim();
  }

  function pluralize(w) {
    const parts = w.split(" ");
    let last = parts.pop();
    const irr = { child: "children", man: "men", woman: "women", person: "people", foot: "feet", tooth: "teeth", mouse: "mice", fish: "fish", sheep: "sheep", rice: "rice", water: "water", money: "money" };
    if (irr[last]) last = irr[last];
    else if (/(s|x|z|ch|sh)$/.test(last)) last += "es";
    else if (/[^aeiou]y$/.test(last)) last = last.slice(0, -1) + "ies";
    else last += "s";
    return parts.concat(last).join(" ");
  }

  /** Verb phrase in English from root gloss + suffix chain. */
  function verbEnglish(gloss, sufs, person, opts) {
    if (/^be /.test(gloss) || sufs.some((x) => x.d === "cop" || x.d === "comp")) {
      const pred = (sufs.some((x) => x.d === "too") ? "too " : sufs.some((x) => x.d === "most") ? "most " : "") + gloss.replace(/^be /, "") + (sufs.some((x) => x.d === "comp") ? "er" : "");
      const t0 = (sufs.find((x) => x.t && x.t !== "already") || {}).t;
      const neg0 = sufs.some((x) => x.neg || x.t === "pastneg");
      const pst = t0 === "past" || t0 === "past1|imp" || t0 === "pastneg";
      const fut = t0 === "fut" || t0 === "fut1";
      const beF = pst ? (person === "1sg" || person === "3sg" ? "was" : "were") : (person === "1sg" ? "am" : person === "3sg" ? "is" : "are");
      if (fut) return { aux: neg0 ? "will not" : "will", main: "be " + pred, auxQ: "will" };
      return { aux: neg0 ? beF + " not" : null, main: neg0 ? pred : beF + " " + pred, auxQ: beF, qMain: pred };
    }
    const V = nlpConj(gloss);
    const third = person === "3sg";
    const plural = /pl|du/.test(person) || person === "2sg";
    const be = person === "1sg" ? "am" : (third ? "is" : "are");
    const beP = person === "1sg" || third ? "was" : "were";
    const has = third ? "has" : "have";
    const doA = third ? "does" : "do";
    const neg = sufs.some((s) => s.neg);
    const t = (sufs.find((s) => s.t && s.t !== "already") || {}).t;
    const d = sufs.filter((s) => s.d).map((s) => s.d);
    const already = sufs.some((s) => s.t === "already");
    const q = opts.q;
    let aux = null, main = V.inf, pre = "";
    // derivational meanings that wrap the verb
    let lead = "";
    if (d.includes("want")) { lead = "want to "; }
    if (d.includes("knowhow")) { lead = "know how to "; }
    if (d.includes("first")) { lead = ""; }
    if (d.includes("comp")) { lead = "be more "; }
    const wrap = (verbForms) => verbForms;
    if (t === "imp" || (t === "past1|imp" && opts.imperative)) return { text: (neg ? "don't " : "") + V.inf + (already ? " now" : ""), imperative: true };
    if (t === "proh") return { text: "don't " + V.inf, imperative: true };
    if (t === "hort") return { text: "let's " + (neg ? "not " : "") + V.inf, imperative: true };
    if (t === "impme") return { text: "please " + V.inf + " (for me)", imperative: true };
    if (t === "imppol") return { text: "please " + V.inf, imperative: true };
    if (t === "letme") return { text: "let me " + V.inf, imperative: true };
    if (t === "let3") return { text: "let " + (opts.objText || "him") + " " + V.inf, imperative: true };
    if (t === "purp") return { text: "to " + V.inf, purpose: true };
    if (t === "seq") return { text: (third ? V.pres3 : V.inf), seq: true };
    if (t === "nmlz") return { text: (neg ? "does not " + V.inf : (third ? V.pres3 : V.inf)), rel: true };
    if (t === "after" || t === "when") return { text: (t === "when" ? "while " : "after ") + V.ger, purpose: true };
    if (t === "though") return { text: "even if " + (neg ? "not " : "") + V.ger, purpose: true };
    if (t === "before" || t === "until" || t === "without") return { text: t + " " + V.ger, purpose: true };
    if (t === "notyet") return { aux: has + " not", main: V.part + " yet", q, auxQ: has };
    if (t === "maynot") return { aux: "may not", main: "be able to " + V.inf, q };
    if (d.includes("can") && t === "pastneg") return { aux: "could not", main: V.inf, q, auxQ: "could" };
    if (t === "mustnot") return { aux: "must not", main: lead + V.inf, q };
    if (d.includes("can")) return { aux: neg ? "cannot" : "can", main: lead + V.inf, q, auxQ: "can", neg };
    if (d.includes("should") && !t) return { aux: neg ? "should not" : "should", main: V.inf, q, auxQ: "should" };
    if (lead.startsWith("want") || lead.startsWith("know")) {
      const w = lead.startsWith("want") ? nlpConj("want") : nlpConj("know");
      const rest = (lead.startsWith("want") ? " to " : " how to ") + V.inf;
      if (t === "past" || t === "past1|imp" || t === "pastneg") return neg ? { aux: "did not", main: w.inf + rest, q, auxQ: "did" } : { main: w.past + rest, q, auxQ: "did", qMain: w.inf + rest };
      return neg ? { aux: doA + " not", main: w.inf + rest, q, auxQ: doA } : { main: (third ? w.pres3 : w.inf) + rest, q, auxQ: doA, qMain: w.inf + rest };
    }
    switch (t) {
      case "fut": case "fut1": return { aux: neg ? "will not" : (d.includes("should") ? "should" : "will"), main: V.inf, q, auxQ: "will" };
      case "futneg": return { aux: "will not", main: V.inf, q, auxQ: "will" };
      case "going": return { aux: (neg ? be + " not" : be) + " going to", main: V.inf, q, auxQ: be };
      case "may": return { aux: neg ? "may not" : "may", main: V.inf, q, auxQ: "may" };
      case "prog": return { aux: neg ? be + " not" : be, main: V.ger, q, auxQ: be };
      case "perf": return { aux: neg ? has + " not" : has, main: V.part, q, auxQ: has };
      case "past": case "past1|imp": case "pastneg":
        if (neg || t === "pastneg") return { aux: "did not", main: V.inf, q, auxQ: "did" };
        if (already) return { aux: has, main: V.part, q, auxQ: has };
        return { main: V.past, q, auxQ: "did", qMain: V.inf };
      case "pres": default:
        if (already) return { aux: neg ? has + " not" : has, main: V.part, q, auxQ: has };
        if (neg) return { aux: doA + " not", main: V.inf, q, auxQ: doA };
        return { main: third ? V.pres3 : V.inf, q, auxQ: doA, qMain: V.inf };
    }
  }

  function capFirst(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }

  /** Turn analysed phrases of one sentence into English. */
  function generate(ph, items, sentence) {
    const yn = items.some((i) => i.kind === "part" && i.fw && i.fw.q === "yn");
    const whQ = items.some((i) => i.kind === "wh") || items.some((i) => i.kind === "part" && i.fw && i.fw.q === "wh");
    const tag = items.some((i) => i.kind === "part" && i.fw && i.fw.q === "tag") && !items.some((i) => i.kind === "case" && i.fw.cs === "ins");
    // split into clauses at conjunctions / sequential verbs / punctuation
    const clauses = [];
    let cur = { parts: [], link: null };
    ph.forEach((p) => {
      if (p.kind === "conj") {
        if (p.fw.link === "if") { cur.link = "if"; clauses.push(cur); cur = { parts: [], link: null }; return; }
        if (p.fw.link === "and" && !(cur.parts.some((x) => x.kind === "verb"))) { cur.parts.push(p); return; }
        clauses.push(cur); cur = { parts: [], link: null, lead: p.fw.link }; return;
      }
      if (p.kind === "punct") { if (cur.parts.some((x) => x.kind === "verb" || x.kind === "exist" || x.kind === "cop")) { clauses.push(cur); cur = { parts: [], link: null }; } return; }
      cur.parts.push(p);
      if (p.kind === "verb" && p.it.sufs && p.it.sufs.some((s) => s.t === "seq" || s.t === "purp" && false)) { cur.link = "and"; clauses.push(cur); cur = { parts: [], link: null }; }
    });
    if (cur.parts.length) clauses.push(cur);

    let lastSubj = null;
    const texts = clauses.map((c, idx) => {
      const isLast = idx === clauses.length - 1;
      const r = genClause(c.parts, { q: isLast && yn, wh: whQ && isLast, tag: isLast && tag, lastSubj });
      if (r.subj) lastSubj = r.subj;
      let s = r.text;
      if (c.link === "if") s = "if " + s + ",";
      if (c.lead === "but") s = "but " + s;
      if (c.lead === "so") s = "so " + s;
      if (c.lead === "then") s = "and then " + s;
      if (c.lead === "or") s = "or " + s;
      if (c.lead === "although") s = "although " + s;
      if (c.link === "and") s += " and";
      return s;
    }).filter(Boolean);
    let out = texts.join(" ").replace(/\s+,/g, ",").replace(/\s+/g, " ").trim();
    out = capFirst(out);
    const end = (yn || whQ || tag) ? "?" : /!\s*$/.test(sentence) || clauses.some((c) => c.parts.some((p) => p.kind === "verb" && p._imperative)) ? "!" : ".";
    if (!/[.!?]$/.test(out)) out += end;
    return out;
  }

  function genClause(parts, o) {
    let subj = null, obj = null, ind = null, pred = null;
    const locs = [], times = [], advs = [], whs = [], extra = [];
    let verb = null, exist = null, cop = null, possessor = null, rel = null, gens = [];
    parts.forEach((p) => {
      if (p.kind === "np") {
        if (p.cs === "nom" || p.cs === "top") {
          if (!subj) subj = p;
          else if (!pred) pred = p;
          else extra.push(p);
        } else if (p.cs === "acc") { if (p.pron && obj) ind = p; else if (!obj) obj = p; else ind = obj, obj = p; }
        else if (p.cs === "poss") possessor = p;
        else locs.push(p);
        return;
      }
      if (p.kind === "verb") { verb = p; return; }
      if (p.kind === "rel") { rel = p; return; }
      if (p.kind === "exist") { exist = p; return; }
      if (p.kind === "cop") { cop = p; return; }
      if (p.kind === "time") { times.push(p.fw.en); return; }
      if (p.kind === "wh") { whs.push(p.fw); return; }
      if (p.kind === "adv") { advs.push(p.en); return; }
      if (p.kind === "interj") { extra.push({ interj: p.fw.en }); return; }
      if (p.kind === "unknown" || p.kind === "name") { extra.push({ raw: p.word }); return; }
    });
    // a bare NP right before the verb, after a subject, is its object
    if (verb && subj && pred && !obj) { obj = pred; pred = null; }
    let implied = null;
    if (verb && !obj && subj && !subj.pron && !subj.proper && !isHumanNP(subj) && (verb.it.sufs || []).some((x) => ["pres", "past1|imp", "perf", "fut1"].includes(x.t))) {
      const conjForm = (verb.it.sufs || []).some((x) => /^(du|to|ci|tafi|tw|twku)$/.test(x.f));
      if (conjForm || o.q) { obj = subj; subj = null; implied = o.q ? "2sg" : "1sg"; }
    }
    if (verb && !subj && !implied && !o.lastSubj) {
      const sf = (verb.it.sufs || []).map((x) => x.f);
      if (sf.some((f) => /^(du|ci|tafi)$/.test(f))) implied = o.q ? "2sg" : "1sg";
    }
    if (verb && !subj && o.lastSubj && !obj) subj = null;

    const wh = whs[0];
    const whWord = wh ? wh.en : null;
    const person = subj ? (subj.pron ? subj.pron.p : (subj.plural || (subj.num && subj.num > 1) ? "3pl" : "3sg")) : (implied || (verb ? "2sg" : "3sg"));
    const motionVerb = verb && verb.it && verb.it.entry && /^(come|go|arrive|move|return|run|walk|reach|enter|climb|ascend|fly|travel)\b/.test(glossOf(verb.it.entry));
    const S = subj ? npEnglish(subj, "subj") : null;
    const locText = locs.map((l) => locEnglish(l, motionVerb)).filter(Boolean);
    const tail = [].concat(locText, advs, times).join(" ");
    const relText = rel ? relEnglish(rel, obj || subj) : "";

    // interjections only
    if (!verb && !exist && !cop && !subj && !obj && extra.length && extra.every((e) => e.interj)) return { text: extra.map((e) => e.interj).join(", ") };

    if (possessor && !exist && !verb && subj && possessor.pron) {
      return { text: `${S} ${isPl(subj) ? "are" : "is"} ${PERSON_EN[possessor.pron.p][3]}`, subj };
    }
    // possession: X-kw Y do/dùu/zima
    if (possessor && (exist || !verb)) {
      const P = npEnglish(possessor, "subj").replace(/\b(mine|yours|his|ours|theirs)\b/, (m) => ({ mine: "I", yours: "you", his: "he", ours: "we", theirs: "they" })[m]);
      const pp = possessor.pron ? possessor.pron.p : "3sg";
      const owned = subj ? npEnglish(Object.assign({}, subj, { det: subj.det }), "obj").replace(/^the /, "") : (whWord === "how many" ? "" : "something");
      const neg = exist && exist.it.fw.neg;
      const hasW = pp === "3sg" ? "has" : "have";
      if (whWord === "how many") return { text: `how many ${pluralize(owned || "things")} ${pp === "3sg" ? "does" : "do"} ${P} have`, subj: possessor };
      if (o.q) return { text: `${pp === "3sg" ? "does" : "do"} ${P} ${neg ? "not " : ""}have ${owned}`, subj: possessor };
      return { text: neg ? `${P} ${pp === "3sg" ? "does" : "do"} not have any ${owned}` : `${P} ${hasW} ${owned}`, subj: possessor };
    }

    // existential / location
    if (exist && !verb) {
      const neg = exist.it.fw.neg;
      const sufs = exist.it.sufs || [];
      const past = exist.it.fw.past || sufs.some((s) => s.t === "past" || s.t === "past1|imp");
      if (subj && locText.length) {
        const be = person === "1sg" ? (past ? "was" : "am") : person === "3sg" ? (past ? "was" : "is") : (past ? "were" : "are");
        if (o.q) return { text: `${be} ${S} ${neg ? "not " : ""}${locText.join(" ")}`, subj };
        if (sufs.some((s) => s.t === "pres")) return { text: `${S} ${person === "3sg" ? "lives" : "live"} ${locText.join(" ")}${times.length ? " " + times.join(" ") : ""}`, subj };
        return { text: `${S} ${be}${neg ? " not" : ""} ${tail}`, subj };
      }
      const thing = subj ? npEnglish(subj, "obj").replace(/^the /, "") : "something";
      const plural = subj && (subj.plural || subj.num > 1);
      const be = plural ? (past ? "were" : "are") : (past ? "was" : "is");
      if (o.q) return { text: `${be} there ${neg ? "no " : ""}${articled(thing, plural)}${tail ? " " + tail : ""}`, subj };
      return { text: `there ${be} ${neg ? "no " + thing : articled(thing, plural)}${tail ? " " + tail : ""}`, subj };
    }

    // where/what/who is X ? (na)
    if (!verb && !cop && whWord && (subj || pred)) {
      const X = npEnglish(subj || pred, "subj");
      if (whWord === "where from") return { text: `where ${subj && subj.pron && subj.pron.p === "1sg" ? "am" : isPl(subj) || (subj && subj.pron && subj.pron.p[0] === "2") ? "are" : "is"} ${X} from` };
      if (whWord === "where") return { text: `where ${isPl(subj) || (subj && subj.pron && subj.pron.p[0] === "2") ? "are" : "is"} ${X}` };
      if (whWord === "what") return { text: `what ${isPl(subj) ? "are" : "is"} ${X}` };
      if (whWord === "who") return { text: `who ${isPl(subj) ? "are" : "is"} ${X}` };
      if (whWord === "whose") return { text: `whose ${X.replace(/^the /, "")} is this` };
    }

    if (!verb && !cop && subj && !pred && locText.length) {
      const be = person === "1sg" ? "am" : person === "3sg" ? "is" : "are";
      return { text: o.q ? `${be} ${S} ${locText.join(" ")}` : `${S} ${be} ${locText.join(" ")}${times.length ? " " + times.join(" ") : ""}`, subj };
    }
    // equational: X Y (sw)
    if (!verb && (cop || (subj && pred))) {
      const past = cop && cop.it.fw.past;
      const neg = cop && (cop.it.fw.neg || (cop.it.sufs || []).some((s) => s.neg));
      const be = person === "1sg" ? (past ? "was" : "am") : (person === "3sg" ? (past ? "was" : "is") : (past ? "were" : "are"));
      const P = pred ? npEnglish(pred, "pred") : "";
      const Pt = pred && !pred.adjPred && !pred.pron && !pred.proper && !(pred.gen && pred.gen.length) && !pred.det ? articled(P, pred.plural) : P;
      if (o.q) return { text: `${be} ${S || "it"} ${neg ? "not " : ""}${Pt}`.trim(), subj };
      return { text: `${S || "it"} ${be}${neg ? " not" : ""} ${Pt}${tail ? " " + tail : ""}`.trim(), subj };
    }

    if (!verb) {
      // fragments: list what we have
      const bits = [S, relText, obj && npEnglish(obj, "obj"), tail].concat(extra.map((e) => e.raw ? "⟨" + e.raw + "⟩" : e.interj)).filter(Boolean);
      return { text: bits.join(" "), subj };
    }

    // ---- verbal clause
    const it = verb.it;
    const sufs = it.sufs || [];
    let gloss = it.fw && it.fw.root ? it.fw.en : glossOf(it.entry);
    if ((gloss === "sit" || gloss === "stay") && locs.length && !obj) gloss = "live";
    if (it.entry && it.entry.p === "adj") gloss = "be " + gloss;
    if (it.entry && it.entry.p === "n") gloss = "be " + articled(gloss, false);
    const imperative = !subj && !implied && !o.lastSubj && !o.q && !whs.length && sufs.some((x) => x.t === "past1|imp");
    const vt = verbEnglish(gloss, sufs, person, { q: o.q, imperative, objText: obj ? npEnglish(obj, "obj") : null });
    const O = obj ? npEnglish(obj, "obj") : "";
    const I = ind ? npEnglish(ind, "obj") : "";
    let objs = [I, O].filter(Boolean).join(" ");
    if (vt.imperative) {
      verb._imperative = true;
      if (/^let (him|her|them|me)\b/.test(vt.text) || vt.text.startsWith("let ")) return { text: [vt.text, objs && !vt.text.includes(objs) ? objs : "", tail].filter(Boolean).join(" ") };
      let vtext = vt.text;
      if (/\(for me\)/.test(vtext) && /\bme\b/.test(objs)) vtext = vtext.replace(" (for me)", "");
      const pePart = parts.some((p) => p.kind === "part" && p.fw && p.fw.impme);
      if (pePart && !/^please/.test(vtext)) vtext = "please " + vtext;
      return { text: [vtext, objs, tail].filter(Boolean).join(" ") };
    }
    if (vt.purpose) return { text: [S, vt.text, objs, tail].filter(Boolean).join(" "), subj };
    const subjText = S || (o.lastSubj ? npEnglish(o.lastSubj, "subj") : implied ? PERSON_EN[implied][0] : (person === "2sg" ? "you" : "(someone)"));
    const auxQ = vt.auxQ;
    if (whWord) {
      const W = whWord;
      if (W === "who" && !subj) return { text: `who ${vt.aux ? vt.aux + " " : ""}${vt.aux ? vt.main : nlpConj(gloss)[sufs.some((s) => /past/.test(s.t || "")) ? "past" : "pres3"]} ${objs} ${tail}`.replace(/\s+/g, " ").trim() };
      const objW = (W === "what" || W === "whom" || W === "how many") && !obj;
      const main = vt.qMain || vt.main;
      const auxWord = vt.aux ? vt.aux.split(" ")[0] : auxQ;
      const restAux = vt.aux ? vt.aux.split(" ").slice(1).join(" ") : "";
      // "How ADJ is X?": nwtañpà + adjective used as a stative verb
      if (W === "how" && it.entry && it.entry.p === "adj" && vt.qMain) {
        const adj = glossOf(it.entry).split(/[;,]/)[0].trim();
        return { text: `how ${adj} ${auxWord} ${subjText} ${tail}`.replace(/\s+/g, " ").trim(), subj };
      }
      const lead = W === "how many" ? "how many things" : W;
      return { text: `${lead} ${auxWord} ${subjText} ${restAux ? restAux + " " : ""}${main} ${objW ? "" : objs} ${tail}`.replace(/\s+/g, " ").trim(), subj };
    }
    if (o.q) {
      const main = vt.qMain || vt.main;
      const auxWord = vt.aux ? vt.aux.split(" ")[0] : auxQ;
      const restAux = vt.aux ? vt.aux.split(" ").slice(1).join(" ") : "";
      return { text: `${auxWord} ${subjText} ${restAux ? restAux + " " : ""}${main} ${objs} ${tail}`.replace(/\s+/g, " ").trim(), subj };
    }
    const core = [subjText, relText, vt.aux, vt.main || vt.text, objs, tail].filter(Boolean).join(" ");
    return { text: o.tag ? core + ", right" : core, subj };
  }

  function relEnglish(rel, headNP) {
    const it = rel.it;
    const gloss = glossOf(it.entry);
    const V = nlpConj(gloss);
    const neg = (it.sufs || []).some((s) => s.neg);
    return (headNP && headNP.pron ? "" : "who/that ") + (neg ? "does not " + V.inf : V.pres3);
  }

  function locEnglish(l, motion) {
    const N = npEnglish(l, "obj");
    switch (l.cs) {
      case "loc": return (N ? (motion ? "to " : "in ") + N : "");
      case "at": return "at " + N + "'s place";
      case "abl": return "from " + N;
      case "dat": return l.pron ? "for " + PERSON_EN[l.pron.p][1] : "for " + N;
      case "com": return "with " + N.replace(/^(my|your|his|our|their)$/, (m) => ({ my: "me", your: "you", his: "him", our: "us", their: "them" })[m]);
      case "ins": return "with " + N;
      case "till": return "until " + N;
      default: return N;
    }
  }

  const HUMAN_EN = /\b(man|men|woman|women|child|children|kids?|boys?|girls?|person|people|mother|father|friends?|sons?|daughters?|brothers?|sisters?|uncle|aunt|teachers?|students?|wife|husband|governor|doctor|farmers?|villagers?|elders?|guests?|priest|young woman|old man|old woman)\b/;
  function isHumanNP(np) { return np && (np.pron || np.proper || HUMAN_EN.test((np.words || []).join(" "))); }

  function articled(s, plural) {
    if (!s || plural || /^(the|a|an|my|your|his|her|our|their|this|that|some|any)\b/.test(s)) return s;
    return (/^[aeiou]/i.test(s) ? "an " : "a ") + s;
  }
  function isPl(np) { return np && (np.plural || (np.num && np.num > 1) || (np.pron && /pl|du/.test(np.pron.p))); }

  // ------------------------------------------------------------------ memory (reverse)
  let RTM = null;
  function reverseMemory() {
    if (RTM) return RTM;
    RTM = new Map();
    const key = (s) => K(String(s).replace(/[.,!?;:]/g, " ").replace(/\s+/g, " ").trim());
    G.phrasebook.forEach((p) => RTM.set(key(p.aldc), { en: p.en, note: "Phrasebook [" + p.src + "]" }));
    (G.attested || []).forEach((a) => { if (a.orth !== "PK") RTM.set(key(a.ap), { en: a.en, note: "Attested sentence [" + a.src + "]" }); });
    L.entries.forEach((e) => (e.rec && e.rec.x || []).forEach(([ap, en]) => { const k = key(ap); if (!RTM.has(k)) RTM.set(k, { en, note: "Example from the Tanw Aguñ dictionary (s.v. " + e.a + ")" }); }));
    if (root.APATANI_DAL && Array.isArray(root.APATANI_DAL.examples)) root.APATANI_DAL.examples.forEach((x) => { const k = key(x.ap); if (k && x.en && !RTM.has(k)) RTM.set(k, { en: x.en, note: "Example from DAL (s.v. " + (x.h || "") + ")" }); });
    (root.APATANI_EXTRA_EXAMPLES || []).forEach((x) => { const k = key(x.ap); if (k && x.en && !RTM.has(k)) RTM.set(k, { en: x.en, note: x.note || "Example sentence" }); });
    (root.ApataniStorage && root.ApataniStorage.getCorrections ? root.ApataniStorage.getCorrections() : []).forEach((c) => !/[\u0900-\u097F]/.test(c.en) && RTM.set(key(c.ap), { en: c.en, note: "Your saved correction" }));
    return RTM;
  }
  function resetMemory() { RTM = null; }

  // ------------------------------------------------------------------ interlinear gloss
  function glossItem(it) {
    if (!it) return "?";
    if (it.kind === "lex") {
      const g = GLOSS_PREF[L.toneKey(it.entry.a || "")] || L.shortGloss(it.entry);
      const s = (it.sufs || []).map((x) => x.g).join("-");
      return s ? g + "-" + s.replace(/ /g, "_") : g;
    }
    if (it.fw) return (it.fw.en || it.fw.form) + ((it.sufs || []).length ? "-" + it.sufs.map((x) => x.g).join("-") : "");
    if (it.kind === "num") return String(it.value);
    if (it.kind === "name") return it.word;
    if (it.kind === "unknown") return "⟨?⟩";
    return it.word || "";
  }

  function wordSource(it) {
    if (it.kind === "lex") return it.entry.src;
    if (it.kind === "name") return "name";
    if (it.kind === "unknown") return "unknown";
    if (it.kind === "num") return "number";
    return "grammar";
  }

  /** The chosen reading and the other meanings of the same root, for the "other meanings" menu. */
  function otherMeanings(it) {
    const key = L.loose(it.entry.a), seen = new Set(), out = [];
    [it].concat(it.alts || []).forEach((a) => {
      if (a.kind !== "lex" || !a.entry || L.loose(a.entry.a) !== key) return;
      const g = glossItem(a);
      if (seen.has(g)) return;
      seen.add(g);
      out.push({ a: a.entry.a, e: a.entry.e, gloss: g, src: a.entry.src });
    });
    return out.length > 1 ? out : null;
  }

  // ------------------------------------------------------------------ public API
  /** English says a few things without the noun: "the rain rains" is "it is raining", "wash cloth the cloth" is "wash the clothes". */
  const tidy = (en) => en
    .replace(/\blayed\b/g, "laid")
    .replace(/\b(the) rain rains\b/gi, (m, a) => (a === "The" ? "It" : "it") + " is raining")
    .replace(/\b(the) rain ((?:(?:will|may|might|must|should|can|could|did|does|has|is|not|also|already) )*)(rain(?:ed|ing|s)?)\b/gi, (m, a, x, v) => (a === "The" ? "It " : "it ") + x + v)
    .replace(/\b(do|does|did|doing|done) ((?:the|some|my|your|his|her|our|their) )?tea\b/g, (m, v, d) => ({ do: "make", does: "makes", did: "made", doing: "making", done: "made" })[v] + " " + (d || "") + "tea")
    .replace(/\b(wash(?:ed|es|ing)?) cloth(?: (?:the|some) cloth(?:es|s)?)?\b/g, "$1 the clothes");

  function translate(text, opts) {
    opts = opts || {};
    const result = { input: text, direction: "ap-en", sentences: [], words: [], text: "", notes: [], coverage: 1, unknown: [], approx: [] };
    if (!text || !text.trim()) return result;
    splitSentences(text).forEach((s) => {
      const mem = opts.noMemory ? null : reverseMemory().get(K(s.replace(/[.,!?;:]/g, " ").replace(/\s+/g, " ").trim()));
      const items = analyzeSentence(s);
      const words = items.filter((i) => i.kind !== "punct").map((i) => ({
        ap: i.word, en: glossItem(i), src: wordSource(i), role: i.kind,
        note: i.kind === "lex" ? (i.entry.e + (i.sufs && i.sufs.length ? " · root " + i.entry.a + " + " + i.sufs.map((x) => "-" + x.f + " (" + x.g + ")").join(" ") : "")) : (i.fw ? i.fw.en : ""),
        au: i.entry && !(i.sufs || []).length && !i.approx ? i.entry.au : null,
        approx: i.approx ? { via: i.entry ? i.entry.a + ((i.sufs || []).length ? "-" + i.sufs.map((x) => x.f).join("-") : "") : i.approx.to } : null,
        alts: (i.alts || []).filter((a) => a.entry).slice(0, 3).map((a) => glossItem(a)),
        key: i.kind === "lex" ? L.loose(i.entry.a) : null,
        entry: i.kind === "lex" ? { a: i.entry.a, e: i.entry.e } : null,
        ctx: i.context ? i.context.why : null,
        ctxChanged: i.context && i.context.from ? i.context.from : null,
        choices: i.kind === "lex" ? otherMeanings(i) : null
      }));
      let en;
      if (mem) en = mem.en;
      else {
        try { en = tidy(generate(phrases(items), items, s)); if (items[0].kind === "verbroot") en = en.replace(/^If,/, "If it " + items[0].fw.en + "s,"); } catch (e) { en = words.map((w) => w.en).join(" "); result.notes.push("Could not build a sentence for '" + s + "'; showing the word-by-word gloss."); }
      }
      result.sentences.push({ ap: s, en, words, memory: !!mem, memNote: mem ? mem.note : null, gloss: words.map((w) => w.en).join("  ") });
      result.words.push(...words);
    });
    result.text = result.sentences.map((s) => s.en).join(" ");
    const content = result.words;
    const unk = content.filter((w) => w.src === "unknown");
    result.unknown = unk.map((w) => w.ap);
    result.coverage = content.length ? 1 - unk.length / content.length : 1;
    const apx = content.filter((w) => w.approx);
    result.approx = apx.map((w) => ({ ap: w.ap, via: w.approx.via, en: w.en }));
    if (apx.length) result.notes.push("Not in the dictionaries, read as the nearest spelling (marked ≈): " + [...new Set(apx.map((w) => `${w.ap} → ${w.approx.via}`))].join(", ") + ". Check these with a speaker.");
    if (unk.length) result.notes.push("Not recognised: " + [...new Set(result.unknown)].join(", ") + ". Shown as they are, in ⟨brackets⟩.");
    const byCtx = content.filter((w) => w.ctxChanged);
    if (byCtx.length) result.notes.push("Meaning chosen from the rest of the sentence: " + byCtx.map((w) => `${w.ap} = ${w.en} (not ${w.ctxChanged}): ${w.ctx}`).join("; ") + ". Tap ▾ on a word to pick another meaning.");
    return result;
  }

  root.ApataniAp2En = { translate, SUF, analyzeWord, analyzeSentence, resetMemory, glossItem };
})(typeof window !== "undefined" ? window : globalThis);
