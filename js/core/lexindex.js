// Lexicon indexes shared by both translation directions.
//   ApataniLex.en(lemma, pos)   English word  -> ranked Apatani candidates
//   ApataniLex.ap(word)         Apatani word  -> matching entries (any spelling, tone-insensitive)
//   ApataniLex.loose(word)      spelling-insensitive key (ALDC, DAL/community, with or without tones)
// Data: window.APATANI_LEXICON (Tanw Aguñ, CC BY 4.0) and, when loaded, window.APATANI_DAL.
(function (root) {
  "use strict";

  const TA = root.APATANI_LEXICON || [];

  // ------------------------------------------------------------------ spelling keys
  function nfc(s) { return String(s || "").normalize("NFC"); }

  /** Lower-case, tone marks removed, ñ kept, apostrophes unified. */
  function toneKey(s) {
    s = nfc(s).toLowerCase().replace(/[’‘`ʼ]/g, "'").replace(/ñ/g, "\u0000");
    s = s.normalize("NFD").replace(/[̀-ͯ]/g, "");
    return s.replace(/\u0000/g, "ñ").normalize("NFC").trim();
  }

  /** Spelling-, tone-, length- and glottal-insensitive key. ALDC and DAL spellings meet here. */
  function loose(s) {
    s = toneKey(s).replace(/'/g, "").replace(/ʔ/g, "");
    s = s.replace(/kh/g, "x").replace(/ch/g, "c").replace(/ly/g, "f").replace(/ny/g, "z")
      .replace(/ñ/g, "n").replace(/ng/g, "q").replace(/ii/g, "w").replace(/v/g, "e")
      .replace(/ə/g, "e").replace(/ɨ/g, "w").replace(/ŋ/g, "q").replace(/ɲ/g, "z");
    return s.replace(/([a-z])\1+/g, "$1");
  }

  /** Community/DAL spelling -> ALDC spelling (best guess, no tones or glottal stops). */
  function communityToAldc(s) {
    return toneKey(s)
      .replace(/kh/g, "x").replace(/ch/g, "c").replace(/ly/g, "f").replace(/ny/g, "z")
      .replace(/ng/g, "q").replace(/ii/g, "w").replace(/n(?=$|[^aeiouwvy])/g, "ñ");
  }

  // ------------------------------------------------------------------ entries
  // Every entry gets: a (ALDC form), e (gloss), p (pos), src ("TA" | "DAL"), plus the original record.
  const entries = TA.map((e, i) => ({ id: "ta" + i, a: e.a, e: e.e, p: normPos(e.p), src: "TA", f: e.f || 0, au: e.au, ipa: e.i, rec: e }));

  function normPos(p) {
    p = String(p || "").toLowerCase();
    if (p.startsWith("vr") || p.startsWith("v")) return "v";
    if (p.startsWith("n")) return p.startsWith("num") ? "num" : "n";
    if (p.startsWith("adj")) return "adj";
    if (p.startsWith("adv")) return "adv";
    if (p.startsWith("pron") || p.startsWith("dem")) return "pron";
    if (p.startsWith("cop")) return "v";
    return p.replace(/\.$/, "") || "?";
  }

  function addDal() {
    const D = root.APATANI_DAL;
    if (!D || !Array.isArray(D.entries)) return 0;
    let n = 0;
    D.entries.forEach((d, i) => {
      if (!d || !d.h || !d.e) return;
      const a = d.m || communityToAldc(d.h);
      entries.push({ id: "dal" + i, a, dal: d.h, e: d.e, p: normPos(d.p), src: "DAL", f: 0, rec: d });
      n++;
    });
    return n;
  }
  const dalCount = addDal();

  // Extra sources loaded only when present (window.APATANI_EXTRA: [{id, label, penalty, entries:[{a,e,p}]}]),
  // e.g. data used locally while permission to publish it is sought. They rank below Tanw Aguñ and DAL
  // and are used only when those have nothing (see best() and ap()).
  function addExtra() {
    const X = root.APATANI_EXTRA;
    if (!Array.isArray(X)) return 0;
    let n = 0;
    X.forEach((srcDef) => (srcDef.entries || []).forEach((d, i) => {
      if (!d || !d.a || !d.e) return;
      entries.push({ id: srcDef.id + ":" + i, a: d.a, e: d.e, p: normPos(d.p), src: srcDef.id, f: 0, rec: d, extra: srcDef });
      n++;
    }));
    return n;
  }
  const extraCount = addExtra();

  // ------------------------------------------------------------------ English index
  const BAD_SENSE = /\b(variety|kind|type|species|sort|breed|genus|clan) of\b|\bterm of (address|reference)\b|\bname of\b|\bmythical\b|\britual\b|\bdeity\b|\bsacrific/;
  const EN = new Map();

  function addKey(key, rec) {
    if (!key) return;
    let list = EN.get(key);
    if (!list) EN.set(key, (list = []));
    list.push(rec);
  }

  function splitSenses(gloss) {
    return String(gloss || "").split(/\s*[;|]\s*/).map((s) => s.trim()).filter(Boolean);
  }

  function cleanSense(s) {
    const qual = /\(|\besp\.|,\s*(of|for|as|in|by|with|esp)\b/.test(s);
    let t = s.toLowerCase().replace(/\([^)]*\)/g, " ").replace(/\[[^\]]*\]/g, " ");
    t = t.replace(/,.*$/, "").replace(/\s+/g, " ").trim();
    t = t.replace(/^(to|a|an|the)\s+/, "").replace(/^(be|become)\s+(?=[a-z]+$)/, "");
    t = t.replace(/[.!?:"']+$/g, "").trim();
    return { t, qual };
  }

  // Words that never head a sense ("to be busy at" is about "busy", "hope for something" about "hope").
  const NOT_HEAD = new Set("a an the of in on at to for from with by as or and about into onto upon over under through after before around against towards toward some any one's oneself someone somebody something sth sb his her its their it be being become get very not no".split(" "));
  const OBJ = /\s+(?:someone|somebody|something|sth|sb|oneself|one's self|one|it)\b(?:\s+(?:or|and)\s+(?:someone|somebody|something|sth|sb))?/g;

  // What may follow the word in a long gloss without narrowing its meaning:
  // "expect to get something", "accomplish a task", "shift from one place to another".
  const LIGHT = new Set("get do doing done go come make have take give keep put away up down out off back else another other etc thing things work task job matter person people place way time anything everything opponent enemy".split(" "));
  const generic = (rest) => rest.every((w) => NOT_HEAD.has(w) || LIGHT.has(w) || /ly$/.test(w));

  /** "bother/worry about someone" -> ["bother about someone", "worry about someone"]; "achieve or complete something" likewise. */
  function alternatives(t) {
    const m = t.match(/\b([a-z]+)\/([a-z]+)(?:\/([a-z]+))?\b/) || t.match(/^([a-z]+) or ([a-z]+)\b()/);
    if (!m || m[1] === m[2]) return [t]; // "turn or turn oneself over" is one meaning, not two
    return [m[1], m[2], m[3]].filter(Boolean).map((w) => t.replace(m[0], w));
  }

  entries.forEach((e) => {
    const senses = splitSenses(e.e);
    senses.forEach((raw, k) => {
      const { t: t0, qual } = cleanSense(raw);
      if (!t0) return;
      const bad = BAD_SENSE.test(raw.toLowerCase());
      let base = 10 - Math.min(k, 6) * 1.2 - (qual ? 2.5 : 0) - (bad ? 6 : 0) - (senses.length > 6 ? 1 : 0);
      if (e.src === "DAL") base -= 1.5;
      if (e.extra) base -= e.extra.penalty || 4;
      // keys found only by the rules below (split alternatives, long glosses) never make a suffix
      // ("-ka" test/check) the answer for a whole word
      const sfx = /^-|-$/.test(e.a);
      const alts = sfx ? [t0] : alternatives(t0);
      const extra = alts.length > 1 ? (/\//.test(t0) ? 0.5 : 1.5) : 0;
      alts.forEach((t) => {
        const words = t.split(" ");
        if (words.length <= 4) addKey(t, { e, s: base - extra - (words.length - 1) * 1.5, sense: raw, exact: true });
        // also reachable from the head word of a short phrase ("cooked rice" -> rice),
        // but not when the phrase means its absence ("free from worry" is not "worry")
        if (words.length >= 2 && words.length <= 3 && !/^(?:free from|free of|without|lack of|absence of|no|not|non|never)\b/.test(t)) {
          const head = e.p === "v" ? words[0] : words[words.length - 1];
          const rest = e.p === "v" ? words.slice(1) : words.slice(0, -1);
          // "grass in general" is not about "general"
          const prepHead = e.p !== "v" && /^(?:in|on|at|of|for|from|with|by|about|into|over|under|through|while|during)$/.test(words[words.length - 2]);
          if (head.length > 2 && !prepHead && (alts.length === 1 || (!NOT_HEAD.has(head) && generic(rest)))) addKey(head, { e, s: base - extra - 5, sense: raw, exact: false });
        }
        // Longer verb and adjective glosses: "expect to get something" -> expect, "be busy at" -> busy,
        // "hope for something" -> "hope for". Weaker than a gloss that is the word itself.
        if (!sfx && (e.p === "v" || e.p === "adj")) {
          const w2 = t.replace(/^(?:be|become|being)\s+/, "").split(" ");
          const lead = w2[0];
          if (lead && lead.length > 2 && !NOT_HEAD.has(lead) && (w2.length >= 4 || w2.length !== words.length) && w2.length <= 7 && generic(w2.slice(1)))
            addKey(lead, { e, s: base - extra - 6 - Math.max(0, w2.length - 3) * 0.5, sense: raw, exact: false });
          const bare = t.replace(OBJ, "").trim();
          if (bare !== t && bare.split(" ").length >= 2 && bare.split(" ").length <= 3) addKey(bare, { e, s: base - extra - 2.5, sense: raw, exact: true });
        }
      });
    });
  });

  // Curated choices for very common words where automatic ranking is unreliable.
  // Each is an attested Tanw Aguñ headword whose use for this sense is confirmed by
  // DAL or Post & Kanno example sentences (spelling there in brackets).
  const PREFER = {
    "come|v": "áa",          // DAL: Mo amane 'he didn't come'; TA: áato, áakuñto
    "arrive|v": "áa",
    "go|v": "iñ",            // DAL: Ngo Ziro ho indu
    "eat|v": "dw",           // DAL: apin diidu
    "give|v": "bi",          // DAL: ngiimi bipe
    "see|v": "ka",           // DAL: kapa, kakinto
    "look|v": "ka",
    "speak|v": "lu", "say|v": "lu", "talk|v": "lu", // DAL: Mo lune 'he spoke'
    "do|v": "mw",            // DAL: No nii miidu?
    "sit|v": "dùu", "live|v": "dùu", "stay|v": "dùu", // DAL: Mo lemba ho dudu; Tara ... dukindo
    "sleep|v": "imi",        // DAL: Ngo imitalyi
    "read|v": "puri", "study|v": "puri", // DAL: Nii kheta mi no puridu?
    "write|v": "ke",         // DAL: Taki sii kebiinenii
    "know|v": "ciñ",
    "buy|v": "rww",          // DAL: riichi
    "drink|v": "tañ",
    "water|n": "yasi",
    "rice|n": "apiñ", "food|n": "apiñ", "meal|n": "apiñ", // DAL: apin diidu 'eat (a meal)'
    "good|adj": "aya", "fine|adj": "aya", "well|adj": "aya", // DAL: No ayasiido lo?
    "big|adj": "káhè", "large|adj": "káhè",
    "money|n": "twko",
    "house|n": "ude", "home|n": "ude",
    "child|n": "hime", "kid|n": "hime", // DAL: Hime atan 'children'
    "son|n": "oho", "brother|n": "baró", "mouth|n": "aguñ", "friend|n": "ajiñ", "dog|n": "akì",
    "mother|n": "anẁ", "father|n": "abba",   // TA terms of reference (ama/ane are terms of address)
    "woman|n": "zimw", "girl|n": "zimw",  // DAL nyimii 'female human individual; girl; woman' (TA zimuñ = young woman)
    "boy|n": "hime",         // DAL: hime 'kid; child (normally boy)'
    "name|n": "armyañ",
    "book|n": "xeta'"
  };

  const PREFER_BONUS = 25;

  /** Roots that speakers use for this English word in the dictionaries' own sentences (js/data/attest.js). */
  function attested(key) {
    const v = root.APATANI_ATTEST && root.APATANI_ATTEST[key];
    return v ? new Map(v.split(",").map((x) => { const i = x.lastIndexOf(":"); return [x.slice(0, i), +x.slice(i + 1)]; })) : null;
  }

  function posOk(want, have) {
    if (!want) return 0;
    if (want === have) return 4;
    if (want === "adj" && have === "v") return 0;   // Apatani adjectives behave like stative verbs
    if (want === "adv" && have === "adj") return 0;
    return -3;
  }

  /**
   * Ranked Apatani candidates for an English lemma. pos: "n" | "v" | "adj" | "adv" | null.
   * ctx (optional, from ApataniContext.enContext) lets the rest of the sentence move a sense up:
   * "wash" + "clothes" prefers the entry glossed "to wash, esp. clothing".
   */
  function en(lemma, pos, ctx) {
    const key = String(lemma || "").toLowerCase().trim();
    const list = EN.get(key) || [];
    const pref = PREFER[key + "|" + pos];
    const X = ctx && root.ApataniContext;
    let fits = false; // the rest of the sentence speaks for one of the meanings
    const out = list.map((r) => {
      let score = r.s + posOk(pos, r.e.p) + Math.log2(1 + (r.e.f || 0)) * 0.6 + (r.e.au ? 0.3 : 0);
      if (pref && r.e.a === pref) score += PREFER_BONUS + (r.e.src === "TA" ? 1 : 0);
      const b = X ? X.enBonus(key, r, ctx) : null;
      if (b && b.bonus) fits = true;
      return { a: r.e.a, entry: r.e, sense: r.sense, base: score, score: score + (b ? b.bonus : 0), ctxWhy: b ? b.why : null, picked: !!(b && b.picked), exact: r.exact, src: r.e.src };
    });
    // what speakers use for this word in general, unless the rest of the sentence points somewhere
    const seenIn = fits ? null : attested(key);
    if (seenIn) out.forEach((c) => { if (!c.entry.extra) { const n = seenIn.get(loose(c.a)) || 0; c.base += n; c.score += n; } });
    // a curated form that only exists as a sub-sense still wins
    if (pref && !out.some((c) => c.a === pref && c.src === "TA")) {
      const e = entries.find((x) => x.a === pref && x.src === "TA");
      if (e) out.push({ a: e.a, entry: e, sense: e.e, base: PREFER_BONUS + 20, score: PREFER_BONUS + 20, exact: true, src: "TA" });
    }
    out.sort((x, y) => y.score - x.score);
    if (X && out.length > 1) {
      const plain = out.reduce((m, c) => (c.base > m.base ? c : m), out[0]);
      if (plain.a !== out[0].a && out[0].ctxWhy) out[0].ctxChanged = plain.a;
    }
    const seen = new Set();
    return out.filter((c) => (seen.has(c.a) ? false : seen.add(c.a)));
  }

  function best(lemma, pos, ctx) {
    const all = en(lemma, pos, ctx);
    if (all[0] && all[0].picked) return all[0]; // the reader chose it for a sentence like this one
    // the two dictionaries first; extra sources only when they have nothing usable
    const main = all.filter((c) => !c.entry.extra);
    return pick(main, pos) || (main.length === all.length ? null : pick(all.filter((c) => c.entry.extra), pos));
  }
  function pick(c, pos) {
    if (!c.length) return null;
    const top = c[0];
    if (top.score < 2) return null; // only weak, qualified matches
    if (pos && top.entry.p !== pos && !(pos === "adj" && top.entry.p === "v") && !(pos === "adv" && top.entry.p === "adj")) {
      // wrong part of speech: accept only if nothing better exists and the match is exact
      if (!top.exact) return null;
    }
    return top;
  }

  // ------------------------------------------------------------------ Apatani index
  const AP_EXACT = new Map();
  const AP_LOOSE = new Map();
  function addAp(map, key, e) {
    if (!key) return;
    let l = map.get(key);
    if (!l) map.set(key, (l = []));
    l.push(e);
  }
  entries.forEach((e) => {
    addAp(AP_EXACT, toneKey(e.a), e);
    addAp(AP_LOOSE, loose(e.a), e);
    if (e.dal) addAp(AP_LOOSE, loose(e.dal), e);
    (e.rec && e.rec.var || []).forEach((v) => addAp(AP_LOOSE, loose(v), e));
  });

  /** Entries for an Apatani word in any spelling; exact (tone-insensitive) matches first. */
  function ap(word) {
    const ex = AP_EXACT.get(toneKey(word)) || [];
    const lo = AP_LOOSE.get(loose(word)) || [];
    const seen = new Set();
    const all = ex.concat(lo).filter((e) => (seen.has(e.id) ? false : seen.add(e.id)));
    return all.filter((e) => !e.extra).concat(all.filter((e) => e.extra)); // extra sources last
  }

  function hasAp(word) { return AP_LOOSE.has(loose(word)); }

  /** Short English gloss for display: first sense, cleaned. */
  function shortGloss(e, depth) {
    const xref = String(e.e || "").match(/^\s*(?:var\.|see|syn\.|cf\.)\s*_?([^\s;,.]+)/i);
    if (xref && (depth || 0) < 2) {
      const t = (AP_EXACT.get(toneKey(xref[1])) || AP_LOOSE.get(loose(xref[1])) || []).find((x) => x !== e);
      if (t) return shortGloss(t, (depth || 0) + 1);
    }
    const s = splitSenses(e.e)[0] || e.e;
    return s.replace(/\([^)]*\)/g, "").replace(/\b(?:var|syn|see|cf)\.\s*\S+/gi, "").replace(/\s+/g, " ").trim();
  }

  // Where the first dictionary sense is not the everyday meaning of the word on its own.
  const GLOSS_PREF = { zimw: "woman", "zimw-zimw": "women", apiñ: "rice", apin: "rice", "alo kamyañ": "every day", "alo kamyan": "every day" };
  /** The meaning of an entry as one short phrase, for use inside a sentence. Also the key of js/data/hi_gloss.js. */
  function glossOf(e) {
    const pref = GLOSS_PREF[toneKey(e.a || "")];
    if (pref) return pref;
    let g = shortGloss(e).toLowerCase();
    g = g.replace(/^to /, "").replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();
    // drop qualifiers: "tail, of any animal" -> "tail", "wash, esp. clothing" -> "wash"
    return g.replace(/,\s*(?:esp\.?|especially|usually|of|as of|as with|as in|as|for|in|on|with|by|from)\b.*$/, "").trim();
  }

  /** Did-you-mean suggestions for an English word nobody indexed. */
  function suggestEn(word, n) {
    const w = String(word || "").toLowerCase();
    if (w.length < 3) return [];
    const out = [];
    for (const [k, list] of EN) {
      if (k.length < 3 || !list.length) continue;
      if (k.startsWith(w.slice(0, Math.max(3, w.length - 2))) || w.startsWith(k.slice(0, Math.max(3, k.length - 1)))) {
        const top = list.slice().sort((x, y) => y.s - x.s)[0];
        out.push({ en: k, a: top.e.a });
      }
      if (out.length >= (n || 4)) break;
    }
    return out;
  }

  root.ApataniLex = {
    entries, dalCount, extraCount, toneKey, loose, communityToAldc, en, best, ap, hasAp, shortGloss, glossOf, GLOSS_PREF, suggestEn, PREFER,
    stats: () => ({ ta: TA.length, dal: dalCount, extra: extraCount, englishKeys: EN.size }),
    enKeys: () => Array.from(EN.keys()),
    apKeys: () => Array.from(AP_LOOSE.keys())
  };
})(typeof window !== "undefined" ? window : globalThis);
