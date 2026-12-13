// Apatani numerals and classifier compounds.
// Forms: Tanw Aguñ (TA) for 1–10, tens, 100, 300, 1000; DAL for the compounding pattern
// ("alyan hela ako" 'eleven', "nyikhan hela kone" 'twenty-one', "lannge… lankoahe" hundreds,
// "jarnye" 'two thousand'), respelled in ALDC letters. Classifier+numeral compounds per P&K / DAL.
(function (root) {
  "use strict";
  const G = root.APATANI_GRAMMAR;
  const U = G.numerals.units;               // ["", ako, azì, hiq, pwfe, yaqo, xw, kanu, pi'zi, koha]
  const TENS = G.numerals.tens;
  const HUNDREDS = { 1: "laqe", 2: "lañze", 3: "lañhiñ", 4: "lampe", 5: "lañqohe", 6: "lañxw", 7: "lañkanuhe", 8: "lampi'zi", 9: "lañkohahe" };
  const THOUSANDS = { 1: "jare", 2: "jarze", 3: "jarhiñ", 4: "jarpe", 5: "jarqohe", 6: "jarxw", 7: "jarkanuhe", 8: "jarpi'zi", 9: "jarkohahe" };
  const ROOTS = G.numerals.clfRoots;        // {1:"e", 2:"zi", 3:"hiñ", ...}

  /** Number (0–9999) as Apatani words, or null if out of range. */
  function toWords(n) {
    n = Number(n);
    if (!Number.isInteger(n) || n < 0 || n > 9999) return null;
    if (n === 0) return "zima";
    const th = Math.floor(n / 1000), hu = Math.floor((n % 1000) / 100), te = Math.floor((n % 100) / 10), un = n % 10;
    const parts = [];
    if (th) parts.push(THOUSANDS[th]);
    if (hu) parts.push(HUNDREDS[hu]);
    let low = "";
    if (te) low = TENS[te] + (un ? " hela " + (un === 1 ? "ako" : U[un]) : "");
    else if (un) low = U[un];
    if (low) parts.push(low);
    return parts.join(" hela ");
  }

  /** Classifier for an English noun lemma, if the grammar lists one. */
  function classifierFor(enLemma) {
    const w = String(enLemma || "").toLowerCase();
    return G.classifiers.find((c) => c.nouns.includes(w)) || null;
  }

  /** "two dogs" -> the numeral expression that follows the Apatani noun. */
  function countExpr(n, enLemma) {
    const c = classifierFor(enLemma);
    if (c && n >= 1 && n <= 10 && ROOTS[n]) {
      const clf = c.clf.replace(/'$/, "");
      if (n === 10) return { ap: clf + "fañ", clf: c.clf, src: "PK/DAL" };
      return { ap: clf + ROOTS[n], clf: c.clf, src: "PK/DAL" };
    }
    const w = toWords(n);
    return w ? { ap: w, clf: null, src: "TA/DAL" } : null;
  }

  const EN_NUM = {
    one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
    eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60,
    seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000
  };

  /** Parse an English number word or digits ("twenty five", "25"). */
  function parseEnglish(s) {
    s = String(s || "").toLowerCase().replace(/,/g, "").trim();
    if (/^\d+$/.test(s)) return parseInt(s, 10);
    const parts = s.split(/[\s-]+/).filter((p) => p && p !== "and");
    if (!parts.length) return null;
    let total = 0, cur = 0;
    for (const p of parts) {
      const v = EN_NUM[p];
      if (v == null) return null;
      if (v === 100) cur = (cur || 1) * 100;
      else if (v === 1000) { total += (cur || 1) * 1000; cur = 0; }
      else cur += v;
    }
    return total + cur;
  }

  // Apatani -> number (for the reverse direction). Accepts ALDC and DAL spellings via ApataniLex.loose.
  function parseApatani(words) {
    const L = root.ApataniLex;
    const key = (w) => (L ? L.loose(w) : w);
    const units = {};
    U.forEach((u, i) => { if (u) units[key(u)] = i; });
    Object.assign(units, { [key("kone")]: 1, [key("koq")]: 1, [key("akó")]: 1, [key("pwfi")]: 4, [key("koa")]: 9, [key("anye")]: 2, [key("azè")]: 2 });
    const tens = {};
    Object.entries(TENS).forEach(([k, v]) => { tens[key(v)] = +k * 10; });
    tens[key("alyan")] = 10; tens[key("nyikhan")] = 20;
    const hund = {}; Object.entries(HUNDREDS).forEach(([k, v]) => { hund[key(v)] = +k * 100; });
    const thou = {}; Object.entries(THOUSANDS).forEach(([k, v]) => { thou[key(v)] = +k * 1000; });
    thou[key("jar")] = 1000;
    let total = 0, used = 0;
    const toks = words.map(key);
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i], two = i + 1 < toks.length ? t + " " + toks[i + 1] : null;
      if (two && tens[two] != null) { total += tens[two]; i++; used += 2; continue; }
      if (t === key("hela")) { used++; continue; }
      if (thou[t] != null) { total += thou[t]; used++; continue; }
      if (hund[t] != null) { total += hund[t]; used++; continue; }
      if (tens[t] != null) { total += tens[t]; used++; continue; }
      if (units[t] != null) { total += units[t]; used++; continue; }
      break;
    }
    return used ? { value: total, used } : null;
  }

  root.ApataniNumbers = { toWords, countExpr, classifierFor, parseEnglish, parseApatani };
})(typeof window !== "undefined" ? window : globalThis);
