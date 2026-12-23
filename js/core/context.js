// Context: choosing between meanings by looking at the rest of the sentence. No AI, no network.
//
// Evidence, strongest first:
//   1. Qualifiers in the dictionary glosses. "to wash, esp. clothing", "cut (esp. meat)",
//      "(of a non-living thing) old": the qualifier is matched against the other words of the
//      sentence, directly or through WordNet classes (shirt -> garment -> clothing).
//   2. Example sentences. Every entry that has examples in the dictionaries "knows" the words it
//      appears with (js/data/context.js). Words shared with the sentence count, rarer ones more.
//   3. Semantic fit. Words of the same kind (animals, food, body, people, ...) tend to go together.
//   4. What you chose before. Picking another meaning in the word-by-word breakdown is remembered
//      with the words around it, and wins the next time those words appear together.
// Every choice made this way carries a short reason, shown in the word-by-word breakdown.
(function (root) {
  "use strict";
  const L = root.ApataniLex;

  // Weights, tuned with tests/context-eval.cjs (held-out dictionary examples).
  const W = { enQual: 18, enQualNeg: 10, enEx: 0, enExCap: 3, enExMin: 2.5,
    apQual: 10, apEx: 1.5, apExCap: 12, apSem: 2, apSemCap: 6, window: 12, sameRoot: 1, tone: 15 };

  // ------------------------------------------------------------------ English words
  const STOP = new Set(("a an the of to in on at by for with from into onto as and or but if then than that this these those " +
    "it its is are was were be been being am do does did done doing have has had having will would shall should can could may " +
    "might must not no yes so too very just only also more most much many some any all each every one ones someone something " +
    "somebody anyone anything thing things own oneself himself herself themselves itself myself yourself ourselves he she they " +
    "we you i me him her them us my your his their our who whom whose which what when where why how there here up down out " +
    "over under about off away etc esp especially usually used use kind type sort variety term address reference name same " +
    "other another such make get let way lit lit. e.g eg i.e ie s non person's someone's one's").split(/\s+/));
  const IRR = { men: "man", women: "woman", children: "child", feet: "foot", teeth: "tooth", mice: "mouse", people: "person",
    geese: "goose", knives: "knife", wives: "wife", leaves: "leaf", lives: "life", thieves: "thief", halves: "half",
    wolves: "wolf", clothes: "clothing", oxen: "ox", lice: "louse", hooves: "hoof", shelves: "shelf", loaves: "loaf" };

  /** A light, predictable base form: lower case, plural removed, irregular plurals mapped. */
  function stem(w) {
    w = String(w || "").toLowerCase().normalize("NFC").replace(/[’‘]/g, "'").replace(/'s$/, "").replace(/[^a-z'-]/g, "");
    if (STOP.has(w)) return w;
    if (IRR[w]) return IRR[w];
    if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
    if (w.length > 4 && /(ss|x|ch|sh|zz|to)es$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /[^su'i]s$/.test(w)) return w.slice(0, -1);
    return w;
  }
  const isContent = (w) => !!w && w.length > 1 && !STOP.has(w) && /^[a-z]/.test(w);
  /** Content words of a short English phrase (no parser: used for glosses and qualifiers). */
  function words(text) {
    return String(text || "").toLowerCase().split(/[^a-z'’]+/).map(stem).filter(isContent);
  }

  // ------------------------------------------------------------------ data
  const C = root.APATANI_CONTEXT, S = root.APATANI_SEMCLASS;
  const st = L ? L.stats() : null;
  const dataOk = !!(C && st && C.check && C.check.ta === st.ta && C.check.dal === st.dal);
  let VOC = [], EX = [], BY = {}, DF = null, NEX = 0;
  if (dataOk) {
    VOC = C.vocab.split(" ");
    EX = C.ex.split(";").map((s) => {
      const [e, a] = s.split("|");
      return { en: e ? e.split(",").map((i) => VOC[+i]) : [], ap: a ? a.split(",").map((i) => "@" + VOC[+i]) : [] };
    });
    BY = C.by;
    NEX = EX.length;
  }
  function df() {
    if (DF) return DF;
    DF = new Map();
    EX.forEach((x) => new Set(x.en.concat(x.ap)).forEach((f) => DF.set(f, (DF.get(f) || 0) + 1)));
    return DF;
  }
  const idf = (f) => Math.log((NEX + 1) / ((df().get(f) || 0) + 1));

  // semantic classes: word -> synonyms, broader words and a WordNet category ("#food", "#animal", ...)
  let CLS = null;
  function classes(w) {
    if (!S) return [];
    if (!CLS) { CLS = { t: S.t.split(" "), w: S.w }; }
    const v = CLS.w[w];
    return v ? v.split(",").map((i) => CLS.t[+i]) : [];
  }
  const LIVING = new Set(["#person", "#animal", "#plant"]);
  const THINGS = new Set(["#artifact", "#object", "#substance", "#food", "#location", "#shape", "#body"]);
  const FEMALE = new Set(["woman", "girl", "female", "mother", "wife", "sister", "daughter", "aunt", "grandmother", "lady", "she", "her"]);
  const MALE = new Set(["man", "boy", "male", "father", "husband", "brother", "son", "uncle", "grandfather", "he", "him"]);
  // pronouns are people, whatever WordNet says ("he" is also helium there)
  const PEOPLE = new Set(["i", "me", "you", "we", "us", "they", "them", "he", "him", "she", "her", "who", "someone", "somebody", "anyone", "everyone", "nobody"]);
  const category = (w) => (PEOPLE.has(w) || FEMALE.has(w) || MALE.has(w) ? "#person" : classes(w).find((c) => c[0] === "#") || null);

  /**
   * How well a qualifier word fits a context word: 1 same, 0.8 broader/synonym, 0.35 same
   * category (only when `close`: the word the choice is about), negative for a clash.
   */
  function fit(q, w, close) {
    if (q === w) return 1;
    if (q === "#nonliving") { const c = category(w); return c ? (LIVING.has(c) ? -1 : THINGS.has(c) ? 0.8 : 0) : 0; }
    if (q === "#living") { const c = category(w); return c ? (LIVING.has(c) ? 0.8 : THINGS.has(c) ? -0.6 : 0) : 0; }
    if (FEMALE.has(q) && MALE.has(w)) return -1;
    if (MALE.has(q) && FEMALE.has(w)) return -1;
    if (FEMALE.has(q) && FEMALE.has(w)) return 0.8;
    if (MALE.has(q) && MALE.has(w)) return 0.8;
    if (PEOPLE.has(w)) return 0;
    const cw = classes(w);
    if (cw.includes(q)) return 0.8;
    if (close === false) return 0;
    const cq = category(q), cc = cw.find((c) => c[0] === "#");
    if (cq && cq === cc && cq !== "#act" && cq !== "#communication" && cq !== "#cognition" && cq !== "#attribute" && cq !== "#state") return 0.35;
    return 0;
  }

  // ------------------------------------------------------------------ qualifiers in glosses
  const QCACHE = new Map();
  /** The words that restrict a sense: "(esp. meat)", ", of food", "(of a non-living thing)". */
  function qualifiers(sense) {
    const s = String(sense || "").toLowerCase();
    if (QCACHE.has(s)) return QCACHE.get(s);
    let q = [];
    s.replace(/\(([^)]*)\)/g, (_, inner) => { q.push(inner); return ""; });
    const tail = s.replace(/\([^)]*\)/g, " ").match(/,\s*(?:esp\.?|especially|usually|of|as of|as with|as in|as|for|in|on|with|by|from)\b(.*)$/);
    if (tail) q.push(tail[1]);
    const text = q.join(" ");
    const out = [];
    if (/non[- ]?living|inanimate|lifeless/.test(text)) out.push("#nonliving");
    else if (/\b(living|animate)\b/.test(text)) out.push("#living");
    words(text.replace(/non[- ]?living|inanimate|lifeless|\bliving\b|animate/g, " "))
      .filter((w) => !/^(thing|something|someone|somebody|one|object|act|manner|state|time|place|other|esp|kind)$/.test(w))
      .forEach((w) => out.push(w));
    QCACHE.set(s, out);
    return out;
  }

  // ------------------------------------------------------------------ examples
  const excluded = new Set();   // for evaluation: leave one example out
  function exampleFeatures(entryId) {
    const ks = BY[entryId];
    if (!ks) return null;
    const m = new Map();
    String(ks).split(",").forEach((k) => {
      if (excluded.has(+k)) return;
      const x = EX[+k];
      if (!x) return;
      x.en.concat(x.ap).forEach((f) => m.set(f, (m.get(f) || 0) + 1));
    });
    return m.size ? m : null;
  }
  /** Shared words between an entry's examples and the context, weighted by rarity. */
  function exampleScore(entryId, ctx, self) {
    const m = exampleFeatures(entryId);
    if (!m) return { s: 0, hits: [] };
    let s = 0; const hits = [];
    for (const [f, wt] of ctx) {
      if (f === self || !m.has(f)) continue;
      const v = idf(f) * wt;
      if (v <= 0.5) continue;
      s += v; hits.push(f);
    }
    return { s, hits };
  }

  // ------------------------------------------------------------------ memory of choices
  const MKEY = "apatani.senses.v1";
  let MEM = null;
  function mem() {
    if (MEM) return MEM;
    try { MEM = (root.localStorage && JSON.parse(root.localStorage.getItem(MKEY))) || {}; } catch (e) { MEM = {}; }
    return MEM;
  }
  /** What a pick is filed under: the English stem, or the Hindi word itself when the word was looked up in Hindi. */
  const pickKey = (w) => (/[\u0900-\u097F]/.test(w || "") ? String(w).normalize("NFC").trim() : stem(w));
  /** Remember that `word` meant `entry` next to these context words. */
  function remember(dir, word, entry, ctxWords) {
    const m = mem(), k = dir + ":" + word;
    const list = (m[k] = (m[k] || []).filter((r) => r.a !== entry.a || r.e !== entry.e));
    list.unshift({ a: entry.a, e: entry.e, id: entry.id, c: [...new Set(ctxWords)].slice(0, 12), t: Date.now() });
    if (list.length > 6) list.length = 6;
    try { root.localStorage && root.localStorage.setItem(MKEY, JSON.stringify(m)); } catch (e) { /* storage full or blocked */ }
  }
  function forget() { MEM = {}; try { root.localStorage && root.localStorage.removeItem(MKEY); } catch (e) { /* ignore */ } }
  function memoryScore(dir, word, entry, ctxWords) {
    const list = mem()[dir + ":" + word];
    if (!list) return null;
    const r = list.find((x) => x.a === entry.a && x.e === entry.e);
    if (!r) return null;
    const shared = r.c.filter((w) => ctxWords.has(w));
    // in the same company the pick decides, elsewhere it is only a nudge; one made without any other words is a general choice
    const same = shared.length > 0 || !r.c.length;
    return { s: same ? 60 + shared.length * 2 : 12, shared, same };
  }
  /** The choice picked before for this word in a sentence like this one, if there is one. */
  function picked(dir, word, choices, ctxWords) {
    if (!enabled || !mem()[dir + ":" + pickKey(word)]) return null;
    let best = null;
    (choices || []).forEach((c) => { const m = memoryScore(dir, pickKey(word), c, ctxWords); if (m && m.same && (!best || m.s > best.s)) best = { c, s: m.s }; });
    return best && best.c;
  }

  // ------------------------------------------------------------------ English -> Apatani
  const PARTICLES = new Set(["down", "up", "out", "off", "in", "on", "away", "back", "over", "through", "across", "around", "into"]);
  /**
   * Context for one English sentence: content words with weights. `focus` words (the object of
   * the verb, the noun an adjective describes) count more than the rest.
   */
  function enContext(lemmas, focus) {
    const m = new Map();
    const keep = (w) => isContent(w) || FEMALE.has(w) || MALE.has(w);   // "she is old" says something about who is old
    lemmas.forEach((w) => { w = stem(w); if (keep(w)) m.set(w, Math.max(m.get(w) || 0, 1)); });
    (focus || []).forEach((w) => { w = stem(w); if (keep(w)) m.set(w, 1.5); });
    return { words: m, focus: new Set((focus || []).map(stem)) };
  }

  /** Bonus for one candidate sense (from ApataniLex.en) in an English sentence. */
  function enBonus(lemma, rec, ctx) {
    if (!ctx || !enabled) return null;
    const self = stem(lemma);
    const others = [...ctx.words.keys()].filter((w) => w !== self && !self.split(" ").includes(w));
    // a meaning picked before comes first, whatever kind of entry it is
    const mm = memoryScore("en", self, rec.e, new Set(others));
    if (mm && mm.same) return { bonus: mm.s, why: mm.shared.length ? `you chose it before with “${mm.shared.slice(0, 3).join("”, “")}”` : "you chose it before", picked: true };
    if (!others.length) return null;
    let bonus = 0; const why = [];
    // a phrase found through its head word ("make dirty" for "make") is another meaning, unless
    // the rest is only a particle ("cut down")
    if (!rec.exact) {
      const extra = words(String(rec.sense).replace(/\([^)]*\)/g, " ").replace(/,.*$/, "")).filter((w) => w !== self);
      if (extra.some((w) => !PARTICLES.has(w))) return null;
    }
    // 1. qualifiers of this sense (not the word itself: "man (esp. married man)" is not about "man")
    const q = qualifiers(rec.sense).filter((w) => w !== self);
    if (q.length) {
      let best = 0, bw = null, bq = null;
      for (const qw of q) for (const w of others) {
        const close = ctx.focus.has(w);
        const f = fit(qw, w, close) * (close ? 1 : 0.8);
        if (Math.abs(f) > Math.abs(best) || (f > best && f > 0)) { best = f; bw = w; bq = qw; }
      }
      if (best > 0) { bonus += W.enQual * best; why.push(`“${rec.sense.trim()}” fits “${bw}”`); }
      else if (best < 0) { bonus += W.enQualNeg * best; why.push(`“${rec.sense.trim()}” does not fit “${bw}”`); }
    }
    // 2. example sentences of this entry
    const ex = exampleScore(rec.e.id, new Map(others.map((w) => [w, ctx.words.get(w)])), null);
    if (ex.s >= W.enExMin) { bonus += Math.min(W.enExCap, ex.s * W.enEx); why.push(`used with “${ex.hits.slice(0, 3).join("”, “")}” in dictionary examples`); }
    // 4. remembered choice
    if (mm) { bonus += mm.s; why.push("you chose it before"); }
    return bonus ? { bonus, why: why.join("; ") } : null;
  }

  // ------------------------------------------------------------------ Apatani -> English
  const glossCache = new Map();
  function glossWords(e) {
    if (glossCache.has(e.id)) return glossCache.get(e.id);
    const senses = String(e.e || "").replace(/\b(var|syn|see|cf)\.\s*\S+/gi, " ").split(/\s*[;|]\s*/);
    const first = words(senses[0]).slice(0, 4), rest = words(senses.slice(1, 4).join(" "));
    const out = { first, all: [...new Set(first.concat(rest))], quals: [...new Set(senses.flatMap(qualifiers))] };
    glossCache.set(e.id, out);
    return out;
  }
  /** Context features contributed by one analysed word. */
  function itemFeatures(it, m, weight) {
    if (!it || it.kind !== "lex" || !it.entry) return;
    const g = glossWords(it.entry);
    const label = g.first[0] || L.loose(it.entry.a);       // which word of the sentence a feature came from
    const add = (f, w) => { if (w * weight > (m.get(f) || 0)) { m.set(f, w * weight); m.src.set(f, label); } };
    add("@" + L.loose(it.entry.a), 1);
    g.first.forEach((w) => { add(w, 1); classes(w).forEach((c) => add(c, c[0] === "#" ? 0.3 : 0.5)); });
    g.all.forEach((w) => add(w, 0.5));
  }
  function apContext(items, skip) {
    const m = new Map();
    m.src = new Map();
    items.forEach((it, j) => { if (j !== skip) itemFeatures(it, m, 1); });
    return m;
  }
  const srcOf = (ctx, f) => (ctx.src && ctx.src.get(f)) || (f[0] === "@" || f[0] === "#" ? f.slice(1) : f);
  const meaningKey = (e) => glossWords(e).first.slice(0, 2).join(" ") || String(e.e || "").slice(0, 20);

  /** Bonus for reading an analysed Apatani word as `entry`, given the context features. */
  function apBonus(entry, ctx) {
    let bonus = 0; const why = [];
    const g = glossWords(entry);
    const ctxWords = [...ctx.keys()].filter((f) => f[0] !== "@" && f[0] !== "#");
    // 1. qualifiers of this entry against the other words' meanings
    if (g.quals.length) {
      let best = 0, bw = null;
      for (const q of g.quals) for (const w of ctxWords) {
        const f = fit(q, w) * Math.min(1, ctx.get(w));
        if (f > best) { best = f; bw = srcOf(ctx, w); }
      }
      if (best > 0) { bonus += W.apQual * best; why.push(`fits “${bw}”`); }
    }
    // other words' qualifiers that point at this meaning (wash (clothing) + "abi": skirt)
    // are covered by the classes added in itemFeatures.
    // 2. example sentences
    const ex = exampleScore(entry.id, ctx, null);
    if (ex.s > 0) {
      bonus += Math.min(W.apExCap, ex.s * W.apEx);
      const shown = [...new Set(ex.hits.map((h) => srcOf(ctx, h)))].slice(0, 3);
      why.push(`appears with “${shown.join("”, “")}” in dictionary examples`);
    }
    // 3. semantic fit: this meaning's own classes against the context
    let sem = 0; const semHit = [];
    for (const w of g.first.slice(0, 2)) {
      if (ctx.has(w)) { sem += idf(w) > 0 ? 1 : 0.5; semHit.push(w); }
      for (const c of classes(w)) if (ctx.has(c) && c[0] !== "#") { sem += 0.6 * ctx.get(c); semHit.push(c); }
    }
    const cat = category(g.first[0] || "");
    if (cat && cat !== "#act" && cat !== "#attribute" && cat !== "#state" && cat !== "#communication" && cat !== "#cognition" && ctx.has(cat)) { sem += 0.5; semHit.push(cat.slice(1)); }
    if (sem > 0 && W.apSem) {
      bonus += Math.min(W.apSemCap, sem * W.apSem);
      const said = why.join(" ");
      const from = [...new Set(semHit.map((h) => srcOf(ctx, ctx.has(h) ? h : "#" + h)))].filter((x) => !said.includes("“" + x + "”")).slice(0, 2);
      if (from.length) why.push(`goes with ${from.map((x) => "“" + x + "”").join(", ")}`);
    }
    // 4. remembered choice
    const mm = memoryScore("ap", L.loose(entry.a), entry, new Set(ctxWords.concat([...ctx.keys()].filter((f) => f[0] === "@").map((f) => f.slice(1)))));
    if (mm) { bonus += mm.s; why.push(mm.shared.length ? `you chose it before with “${mm.shared.slice(0, 3).join("”, “")}”` : "you chose it before"); }
    return { bonus, why: why.join("; ") };
  }

  /**
   * Re-choose the meaning of ambiguous words in an analysed Apatani sentence. Only readings
   * close in grammatical score compete, so context never overrides a clear grammatical analysis.
   */
  const sufKey = (a) => (a.sufs || []).map((x) => x.f || x.k || "").join("+");
  // Tone marks: a writer who marks tones (ALDC spelling: mò, dùu, áamì) means the exact form, so
  // "milo" is 'male', not "milò" 'husband'. In everyday spelling nobody marks tones; no evidence then.
  const MARKS = /[\u0300-\u036f]/;
  const marked = (w) => MARKS.test(String(w || "").toLowerCase().replace(/ñ/g, "n").normalize("NFD"));
  const plainForm = (w) => String(w || "").toLowerCase().normalize("NFC").replace(/[’ʼ]/g, "'");   // apostrophe = glottal stop: it counts
  function toneFit(word, entry) {
    if (entry.src !== "TA") return 0;     // DAL spellings carry no tone marks: no evidence either way
    const w = plainForm(word), a = plainForm(entry.a);
    if (!w.startsWith(a)) return 0;
    const next = w.slice(a.length, a.length + 1).normalize("NFD");
    return MARKS.test(next) || next === "'" ? 0 : 1;      // "milò" and "ami'" are not "milo" and "ami"
  }
  function disambiguateAp(items) {
    if (!enabled) return items;
    const tones = items.some((it) => it.word && marked(it.word));
    for (let pass = 0; pass < 2; pass++) {
      items.forEach((it, i) => {
        if (it.kind !== "lex" || !it.entry || it.fixed) return;
        const base = it._base || (it._base = it);
        // only other meanings of the same root with the same suffixes: grammar stays decided by grammar
        const root0 = L.loose(base.entry.a), suf0 = sufKey(base);
        const chose = (a) => !!(mem()["ap:" + root0] || []).find((r) => r.a === a.entry.a && r.e === a.entry.e);
        const pool = [base].concat((base.alts || []).filter((a) => a.kind === "lex" && a.entry && (a.score >= base.score - W.window || chose(a)) &&
          (!W.sameRoot || (L.loose(a.entry.a) === root0 && (sufKey(a) === suf0 || chose(a))))));
        const meanings = new Set(pool.map((a) => meaningKey(a.entry)));
        if (meanings.size < 2 && !pool.some(chose)) return;
        const ctx = apContext(items, i);
        let best = null;
        for (const a of pool) {
          const b = apBonus(a.entry, ctx);
          if (tones && toneFit(it.word, a.entry)) { b.bonus += W.tone; b.why = ["spelled with these tone marks"].concat(b.why ? [b.why] : []).join("; "); }
          const total = a.score + b.bonus;
          if (!best || total > best.total) best = { a, total, why: b.why, bonus: b.bonus };
        }
        if (best.a !== items[i]._chosen) {
          const chosen = Object.assign({}, best.a, {
            alts: pool.filter((a) => a !== best.a).concat((base.alts || []).filter((a) => !pool.includes(a))).slice(0, 6),
            final: it.final, _base: base, _chosen: best.a
          });
          if (best.a !== base && best.bonus > 0) chosen.context = { why: best.why, from: glossWords(base.entry).first.join(" ") };
          else if (best.bonus > 0 && best.why) chosen.context = { why: best.why, kept: true };
          items[i] = chosen;
        }
      });
    }
    return items;
  }

  let enabled = true;
  root.ApataniContext = {
    W, setWeights: (o) => Object.assign(W, o),
    stem, isContent, words, qualifiers, classes, fit,
    enContext, enBonus, disambiguateAp, apContext, apBonus, glossWords,
    remember, forget, picked, pickKey, memory: () => mem(),
    ready: () => dataOk,
    stats: () => ({ examples: NEX, entries: Object.keys(BY).length, classes: S ? Object.keys(S.w).length : 0 }),
    setEnabled: (on) => { enabled = !!on; },
    enabled: () => enabled,
    exclude: (k) => { excluded.clear(); if (k != null) excluded.add(k); }
  };
})(typeof window !== "undefined" ? window : globalThis);
