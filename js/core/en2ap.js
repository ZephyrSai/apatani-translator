// English -> Apatani rule-based translator.
//
// Pipeline: compromise.js tags and lemmatises the English; a small clause parser builds
// {subject, verb group, objects, place/time phrases, sub-clauses}; the generator then writes
// Apatani in the order the grammar sources attest (DAL, Post & Kanno 2013):
//   [sub-clause koda/-fi ho/…] Subject Time Place Recipient Object Verb-root+suffixes Particle
// Tense is person-sensitive (DAL: -du/-to/-ci for I/we in statements and for "you" in questions;
// -do/-ne/-kiñdo otherwise). Every output word records where it came from, and anything the
// dictionary cannot supply is shown in ⟨angle brackets⟩ rather than passed off as Apatani.
(function (root) {
  "use strict";

  const G = root.APATANI_GRAMMAR;
  const L = root.ApataniLex;
  const NUM = root.ApataniNumbers;
  const FW = G.functionWords;

  // ------------------------------------------------------------------ word lists
  const PRON = {
    i: ["1sg", "nom"], me: ["1sg", "acc"], my: ["1sg", "gen"], mine: ["1sg", "poss"], myself: ["1sg", "acc"],
    you: ["2sg", "any"], your: ["2sg", "gen"], yours: ["2sg", "poss"], yourself: ["2sg", "acc"], yourselves: ["2pl", "acc"],
    he: ["3sg", "nom"], him: ["3sg", "acc"], his: ["3sg", "gen"], himself: ["3sg", "acc"],
    she: ["3sg", "nom"], her: ["3sg", "genacc"], hers: ["3sg", "poss"], herself: ["3sg", "acc"],
    it: ["3sg", "it"], its: ["3sg", "gen"], itself: ["3sg", "acc"],
    we: ["1pl", "nom"], us: ["1pl", "acc"], our: ["1pl", "gen"], ours: ["1pl", "poss"], ourselves: ["1pl", "acc"],
    they: ["3pl", "nom"], them: ["3pl", "acc"], their: ["3pl", "gen"], theirs: ["3pl", "poss"], themselves: ["3pl", "acc"]
  };
  const DET = new Set(["the", "a", "an"]);
  const DEM = new Set(["this", "that", "these", "those"]);
  const QUANT = { all: "all", every: "all", each: "all", both: "all", some: "some", any: "some", several: "some", many: "many", much: "many", few: "few", no: "no", more: "more", most: "many", enough: "some", little: "few", another: "another", other: "other", half: "half" };
  const WH = new Set(["what", "who", "whom", "whose", "where", "when", "why", "how", "which"]);
  const AUX_BE = new Set(["am", "is", "are", "was", "were", "be", "been", "being", "'m", "'re", "'s"]);
  const AUX_DO = new Set(["do", "does", "did"]);
  const AUX_HAVE = new Set(["have", "has", "had", "'ve", "'d"]);
  const MODALS = { can: "can", could: "can", should: "should", ought: "should", must: "must", may: "may", might: "may", will: "will", shall: "will", "'ll": "will", would: "would", wo: "will", ca: "can" };
  const NEG = new Set(["not", "n't", "never", "no"]);
  const SUBORD = { if: "if", because: "because", when: "when", while: "while", after: "after", before: "before", although: "although", though: "although", unless: "unless", until: "until", since: "because", whenever: "when", once: "when" };
  const COORD = { and: "and", but: "but", or: "or", so: "so", then: "then" };
  const COMPLEMENT_VERBS = new Set(["say", "think", "know", "tell", "hear", "believe", "hope", "feel", "see", "learn", "remember", "forget", "understand", "show", "promise", "explain", "mean", "guess", "suppose", "realize", "find"]);
  const MOTION = new Set(["go", "come", "walk", "run", "travel", "move", "return", "arrive", "fly", "drive", "climb", "reach", "send", "bring", "take"]);

  const HUMAN = new Set("person people man men woman women boy girl child children kid baby mother father mom dad mum parent brother sister son daughter friend teacher student doctor farmer aunt uncle wife husband grandmother grandfather grandparent king queen chief priest guest neighbour neighbor family someone everyone everybody nobody somebody anybody anyone police officer minister governor worker villager leader elder youth shaman nurse driver soldier owner customer visitor stranger".split(" "));
  const ANIMAL = new Set("dog cat cow pig mithun chicken hen cock rooster bird fish snake horse goat tiger bear monkey deer rat mouse animal buffalo elephant frog insect ant bee fly duck sheep cattle calf puppy leopard squirrel crab worm".split(" "));

  // English nouns that Apatani speakers use as loans (DAL and P&K examples use chair, school,
  // pen, table, book, car, Monday, bazar, cell phone, marble …). Kept in English, labelled "loan".
  const LOANS = new Set("school chair table pen pencil car bus truck phone mobile computer laptop doctor hospital office bank market bazaar bazar ball tea coffee sugar bread bicycle cycle train plane aeroplane airport television tv radio police government governor minister college university class exam ticket film movie video internet email bottle hotel shop church temple station road bridge medicine tablet battery photo camera football cricket game party festival letter card sir madam mister engineer officer president student teacher computer cinema bag cup glass plate spoon jeep motorcycle bike".split(" "));
  // English nouns attested inside Apatani example sentences (js/data/loans.js)
  const ATTESTED = root.APATANI_LOANS || {};
  const DAYS = new Set("monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december".split(" "));

  // English words with no single-word equivalent in the sources: rewrite to one that has one.
  const EN_SYNONYMS = {
    kid: "child", kids: "child", baby: "child", mom: "mother", mum: "mother", mommy: "mother", dad: "father", daddy: "father",
    people: "person", folks: "person", guy: "man", lady: "woman", talk: "speak", chat: "speak", reply: "answer",
    purchase: "buy", obtain: "get", receive: "get", begin: "start", commence: "start", finish: "end", complete: "end",
    large: "big", huge: "big", little: "small", tiny: "small", pretty: "beautiful", lovely: "beautiful", nice: "good", fine: "good",
    glad: "happy", sad: "unhappy", ill: "sick", unwell: "sick", stone: "stone", rock: "stone", woods: "forest", jungle: "forest",
    meal: "food", supper: "food", dinner: "food", lunch: "food", breakfast: "food", home: "house", shout: "call", yell: "call",
    hurry: "quick", quickly: "quick", fast: "quick", slowly: "slow", happily: "happy", stay: "stay", reside: "live", dwell: "live",
    sprint: "run", jog: "run", shut: "close", gift: "give", present: "give", vegetable: "vegetable", vegetables: "vegetable"
  };

  // Everyday words that Tanw Aguñ lacks as a headword gloss, taken from DAL (respelled in ALDC letters).
  // Each value: [ALDC form, source note]. Only forms read in the DAL text are listed here.
  const BRIDGE = {
    "rain|v": ["mwdó hu", "DAL: Siilo da miido hunedo 'It may rain today' (rain + fall)"],
    "want|v": ["bunañ", "DAL: Ngo gari bunando 'I wish to own a car'"],
    "stay|v": ["dùu", "DAL: Tara ngiika agin ho dukindo 'Tara shall stay with me'"],
    "child|n": ["hime", "DAL: Hime atan 'children'"],
    "student|n": ["puribo", "DAL puribo"],
    "teach|v": ["kagw", "DAL kagii"],
    "aunt|n": ["ata", "TA ata"],
    "field|n": ["aji", "DAL: Aba-amanyi aji miidu 'Mom and dad are working in the fields'"],
    "work|v": ["mwgò mw", "DAL: Qo bwfo kw mwgo mwladoku 'I have been working since yesterday' (work + do; aji mw is work in the fields)"]
  };

  // ------------------------------------------------------------------ tokenising
  // Apatani personal and place names in the dictionaries' example sentences, so the parser reads them as names
  const AP_NAMES = "Tapu Kago Tage Tara Yami Taser Kanya Dumi Yalyo Kanno Kano Tayung Tadde Obing Opi Sulu Hage Tamo Loder Unka Taki Tari Anya Akku Yampi Richo Manu Tallo Anyo Ropo Omo Pussang Disung Ampi Rinyo Wado Yasing Punyang Sira Lampung Tapa Gambo Tana Yamang Koj Duyu Nani Hibu Michi Punyo Dani Tasso Ladi Yaapa Obin Naku Tatu Ommo Apa Bamin";
  const AP_PLACES = "Ziro Itanagar Hapoli Hong Hari Bulla Hija Dutta Mudang Daporijo Naharlagun Tawang Pasighat Likabali Guwahati Assam Arunachal Delhi";
  let namesAdded = false;
  /** "he/she", "him/her", "apple/orange": take the first. */
  const oneOf = (text) => String(text).replace(/\b(he|she|him|her|his|hers)\/(he|she|him|her|his|hers)\b/gi, "$1").replace(/\b([A-Za-z]{2,})\/([A-Za-z]{2,})\b/g, "$1");
  function tokenize(text) {
    const nlp = root.nlp;
    if (!namesAdded && nlp.addWords) {
      const w = {}; AP_NAMES.split(" ").forEach((n) => { w[n.toLowerCase()] = "Person"; }); AP_PLACES.split(" ").forEach((n) => { w[n.toLowerCase()] = "Place"; });
      nlp.addWords(w); namesAdded = true;
    }
    text = oneOf(text);
    const doc = nlp(text);
    doc.compute("root");
    const sents = doc.json({ terms: { normal: true, root: true, implicit: true, tags: true } });
    return sents.map((s) => {
      const toks = [];
      s.terms.forEach((t) => {
        const raw = t.implicit || t.normal || String(t.text || "").toLowerCase();
        if (!raw) return;
        // compromise keeps "cannot"/"gonna" etc. as one term with spaces in implicit
        raw.split(/\s+/).forEach((piece, k) => {
          // keep fractions whole: "1/2" is not "12"
          let n = /^\d+\/\d+(?:st|nd|rd|th|s)?$/i.test(piece) ? piece.toLowerCase() : piece.replace(/[^a-z0-9'’-]/gi, "").toLowerCase().replace(/’/g, "'");
          if (n === "1/2") n = "half";
          if (n === "n't") n = "not";
          if (!n) return;
          toks.push({
            text: k === 0 ? (t.text || piece) : piece,
            n,
            lemma: String((k === 0 && t.root) || n).toLowerCase(),
            tags: new Set(t.tags || []),
            post: k === 0 ? (t.post || "") : "",
            cap: /^[A-Z]/.test(t.text || "") && !(t.tags || []).includes("Pronoun")
          });
        });
      });
      // compromise reads a bare noun after "give/show/send… me" as a verb ("gave me medicine");
      // if the dictionaries know it as a noun, treat it as the object
      for (let i = 2; i < toks.length; i++) {
        const t = toks[i], o = toks[i - 1], v = toks[i - 2];
        if (t.tags.has("Verb") && !t.tags.has("PastTense") && !t.tags.has("Gerund") && /^(me|him|her|us|them|you|it)$/.test(o.n) &&
            /^(give|gave|given|gives|giving|show|showed|shown|send|sent|bring|brought|buy|bought|make|made|tell|told|teach|taught|offer|offered|pass|passed|lend|lent|cook|cooked|get|got|find|found|pay|paid|sell|sold|hand|handed)$/.test(v.n)) {
          const b = root.ApataniLex && root.ApataniLex.best(t.n, "n");
          if (b && b.entry.p === "n") { t.tags = new Set(["Noun", "Singular"]); t.lemma = t.n; }
        }
      }
      // a yes/no question typed without "?": "do you eat rice", "can you help me", "is he at home"
      const t0 = toks[0], t1 = toks[1];
      const bareQ = !/[.!?]\s*$/.test(s.text) && t0 && t1 && (AUX_DO.has(t0.n) || AUX_BE.has(t0.n) || AUX_HAVE.has(t0.n) || MODALS[t0.n]) &&
        ((t0.n === "do" ? /^(i|you|we|they)$/ : /^(i|you|he|she|it|we|they)$/).test(t1.n) || ((DEM.has(t1.n) || DET.has(t1.n) || t1.n === "there") && t0.n !== "do")) && !/^(be|have)$/.test(t0.n);
      return { text: s.text, toks, q: /\?\s*$/.test(s.text) || !!bareQ, excl: /!\s*$/.test(s.text) };
    });
  }

  const has = (t, tag) => t && t.tags.has(tag);
  const isPunctBreak = (t) => t && /[,;:—–]/.test(t.post || "");
  const isVerbTok = (t) => t && (has(t, "Verb") || AUX_BE.has(t.n) || AUX_DO.has(t.n) || AUX_HAVE.has(t.n) || MODALS[t.n]) && !has(t, "Possessive");
  const isNounTok = (t) => t && (has(t, "Noun") || has(t, "ProperNoun")) && !has(t, "Pronoun") && !WH.has(t.n) && !DEM.has(t.n);
  const isAdjTok = (t) => t && has(t, "Adjective") && !DEM.has(t.n) && !QUANT[t.n];
  const isNumTok = (t) => t && (has(t, "Value") || has(t, "Cardinal") || NUM.parseEnglish(t.n) != null) && !has(t, "Ordinal");
  const isTimeTok = (t) => t && (has(t, "Date") || has(t, "Time") || TIME_WORDS[t.n] != null || DAYS.has(t.n));
  const isPrep = (t) => t && (PREPS[t.n] != null);

  const TIME_WORDS = {
    today: "today", yesterday: "yesterday", tomorrow: "tomorrow", now: "now", tonight: "tonight", later: "later",
    always: "always", sometimes: "sometimes", once: "once", twice: "twice", nowadays: "nowadays", soon: "later"
  };
  const TIME_PHRASES = [
    ["this morning"], ["last night"], ["yesterday morning"], ["yesterday evening"], ["next year"], ["tomorrow morning"], ["in the future"]
  ];

  // Relational nouns from Tanw Aguñ, used as "N REL ho"
  const RELATIONAL = {
    under: ["bwpw'", "bwpw' 'under; beneath' (TA)"], above: ["pinto", "pinto 'above; over' (TA)"], near: ["aruñ", "aruñ 'near; close by' (TA)"],
    inside: ["ura", "ura 'inside' (TA)"], outside: ["agoo", "agoo 'outside' (TA)"], front: ["haata'", "haata' 'front' (TA)"], middle: ["lwpa", "lwpa 'middle' (TA)"]
  };
  // English preposition -> Apatani postposition key (grammar.postpositions) or handler
  const PREPS = {
    in: "loc", at: "loc", on: "loc", into: "loc", to: "to", towards: "loc", toward: "loc", onto: "loc",
    from: "abl", with: "with", by: "ins", for: "dat", of: "of", until: "till", till: "till", through: "perl", via: "perl",
    than: "than", near: "near", about: "about", under: "under", above: "above", behind: "behind", without: "without",
    like: "like", after: "after", before: "before", during: "loc", across: "perl", around: "loc", among: "middle", between: "middle",
    because: "because", beforeN: "beforeN", front: "front", middle: "middle", over: "above", below: "under", beneath: "under", beside: "near", outside: "outside", inside: "inside", up: "loc", down: "loc"
  };

  // ------------------------------------------------------------------ noun phrases
  function parseNP(toks, i, end, opts_noCoord) {
    const np = makeNP({});
    let j = i;
    const start = i;
    for (; j < end; j++) {
      const t = toks[j];
      if (!t) break;
      if (j > start && isPunctBreak(toks[j - 1])) break;
      if (PRON[t.n] && !np.head) {
        const [p, c] = PRON[t.n];
        const nx = toks[j + 1];
        const genUse = c === "gen" || (c === "genacc" && nx && j + 1 < end && (isNounTok(nx) || isAdjTok(nx) || isNumTok(nx)) && !isVerbTok(nx));
        if (genUse) { np.poss = { pron: p }; np.toks.push(t); continue; }
        if (np.toks.length) break;
        np.pron = { p, c: c === "genacc" ? "acc" : c, n: t.n };
        np.toks.push(t);
        j++;
        // "them all", "us both"
        if (toks[j] && j < end && (toks[j].n === "all" || toks[j].n === "both")) { np.quant = "all"; np.toks.push(toks[j]); j++; }
        break;
      }
      if (DET.has(t.n)) { if (np.head) break; np.det = t.n; np.toks.push(t); continue; }
      if (DEM.has(t.n)) {
        if (np.head) break;
        np.dem = t.n; np.toks.push(t);
        const nx = toks[j + 1];
        if (!nx || j + 1 >= end || !(isNounTok(nx) || isAdjTok(nx) || isNumTok(nx)) || isVerbTok(nx) && !isNounTok(nx)) { np.head = { demPron: t.n }; j++; break; }
        continue;
      }
      if (WH.has(t.n) && (t.n === "what" || t.n === "which" || t.n === "whose") && !np.head && toks[j + 1] && isNounTok(toks[j + 1]) && !isVerbTok(toks[j + 1])) {
        np.wh = t.n; np.toks.push(t); continue;
      }
      if (t.n === "how" && toks[j + 1] && (toks[j + 1].n === "many" || toks[j + 1].n === "much")) { np.wh = "howmany"; np.toks.push(t, toks[j + 1]); j++; continue; }
      if (QUANT[t.n] && !np.head && !(t.n === "no" && !toks[j + 1])) {
        const nx = toks[j + 1];
        if (nx && (nx.n === "of")) { np.quant = QUANT[t.n]; np.toks.push(t); j++; continue; }
        np.quant = QUANT[t.n]; np.toks.push(t); continue;
      }
      if (has(t, "Ordinal") && !np.head && ordinalValue(t.n) != null) { np.ord = ordinalValue(t.n); np.toks.push(t); continue; }
      if (isNumTok(t) && !np.head) {
        let k = j, words = [];
        while (k < end && isNumTok(toks[k]) && !(k > j && isPunctBreak(toks[k - 1]))) { words.push(toks[k].n); k++; }
        const v = NUM.parseEnglish(words.join(" "));
        if (v != null) { np.num = v; for (let q = j; q < k; q++) np.toks.push(toks[q]); j = k - 1; continue; }
      }
      if (t.n === "very" || t.n === "really" || t.n === "so" || t.n === "too") { if (isAdjTok(toks[j + 1])) { np.very = true; np.toks.push(t); continue; } break; }
      if (has(t, "Possessive") && isNounTok(t) && !np.head) {
        np.poss = { np: makeNP({ head: nounInfo(t), toks: [t] }) }; np.toks.push(t); continue;
      }
      if (isAdjTok(t) && !np.head) {
        const nx = toks[j + 1];
        // predicate adjective ("is big") ends here: only keep if a noun follows
        if (nx && j + 1 < end && (isNounTok(nx) || isAdjTok(nx)) && !isVerbTok(nx) || (nx && has(nx, "Noun") && !has(nx, "Pronoun"))) { np.adjs.push(t); np.toks.push(t); continue; }
        break;
      }
      if (isNounTok(t) && !(isVerbTok(t) && np.toks.length === 0 && !has(t, "Noun"))) {
        // compound nouns: "rice field" -> mod rice, head field
        if (np.head) np.mods.push(np.head.tok);
        np.head = nounInfo(t); np.toks.push(t);
        const nx = toks[j + 1];
        if (!nx || j + 1 >= end || isPunctBreak(t) || !isNounTok(nx) || isVerbTok(nx) && !has(nx, "Noun")) { j++; break; }
        continue;
      }
      if (has(t, "Gerund") && !np.head && np.toks.length === 0) { np.head = { gerund: t }; np.toks.push(t); j++; break; }
      break;
    }
    if (!np.head && !np.pron && !np.wh && !(np.quant && np.toks.length) && np.ord == null) return null;
    // quantifier used as pronoun ("all", "some")
    if (!np.head && !np.pron && np.quant && !np.wh) np.head = { quantPron: np.quant };
    // "X and Y" (noun phrases) -> X la Y
    if (toks[j] && (toks[j].n === "and" || toks[j].n === "or") && j + 1 < end && !opts_noCoord && (np.head || np.pron)) {
      const nx = parseNP(toks, j + 1, end, true);
      if (nx && !(toks[nx.j] && isVerbTok(toks[nx.j]) && !isNounTok(toks[nx.j]) && j === i + np.toks.length && np.pron && np.pron.c === "nom" && false)) {
        np.coord = { conj: toks[j].n, np: nx.np };
        np.plural = true;
        j = nx.j;
      }
    }
    // "X of Y" -> Y's X
    if (toks[j] && toks[j].n === "of" && j + 1 < end && np.head && !np.head.demPron) {
      const sub = parseNP(toks, j + 1, end);
      if (sub) { np.of = sub.np; j = sub.j; }
    }
    // relative clause
    if (toks[j] && j < end && (np.head || np.pron) && ["who", "which", "that", "whom", "whose", "where"].includes(toks[j].n) && !isPunctBreak(toks[j - 1])) {
      const rel = parseRelative(toks, j, end);
      if (rel) { np.rel = rel.clause; j = rel.j; }
    }
    if (np.head && np.head.tok) np.plural = np.plural || has(np.head.tok, "Plural") || np.head.lemma !== np.head.tok.n && np.head.tok.n.endsWith("s") && !has(np.head.tok, "Singular");
    return { np, j };
  }

  function makeNP(o) {
    return Object.assign({ toks: [], det: null, dem: null, quant: null, num: null, poss: null, adjs: [], mods: [], head: null, plural: false, pron: null, wh: null, of: null, rel: null, very: false }, o);
  }

  function nounInfo(t) {
    let lemma = t.lemma || t.n;
    if (has(t, "Possessive")) lemma = lemma.replace(/'s?$/, "");
    if (has(t, "Plural") && lemma === t.n) lemma = singular(t.n);
    return { tok: t, lemma, proper: has(t, "ProperNoun") || has(t, "Person") || has(t, "Place") || (t.cap && !has(t, "Noun") ) || (t.cap && t !== null && t._mid) };
  }
  function singular(w) {
    const irr = { people: "person", men: "man", women: "woman", children: "child", feet: "foot", teeth: "tooth", mice: "mouse", geese: "goose" };
    if (irr[w]) return irr[w];
    if (/ies$/.test(w)) return w.slice(0, -3) + "y";
    if (/(ches|shes|xes|sses)$/.test(w)) return w.slice(0, -2);
    if (/s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  }

  function parseRelative(toks, j, end) {
    const relw = toks[j].n;
    let k = j + 1;
    // object relative: "that I saw", "whom we met" -> has own subject before its verb
    const c = parseClauseRange(toks, k, end, { relative: true, relWord: relw });
    if (!c) return null;
    return { clause: c.clause, j: c.j };
  }

  // ------------------------------------------------------------------ verb group
  function parseVG(toks, i, end, vg) {
    vg = vg || { aux: [], neg: false, modal: null, tense: null, prog: false, perf: false, passive: false, going: false, main: null, particle: null, copula: false, have: false, advs: [], catenative: null, letSubj: null };
    let j = i;
    for (; j < end; j++) {
      const t = toks[j];
      if (!t) break;
      if (j > i && isPunctBreak(toks[j - 1])) break;
      if (NEG.has(t.n) && t.n !== "no") { vg.neg = true; continue; }
      // "is still eating", "have just come": the adverb does not end the verb group
      if (/^(?:still|just|already|now|only|always|also|really|finally|recently)$/.test(t.n) && vg.aux.length && !vg.main && toks[j + 1] && isVerbTok(toks[j + 1])) { vg.advs.push(t); continue; }
      if (t.n === "no" && vg.aux.length && !vg.main) { vg.neg = true; continue; }
      if (MODALS[t.n] && !vg.main) {
        if (t.n === "will" && isNounTok(toks[j + 1]) && has(t, "Noun")) break;
        vg.modal = vg.modal || MODALS[t.n]; vg.aux.push(t); if (t.n === "ought" && toks[j + 1] && toks[j + 1].n === "to") j++; continue;
      }
      if (AUX_DO.has(t.n) && !vg.main) {
        const nx = toks[j + 1];
        // "do" is the helper in "do you eat…", the main verb in "do it now", "do your work"
        if (nx && (NEG.has(nx.n) || isVerbTok(nx) && !AUX_BE.has(nx.n)) || (PRON[nx && nx.n] && toks[j + 2] && isVerbTok(toks[j + 2]))) { vg.aux.push(t); if (t.n === "did") vg.tense = "past"; continue; }
        vg.main = t; vg.mainLemma = "do"; if (t.n === "did") vg.tense = "past"; j++; break;
      }
      if (AUX_HAVE.has(t.n) && !vg.main) {
        const adv = toks[j + 1] && /^(?:still|just|already|now|only|always|also|really|finally|recently|never|ever)$/.test(toks[j + 1].n) ? 1 : 0;
        const nx = toks[j + 1 + adv], nx2 = toks[j + 2 + adv];
        const pp = (x) => x && (has(x, "PastTense") || has(x, "Participle") || /^(?:come|become|run|put|cut|hit|read|let|set|shut|cost|hurt|been)$/.test(x.n));
        if (adv && pp(nx)) { vg.perf = true; vg.aux.push(t); if (t.n === "had") vg.tense = "past"; continue; }
        if (nx && pp(nx) && !has(nx, "Noun") && nx.n !== "been") { vg.perf = true; vg.aux.push(t); if (t.n === "had") vg.tense = "past"; continue; }
        if (nx && nx.n === "to" && nx2 && isVerbTok(nx2)) { vg.modal = "must"; if (t.n === "had") vg.tense = "past"; j++; continue; }
        if (nx && (NEG.has(nx.n) && nx2 && (has(nx2, "PastTense") || has(nx2, "Participle") || AUX_BE.has(nx2.n)) || has(nx, "PastTense") || has(nx, "Participle") || (nx.n === "been") || (has(nx, "Adverb") && nx2 && (has(nx2, "PastTense") || has(nx2, "Participle"))))) {
          vg.perf = true; vg.aux.push(t); if (t.n === "had") vg.tense = "past"; continue;
        }
        if (nx && NEG.has(nx.n) && nx2 && nx2.n === "got") { vg.have = true; vg.neg = true; vg.main = t; j += 3; break; }
        if (nx && nx.n === "got") { vg.have = true; vg.main = t; j += 2; break; }
        vg.have = true; vg.main = t; vg.mainLemma = "have"; if (t.n === "had") vg.tense = "past"; j++; break;
      }
      if (AUX_BE.has(t.n) && !vg.main) {
        const nx = toks[j + 1], nx2 = toks[j + 2];
        if (t.n === "was" || t.n === "were") vg.tense = vg.tense || "past";
        if (nx && nx.n === "going" && nx2 && nx2.n === "to" && toks[j + 3] && isVerbTok(toks[j + 3])) { vg.going = true; j += 2; continue; }
        if (nx && (nx.n === "able") && nx2 && nx2.n === "to") { vg.modal = "can"; j += 2; continue; }
        if (nx && has(nx, "Gerund")) { vg.prog = true; vg.aux.push(t); continue; }
        if (nx && nx2 && has(nx2, "Gerund") && /^(?:still|just|already|now|always|also|really|only)$/.test(nx.n)) { vg.prog = true; vg.aux.push(t); continue; }
        if (nx && NEG.has(nx.n) && nx2 && has(nx2, "Gerund")) { vg.prog = true; vg.aux.push(t); continue; }
        if (nx && (has(nx, "PastTense") || has(nx, "Participle")) && !has(nx, "Adjective") && !isNounTok(nx)) { vg.passive = true; vg.aux.push(t); continue; }
        if (nx && NEG.has(nx.n) && nx2 && (has(nx2, "Participle") || has(nx2, "PastTense")) && !has(nx2, "Adjective")) { vg.passive = true; vg.aux.push(t); continue; }
        if (t.n === "been" && vg.perf) { vg.aux.push(t); if (!(nx && (has(nx, "Gerund") || has(nx, "Participle")))) { vg.copula = true; j++; break; } continue; }
        if (t.n === "being") { vg.aux.push(t); continue; }
        vg.copula = true; vg.main = t; vg.mainLemma = "be"; j++;
        if (toks[j] && NEG.has(toks[j].n) && toks[j].n !== "no") { vg.neg = true; j++; }
        break;
      }
      if (t.n === "going" && toks[j + 1] && toks[j + 1].n === "to" && toks[j + 2] && isVerbTok(toks[j + 2])) { vg.going = true; j++; continue; }
      if (has(t, "Adverb") && !vg.main && !isTimeTok(t) && !WH.has(t.n) && t.n !== "there") { vg.advs.push(t); continue; }
      if (isVerbTok(t) && !vg.main) {
        vg.main = t; vg.mainLemma = verbLemma(t);
        if (!vg.tense && has(t, "PastTense") && !vg.aux.length) vg.tense = "past";
        j++;
        // phrasal particle ("give up", "wake up")
        if (toks[j] && has(toks[j], "Particle") && j < end) { vg.particle = toks[j]; j++; }
        // catenatives: want/need/like/try/start to V ; let's ; know how to
        const nx = toks[j];
        const cat = { want: "want", wish: "want", need: "need", like: "like", love: "like", try: "try", start: "start", begin: "start", stop: "stop", learn: "learn", forget: "forget", decide: "want", plan: "want", hope: "want", know: "knowhow", able: "can" };
        if (nx && nx.n === "to" && toks[j + 1] && isVerbTok(toks[j + 1]) && cat[vg.mainLemma]) {
          vg.catenative = cat[vg.mainLemma]; vg.catTok = vg.main; vg.main = null; j += 1; j--; continue;
        }
        if (vg.mainLemma === "know" && nx && nx.n === "how" && toks[j + 1] && toks[j + 1].n === "to") { vg.catenative = "knowhow"; vg.catTok = vg.main; vg.main = null; j += 1; continue; }
        if ((vg.mainLemma === "stop" || vg.mainLemma === "start" || vg.mainLemma === "finish" || vg.mainLemma === "like" || vg.mainLemma === "love" || vg.mainLemma === "enjoy") && nx && has(nx, "Gerund")) {
          vg.catenative = vg.mainLemma === "love" || vg.mainLemma === "enjoy" ? "like" : vg.mainLemma; vg.catTok = vg.main; vg.main = null; continue;
        }
        if (vg.mainLemma === "let" && toks[j] && (PRON[toks[j].n] || isNounTok(toks[j]))) {
          const np = parseNP(toks, j, end);
          if (np && toks[np.j] && isVerbTok(toks[np.j])) { vg.letSubj = np.np; vg.catenative = "let"; vg.catTok = vg.main; vg.main = null; j = np.j - 1; continue; }
        }
        break;
      }
      if (t.n === "to" && vg.catenative && !vg.main) continue;
      break;
    }
    return { vg, j };
  }

  function verbLemma(t) {
    let l = (t.lemma || t.n).toLowerCase();
    if (AUX_BE.has(l) || l === "is") return "be";
    if (l === "'ve" || l === "has" || l === "had") return "have";
    return l;
  }

  // ------------------------------------------------------------------ clauses
  function parseClauseRange(toks, i, end, opts) {
    opts = opts || {};
    const cl = { subj: null, vg: null, obj: null, iobj: null, pps: [], time: [], advs: [], predAdj: null, predNP: null, predPP: null, wh: null, whRole: null, type: opts.type || "stmt", there: false, compl: null, inf: null, stray: [], polite: false, than: null, rel: opts.relative ? opts.relWord : null, gapRole: null, existNeg: false };
    let j = i;

    // leading adverbials / time / "please"
    const lead = () => {
      let moved = true;
      while (moved && j < end) {
        moved = false;
        const t = toks[j];
        if (!t) break;
        if (t.n === "please" || t.n === "kindly") { cl.polite = true; j++; moved = true; continue; }
        // a sentence-opening adverb ("Slowly the men came", "Approximately twenty men came") is a clause adverb
        const nx = toks[j + 1];
        if (has(t, "Adverb") && !isNounTok(t) && !isAdjTok(t) && !WH.has(t.n) && !NEG.has(t.n) && !QUANT[t.n] && !TIME_WORDS[t.n] && !isTimeTok(t) &&
            !/^(?:very|so|too|really|quite|not|never|only|just|also|even|there|then|here|how|first|again)$/.test(t.n) &&
            nx && j + 1 < end && !isAdjTok(nx) && !has(nx, "Adverb") && !AUX_BE.has(nx.n) && !isVerbTok(nx)) { cl.advs.push(t); j++; moved = true; continue; }
        const tp = timeAt(toks, j, end); if (tp) { cl.time.push(tp.time); j = tp.j; moved = true; continue; }
        if (isPrep(t) && !opts.relative && t.n !== "to" && j + 1 < end) {
          const np = parseNP(toks, j + 1, end);
          if (np && toks[np.j] && (PRON[toks[np.j].n] || isNounTok(toks[np.j]) || isPunctBreak(toks[np.j - 1]) || DET.has(toks[np.j].n))) { cl.pps.push({ prep: t.n, np: np.np }); j = np.j; moved = true; continue; }
        }
      }
    };
    if (!opts.relative) lead();

    // wh-word
    if (!opts.relative && toks[j] && WH.has(toks[j].n)) {
      const t = toks[j];
      if (t.n === "how" && toks[j + 1] && (toks[j + 1].n === "many" || toks[j + 1].n === "much")) {
        const np = parseNP(toks, j, end); // "how many dogs"
        if (np) { cl.wh = "howmany"; cl.whNP = np.np; j = np.j; }
      } else if ((t.n === "what" || t.n === "which" || t.n === "whose") && toks[j + 1] && isNounTok(toks[j + 1]) && !isVerbTok(toks[j + 1])) {
        const np = parseNP(toks, j, end);
        if (np) { cl.wh = t.n + "N"; cl.whNP = np.np; j = np.j; }
      } else if (t.n === "how" && toks[j + 1] && isAdjTok(toks[j + 1]) && !AUX_BE.has(toks[j + 1].n)) {
        cl.wh = "howAdj"; cl.whAdj = toks[j + 1]; j += 2;
      } else { cl.wh = t.n; j++; }
      if (toks[j] && toks[j].n === "from" && cl.wh === "where") { cl.wh = "wherefrom"; j++; }
      cl.type = "q";
    }

    // relative clause: who/which/that + VG (subject gap) or + NP VG (object gap)
    if (opts.relative) {
      const t = toks[j];
      if (t && (isVerbTok(t) || NEG.has(t.n)) && !(PRON[t.n])) { cl.gapRole = "subj"; }
      else {
        const np = parseNP(toks, j, end);
        if (!np) return null;
        cl.subj = np.np; j = np.j; cl.gapRole = opts.relWord === "where" ? "loc" : "obj";
      }
    }

    // inverted question: Aux Subject ...
    let vgState = null;
    const t0 = toks[j];
    const wantsSubj = !(cl.gapRole === "subj") && !cl.subj;
    if (t0 && wantsSubj && (AUX_BE.has(t0.n) || AUX_DO.has(t0.n) || AUX_HAVE.has(t0.n) || MODALS[t0.n]) && !opts.relative && (cl.wh || opts.q || cl.type === "q" || opts.sentQ) && toks[j + 1] && (PRON[toks[j + 1].n] || isNounTok(toks[j + 1]) || DET.has(toks[j + 1].n) || DEM.has(toks[j + 1].n) || NEG.has(toks[j + 1].n) || toks[j + 1].n === "there" || QUANT[toks[j + 1].n] || isAdjTok(toks[j + 1]))) {
      const aux = t0;
      cl.type = "q";
      vgState = { aux: [aux], neg: false, modal: MODALS[aux.n] || null, tense: aux.n === "did" || aux.n === "was" || aux.n === "were" || aux.n === "had" ? "past" : null, prog: false, perf: false, passive: false, going: false, main: null, particle: null, copula: false, have: false, advs: [], catenative: null };
      j++;
      if (toks[j] && NEG.has(toks[j].n) && toks[j].n !== "no") { vgState.neg = true; j++; }
      if (toks[j] && toks[j].n === "there" && AUX_BE.has(aux.n)) { cl.there = true; j++; vgState.copula = true; vgState.main = aux; vgState.mainLemma = "be"; }
      else {
        const np = parseNP(toks, j, end);
        if (np) { cl.subj = np.np; j = np.j; }
        if (AUX_BE.has(aux.n)) {
          const nx = toks[j];
          if (nx && nx.n === "going" && toks[j + 1] && toks[j + 1].n === "to") { vgState.going = true; j += 2; }
          else if (nx && has(nx, "Gerund")) vgState.prog = true;
          else if (nx && (has(nx, "Participle") || has(nx, "PastTense")) && !has(nx, "Adjective")) vgState.passive = true;
          else { vgState.copula = true; vgState.main = aux; vgState.mainLemma = "be"; }
        } else if (AUX_HAVE.has(aux.n)) {
          const nx = toks[j];
          if (nx && (has(nx, "Participle") || has(nx, "PastTense"))) vgState.perf = true;
          else if (nx && nx.n === "got") { vgState.have = true; vgState.main = aux; vgState.mainLemma = "have"; j++; }
          else { vgState.have = true; vgState.main = aux; vgState.mainLemma = "have"; }
        }
      }
    } else if (wantsSubj && !opts.relative) {
      // there is / there are
      if (t0 && t0.n === "there" && toks[j + 1] && (AUX_BE.has(toks[j + 1].n) || MODALS[toks[j + 1].n])) {
        cl.there = true; j++;
      } else if (cl.wh && (cl.wh === "who" || cl.wh === "what" || cl.wh === "whatN" || cl.wh === "whichN" || cl.wh === "howmany" || cl.wh === "whoseN") && t0 && isVerbTok(t0) && !AUX_DO.has(t0.n)) {
        // "Who came?" / "What happened?" / "How many people came?" — wh is the subject
        cl.whRole = "subj";
      } else if (t0 && !(isVerbTok(t0) && !isNounTok(t0) && !PRON[t0.n]) && !(t0.n === "let" || t0.n === "do" || t0.n === "don't" || NEG.has(t0.n))) {
        const np = parseNP(toks, j, end);
        if (np && toks[np.j] && (isVerbTok(toks[np.j]) || NEG.has(toks[np.j].n) || (has(toks[np.j], "Adverb") && isVerbTok(toks[np.j + 1])))) { cl.subj = np.np; j = np.j; }
        else if (np && np.j >= end) { cl.subj = np.np; j = np.j; cl.fragment = true; }
        else if (np && !isVerbTok(toks[np.j])) { cl.subj = np.np; j = np.j; }
      }
    }

    // verb group
    const pv = parseVG(toks, j, end, vgState);
    cl.vg = pv.vg; j = pv.j;
    if (!cl.vg.main && cl.vg.catenative && toks[j] && isVerbTok(toks[j])) {
      cl.vg.main = toks[j]; cl.vg.mainLemma = verbLemma(toks[j]); j++;
      if (toks[j] && has(toks[j], "Particle")) { cl.vg.particle = toks[j]; j++; }
    }
    if (!cl.vg.main && !cl.vg.catenative && !cl.there && !cl.subj && !cl.wh) return null;

    // imperative: no subject, verb first
    if (!cl.subj && !cl.there && !cl.wh && !opts.relative && cl.vg.main && cl.vg.mainLemma !== "be" && !(cl.vg.aux.length && !AUX_DO.has(cl.vg.aux[0].n))) {
      cl.type = cl.vg.catenative === "let" ? "let" : "imp";
    }
    if (!cl.subj && !cl.there && !cl.wh && !opts.relative && cl.vg.copula && cl.vg.main && /^be$/.test(cl.vg.main.n)) cl.type = "imp";
    if (!cl.subj && toks[i] && (toks[i].n === "let's" || toks[i].n === "lets" || (toks[i].n === "let" && toks[i + 1] && toks[i + 1].n === "us"))) { cl.type = "hort"; }

    // complements
    while (j < end) {
      const t = toks[j];
      if (!t) break;
      if (t.n === "please") { cl.polite = true; j++; continue; }
      if (NEG.has(t.n) && t.n !== "no" && !cl.vg.neg) { cl.vg.neg = true; j++; continue; }
      if (opts.relative && cl.vg.main && (isVerbTok(t) && !isNounTok(t)) && !has(t, "Gerund")) break; // main clause verb begins
      if (opts.relative && isPunctBreak(toks[j - 1])) break;
      const tp = timeAt(toks, j, end); if (tp) { cl.time.push(tp.time); j = tp.j; continue; }
      if (t.n === "there" && !cl.there) { cl.pps.push({ prep: "there", np: null }); j++; continue; }
      if (t.n === "here") { cl.pps.push({ prep: "here", np: null }); j++; continue; }
      if (t.n === "home" && cl.vg.mainLemma && MOTION.has(cl.vg.mainLemma)) { cl.pps.push({ prep: "to", np: makeNP({ head: { tok: t, lemma: "house" }, toks: [t], det: "the" }) }); j++; continue; }
      if (t.n === "than") { const np = parseNP(toks, j + 1, end); if (np) { cl.than = np.np; j = np.j; continue; } }
      if (t.n === "to" && toks[j + 1] && isVerbTok(toks[j + 1]) && !isNounTok(toks[j + 1]) && !PRON[toks[j + 1].n]) {
        // purpose / infinitival complement: "came to see", "went to buy"
        const sub = parseClauseRange(toks, j + 1, end, { infinitive: true });
        if (sub) { cl.inf = sub.clause; j = sub.j; continue; }
      }
      if (isPrep(t) && t.n !== "than") {
        if (t.n === "like" && cl.vg.mainLemma !== "be") { /* verb 'like' handled elsewhere */ }
        if (j + 1 < end && toks[j + 1] && (["who", "which"].includes(toks[j + 1].n) || (toks[j + 1].n === "that" && !(isNounTok(toks[j + 2]) || isAdjTok(toks[j + 2]))))) break;
        const np = parseNP(toks, j + 1, end);
        if (np) { cl.pps.push({ prep: t.n, np: np.np }); j = np.j; continue; }
        if (has(t, "Particle") || t.n === "up" || t.n === "down") { j++; continue; }
      }
      if ((t.n === "that" || t.n === "if" || t.n === "whether") && cl.vg.mainLemma && COMPLEMENT_VERBS.has(cl.vg.mainLemma)) {
        const sub = parseClauseRange(toks, j + 1, end, {});
        if (sub) { cl.compl = sub.clause; j = sub.j; continue; }
      }
      if (cl.vg.mainLemma && COMPLEMENT_VERBS.has(cl.vg.mainLemma) && (PRON[t.n] && PRON[t.n][1] === "nom" || isNounTok(t)) && toks[j + 1] && isVerbTok(toks[j + 1]) && !cl.obj) {
        const sub = parseClauseRange(toks, j, end, {});
        if (sub && sub.clause.vg && sub.clause.vg.main) { cl.compl = sub.clause; j = sub.j; continue; }
      }
      if (cl.vg.copula || cl.there) {
        if (t.n === "very" || t.n === "really" || t.n === "so" || t.n === "too" || t.n === "quite") {
          if (isAdjTok(toks[j + 1]) && !isNounTok(toks[j + 2] || null)) { cl.very = true; if (t.n === "too") cl.excess = true; j++; continue; }
        }
        // "the most beautiful": superlative with "most"
        if ((t.n === "most" || (t.n === "the" && toks[j + 1] && toks[j + 1].n === "most")) && !cl.predAdj) {
          const k = t.n === "the" ? j + 2 : j + 1;
          if (isAdjTok(toks[k]) && !(toks[k + 1] && isNounTok(toks[k + 1]) && !isVerbTok(toks[k + 1]))) { toks[k]._most = true; cl.mostAdj = true; j = k; continue; }
        }
        if ((isAdjTok(t) || has(t, "Comparative")) && !(toks[j + 1] && isNounTok(toks[j + 1]) && !isVerbTok(toks[j + 1]))) { cl.predAdj = t; j++; continue; }
        if (has(t, "Participle") && !cl.predAdj && !cl.predNP) { cl.predAdj = t; j++; continue; }
      }
      if (has(t, "Adverb") && !isNounTok(t) && !WH.has(t.n) && !QUANT[t.n]) { cl.advs.push(t); j++; continue; }
      if (has(t, "Gerund") && cl.vg.catenative && !cl.vg.main) { cl.vg.main = t; cl.vg.mainLemma = verbLemma(t); j++; continue; }
      const np = parseNP(toks, j, end);
      if (np) {
        if (cl.vg.copula && !cl.there && !cl.predNP && !cl.predAdj) cl.predNP = np.np;
        else if (cl.there && !cl.subj) cl.subj = np.np;
        else if (!cl.obj) cl.obj = np.np;
        else if (!cl.iobj) { cl.iobj = cl.obj; cl.obj = np.np; }
        else cl.stray.push(...np.np.toks);
        j = np.j;
        continue;
      }
      if (opts.relative || opts.infinitive) break;
      if (isVerbTok(t) && cl.vg.main) break;
      cl.stray.push(t); j++;
    }
    return { clause: cl, j };
  }

  function timeAt(toks, j, end) {
    const t = toks[j];
    if (!t) return null;
    for (const [ph] of TIME_PHRASES) {
      const words = ph.split(" ");
      if (words.every((w, k) => toks[j + k] && toks[j + k].n === w)) return { time: { key: ph, toks: toks.slice(j, j + words.length) }, j: j + words.length };
    }
    if ((t.n === "on" || t.n === "in" || t.n === "at") && toks[j + 1] && DAYS.has(toks[j + 1].n)) return { time: { day: toks[j + 1] }, j: j + 2 };
    if (DAYS.has(t.n)) return { time: { day: t }, j: j + 1 };
    if (TIME_WORDS[t.n] && !(t.n === "once" && toks[j + 1] && !isPunctBreak(t))) return { time: { key: TIME_WORDS[t.n], toks: [t] }, j: j + 1 };
    if ((t.n === "every" || t.n === "each") && toks[j + 1] && toks[j + 1].n === "day") return { time: { key: "every day", toks: [t, toks[j + 1]] }, j: j + 2 };
    if (t.n === "in" && toks[j + 1] && toks[j + 1].n === "the" && toks[j + 2] && /^(morning|evening|night|afternoon)$/.test(toks[j + 2].n)) return { time: { part: toks[j + 2].n }, j: j + 3 };
    if ((t.n === "at") && toks[j + 1] && toks[j + 1].n === "night") return { time: { part: "night" }, j: j + 2 };
    if ((t.n === "last" || t.n === "next" || t.n === "this") && toks[j + 1] && /^(week|month|year|morning|evening|night)$/.test(toks[j + 1].n)) return { time: { rel: t.n, unit: toks[j + 1].n, toks: [t, toks[j + 1]] }, j: j + 2 };
    return null;
  }

  // ------------------------------------------------------------------ sentence segmentation
  function hasVerb(toks, a, b) {
    for (let k = a; k < b; k++) if (isVerbTok(toks[k]) && !has(toks[k], "Gerund")) return true;
    return false;
  }
  function startsClause(toks, k, b) {
    const t = toks[k];
    if (!t) return false;
    if (PRON[t.n] && PRON[t.n][1] !== "gen" && PRON[t.n][1] !== "poss") return hasVerb(toks, k + 1, b);
    if (t.n === "there" || DET.has(t.n) || DEM.has(t.n) || isNounTok(t) || has(t, "ProperNoun")) {
      const np = parseNP(toks, k, b);
      return !!(np && toks[np.j] && isVerbTok(toks[np.j]));
    }
    if (isVerbTok(t) && !isNounTok(t)) return "shared";
    return false;
  }

  function segment(sent) {
    const toks = sent.toks;
    const n = toks.length;
    const segs = [];
    let a = 0;
    let pendingLink = null;
    // leading subordinator
    if (toks[0] && SUBORD[toks[0].n] && !(toks[0].n === "when" && sent.q) && !(toks[0].n === "once" && !isPunctBreak(toks[0]))) {
      let k = 1;
      while (k < n && !isPunctBreak(toks[k - 1])) k++;
      if (k >= n) { // no comma: split before the second subject that follows a verb
        let seenVerb = false;
        for (k = 1; k < n; k++) {
          if (isVerbTok(toks[k])) seenVerb = true;
          if (seenVerb && k > 1 && PRON[toks[k].n] && PRON[toks[k].n][1] === "nom" && hasVerb(toks, k + 1, n)) break;
        }
      }
      if (k < n) { segs.push({ a: 1, b: k, link: SUBORD[toks[0].n], sub: true }); a = k; }
    }
    for (let k = a + 1; k < n; k++) {
      const t = toks[k];
      const sub = SUBORD[t.n], co = COORD[t.n];
      if (!sub && !co) continue;
      if (t.n === "so" && toks[k + 1] && (isAdjTok(toks[k + 1]) || has(toks[k + 1], "Adverb"))) continue;
      if (t.n === "once" || t.n === "since" && !hasVerb(toks, k + 1, n)) continue;
      if ((t.n === "before" || t.n === "after" || t.n === "until") && !startsClause(toks, k + 1, n)) continue;
      if (t.n === "when" && k > 0 && isNounTok(toks[k - 1]) && !isPunctBreak(toks[k - 1])) continue; // "the day when…" (rare)
      if (!hasVerb(toks, a, k)) continue;
      const sc = startsClause(toks, k + 1, n);
      if (!sc) continue;
      segs.push({ a, b: k, link: pendingLink });
      pendingLink = sub ? { sub: SUBORD[t.n] } : { co: COORD[t.n], shared: sc === "shared" };
      a = k + 1;
    }
    segs.push({ a, b: n, link: pendingLink });
    return { toks, segs };
  }

  // ------------------------------------------------------------------ context
  // The content words of the sentence being translated (ApataniContext), so that a word with
  // several Apatani equivalents is chosen by what surrounds it. withFocus() weights the word that
  // matters most for one choice: the object for a verb, the noun for an adjective.
  let CTX = null;
  const XC = () => root.ApataniContext;
  function sentenceContext(toks) {
    if (!XC()) return null;
    return XC().enContext(toks.filter((t) => !has(t, "Determiner") && !has(t, "Preposition")).map((t) => (t.lemma || t.n)));
  }
  function withFocus(words, fn) {
    if (!CTX || !XC()) return fn();
    const saved = CTX;
    CTX = XC().enContext([...saved.words.keys()], words.filter(Boolean));
    try { return fn(); } finally { CTX = saved; }
  }
  const npWord = (np) => np && (np.head ? (np.head.lemma || (np.head.tok && np.head.tok.n) || np.head.pron) : null);
  /** Keep the word-choice details (context reason, other meanings, ≈) when a word is inflected. */
  const carry = (w) => (w ? { ctx: w.ctx, ctxChanged: w.ctxChanged, lemma: w.lemma, choices: w.choices, approx: w.approx } : {});
  /** Other Apatani words for this English word, for the "other meanings" menu. */
  function choicesOf(lemma, pos) {
    // only words that can stand in the same place: a verb is not swapped for a noun
    const fits = (p) => p === pos || pos === "v" && p === "adj" || pos === "adj" && p === "v";
    return L.en(lemma, pos, CTX).filter((c, i) => !i || fits(c.entry.p)).slice(0, 6).map((c) => ({ a: c.a, e: c.entry.e, sense: c.sense, src: c.src }));
  }

  // ------------------------------------------------------------------ lexical choice
  const OUT_SRC = { TA: "dictionary", DAL: "DAL dictionary", grammar: "grammar", memory: "phrasebook", name: "name", loan: "loan", number: "number", unknown: "unknown", inferred: "inferred" };

  function W(ap, en, src, role, note, extra) { return Object.assign({ ap, en, src, role: role || "", note: note || "" }, extra || {}); }

  // Words from extra sources (local data awaiting permission) are used only after everything built
  // from Tanw Aguñ and DAL: direct entries, loans, verb + -nwñ. allowX switches them on.
  const isX = (b) => !!(b && b.entry && b.entry.extra && !b.picked);
  function lexNoun0(head, allowX) {
    const tok = head.tok, lemma = head.lemma;
    if (!tok) return null;
    if ((tok.cap && tok._mid) || has(tok, "Person") || has(tok, "Place") || has(tok, "Organization") || (has(tok, "ProperNoun") && !L.best(lemma, "n", CTX))) {
      return W(tok.text.replace(/'s$/i, ""), tok.text, "name", "name");
    }
    if (DAYS.has(lemma)) return W(cap(lemma), lemma, "loan", "noun", "English day/month name (used as a loan)");
    // "twenty years old", "five feet tall": the parser calls the adjective a unit noun
    if (has(tok, "Unit") && /^(?:old|young|tall|long|high|wide|deep|thick|heavy)$/.test(lemma)) { const a = lexAdj0(Object.assign({}, tok, { lemma, n: lemma })); if (a) return a; }
    const tries = [lemma, EN_SYNONYMS[lemma], singular(lemma)].filter(Boolean);
    for (const l of tries) {
      const br = BRIDGE[l + "|n"];
      let b = L.best(l, "n", CTX);
      if (isX(b) !== !!allowX) b = null;
      if (allowX && !b) continue;
      if (b && b.entry.p === "n") return W(b.a, l, b.src, "noun", b.sense, { ctx: b.ctxWhy, ctxChanged: b.ctxChanged, lemma: l, choices: choicesOf(l, "n"), au: b.entry.au, alts: L.en(l, "n", CTX).slice(1, 4).map((c) => c.a) });
      if (br) return W(br[0], l, "DAL", "noun", br[1]);
      if (b) return W(b.a, l, b.src, "noun", b.sense, { ctx: b.ctxWhy, ctxChanged: b.ctxChanged, au: b.entry.au });
    }
    if (allowX) return null;
    const seen = ATTESTED[lemma] || ATTESTED[singular(lemma)];
    if (seen) return W(lemma, lemma, "loan", "noun", `English loan: speakers use “${lemma}” inside Apatani, e.g. ${seen[0]} ‘${seen[1]}’ (${seen[2]} example sentence)`);
    if (LOANS.has(lemma)) return W(lemma, lemma, "loan", "noun", "English loan (Apatani speakers use it as is)");
    return null;
  }

  function lexVerb0(lemma, particle, allowX) {
    if (particle) {
      const b = L.best(lemma + " " + particle.n, "v", CTX);
      if (b && b.exact && isX(b) === !!allowX) return W(b.a, lemma + " " + particle.n, b.src, "verb", b.sense, { ctx: b.ctxWhy, ctxChanged: b.ctxChanged, au: b.entry.au });
    }
    const tries = [lemma, EN_SYNONYMS[lemma]].filter(Boolean);
    for (const l of tries) {
      const br = BRIDGE[l + "|v"];
      if (br && !L.PREFER[l + "|v"] && !allowX) return W(br[0], l, "DAL", "verb", br[1]);
      const b = L.best(l, "v", CTX);
      if (b && isX(b) === !!allowX && (b.entry.p === "v" || b.exact || b.picked)) return W(b.a, l, b.src, "verb", b.sense, { ctx: b.ctxWhy, ctxChanged: b.ctxChanged, lemma: l, choices: choicesOf(l, "v"), au: b.entry.au, alts: L.en(l, "v", CTX).slice(1, 4).map((c) => c.a) });
    }
    // light verb: "do X" with a noun ("work" -> work + do)
    const n = L.best(lemma, "n", CTX);
    const mw = "mw";
    if (n && n.exact && isX(n) === !!allowX) return W(n.a + " " + mw, lemma, n.src, "verb", n.sense + " + mw 'do'", { inferred: true });
    return null;
  }

  function lexAdj0(tok, allowX) {
    let lemma = (tok.lemma || tok.n).toLowerCase();
    let comparative = has(tok, "Comparative") || /^(better|worse|more|less)$/.test(tok.n), superlative = has(tok, "Superlative") || /^(best|worst|most|least)$/.test(tok.n) || !!tok._most;
    if ((comparative || superlative) && lemma === tok.n) lemma = adjBase(tok.n) || lemma;
    const tries = [lemma, EN_SYNONYMS[lemma], adjBase(tok.n)].filter(Boolean);
    for (const l of tries) {
      const b = L.best(l, "adj", CTX);
      if (b && isX(b) === !!allowX) return W(superlative ? attach(b.a, "ja") : b.a, l, b.src, "adj", b.sense + (superlative ? " + -ja 'the most' (DAL: Kago ayajado 'Kago is the best'; Apa mwlañru mi kayejado 'Apa is the tallest of all')" : ""), { comparative, superlative, ctx: b.ctxWhy, ctxChanged: b.ctxChanged, lemma: l, choices: choicesOf(l, "adj"), au: b.entry.au });
    }
    // participles used as adjectives: try the verb
    const v = L.best(lemma, "v", CTX);
    if (v && isX(v) === !!allowX) return W(v.a, lemma, v.src, "adj", v.sense, { ctx: v.ctxWhy, ctxChanged: v.ctxChanged, au: v.entry.au });
    return null;
  }
  function adjBase(w) {
    const irr = { better: "good", best: "good", worse: "bad", worst: "bad", bigger: "big", biggest: "big", hotter: "hot", hottest: "hot", larger: "large", more: "many", less: "few" };
    if (irr[w]) return irr[w];
    if (/ier$/.test(w)) return w.slice(0, -3) + "y";
    if (/iest$/.test(w)) return w.slice(0, -4) + "y";
    if (/([b-df-hj-np-tv-z])\1er$/.test(w)) return w.slice(0, -3);
    if (/([b-df-hj-np-tv-z])\1est$/.test(w)) return w.slice(0, -4);
    if (/er$/.test(w)) return w.slice(0, -2);
    if (/est$/.test(w)) return w.slice(0, -3);
    return null;
  }

  function lexAdv0(tok, allowX) {
    const lemma = tok.n;
    const special = { very: FW.very.form, again: FW.again.form, only: FW.only.form, also: FW.also.form, quickly: "aga", fast: "aga", soon: "aga" };
    if (special[lemma]) return W(special[lemma], lemma, "grammar", "adv");
    if (lemma === "approximately" || lemma === "roughly")
      return W("helwheqala", lemma, "inferred", "adv", "Kumari 2023 fieldwork (CC BY 4.0): helɘheŋala 'approximately', in six sentences; built on DAL helw 'to suppose'. One source only: check with a speaker.");
    const b = [L.best(lemma, "adv", CTX), L.best(lemma.replace(/ly$/, ""), "adv", CTX), L.best(lemma.replace(/ly$/, ""), "adj", CTX)].find((x) => x && isX(x) === !!allowX);
    if (b) return W(b.a, lemma, b.src, "adv", b.sense, { ctx: b.ctxWhy, ctxChanged: b.ctxChanged, au: b.entry.au });
    return null;
  }

  // ------------------------------------------------------------------ nearest word
  // When neither dictionary has an English word, try its nearest WordNet neighbours that the
  // dictionaries do have (js/data/approx.js): same meaning first, then a broader word.
  // With no relevant neighbour the English word is kept, in ⟨brackets⟩.
  function approx(lemma, pos, lookup) {
    const A = root.APATANI_APPROX;
    const key = String(lemma || "").toLowerCase();
    const m = A && A[pos] && A[pos][key];
    if (!m) return null;
    for (const part of m.split(",")) {
      const i = part.lastIndexOf(":");
      const via = part.slice(0, i), rel = part.slice(i + 1);
      const w = lookup(via);
      if (!w || w.src === "unknown" || w.src === "loan" || w.src === "name") continue;
      const how = rel === "s" ? "same meaning" : "broader meaning";
      return Object.assign(w, { en: key, approx: { via, rel }, note: `≈ No entry for “${key}”. Nearest word in the dictionaries: “${via}” (${how}). ` + (w.note || "") });
    }
    return null;
  }
  // A noun of action, feeling or state with no noun entry, built from its verb + -nwñ:
  // "hope" -> hemi + -nwñ, as the dictionaries do (heñ 'love' -> heñnwñ, imi 'sleep' -> iminwñ).
  const NV = new Set(String((root.APATANI_APPROX && root.APATANI_APPROX.nv) || "").split(" ").filter(Boolean));
  function nounFromVerb(lemma) {
    if (!NV.has(lemma)) return null;
    const v = lexVerb0(lemma);
    if (!v || v.inferred || v.src === "grammar" || /^-|-$|\s/.test(v.ap)) return null;
    return W(attach(v.ap, "nwñ"), lemma, v.src, "noun", `No noun entry for “${lemma}”: made from the verb ${v.ap} (${v.note || lemma}) + -nwñ, which turns a verb into a noun (heñ 'love' → heñnwñ).`, { inferred: true, root: v.ap, au: v.au });
  }
  // Hindi words (tok.hi) are looked up by js/core/hi2ap.js
  let HI = null;
  function lexNoun(head) {
    if (head && head.tok && head.tok.hi && HI) return HI.noun(head.tok);
    return lexNoun0(head) || (head && nounFromVerb(singular(head.lemma) || head.lemma)) || (head && head.tok && lexNoun0(head, true)) || (head && head.tok && approx(head.lemma, "n", (via) => lexNoun0({ tok: Object.assign({}, head.tok, { text: via, n: via, cap: false }), lemma: via })));
  }
  function lexVerb(lemma, particle, tok) {
    if (tok && tok.hi && HI) return HI.verb(tok);
    return lexVerb0(lemma, particle) || lexVerb0(lemma, particle, true) || approx(lemma, "v", (via) => lexVerb0(via));
  }
  function lexAdj(tok) {
    if (tok.hi && HI) return HI.adj(tok);
    return lexAdj0(tok) || lexAdj0(tok, true) || approx(tok.lemma || tok.n, "a", (via) => lexAdj0(Object.assign({}, tok, { lemma: via, n: via })));
  }
  function lexAdv(tok) {
    if (tok.hi && HI) return HI.adv(tok);
    return lexAdv0(tok) || lexAdv0(tok, true) || approx(tok.n, "r", (via) => lexAdv0(Object.assign({}, tok, { n: via })));
  }

  // Hindi input (js/core/hi2ap.js): a word neither dictionary has stays in Hindi, which speakers know and
  // already borrow from. A verb is borrowed as the word + mw 'do' (DAL: cheat mwfido, join mwdopa).
  function hindiWord(tok, role) {
    return W(tok.hiBase || tok.hi, tok.hi, "hindi", role || "", "No Apatani word in our sources: the Hindi word is kept", { hi: true });
  }
  function unknown(word, role) {
    if (word && typeof word === "object") { if (word.hi) return hindiWord(word, role); word = word.text || word.n; }
    const sugg = L.suggestEn(word, 3);
    return W("⟨" + word + "⟩", word, "unknown", role || "", sugg.length ? "Not in the dictionary. Close entries: " + sugg.map((s) => s.en + " = " + s.a).join(", ") : "Not in the dictionary — add it under Storage › Custom words.");
  }

  /** A phrase with no verb the parser can use ("More beautiful.", "One generation."): each content word from the dictionary. */
  function wordByWord(toks) {
    const out = [];
    toks.forEach((t) => {
      if (DET.has(t.n) || AUX_BE.has(t.n) || /^(to|of|so|as|it|just|really|do|does|did)$/.test(t.n)) return;
      if (PRON[t.n]) { const [p, c] = PRON[t.n]; out.push(W(pronForm(p, { nom: "nom", acc: "acc", gen: "gen", poss: "poss", genacc: "gen" }[c] || "nom"), t.n, "grammar", "pron")); return; }
      const F = { and: "andNoun", but: "but", or: "or", if: "if", who: "who", what: "what", where: "where", why: "why", how: "how", this: "this", that: "that" }[t.n];
      if (F) { out.push(W(FW[F].form || FW[F].pre, t.n, "grammar", "fn")); return; }
      if (PREPS[t.n] === "loc") { out.push(W("ho", t.n, "grammar", "case")); return; }
      const n = NUM.parseEnglish(t.n);
      if (n != null && NUM.toWords(n)) { out.push(W(NUM.toWords(n), t.n, "number", "num")); return; }
      const w = (isAdjTok(t) && lexAdj(t)) || (isVerbTok(t) && lexVerb(verbLemma(t))) || (has(t, "Adverb") && lexAdv(t)) || lexNoun(nounInfo(t)) || lexAdj(t) || lexVerb(verbLemma(t));
      out.push(w || (t.cap ? W(t.text, t.text, "name", "name") : unknown(t, "")));
    });
    return out;
  }

  function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }

  // ------------------------------------------------------------------ generation helpers
  const POSS_EN = { "1sg": "my", "2sg": "your", "3sg": "his / her", "1pl": "our", "1pl.incl": "our", "1pl.excl": "our", "2pl": "your", "3pl": "their", "1du": "our", "2du": "your", "3du": "their" };
  function pronForm(p, c) {
    const P = G.pronouns[p];
    if (!P) return null;
    return { nom: P.nom, acc: P.acc, gen: P.gen, dat: P.dat, poss: P.poss }[c] || P.nom;
  }
  function personOf(np) {
    if (!np) return "3sg";
    if (np.coord) { const a = personOf(Object.assign({}, np, { coord: null })), b = personOf(np.coord.np); return a[0] === "1" || b[0] === "1" ? "1pl" : a[0] === "2" || b[0] === "2" ? "2pl" : "3pl"; }
    if (np.pron) return np.pron.p;
    return np.plural ? "3pl" : "3sg";
  }
  function isAnimate(np) {
    if (!np) return false;
    if (np.coord && isAnimate(np.coord.np)) return true;
    if (np.pron) return np.pron.c !== "it";
    if (!np.head || !np.head.tok) return false;
    const l = np.head.lemma;
    return HUMAN.has(l) || ANIMAL.has(l) || has(np.head.tok, "Person") || has(np.head.tok, "Actor") || (np.head.tok.cap && has(np.head.tok, "ProperNoun") && !has(np.head.tok, "Place"));
  }
  function isHuman(np) {
    if (!np) return false;
    if (np.pron) return np.pron.c !== "it";
    if (!np.head || !np.head.tok) return false;
    return HUMAN.has(np.head.lemma) || has(np.head.tok, "Person") || has(np.head.tok, "Actor");
  }
  function isDefinite(np) {
    return !!(np && (np.pron || np.det === "the" || np.dem || np.poss || np.of || (np.head && np.head.tok && (np.head.tok.cap || has(np.head.tok, "ProperNoun")))));
  }

  // nasal + suffix sandhi (P&K: táñ-dó > tándó, táñ-má > támá)
  function attach(stem, suf) {
    if (!suf) return stem;
    if (/ñ$/.test(stem)) {
      const c = suf[0];
      if (/[td]/.test(c)) return stem.slice(0, -1) + "n" + suf;
      if (/[mnlryw]/.test(c)) return stem.slice(0, -1) + suf;
      if (/[pb]/.test(c)) return stem.slice(0, -1) + "m" + suf;
      if (/[kgq]/.test(c)) return stem.slice(0, -1) + "q" + suf;
    }
    return stem + suf;
  }
  function syllables(stem) {
    const m = L.loose(stem.split(" ").pop()).match(/[aeiouw]+/g);
    return m ? m.length : 1;
  }

  /** Build the verb suffix chain. Returns { form, parts:[{s, gloss}] }. */
  function inflect(root, v, ctx) {
    const parts = [];
    const add = (s, gloss) => { if (s) parts.push({ s, gloss }); };
    const person = ctx.person, conj = ctx.conj, mono = syllables(root) <= 1;
    const neg = !!v.neg;
    if (v.passive) add("ko", "passive");
    if (ctx.benefactive) add("bi", "for someone");
    if (v.wrongly && !/xa'?$/.test(root)) add("xa", "wrongly"); // DAL: Kano qwka armyañ mi kexabwne 'Kano wrote my name wrongly'
    if (v.recip && !/s[uw]'?$/.test(root)) add("sw", v.recip);      // DAL: Molu bwfo pakaswne 'they fought among themselves'; Swka mwsuto 'do it yourself'
    const cat = v.catenative;
    if (ctx.type === "imp") {
      if (cat === "try") add("ka", "try");
      if (neg) add(ctx.future ? "fayo" : "yo", "don't");
      else if (ctx.forMe) add(ctx.giveMe ? "pe" : "to pe", ctx.giveMe ? "please (for me)" : "(do it) for me");
      else if (ctx.future) add("fa", "please do (later)");
      else add("to", "command");
      return finish(root, parts);
    }
    if (ctx.type === "hort") { add(neg ? "mapa" : "sa", "let's"); return finish(root, parts); }
    if (ctx.type === "let") {
      if (neg) add("kwnezo", "don't let"); // DAL: Momi lukwnezo 'Do not let him speak'
      else if (ctx.letPerson && ctx.letPerson[0] === "1") add("kwneñ pe", "let me");
      else add("kwneto", "let him/her/them");
      return finish(root, parts);
    }
    if (cat === "want") add("nañ", "want to");
    else if (cat === "knowhow") add("ciñ", "know how to");
    else if (cat === "like") add("pyo", "enjoy (-ing)");
    else if (cat === "try") add("ka", "try");
    else if (cat === "start") add("ra", "start");
    if (v.modal === "can") add("lakeñ", "can");
    if (["want", "knowhow", "like"].includes(cat) || v.modal === "can") {
      add(neg ? "ma" : (v.tense === "past" ? (conj ? "to" : "ne") : "do"), neg ? "not" : (v.tense === "past" ? "past" : "present"));
      return finish(root, parts);
    }
    if (v.modal === "should" || v.modal === "must") {
      const k = mono ? "kiñ" : "keñ";
      if (neg) add(k + "mane", "must not / should not"); else add(k + "do", "should / must");
      return finish(root, parts);
    }
    if (v.modal === "may") { if (neg) add("ma", "not"); add(conj ? "todo" : "nedo", "may / might"); return finish(root, parts); }
    if (v.going) { if (neg) add("ma", "not"); else add("fi", "going to"); if (ctx.type === "q" && !neg) {} return finish(root, parts); }
    const fut = v.modal === "will" || v.modal === "would" || v.tense === "fut";
    if (fut) {
      if (neg) {
        if (person === "1sg" && ctx.type !== "q") add("tema", "will not");
        else { add(mono ? "kiñ" : "keñ", "will"); add("ma", "not"); }
      } else if (ctx.type === "q" && person[0] === "2") add("fi", "will (going to)");
      else if (person === "1sg" && ctx.type !== "q") add(mono ? "ci" : "tafi", "will (I)");
      else add(mono ? "kiñdo" : "keñdo", "will");
      return finish(root, parts);
    }
    if (v.tense === "past" || (v.perf && v.tense === "past")) {
      if (neg) add(conj ? "ma" : "mane", "did not");
      else if (v.perf && !(ctx.onObject && !conj)) add(conj ? "twku" : "neku", "had (done)");
      else if (ctx.onObject && !conj) add("bwne", "past: done to something (-bw completed + -ne)");
      else add(conj ? "to" : "ne", "past");
      return finish(root, parts);
    }
    if (v.perf) {
      if (neg) add(conj ? "ma" : "mane", "has not");
      else if (ctx.onObject && !conj) add("bwne", "has done to something (-bw completed + -ne)");
      else add(conj ? "twku" : "neku", "has (done) already");
      return finish(root, parts);
    }
    if (neg) add("ma", "not");
    else add(conj ? "du" : "do", v.prog ? "is doing (now)" : "present");
    return finish(root, parts);
  }
  function finish(root, parts) {
    let form = root;
    parts.forEach((p) => { const pieces = p.s.split(" "); form = attach(form, pieces[0]); if (pieces.length > 1) form += " " + pieces.slice(1).join(" "); });
    return { form, parts };
  }

  // ------------------------------------------------------------------ NP generation
  /** Returns array of output words for a noun phrase with case `cs` (nom/acc/dat/gen/loc…). */
  function genNP(np, cs, ctx) {
    const out = [];
    if (!np) return out;
    if (np.possOnly) return genNP(np.possOnly, "poss", ctx); // "is mine": qwkw
    if (np.head && np.head.who) {
      if (cs === "acc") return [W(FW.whom ? FW.whom.form : "humi", "whom", "grammar", "wh")];
      if (cs === "gen") return [W(FW.whose.form, "whose", "grammar", "wh")];
      if (cs === "with") return [W(FW.whose.form, "whose", "grammar", "wh")];
      return [W(FW.who.form, "who", "grammar", "wh")].concat(cs && cs !== "nom" ? postpos(cs, np) : []);
    }
    if (np.coord) {
      const first = Object.assign({}, np, { coord: null, plural: np.head && np.head.tok ? (has(np.head.tok, "Plural")) : false });
      out.push(...genNP(first, cs === "poss" ? "gen" : null, ctx));
      out.push(np.coord.conj === "or" ? W(FW.or.form, "or", "grammar", "conj") : W(FW.andNoun.form, "and", "grammar", "conj", "la joins nouns (DAL)"));
      out.push(...genNP(np.coord.np, cs, ctx));
      return out;
    }
    if (np.pron) {
      if (np.pron.c === "it" && (cs === "nom" || cs === "acc")) return out; // Apatani drops 'it'
      if (np.pron.c === "it") { out.push(W("mò" + ({ gen: "ka", dat: "pa", poss: "kw" }[cs] || ""), "it", "grammar", "pron")); return out; }
      const form = pronForm(np.pron.p, { nom: "nom", acc: "acc", dat: "dat", gen: "gen", poss: "poss" }[cs] || "nom");
      out.push(W(form, np.pron.n, "grammar", "pron:" + (cs || "nom")));
      if (cs && !["nom", "acc", "dat", "gen", "poss"].includes(cs)) out.push(...postpos(cs, np));
      return out;
    }
    // possessor
    if (np.poss) {
      if (np.poss.own && np.poss.pron) out.push(W(pronForm(np.poss.pron, "gen"), "own", "grammar", "poss", "speakers mostly say 'my', 'your', 'his' for one's own (DAL: Qwmi nwka tarw mi … bifa pe 'Give me your cloth …')"));
      else if (np.poss.own) out.push(W("ato", "own", "DAL", "poss", "ato 'own' (DAL: Ato abi-tarw mi gwto 'Wear your own clothes!')"));
      else if (np.poss.pron) out.push(W(pronForm(np.poss.pron, "gen"), POSS_EN[np.poss.pron] || "(whose)", "grammar", "poss"));
      else if (np.poss.np) { out.push(...genNP(np.poss.np, null, ctx)); out.push(W("ka", "'s", "grammar", "gen")); }
    }
    if (np.of) { out.push(...genNP(np.of, null, ctx)); out.push(W("ka", "of", "grammar", "gen")); }
    // relative clause subject (object relatives: "the dog that I saw" -> qwka akì kapanwñ)
    if (np.rel && np.rel.gapRole !== "subj" && np.rel.subj) {
      const s = np.rel.subj;
      if (s.pron) out.push(W(pronForm(s.pron.p, "gen"), s.pron.n, "grammar", "rel-subj"));
      else { out.push(...genNP(s, null, ctx)); out.push(W("ka", "(subject of relative clause)", "grammar", "gen")); }
    }
    if (np.wh === "which" || np.wh === "what") out.push(W(FW.what.form, np.wh, "grammar", "wh"));
    if (np.wh === "whose") out.push(W(FW.whose.form, "whose", "grammar", "wh"));
    if (np.dem && !(np.head && np.head.demPron)) {
      const d = FW[np.dem];
      out.push(W(d.pre, np.dem, "grammar", "dem"));
    }
    // ordinals come before the noun: "first" = kapyó (Tanw Aguñ); "third man" = hiq-nwpa milo
    // (numeral + -nwpa, as recorded by Kumari 2023: hiŋɪ-nɘpa milɘbo, jaŋo-nɘpa ɲim)
    if (np.ord != null) {
      if (np.ord === 1) out.push(W("kapyó", "first", "TA", "adj", "first (Tanw Aguñ)"));
      else out.push(W(attach(NUM.toWords(np.ord), "nwpa"), ordinalWord(np.ord), "number", "num", "numeral + -nwpa (ordinal; Kumari 2023 fieldwork, CC BY 4.0: hiŋɪ-nɘpa milɘbo 'third man'). One source only: check with a speaker."));
    }
    // modifier nouns
    np.mods.forEach((m) => { const w = lexNoun({ tok: m, lemma: m.lemma || m.n }) || unknown(m, "noun"); out.push(w); });
    // head
    if (np.head) {
      if (np.head.num) { out.push(W(NUM.toWords(np.num), String(np.num), "number", "num")); if (cs) out.push(...postpos(cs, np)); return out; }
      if (np.head.demPron && cs === "acc") { out.push(/^th[ie]s/.test(np.head.demPron) ? W("simi", np.head.demPron, "DAL", "pron:acc", "DAL: Simi mwtorañso 'Let me finish this first'") : W("hwmi", np.head.demPron, "DAL", "pron:acc", "DAL: Hwmi mwje-mwje mwmapa 'Don't do that over and over'")); return out; }
      if (np.head.demPron) out.push(W(np.head.demPron === "this" || np.head.demPron === "these" ? "si" : FW.that.post, np.head.demPron, "grammar", "dem"));
      else if (np.head.quantPron === "some") out.push(W(FW.something.form, "something", "grammar", "pron"));
      else if (np.head.quantPron) out.push(quantWord(np.head.quantPron) || W("⟨" + np.head.quantPron + "⟩", np.head.quantPron, "unknown"));
      else if (np.head.gerund) { const v = lexVerb(verbLemma(np.head.gerund), null, np.head.gerund); out.push(v ? W(attach(v.ap, "nwñ"), v.en, v.src, "noun", "verb + -nwñ (the act of …)") : unknown(np.head.gerund, "noun")); }
      else if (np.head.clause) out.push(...genClauseBody(np.head.clause, Object.assign({}, ctx, { noSubj: true, nominalize: true, linker: null })));
      else {
        const w = lexNoun(np.head) || (np.head.tok.cap && !np.head.tok.hi ? W(np.head.tok.text, np.head.tok.text, "name", "name") : unknown(np.head.tok, "noun"));
        out.push(w);
      }
    }
    // relative clause (subject relatives: head + object + verb-nwñ)
    if (np.rel) out.push(...genRelative(np.rel, ctx));
    // adjectives follow the noun
    np.adjs.forEach((a) => { if (np.very) out.push(W(FW.very.form, "very", "grammar", "adv")); out.push(withFocus([npWord(np)], () => lexAdj(a)) || unknown(a, "adj")); });
    // numbers / quantifiers
    if (np.num != null) {
      const lemma = np.head && np.head.lemma;
      const ce = NUM.countExpr(np.num, lemma);
      if (ce) out.push(W(ce.ap, String(np.num), "number", "num", ce.clf ? "classifier " + ce.clf + " + numeral" : "numeral"));
      else out.push(W(String(np.num), String(np.num), "number", "num"));
    } else if (np.quant && np.head && !np.head.quantPron) {
      const q = quantWord(np.quant, np.head.lemma);
      if (q) out.push(q);
    } else if (np.plural && isHuman(np) && np.head && !np.head.demPron) {
      out.push(W(FW.plural.form, "(plural)", "grammar", "plural", "atañ marks plural people (DAL: hime atan 'children')"));
    }
    if (np.wh === "howmany") out.push(W(FW.howMany.form, "how many", "grammar", "wh"));
    if (np.every) out.push(W("karmyañ", "every", "DAL", "quant", "karmyañ 'every' (DAL: Sunday karmyañ mi church iñto! 'Go to church every Sunday!')"));
    if (np.only) out.push(W(FW.only.form, "only", "grammar", "adv"));
    if (cs && !["nom", "gen"].includes(cs)) out.push(...postpos(cs, np));
    return out;
  }

  const ORD = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12, thirteenth: 13, fourteenth: 14, fifteenth: 15, sixteenth: 16, seventeenth: 17, eighteenth: 18, nineteenth: 19, twentieth: 20, thirtieth: 30, fortieth: 40, fiftieth: 50, hundredth: 100 };
  function ordinalValue(w) {
    w = String(w || "").toLowerCase();
    if (ORD[w] != null) return ORD[w];
    const m = w.match(/^(\d+)(?:st|nd|rd|th)$/);
    return m ? +m[1] : null;
  }
  function ordinalWord(n) { return Object.keys(ORD).find((k) => ORD[k] === n) || n + "th"; }

  function quantWord(q, headLemma) {
    if (q === "half") {
      // classifier + -cehe (DAL: xacehe 'half of what is split', xwcehe 'of what is counted'; Kumari 2023: taʧehe, half a book)
      const c = NUM.classifierFor(headLemma);
      return W((c ? c.clf.replace(/'$/, "") : "xa") + "cehe", "half", "DAL", "quant", c ? `classifier ${c.clf} (${c.gloss}) + -cehe 'half'` : "xacehe 'half (of what is split)'; with a counting classifier the first part changes (ta'- for books: tacehe)");
    }
    const map = { all: [FW.all.form, "all"], little: ["ice", "a little"], some: null, many: ["anoo", "many"], no: null, few: null, more: null, another: ["ako", "another (one)"], other: null };
    const m = map[q];
    return m ? W(m[0], m[1], "grammar", "quant") : null;
  }

  function postpos(cs, np) {
    const P = G.postpositions;
    switch (cs) {
      case "acc": return [W(P.acc.form, "(object)", "grammar", "case")];
      case "dat": return [W(P.dat.form, "for", "grammar", "case")];
      case "loc": return [W(P.loc.form, "in/at/to", "grammar", "case")];
      case "abl": return [W(P.abl.form, "from", "grammar", "case")];
      case "ins": return [W(P.ins.form, "with/by", "grammar", "case")];
      case "com": return [W("agiñ ho", "together with", "grammar", "case")];
      case "till": return [W(P.till.form, "until", "grammar", "case")];
      case "perl": return [W(P.perl.form, "through", "grammar", "case")];
      case "poss": return [W(P.poss.form, "has", "grammar", "case")];
      default: return [W("⟨" + cs + "⟩", cs, "unknown", "case", "No attested Apatani postposition for '" + cs + "' in our sources")];
    }
  }

  function genRelative(rc, ctx) {
    const out = [];
    const sub = Object.assign({}, rc, { subj: rc.gapRole === "subj" ? null : null });
    // args of the relative clause (object, places) come before its verb
    const body = genClauseBody(sub, Object.assign({}, ctx, { nominalize: true, relGap: rc.gapRole, noSubj: true }));
    out.push(...body);
    return out;
  }

  // ------------------------------------------------------------------ clause generation
  function genTime(time) {
    const out = [];
    time.forEach((t) => {
      if (t.raw) { out.push(...t.raw); return; }
      if (t.clock) { out.push(W(t.clock, t.clock, "number", "num"), W("baji", "o'clock", "DAL", "time", "DAL: Seminar 10 baji hokw … 'The seminar starts at 10 o'clock'"), W("ho", "at", "grammar", "case")); return; }
      if (t.day) { out.push(t.day.hi ? hindiWord(t.day, "time") : W(cap(t.day.n), t.day.n, "loan", "time")); out.push(W("ho", "on", "grammar", "case")); return; }
      if (t.key) {
        if (t.key === "every day") { out.push(W("alo kamyañ", "every day", "TA", "time", "Tanw Aguñ: alo kamyañ 'everyday; daily'")); return; }
        const ap = G.timeWords[t.key];
        if (ap) out.push(W(ap, t.key, "TA", "time"));
        else out.push(unknown(t.tok || t.key, "time"));
        return;
      }
      if (t.part) {
        const b = L.best(t.part, "n");
        out.push(b ? W(b.a, t.part, b.src, "time") : unknown(t.part, "time"));
        out.push(W("ho", "in", "grammar", "case"));
        return;
      }
      if (t.rel) {
        const key = t.rel + " " + t.unit;
        const ap = G.timeWords[key];
        if (ap) { out.push(W(ap, key, "TA", "time")); return; }
        // Inekunw pwlo "last month" (DAL); the same words with a unit Apatani has no word for: Hwba' ⟨week⟩
        const rel = { next: ["hwba'", "TA", "next; following"], last: ["inekunw", "DAL", "DAL: Inekunw pwlo 'Last month' (the one that has gone)"], this: ["swka", "grammar", "this"] }[t.rel];
        const unit = { month: "pwlo", year: "azañ" }[t.unit], hiT = t.tok && t.tok.hi ? t.tok.hi.split(" ") : null;
        out.push(W(rel[0], hiT ? hiT[0] : t.rel, rel[1], "time", rel[2]));
        if (unit) out.push(W(unit, hiT ? hiT[1] : t.unit, "TA", "time", t.unit));
        else if (hiT) out.push(hindiWord({ hi: hiT[1] === "हफ़्ते" ? "हफ़्ता" : hiT[1] }, "time"));
        else { const b = L.best(t.unit, "n"); out.push(b ? W(b.a, t.unit, b.src, "time", b.sense) : unknown(t.unit, "time")); }
      }
    });
    return out;
  }

  function genPP(pp, ctx) {
    const out = [];
    const np = pp.np;
    if (pp.raw) return pp.raw;
    if (pp.prep === "there") return [W("íñho", "there", "inferred", "place", "íñ- 'that' + ho")];
    if (pp.prep === "here") return [W("so", "here", "TA", "place")];
    let cs;
    switch (PREPS[pp.prep]) {
      case "loc": cs = "loc"; break;
      case "to":
        if (ctx.verbLemma && /^(give|tell|say|show|send|teach|sell|lend|offer|explain|write|speak|talk|pay|bring)$/.test(ctx.verbLemma) && isAnimate(np)) cs = "acc";
        else cs = "loc"; break;
      case "abl": cs = "abl"; break;
      case "with": if (isAnimate(np)) { out.push(...genNP(np, "gen", ctx)); out.push(...postpos("com", np)); return out; } cs = "ins"; break;
      case "ins": cs = "ins"; break;
      case "dat": cs = "dat"; break;
      case "till": cs = "till"; break;
      case "perl": cs = "perl"; break;
      case "of": out.push(...genNP(np, "gen", ctx)); out.push(W("ka", "of", "grammar", "gen")); return out;
      case "than": cs = "acc"; break;
      case "after": out.push(...genNP(np, null, ctx)); out.push(W("hela", "after", "grammar", "case", "hela 'and then' (DAL)")); return out;
      case "like": out.push(...genNP(np, null, ctx)); out.push(W("hwfañ", "like", "DAL", "case", "hwfañ 'like, just as' (DAL: Mo, Obing hwfañ, … 'He is …, just like Obing')")); return out;
      case "because": out.push(...genNP(np, null, ctx)); out.push(W("hopa", "because of", "DAL", "case", "hopa 'therefore, because of' (DAL: … hwka hopa school amato)")); return out;
      case "without": out.push(...genNP(np, null, ctx)); out.push(W("zimapa", "without", "inferred", "case", "zima 'there is no' + -pa (as in DAL bwso heñdermapa 'without fear')", { inferred: true })); return out;
      case "about": out.push(...genNP(np, np && np.pron ? "acc" : null, ctx)); if (!(np && np.pron)) out.push(W("mi", "about", "grammar", "case", "the topic of talking or thinking is an object (DAL: Ato-ato mi lukoswsa 'Let's talk about ourselves')")); return out;
      case "beforeN": out.push(...genNP(np, null, ctx)); out.push(W("hokw", "than", "grammar", "case"), W("agodopa", "before", "inferred", "case", "ago 'earlier' (DAL: Qo momi agoyato 'I came before him')", { inferred: true })); return out;
      case "behind": out.push(...genNP(np, null, ctx)); out.push(W("kwliñ ho", "behind", "DAL", "case", "DAL: Lampung Tapa kwliñ ho ado 'Lampung is coming behind Tapa'")); return out;
      case "under": case "above": case "near": case "inside": case "outside": case "front": case "middle": {
        const rel = RELATIONAL[PREPS[pp.prep]];
        out.push(...genNP(np, null, ctx));
        out.push(W(rel[0] + " ho", pp.prep, "TA", "case", rel[1] + " + ho 'at' (pattern as in TA lemba uraho 'inside the village')", { inferred: true }));
        return out;
      }
      default:
        out.push(...genNP(np, null, ctx));
        out.push(W("⟨" + pp.prep + "⟩", pp.prep, "unknown", "case", "No attested Apatani postposition for '" + pp.prep + "' in our sources"));
        return out;
    }
    if (np && np.pron && cs === "loc") { out.push(...genNP(np, "gen", ctx)); out.push(W("ko", "at (someone's place)", "grammar", "case")); return out; }
    if (ctx.wh === "where" && !np) return out;
    out.push(...genNP(np, cs, ctx));
    return out;
  }

  function genClauseBody(cl, ctx) {
    const out = [];
    const v = cl.vg || {};
    const type = cl.type;
    const subjP = cl.subj ? personOf(cl.subj) : (type === "imp" ? "2sg" : (cl.wh === "who" ? "3sg" : "3sg"));
    const person = ctx.forcePerson || subjP;
    const conj = (type === "stmt" && person[0] === "1") || (type === "q" && person[0] === "2");
    const verbLemma0 = v.mainLemma;

    // --- subject
    if (!ctx.noSubj) {
      if (cl.wh === "who" && cl.whRole === "subj") out.push(W(FW.who.form, "who", "grammar", "wh"));
      else if ((cl.wh === "whatN" || cl.wh === "whichN" || cl.wh === "howmany" || cl.wh === "whoseN") && cl.whRole === "subj") out.push(...genNP(cl.whNP, "nom", ctx));
      else if (cl.wh === "what" && cl.whRole === "subj") out.push(W(FW.what.form, "what", "grammar", "wh"));
      else if (cl.subj && (type !== "imp" || cl.keepSubj) && !(v.have && !cl.there) && !cl.there) { // existentials put the thing after the place (genStative)
        const topic = (v.copula && !cl.subj.pron && cl.subj.rel) || (v.copula && cl.predNP && !cl.subj.pron && (cl.subj.poss || cl.subj.of));
        out.push(...genNP(cl.subj, "nom", ctx));
        if (topic) out.push(W(G.postpositions.top.form, "(topic)", "grammar", "topic"));
        else if (cl.subj.dem && !cl.subj.coord && !(cl.subj.head && cl.subj.head.demPron) && !(cl.predNP && !v.neg)) out.push(W("si", "(this/that)", "grammar", "topic", "si after 'this/that …' as subject (DAL: Swka tarw si xuku la byadoku 'This shirt is old and worn out')"));
      }
    }
    const subjLen = out.length;
    // --- time
    out.push(...genTime(cl.time));
    if (cl.wh === "when") out.push(W(v.tense === "past" || (!v.modal && !v.going && v.tense !== "fut" && verbLemma0 && v.main && has(v.main, "PastTense")) ? FW.whenPast.form : FW.whenFut.form, "when", "grammar", "wh"));
    if (cl.wh === "why") out.push(W(FW.why.form, "why", "grammar", "wh"));
    // --- places / other PPs
    let pps = cl.pps.slice();
    // superlative "of all" / "of them all": mwlañru mi (DAL: Apa mwlañru mi kayejado 'Apa is the tallest of all')
    const ofAll = (pp) => pp.prep === "of" && pp.np && ((pp.np.head && pp.np.head.quantPron === "all") || (pp.np.quant === "all" && pp.np.pron));
    if (cl.predAdj && cl.pps.some(ofAll) && (has(cl.predAdj, "Superlative") || /^(best|worst|most|least)$/.test(cl.predAdj.n) || cl.mostAdj)) {
      pps = pps.filter((pp) => !ofAll(pp));
      out.push(W("mwlañru", "all", "DAL", "pron", "all; everybody"), W("mi", "(than)", "grammar", "acc", "compared with"));
    }
    const motion = verbLemma0 && MOTION.has(verbLemma0);
    if (cl.wh === "where") out.push(W(motion ? FW.whereTo.form : FW.where.form, "where", "grammar", "wh"));
    if (cl.wh === "wherefrom") out.push(W(FW.whereFrom.form, "where from", "grammar", "wh"));
    let benefactiveMe = false;
    pps.forEach((pp) => {
      if (PREPS[pp.prep] === "dat" && pp.np && pp.np.pron && pp.np.pron.p === "1sg" && type === "imp") { benefactiveMe = true; out.push(W(pronForm("1sg", "acc"), "me", "grammar", "pron:acc")); return; }
      if (PREPS[pp.prep] === "to" && ctx.relGap === "loc") return;
      out.push(...genPP(pp, Object.assign({}, ctx, { verbLemma: verbLemma0, wh: cl.wh })));
    });

    (cl.pre || []).forEach((p) => {
      const sub = genClauseBody(p.clause, { noSubj: !p.clause.subj, linker: p.kind === "for" ? null : p.kind, purpose: p.kind === "for" });
      out.push(...sub);
      if (p.kind === "when") out.push(W("ho", "when/while", "grammar", "conj", "-fi ho 'while; when' (DAL -lyi ho)"));
      if (p.kind === "after") out.push(W("lala", "after", "DAL", "conj", "-la lala 'after …ing' (DAL: Tarw mi nula lala …)"));
    });

    // --- copula / existential / possession
    if (v.copula || cl.there || v.have) {
      // "easy to come", "time to eat"
      const inf = cl.inf && cl.inf.vg && cl.inf.vg.main ? genClauseBody(cl.inf, Object.assign({}, ctx, { noSubj: true, purpose: true, linker: null })) : [];
      const st = genStative(cl, ctx, person, conj);
      if (cl.stray.length && (cl.predAdj || cl.predNP || cl.obj)) appendStray(cl, inf);
      return out.concat(inf, st);
    }

    // --- objects (recipient first unless it is a pronoun)
    const objs = [];
    if (cl.wh === "what" && cl.whRole !== "subj") objs.push(W(FW.what.form, "what", "grammar", "wh"));
    if ((cl.wh === "who" || cl.wh === "whom") && cl.whRole !== "subj") objs.push(W(FW.whom.form, "whom", "grammar", "wh"));
    if ((cl.wh === "whatN" || cl.wh === "whichN" || cl.wh === "howmany" || cl.wh === "whoseN") && cl.whRole !== "subj") {
      objs.push(...genNP(cl.whNP, isDefinite(cl.whNP) || cl.wh !== "howmany" ? "acc" : null, ctx));
    }
    let giveMe = false;
    const iobjPron = cl.iobj && cl.iobj.pron;
    if (cl.iobj && !iobjPron) objs.push(...genNP(cl.iobj, "acc", ctx));
    if (cl.obj && ctx.relGap !== "obj") {
      const mark = isDefinite(cl.obj) || isAnimate(cl.obj) || cl.obj.rel;
      objs.push(...genNP(cl.obj, mark ? "acc" : (cl.obj.pron ? "acc" : null), ctx));
    }
    if (cl.iobj && iobjPron) {
      if (type === "imp" && cl.iobj.pron.p === "1sg") { giveMe = true; benefactiveMe = true; }
      objs.push(...genNP(cl.iobj, "acc", ctx));
    }
    if (type === "imp" && cl.obj && cl.obj.pron && cl.obj.pron.p === "1sg" && !cl.iobj && /^(help|tell|show|teach|forgive|call|wait|give)$/.test(verbLemma0 || "")) benefactiveMe = true;
    if (cl.than) objs.push(...genNP(cl.than, "acc", ctx));
    out.push(...objs);

    // --- "also / too": ter after the object, or after the subject (DAL: Qo doctor mi ter kapate 'I saw the doctor also')
    if (cl.also || cl.advs.some((a) => a.n === "also" || (a.n === "too" && !v.copula))) {
      const ter = W("ter", "also", "DAL", "adv", "ter 'also' (DAL: Qo doctor mi ter kapate 'I saw the doctor also')");
      if (cl.also === "subj" && subjLen) out.splice(subjLen, 0, ter); else if (objs.length) out.push(ter); else out.splice(subjLen, 0, ter);
    }
    // --- manner adverbs
    cl.advs.forEach((a) => {
      if (/^(not|never|just|really|also|too|still|already|ever|even)$/.test(a.n)) return;
      const w = lexAdv(a); if (w) out.push(w);
    });
    if (cl.wh === "how") out.push(W(FW.how.form, "how", "grammar", "wh"));

    // --- infinitival purpose clause ("came to see") precedes the main verb: see-pa come
    if (cl.inf && cl.inf.vg && cl.inf.vg.main) {
      const sub = genClauseBody(cl.inf, Object.assign({}, ctx, { noSubj: true, purpose: true }));
      out.push(...sub);
    }
    // --- complement clause ("said that …") — DAL: Obin ludo [mo ami riibitalyi] la
    let complOut = null;
    if (cl.compl) {
      complOut = genClauseBody(cl.compl, Object.assign({}, ctx, { noSubj: false, nominalize: false }));
    }

    // --- verb
    if (!v.main) {
      if (cl.stray.length) cl.stray.forEach((t) => out.push(unknown(t.n)));
      return out;
    }
    const lemma = verbLemma0 === "have" ? "have" : verbLemma0;
    let vw = withFocus([npWord(cl.obj)], () => lexVerb(lemma, v.particle, v.main));
    if (!vw && lemma === "be") vw = W("sw", "be", "grammar", "verb");
    if (!vw) { out.push(unknown(v.main, "verb")); appendStray(cl, out); if (complOut) out.push(...complOut, W("la", "that", "grammar", "comp")); return out; }

    if (lemma === "want" && !v.catenative && cl.obj) {
      // "want X" -> X bu-nañ-do ('wish to own', DAL)
      vw = W("bu", "have/own", "DAL", "verb", "DAL: Ngo gari bunando 'I wish to own a car'");
      v.catenative = "want";
    }
    if (lemma === "rain") { out.length = Math.max(0, out.length); }
    // a definite object marked with mi (and not the light verb "do")
    const onObject = !!(cl.obj && !cl.iobj && lemma !== "do" && lemma !== "make" && objs.some((w) => w.role === "case" && w.ap === G.postpositions.acc.form || /^pron:acc/.test(w.role)));
    const ictx = { person, conj, type, onObject, benefactive: false, forMe: benefactiveMe, giveMe: giveMe && lemma === "give", future: !!cl.future || cl.time.some((t) => t.key === "tomorrow" || t.key === "later" || t.key === "tomorrow morning"), letPerson: v.letSubj ? personOf(v.letSubj) : null };
    if (ctx.purpose) {
      out.push(W(attach(vw.ap, "pa"), vw.en, vw.src, "verb", (vw.note || "") + " + -pa 'in order to'", { ...carry(vw), au: vw.au }));
      return out;
    }
    if (ctx.nominalize) {
      const neg = v.neg ? "ma" : "";
      let stem = vw.ap;
      if (v.modal === "can") stem = attach(stem, "lakeñ");
      out.push(W(attach(attach(stem, neg), "nwñ"), vw.en + " (who/which …)", vw.src, "verb", (vw.note || "") + " + -nwñ (relative clause, DAL -niin)", { ...carry(vw), au: vw.au }));
      return out;
    }
    if (ctx.condition || ctx.linker) {
      const form = ctx.linker === "if" ? (v.tense === "past" ? attach(vw.ap, "tw") : vw.ap) : vw.ap;
      const neg = v.neg ? "ma" : "";
      const suffix = { if: "", when: "fi", while: "fi", after: "la", and: "la", although: "", before: "marañpa", without: "mapa", until: "fihepa" }[ctx.linker] || "";
      const verbForm = attach(attach(form, neg), suffix);
      out.push(W(verbForm, vw.en, vw.src, "verb", vw.note, { ...carry(vw), au: vw.au }));
      if (complOut) out.push(...complOut);
      return out;
    }
    if (type === "cite") { out.push(W(vw.ap, vw.en, vw.src, "verb", vw.note, { ...carry(vw), au: vw.au })); return out; }
    if (type === "let" && v.letSubj) {
      // "let me sleep" -> qwmi imi-kwneñ pe ; "let him speak" -> mòmi lu-kwneto
      out.unshift(...genNP(v.letSubj, "acc", ctx));
    }
    const inf = inflect(vw.ap, Object.assign({}, v, { tense: v.tense || (v.modal === "will" ? "fut" : null) }), ictx);
    out.push(W(inf.form, vw.en, vw.src, "verb", [vw.note, inf.parts.map((p) => "-" + p.s + " " + p.gloss).join(", ")].filter(Boolean).join(" · "), { ...carry(vw), au: vw.au, parts: inf.parts, root: vw.ap, inferred: vw.inferred }));
    if (complOut) { out.push(W(",", "", "grammar", "punct")); out.push(...complOut); out.push(W("la", "that", "grammar", "comp", "complementiser la (DAL)")); }
    appendStray(cl, out);
    return out;
  }

  function appendStray(cl, out) {
    cl.stray.forEach((t) => {
      if (/^(the|a|an|to|of|just|really|also|ever|even|well|oh|yes|ok|okay)$/.test(t.n)) return;
      out.push(unknown(t.n));
    });
  }

  function genStative(cl, ctx, person, conj) {
    const out = [];
    const v = cl.vg;
    const type = cl.type;
    const neg = v.neg;
    const past = v.tense === "past";
    const q = type === "q" && !cl.wh;

    // possession: X has Y -> X-kw Y dùu/do
    if (v.have && !cl.there) {
      if (cl.subj) out.push(...genNP(cl.subj, "poss", ctx));
      const y = cl.obj;
      if (cl.wh === "howmany") out.push(...genNP(cl.whNP, null, ctx));
      else if (cl.wh === "what") out.push(W(FW.what.form, "what", "grammar", "wh"));
      else if (y) out.push(...genNP(y, null, ctx));
      const anim = isAnimate(cl.wh === "howmany" ? cl.whNP : y);
      if (neg) out.push(W(G.existentials.negative.form, "does not have", "grammar", "exist"));
      else out.push(W(existential(anim, past, conj), anim ? "has (animate)" : "has (thing)", "grammar", "exist", anim ? "dùu: existential for animate beings" : "do: existential for things"));
      if (q) out.push(W("ha", "?", "grammar", "q"));
      return out;
    }

    // existential: there is/are X (in Y)
    if (cl.there) {
      const x = cl.subj || cl.predNP;
      if (cl.wh === "howmany") out.push(...genNP(cl.whNP, null, ctx));
      else if (x) out.push(...genNP(x, null, ctx));
      const anim = isAnimate(cl.wh === "howmany" ? cl.whNP : x);
      if (neg || (x && x.quant === "no")) out.push(W(G.existentials.negative.form, "there is no", "grammar", "exist"));
      else out.push(W(existential(anim, past, conj), "there is", "grammar", "exist", anim ? "dùu: animate" : "do: things"));
      if (q) out.push(W("ha", "?", "grammar", "q"));
      return out;
    }

    // copula with place: "X is in Y" / "Where is X?"
    if (cl.wh === "where" || (cl.pps.length && !cl.predNP && !cl.predAdj && cl.wh !== "howAdj" && !cl.price)) {
      if (cl.wh === "where" && neg) { out.push(W(G.existentials.negative.form, "is not", "grammar", "exist")); return out; }
      if (cl.wh === "where") { out.push(W("na", "?", "grammar", "q", "na: question particle for 'where/what is…' (P&K: Tage nôo na?)")); return out; }
      const anim = isAnimate(cl.subj);
      // "I am from Ziro": Qo Ziro hokw (no verb)
      if (!neg && !past && !v.modal && cl.pps.length === 1 && cl.pps[0].prep === "from" && cl.subj) { if (q) out.push(W("ha", "?", "grammar", "q")); return out; }
      out.push(W(neg ? G.existentials.negative.form : existential(anim, past, conj), "is (there)", "grammar", "exist"));
      if (q) out.push(W("ha", "?", "grammar", "q"));
      return out;
    }

    // "How is X?": X nwtañ do? (DAL: No swsi nwtañ do? 'How are you now?'; Swka tarw si nitañ do? 'How is this shirt?')
    if (cl.wh === "how" && !cl.predAdj && !cl.predNP) { out.push(W("nwtañ", "how", "DAL", "wh", "DAL: No swsi nwtañ do? 'How are you now?'"), W("do", "is", "grammar", "exist")); return out; }
    if (cl.price) { out.push(W("ne", "how much", "grammar", "wh"), W("xwdu", "cost", "DAL", "verb", "DAL: Simi ne xwdu? 'How much does it cost?'")); return out; }

    // adjective predicate: adjectives behave as stative verbs (DAL kayeyado, pulumane, ayasiido)
    if (cl.predAdj || cl.wh === "howAdj") {
      const tok = cl.predAdj || cl.whAdj;
      const aw = tok ? withFocus([npWord(cl.subj), cl.subj && cl.subj.pron && cl.subj.pron.n], () => lexAdj(tok) || unknown(tok, "adj")) : null;
      if (cl.than) out.push(...genNP(cl.than, "acc", ctx));
      if (cl.very && !cl.excess) out.push(W(FW.very.form, "very", "grammar", "adv"));
      if (cl.wh === "how" || cl.wh === "howAdj") out.push(W(FW.how.form, "how", "grammar", "wh"));
      if (aw && aw.src === "hindi") {
        // a Hindi adjective stays as it is; the verb "be" carries the tense
        out.push(aw);
        if (neg) out.push(W(G.existentials.negative.form, "is not", "grammar", "exist")); else out.push(W(existential(false, past, conj), past ? "was" : "is", "grammar", "exist"));
      } else if (aw && aw.src !== "unknown") {
        let stem = aw.ap;
        if (aw.comparative || cl.than) stem = attach(stem, "ya");
        if (cl.excess) stem = attach(stem, "haja");
        let suf;
        if (neg) suf = past ? (conj ? "ma" : "mane") : "ma";
        else if (past) suf = conj ? "to" : "ne";
        else if (v.modal === "will" || v.tense === "fut") suf = conj && person === "1sg" ? (syllables(stem) <= 1 ? "ci" : "tafi") : (syllables(stem) <= 1 ? "kiñdo" : "keñdo");
        else suf = (type === "stmt" && person[0] === "1") ? "du" : "do";
        out.push(W(attach(stem, suf), aw.en, aw.src, "adj", (aw.note || "") + " · adjective used as a stative verb" + (cl.than ? " · -ya 'more than'" : ""), { ...carry(aw), au: aw.au }));
      } else if (aw) out.push(aw);
      if (q) out.push(W("ha", "?", "grammar", "q"));
      return out;
    }

    // equational: X is (a) Y  -> X Y (sw) ; questions "X Y sw ha?" ; wh: "X nw na?"
    if (cl.predNP || cl.wh === "what" || cl.wh === "who" || cl.wh === "whoseN" || cl.wh === "whatN") {
      if (cl.wh === "what" && cl.whRole !== "subj") out.push(W(FW.what.form, "what", "grammar", "wh"));
      if ((cl.wh === "who") && cl.whRole !== "subj") out.push(W(FW.who.form, "who", "grammar", "wh"));
      if ((cl.wh === "whoseN" || cl.wh === "whatN") && cl.whNP) out.push(...genNP(cl.whNP, null, ctx));
      if (cl.predNP) {
        const pn = genNP(cl.predNP, null, ctx);
        if (neg && pn.length) { const last = pn[pn.length - 1]; last.ap = attach(last.ap, "ma"); last.note = (last.note ? last.note + " · " : "") + "-ma 'is not' on the noun (TA: Si Yami ka udema po?)"; }
        out.push(...pn);
      }
      if (cl.wh) { out.push(W("na", "?", "grammar", "q", "na: question particle for 'what/who is…' (P&K: sii nɨ́ɨ nâ?)")); return out; }
      if (!neg) {
        if (q) out.push(W("sw", "is", "grammar", "cop", "sw (DAL sii) equational 'be'"));
        else if (past) out.push(W("tw", "was", "grammar", "cop", "tw (DAL tii) past of 'be'"));
        else if (cl.subj && cl.subj.pron && cl.subj.pron.p !== "3sg") out.push(W("sw", "am/are", "grammar", "cop", "sw (DAL sii): ngo Tanii atu sii cho 'I am an Apatani'"));
      }
      if (q) out.push(W("ha", "?", "grammar", "q"));
      return out;
    }
    appendStray(cl, out);
    if (q) out.push(W("ha", "?", "grammar", "q"));
    return out;
  }

  function existential(animate, past, conj) {
    const base = animate ? G.existentials.animate.form : G.existentials.inanimate.form;
    if (past) return base === "do" ? "done" : attach(base, conj ? "to" : "ne");
    return base;
  }

  // ------------------------------------------------------------------ translation memory
  const norm = (s) => String(s || "").toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
  let TM = null;
  function memory() {
    if (TM) return TM;
    TM = new Map();
    G.phrasebook.forEach((p) => TM.set(norm(p.en), { ap: p.aldc, src: "memory", note: (p.note ? p.note + " " : "") + "[" + p.src + "]", entry: p }));
    // Tanw Aguñ dictionary example sentences
    L.entries.forEach((e) => { (e.rec && e.rec.x || []).forEach(([ap, en]) => { const k = norm(en); if (k && !TM.has(k)) TM.set(k, { ap, src: "memory", note: "Example sentence from the Tanw Aguñ dictionary (s.v. " + e.a + ")" }); }); });
    // DAL example sentences, in ALDC spelling ("Welcome!" = Ayapa ato.); dialogues ("A: … B: …") are left out
    ((root.APATANI_DAL && root.APATANI_DAL.examples) || []).forEach((x) => {
      if (!x || !x.en || !(x.m || x.ap) || /\b[AB]:/.test(x.en)) return;
      const k = norm(x.en);
      if (!k || TM.has(k)) return;
      // "Nwka armyañ nwhw la pe/Nwka armyañ nw la?": two ways of saying it; show the one that fits
      const alts = String(x.m || x.ap).split(/\s*\/\s*(?=[A-Z])/);
      const q = /\?\s*$/.test(x.en);
      const ap = (q && alts.find((a) => /\?\s*$/.test(a))) || alts[0];
      const other = alts.filter((a) => a !== ap);
      TM.set(k, { ap, src: "memory", note: "Example sentence from the DAL dictionary" + (x.h ? " (s.v. " + x.h + ")" : "") + (other.length ? ". Also said: " + other.join(" / ") : "") });
    });
    // example sentences from extra sources, when loaded (window.APATANI_EXTRA_EXAMPLES)
    (root.APATANI_EXTRA_EXAMPLES || []).forEach((x) => { const k = norm(x.en); if (k && x.ap && !TM.has(k)) TM.set(k, { ap: x.ap, src: "memory", note: x.note || "Example sentence" }); });
    // user corrections
    (root.ApataniStorage && root.ApataniStorage.getCorrections ? root.ApataniStorage.getCorrections() : []).forEach((c) => !/[\u0900-\u097F]/.test(c.en) && norm(c.en) && TM.set(norm(c.en), { ap: c.ap, src: "memory", note: "Your saved correction" }));
    return TM;
  }
  function resetMemory() { TM = null; }

  const SHORT = {
    "yes": ["wñ", "yes"], "no": ["ma", "no"], "ok": ["aju", "ok"], "okay": ["aju", "ok"], "thank you": ["Aro' paco.", "thank you"], "thanks": ["Aro' paco.", "thanks"],
    "thank you very much": ["Aro' paco.", "thank you"], "sorry": ["Qwmi helo pe!", "forgive me"], "i am sorry": ["Qwmi helo pe!", "forgive me"],
    // DAL example "Simi ne khiidu?" 'How much does it cost?' (si 'this' + mi, ne 'how much', xw 'cost')
    "how much is this": ["Simi ne xwdu?", "how much does this cost"], "how much does this cost": ["Simi ne xwdu?", "how much does this cost"],
    "how much is it": ["Simi ne xwdu?", "how much does it cost"], "what is the price": ["Simi ne xwdu?", "how much does it cost"]
  };

  // ------------------------------------------------------------------ public API
  function translateSentence(sent, opts) {
    const key = norm(sent.text);
    const tm = opts && opts.noMemory ? null : memory().get(key);
    if (tm) return { words: [W(tm.ap, sent.text, "memory", "sentence", tm.note)], text: tm.ap, memory: true };
    if (SHORT[key]) return { words: [W(SHORT[key][0], SHORT[key][1], "grammar", "interjection")], text: SHORT[key][0], memory: true };

    // "Big." / "Very good!" — an adjective on its own is a statement about the thing at hand: (anoo) aya-do
    {
      const tk = sent.toks, last = tk[tk.length - 1];
      if (tk.length && tk.length <= 2 && isAdjTok(last) && (tk.length === 1 || /^(?:very|so|really|too)$/.test(tk[0].n))) {
        CTX = sentenceContext(tk);
        const a = lexAdj(last);
        if (a && a.src !== "unknown") {
          const words = (tk.length === 2 ? [W(FW.very.form, tk[0].n, "grammar", "adv")] : []).concat([Object.assign({}, a, { ap: attach(a.ap, "do"), note: (a.note ? a.note + " · " : "") + "adjective used as a stative verb + -do" })]);
          return { words, text: cap(words.map((w) => w.ap).join(" ")) + (sent.excl ? "!" : sent.q ? "?" : "."), memory: false };
        }
      }
    }

    // mark capitalised words in mid-sentence as likely names
    sent.toks.forEach((t, k) => { t._mid = k > 0 && t.cap; });
    CTX = sentenceContext(sent.toks);
    const { toks, segs } = segment(sent);
    const parsed = segs.map((s) => {
      const r = parseClauseRange(toks, s.a, s.b, { sentQ: sent.q });
      return { seg: s, clause: r ? r.clause : null, toks: toks.slice(s.a, s.b), rest: r && r.j < s.b ? toks.slice(r.j, s.b) : [] };
    });
    // reorder: subordinate clauses come first in Apatani
    const order = [];
    parsed.forEach((p, idx) => {
      const link = p.seg.link;
      if (p.seg.sub) { order.push({ p, role: p.seg.link }); return; } // leading "if X,"
      if (link && link.sub) {
        // "Y because X": move X before Y
        const main = order.pop();
        order.push({ p, role: link.sub });
        if (main) order.push(main);
        return;
      }
      order.push({ p, role: link && link.co ? link.co : null, shared: link && link.shared });
    });

    return assemble(order, sent);
  }

  /** Clauses in Apatani order -> words and text. order: [{ p: { clause, toks, rest }, role, shared }] */
  function assemble(order, sent) {
    let prevSubj = null;
    const words = [];
    order.forEach((o, k) => {
      const cl = o.p.clause;
      if (!cl) { words.push(...wordByWord(o.p.toks)); return; }
      let sharedSubj = false;
      if (o.shared && !cl.subj && prevSubj) { cl.subj = prevSubj; cl.type = cl.type === "imp" ? "stmt" : cl.type; sharedSubj = true; }
      if (sent.q && k === order.length - 1 && cl.type === "stmt" && !cl.wh) cl.type = "q";
      if (cl.subj) prevSubj = cl.subj;
      const isLast = k === order.length - 1;
      const role = o.role;
      const ctx = { noSubj: sharedSubj };
      // non-final clause linked to the next one
      const nextRole = order[k + 1] && order[k + 1].role;
      if (!isLast && ["if", "when", "while", "after", "although", "unless", "until", "before"].includes(role)) { ctx.linker = role === "unless" ? "if" : role; if (role === "unless") cl.vg.neg = !cl.vg.neg; }
      if (o.person) ctx.forcePerson = o.person;
      if (!isLast && nextRole === "and" && order[k + 1].shared) ctx.linker = "and";
      let body = genClauseBody(cl, ctx);
      if (o.p.rest && o.p.rest.length) body.splice(Math.max(0, body.length - 1), 0, ...wordByWord(o.p.rest));
      if (cl.type === "q" && !cl.wh && !body.some((w) => w.role === "q") && isLast) body.push(W("ha", "?", "grammar", "q", "ha: yes/no question particle"));
      if (!isLast) {
        if (role === "if" || role === "unless") body.push(W(FW.if.form, "if", "grammar", "conj", "koda ends the 'if' clause (DAL: Tapu atii koda, …)"));
        if (role === "when" || role === "while") body.push(W("ho", "when/while", "grammar", "conj", "-fi ho 'while; when' (DAL -lyi ho)"));
        if (role === "although") body.push(W(FW.although.form, "although", "grammar", "conj"));
        if (role === "because") body.push(W(",", "", "grammar", "punct"), W(FW.therefore.form, "(and) so", "grammar", "conj", "Cause first, then hoopa 'so' (DAL: …, hiika hopa …)"));
        if (role === "after") body.push(W("lala", "after", "DAL", "conj", "-la lala 'after …ing' (DAL: Tarw mi nula lala dazi ho apito 'Dry the shirt under the sun after washing')"));
        if (role === "before" && body.length) { const b = body[body.length - 1]; b.note = (b.note ? b.note + " · " : "") + "-marañpa 'before …' (DAL: Dazi akumarañpa akusa 'Let us return before the sun sets')"; }
      }
      if (k > 0) {
        const lead = order[k].role;
        if (lead === "but") words.push(W(",", "", "grammar", "punct"), W(FW.but.form, "but", "grammar", "conj"));
        else if (lead === "or") words.push(W(FW.or.form, "or", "grammar", "conj"));
        else if (lead === "so") words.push(W(",", "", "grammar", "punct"), W(FW.therefore.form, "so", "grammar", "conj"));
        else if (lead === "then") words.push(W(FW.andThen.form, "then", "grammar", "conj"));
        else if (lead === "and" && !order[k].shared) words.push(W(",", "", "grammar", "punct"));
        else if (!lead && order[k - 1].role && !["and", "but", "or", "so"].includes(order[k - 1].role) && words.length && words[words.length - 1].ap !== ",") words.push(W(",", "", "grammar", "punct"));
      }
      words.push(...body);
    });
    return { words, text: render(words, sent), memory: false };
  }

  function render(words, sent) {
    let s = "";
    words.forEach((w) => {
      if (!w.ap) return;
      if (w.ap === "," || w.ap === "?") { s = s.replace(/\s+$/, "") + w.ap + " "; return; }
      if (w.role === "q" && w.ap === "ha") { s += "ha"; s += " "; return; }
      s += w.ap + " ";
    });
    s = s.replace(/\s+/g, " ").replace(/\s+([,?.!])/g, "$1").replace(/,\s*,/g, ",").replace(/^,\s*/, "").trim();
    s = s.replace(/\?$/, "");
    const end = sent.q ? "?" : sent.excl ? "!" : ".";
    if (!/[.!?]$/.test(s)) s += end;
    return cap(s);
  }

  function translate(text, opts) {
    const result = { input: text, direction: "en-ap", sentences: [], words: [], text: "", notes: [], coverage: 1, unknown: [], approx: [] };
    if (!text || !text.trim()) return result;
    if (!root.nlp) { result.notes.push("English parser (compromise.js) not loaded."); return result; }
    const sents = tokenize(text.trim());
    sents.forEach((s) => {
      if (!s.toks.length) return;
      const r = translateSentence(s, opts);
      result.sentences.push({ en: s.text.trim(), ap: r.text, words: r.words, memory: r.memory });
      result.words.push(...r.words);
    });
    result.text = result.sentences.map((s) => s.ap).join(" ");
    const content = result.words.filter((w) => !["punct", "q"].includes(w.role));
    const unk = content.filter((w) => w.src === "unknown");
    result.unknown = unk.map((w) => w.en);
    result.coverage = content.length ? 1 - unk.length / content.length : 1;
    const apx = content.filter((w) => w.approx);
    result.approx = apx.map((w) => ({ en: w.en, via: w.approx.via, rel: w.approx.rel, ap: w.ap }));
    if (apx.length) result.notes.push({ id: "approx", words: [...new Set(apx.map((w) => `${w.en} → ${w.approx.via}`))] });
    const byCtx = content.filter((w) => w.ctxChanged);
    if (byCtx.length) result.notes.push({ id: "context", words: [...new Set(byCtx.map((w) => `${w.en} → ${w.ap.split(" ")[0]}`))] });
    const loans = content.filter((w) => w.src === "loan").map((w) => w.en);
    if (loans.length) result.notes.push({ id: "loans", words: [...new Set(loans)] });
    if (unk.length) result.notes.push({ id: "unknown", words: [...new Set(result.unknown)] });
    if (content.some((w) => w.inferred || w.src === "inferred")) result.notes.push({ id: "inferred", words: [] });
    return result;
  }

  root.ApataniEn2Ap = { translate, tokenize, segment, parseClauseRange, inflect, attach, resetMemory, _debug: { parseNP, parseVG },
    // the generator, for other source languages (js/core/hi2ap.js)
    core: {
      W, assemble, genNP, genTime, genPP, makeNP, hindiWord, lexNoun0, lexVerb0, lexAdj0, lexAdv0, nounFromVerb, approx, isX, carry, wordByWord, cap, memory, norm,
      setHindi: (h) => { HI = h; }, withContext: (words, fn) => { const saved = CTX; CTX = XC() ? XC().enContext(words) : null; try { return fn(); } finally { CTX = saved; } }, context: () => CTX
    } };
})(typeof window !== "undefined" ? window : globalThis);
