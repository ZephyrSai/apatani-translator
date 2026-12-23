/*
 * Optional "AI mode" — uses the person's own Anthropic API key.
 *
 * What it does: the rule-based engines (en2ap.js / ap2en.js, and hi2ap.js / ap2hi.js for Hindi) always run first. With AI mode on,
 * their draft, the dictionary entries for every word in the sentence, and the closest example
 * sentences from the dictionaries are sent to Claude, which returns a corrected translation as
 * JSON. Every Apatani word in the answer is then checked against the dictionaries again, and
 * words not found are flagged as unverified.
 *
 * Privacy: the key is kept in this browser's localStorage only and is sent only to
 * api.anthropic.com. The text being translated leaves the device. AI mode is off by default.
 *
 * SDK: js/vendor/anthropic-sdk.min.js (@anthropic-ai/sdk, Apache-2.0), an IIFE build that sets
 * window.Anthropic. It is loaded on first use, so it costs nothing when AI mode is off.
 */
(function (root) {
  "use strict";

  const MODEL = "claude-opus-5-6";
  const KEY_STORE = "apatani.ai.key";
  const ON_STORE = "apatani.ai.on";
  const SDK_SRC = "js/vendor/anthropic-sdk.min.js";

  // ---------- settings ----------
  const store = {
    get(k) { try { return root.localStorage ? root.localStorage.getItem(k) : null; } catch (e) { return null; } },
    set(k, v) { try { if (root.localStorage) v == null ? root.localStorage.removeItem(k) : root.localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };
  const getKey = () => store.get(KEY_STORE) || "";
  const setKey = (k) => store.set(KEY_STORE, (k || "").trim() || null);
  const clearKey = () => { store.set(KEY_STORE, null); store.set(ON_STORE, null); };
  const isEnabled = () => store.get(ON_STORE) === "1" && !!getKey();
  const setEnabled = (on) => store.set(ON_STORE, on ? "1" : null);

  // ---------- SDK loading ----------
  let sdkPromise = null;
  function loadSdk() {
    if (root.Anthropic) return Promise.resolve(root.Anthropic);
    if (!sdkPromise) {
      sdkPromise = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = SDK_SRC;
        s.onload = () => (root.Anthropic ? resolve(root.Anthropic) : reject(new Error("The Anthropic SDK file loaded but did not register.")));
        s.onerror = () => { sdkPromise = null; reject(new Error("Could not load " + SDK_SRC + ".")); };
        document.head.appendChild(s);
      });
    }
    return sdkPromise;
  }

  // ---------- the cached, never-changing part of the prompt ----------
  let STATIC = null;
  function staticContext() {
    if (STATIC) return STATIC;
    const G = root.APATANI_GRAMMAR || {};
    const lines = [];
    lines.push(
      "You translate between Apatani (Tanw Aguñ / Tanii, a Tani language of the Ziro valley, Arunachal Pradesh) and English or Hindi. Each request names the language.",
      "You are given a reference grammar, attested sentence pairs, and — in each request — the dictionary entries for the words in the sentence, a draft made by a rule-based engine, and the closest example sentences from the dictionaries.",
      "",
      "How to work:",
      "- Treat the dictionary entries and attested sentences as ground truth. Prefer a word that appears in them over one you remember.",
      "- The rule-based draft is usually right about word choice and often wrong about word order, suffixes and missing words. Fix it rather than starting over unless it is clearly wrong.",
      "- If no dictionary word fits a concept, say so in notes. From English, keep the English word inside ⟨angle brackets⟩ in the Apatani. From Hindi, keep the Hindi word in Devanagari without brackets, in its dictionary form (सरकार, मोबाइल; for a verb, its noun part + mw- 'do': चार्ज mwto), because speakers fill gaps with Hindi. Never invent an Apatani word.",
      "- Common English nouns that Apatani speakers already use as loans (school, pen, bus, phone, doctor, hospital, market) may stay as they are.",
      "- Write Apatani in the ALDC Modified Roman Script used by the dictionary (w = ɨ, v = ə, q = ŋ, z = ɲ, f = ʎ, x = kh, c = ch, ñ = final nasal, ' = glottal stop). Also give the everyday community spelling (ii, ng, ny, ly, kh, ch, n).",
      "- When translating into English or Hindi, give a natural sentence, and put a literal morpheme gloss in the words list.",
      "- For Hindi, write plain spoken Hindi in Devanagari as it is used in Arunachal Pradesh, not Sanskritised Hindi. Apatani does not mark gender or respect: use तुम for 'no' unless the sentence calls for आप, and the masculine for a person whose gender is not known.",
      "",
      "Core grammar (Post & Kanno 2013; DAL 2009; Tanw Aguñ):",
      "- Word order is Subject – (Time) – (Place) – (Object) – Verb. Modifiers: genitive before noun; adjective, numeral and demonstrative after the noun (noun + adj + number + 'si').",
      "- Case markers follow the noun phrase: mi (object, recipient, 'than'), ho (in/at/to), hokw (from), lo (with/by, instrument; also 'at' of time), pa (for), kw (genitive/possessor).",
      "- Verbs take suffixes in this order: root – (want -nañ / can -lakeñ / know-how -ciñ) – (negative -ma) – tense/mood – final particle.",
      "- Person-sensitive (conjunct) tense: first person in statements and second person in questions take -du (present), -to (past), -ci (future, 1sg only); everyone else takes -do (present), -ne (past), -kiñdo/-keñdo (future: -kiñdo after a one-syllable root, -keñdo after longer roots). 'should/must' = -kiñdo/-keñdo; 'should not' = -kinmane.",
      "- Negative: -ma before tense. Negative past: -mane (first person: bare -ma). Negative imperative: -yo. Let's: -sa. Command: -to. Please/for me: -pe.",
      "- Copula 'be (equational)': sw (community sii); past tw. Questions end in 'ha' (yes/no) or take 'na' after a wh-word.",
      "- Existence/possession: dùu (animate or sitting), do (inanimate), da' (standing); negative zima. 'X has Y' = X-kw Y dùu/do.",
      "- Adjectives act as verbs in the predicate: ayado 'is good', káhèdo 'is big'.",
      "- Clause linking: '... koda' (if), '... -fi ho' (when/while), cause clause + 'hoopa' (so), 'hojalo' (but), '-jalo' (even though), complement clause + 'la'. Relative clause: verb + -nwñ before the head noun.",
      ""
    );
    const section = (title, obj) => { if (obj) lines.push("## " + title, JSON.stringify(obj), ""); };
    section("Pronouns (nom/gen/acc/dat/poss)", G.pronouns);
    section("Verb suffixes", (G.suffixes || []).map((s) => ({ form: s.form, gloss: s.gloss, person: s.person })));
    section("Particles", G.particles);
    section("Postpositions", G.postpositions);
    section("Existentials", G.existentials);
    section("Numerals", G.numerals);
    section("Classifiers", (G.classifiers || []).map((c) => ({ clf: c.clf, for: c.gloss })));
    section("Function words", G.functionWords);
    section("Time words", G.timeWords);
    lines.push("## Attested sentence pairs (community spelling unless marked)");
    (G.attested || []).forEach((s) => lines.push("AP: " + s.ap + "  |  EN: " + s.en));
    (G.phrasebook || []).forEach((p) => lines.push("AP: " + p.aldc + "  |  EN: " + p.en));
    STATIC = lines.join("\n");
    return STATIC;
  }

  // ---------- per-request retrieval ----------
  const STOP = new Set("a an the of to in on at for and or but is are was were be been am i you he she it we they this that these those my your his her our their me him us them do does did not no yes with from by as will would can could should".split(" "));
  const words = (s) => String(s || "").toLowerCase().replace(/[⟨⟩.,!?;:"“”()]/g, " ").split(/\s+/).filter(Boolean);

  let EXAMPLES = null;
  function examplePool() {
    if (EXAMPLES) return EXAMPLES;
    const L = root.ApataniLex;
    const pool = [];
    const lex = root.APATANI_LEXICON || [];
    lex.forEach((e) => (e.x || []).forEach(([ap, en]) => pool.push({ ap, en, src: "Tanw Aguñ" })));
    const dal = root.APATANI_DAL;
    if (dal && dal.examples) dal.examples.forEach((x) => pool.push({ ap: x.m || x.ap, en: x.en, src: "DAL" }));
    pool.forEach((p) => {
      p.enW = new Set(words(p.en).filter((w) => !STOP.has(w)));
      p.apW = new Set(words(p.ap).map((w) => (L ? L.loose(w) : w)));
    });
    EXAMPLES = pool;
    return pool;
  }

  function nearestExamples(direction, text, rootsAp, n) {
    const L = root.ApataniLex;
    const pool = examplePool();
    const q = direction === "en2ap"
      ? new Set(words(text).filter((w) => !STOP.has(w)))
      : new Set(words(text).map((w) => (L ? L.loose(w) : w)));
    const qAp = new Set((rootsAp || []).map((w) => (L ? L.loose(w) : w)));
    const scored = [];
    for (const p of pool) {
      let s = 0;
      if (direction === "en2ap") { q.forEach((w) => { if (p.enW.has(w)) s += 2; }); qAp.forEach((w) => { if (p.apW.has(w)) s += 1; }); }
      else q.forEach((w) => { if (p.apW.has(w)) s += 2; });
      if (s > 0) scored.push({ p, s: s - p.ap.length / 400 });
    }
    scored.sort((a, b) => b.s - a.s);
    const out = [], seenAp = new Set();
    for (const x of scored) {
      const k = x.p.ap.toLowerCase();
      if (seenAp.has(k)) continue;
      seenAp.add(k); out.push(x.p);
      if (out.length >= (n || 14)) break;
    }
    return out;
  }

  function dictionaryFor(direction, draft) {
    const L = root.ApataniLex;
    const out = [];
    const seen = new Set();
    if (!L || !draft) return out;
    (draft.words || []).forEach((w) => {
      if (direction === "en2ap") {
        if (["grammar", "loan", "name", "hindi", "memory"].includes(w.src)) return;
        const lemma = (w.enLemma || w.lemma || w.en || "").toLowerCase();
        if (!lemma || seen.has(lemma) || STOP.has(lemma)) return;
        seen.add(lemma);
        let c = (L.en(lemma) || []).slice(0, 4).map((x) => `${x.a} (${x.entry && x.entry.p || "?"}, ${x.src}): ${String(x.sense || "").slice(0, 80)}`);
        // a Hindi word found through the Hindi meanings: its entries come with the draft
        if (!c.length && w.hi) c = (w.choices || []).slice(0, 4).map((x) => `${x.a} (${x.src}): ${String(x.e || x.sense || "").slice(0, 80)}`);
        out.push(`${w.hi && w.en && w.en !== lemma ? w.en + " = " : ""}${lemma} → ` + (c.length ? c.join(" | ") : "no entry" + (L.suggestEn(lemma, 3).length ? "; near: " + L.suggestEn(lemma, 3).map((s) => s.en + "=" + s.a).join(", ") : "")));
      } else {
        const ap = w.ap || w.word;
        if (!ap || seen.has(ap)) return;
        seen.add(ap);
        const c = (L.ap(ap) || []).slice(0, 3).map((e) => `${e.a} (${e.p || "?"}, ${e.src}): ${L.shortGloss(e)}`);
        const analysis = w.gloss || w.en || "";
        out.push(`${ap} → engine analysis: ${analysis}` + (c.length ? " | dictionary: " + c.join(" | ") : ""));
      }
    });
    return out;
  }

  // Apatani roots the draft chose, so example retrieval can also match on the Apatani side.
  const draftRoots = (draft) => ((draft && draft.words) || []).map((w) => w.ap).filter(Boolean);

  // ---------- output schema ----------
  const SCHEMA = {
    type: "object",
    properties: {
      translation: { type: "string", description: "The translation. Apatani in ALDC spelling when translating into Apatani." },
      community_spelling: { type: "string", description: "The Apatani sentence in everyday community spelling (empty when translating from Apatani)." },
      words: {
        type: "array",
        description: "One row per word of the Apatani sentence, in order.",
        items: {
          type: "object",
          properties: {
            apatani: { type: "string" },
            gloss: { type: "string", description: "Morpheme gloss, e.g. 'eat-PAST.1' or 'house-in'." },
            english: { type: "string", description: "The word or phrase it corresponds to in the other language of this request (English or Hindi)." },
            from_dictionary: { type: "boolean", description: "True if the root appears in the supplied dictionary entries, grammar or examples." }
          },
          required: ["apatani", "gloss", "english", "from_dictionary"],
          additionalProperties: false
        }
      },
      notes: { type: "string", description: "Short notes for the reader: what changed from the draft, uncertain choices, missing words. Plain sentences." },
      confidence: { type: "string", enum: ["high", "medium", "low"] }
    },
    required: ["translation", "community_spelling", "words", "notes", "confidence"],
    additionalProperties: false
  };

  const NOTE = { kept: "No Apatani word found, Hindi word kept: ", approx: "Nearest dictionary word used for: ", nearest: "Read as the nearest spelling: ", unknown: "Not recognised: ", inferred: "Some words were built by rule", context: "Meaning chosen from the rest of the sentence: ", loans: "Kept as English loanwords: " };
  // English meanings of the draft's words, to look up examples for a Hindi sentence
  const lemmas = (draft) => ((draft && draft.words) || []).map((w) => w.enLemma || (w.hi && w.choices && w.choices[0] ? String(w.choices[0].e).split(/[;,(]/)[0] : w.lemma)).filter(Boolean).join(" ");

  function buildUserMessage(o) {
    const { direction, text, sourceLang, targetLang, pivotEnglish, draft } = o;
    const parts = [];
    const fromHindi = direction === "en2ap" && sourceLang === "hi";
    const into = direction === "en2ap" ? "Apatani" : targetLang === "hi" ? "Hindi" : "English";
    parts.push(`Translate ${fromHindi ? "from Hindi " : ""}into ${into}.`);
    if (sourceLang && sourceLang !== "en" && !fromHindi && direction === "en2ap") {
      parts.push(`Original text (${sourceLang}): ${text}`, `Machine-translated English pivot: ${pivotEnglish || "(none)"}`);
    } else {
      parts.push(`Text: ${text}`);
    }
    if (draft) {
      parts.push("", "Rule-based draft: " + (draft.text || ""));
      const notes = (draft.notes || []).map((n) => (typeof n === "string" ? n : NOTE[n.id] ? NOTE[n.id] + (n.words || []).join(", ") + "." : "")).filter(Boolean);
      if (notes.length) parts.push("Draft notes: " + notes.join(" "));
    }
    const dict = dictionaryFor(direction, draft);
    if (dict.length) parts.push("", "Dictionary entries for the words in this sentence:", ...dict);
    const ex = nearestExamples(direction, direction === "en2ap" ? (fromHindi ? lemmas(draft) : pivotEnglish || text) : text, draftRoots(draft), 14);
    if (ex.length) parts.push("", "Closest example sentences from the dictionaries:", ...ex.map((x) => `AP: ${x.ap}  |  EN: ${x.en}  (${x.src})`));
    return parts.join("\n");
  }

  // Re-check every Apatani word of the answer against the dictionaries.
  function verify(result, direction) {
    if (direction !== "en2ap" || !root.ApataniAp2En) return [];
    const bad = [];
    String(result.translation || "").replace(/⟨[^⟩]*⟩/g, " ").replace(/[\u0900-\u097F]+/g, " ").split(/\s+/).forEach((raw) => {
      const w = raw.replace(/^[.,!?;:"“”()]+|[.,!?;:"“”()]+$/g, "");
      if (w.length < 2 || !root.ApataniAp2En.analyzeWord) return;
      const a = root.ApataniAp2En.analyzeWord(w);
      const best = Array.isArray(a) ? a[0] : a;
      if (!best || best.kind === "unknown") bad.push(w);
    });
    return [...new Set(bad)];
  }

  function friendlyError(err, A) {
    if (A && err instanceof A.AuthenticationError) return "The API key was rejected. Check it in AI settings.";
    if (A && err instanceof A.PermissionDeniedError) return "This API key is not allowed to use " + MODEL + ".";
    if (A && err instanceof A.RateLimitError) return "Rate limit reached. Wait a moment and try again.";
    if (A && err instanceof A.APIConnectionError) return "Could not reach api.anthropic.com. Check your connection.";
    if (A && err instanceof A.APIError) return "The API returned an error" + (err.status ? " (" + err.status + ")" : "") + ": " + (err.message || "");
    return err && err.message ? err.message : String(err);
  }

  /**
   * translate({ direction: "en2ap" | "ap2en", text, sourceLang?, targetLang?, pivotEnglish?, draft? })
   * "en2ap" is into Apatani (sourceLang "hi": from Hindi, no pivot), "ap2en" from Apatani (targetLang "hi": into Hindi)
   * → { translation, community_spelling, words[], notes, confidence, unverified[], usage }
   */
  async function translate(o) {
    const key = getKey();
    if (!key) throw new Error("Add an Anthropic API key in AI settings first.");
    let A;
    try { A = await loadSdk(); } catch (e) { throw e; }
    const client = new A({ apiKey: key, dangerouslyAllowBrowser: true });
    try {
      const response = await client.beta.messages.create({
        model: MODEL,
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
        system: [{ type: "text", text: staticContext(), cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: buildUserMessage(o) }]
      });
      if (response.stop_reason === "refusal") throw new Error("The model declined this request" + (response.stop_details && response.stop_details.category ? " (" + response.stop_details.category + ")." : "."));
      if (response.stop_reason === "schema_enforcement_failed") throw new Error("The model's answer did not have the expected form. Try again.");
      if (response.stop_reason === "max_tokens") throw new Error("The answer was cut off. Try a shorter text.");
      const block = (response.content || []).find((b) => b.type === "text");
      if (!block) throw new Error("The model returned no text.");
      let out;
      try { out = JSON.parse(block.text); } catch (e) { throw new Error("The model's answer was not valid JSON."); }
      out.unverified = verify(out, o.direction);
      out.usage = response.usage;
      out.model = response.model;
      return out;
    } catch (err) {
      throw new Error(friendlyError(err, A));
    }
  }

  /** Plain translation between two non-Apatani languages (the pivot step), as a string. */
  async function plainTranslate(text, fromName, toName) {
    const key = getKey();
    if (!key) throw new Error("Add an Anthropic API key in AI settings first.");
    const A = await loadSdk();
    const client = new A({ apiKey: key, dangerouslyAllowBrowser: true });
    try {
      const response = await client.beta.messages.create({
        model: MODEL,
        max_tokens: 4000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: {
          effort: "low",
          format: { type: "json_schema", schema: { type: "object", properties: { translation: { type: "string" } }, required: ["translation"], additionalProperties: false } }
        },
        system: "You are a translator. Translate the user's text faithfully and naturally. Keep names, numbers and Apatani words (in ALDC or community spelling) unchanged.",
        messages: [{ role: "user", content: `Translate from ${fromName} into ${toName}:\n\n${text}` }]
      });
      if (response.stop_reason === "refusal") throw new Error("The model declined this request.");
      if (response.stop_reason === "schema_enforcement_failed") throw new Error("The model's answer did not have the expected form. Try again.");
      const block = (response.content || []).find((b) => b.type === "text");
      if (!block) throw new Error("The model returned no text.");
      return JSON.parse(block.text).translation;
    } catch (err) {
      throw new Error(friendlyError(err, A));
    }
  }

  root.ApataniAI = { MODEL, getKey, setKey, clearKey, isEnabled, setEnabled, translate, plainTranslate, _prompt: { staticContext, buildUserMessage, nearestExamples, dictionaryFor } };
})(typeof window !== "undefined" ? window : globalThis);
