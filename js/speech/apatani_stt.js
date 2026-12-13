/*
 * Apatani speech-to-text — a "pick-list" recogniser.
 *
 * No speech-recognition model has ever been trained on Apatani. This module uses a multilingual
 * phone recogniser (wav2vec2 XLSR-53 fine-tuned on eSpeak phones, distilled; air-air/xlsr-53-espeak-
 * student-ONNX, Apache-2.0, ≈77 MB, runs on this device) to hear a sequence of phones, then ranks
 * dictionary words and known sentences by phonetic distance to what it heard.
 *
 * Measured on 300 native-speaker dictionary recordings (one word each, 3,500 candidate words):
 * the right word is first 43.7% of the time and in the top five 72.7% of the time. Sentence
 * matching only finds sentences that are already in the phrasebook or the dictionaries' examples.
 * Treat results as suggestions for the person to pick from, not as a transcript.
 */
(function (root) {
  "use strict";
  const MODEL = "air-air/xlsr-53-espeak-student-ONNX";
  const VOCAB = ["<pad>", "<s>", "</s>", "<unk>", "n", "s", "t", "ə", "l", "a", "i", "k", "d", "m", "ɛ", "ɾ", "e", "ɪ", "p", "o", "ɐ", "z", "ð", "f", "j", "v", "b", "ɹ", "ʁ", "ʊ", "iː", "r", "w", "ʌ", "u", "ɡ", "æ", "aɪ", "ʃ", "h", "ɔ", "ɑː", "ŋ", "ɚ", "eɪ", "β", "uː", "y", "ɑ̃", "oʊ", "ᵻ", "eː", "θ", "aʊ", "ts", "oː", "ɔ̃", "ɣ", "ɜ", "ɑ", "dʒ", "əl", "x", "ɜː", "ç", "ʒ", "tʃ", "ɔː", "ɑːɹ", "ɛ̃", "ʎ", "ɔːɹ", "ʋ", "aː", "ɕ", "œ", "ø", "oːɹ", "ɲ", "yː", "ʔ", "iə", "i5", "s.", "tɕ", "??", "nʲ", "ɛː", "œ̃", "ɭ", "ɔø", "ʑ", "tʲ", "ɨ", "ɛɹ", "ts.", "rʲ", "ɪɹ", "ɭʲ", "i.5", "ɔɪ", "q", "sʲ", "u5", "ʊɹ", "iɜ", "a5", "iɛ5", "øː", "ʕ", "ja", "əɜ", "th", "ɑ5", "oɪ", "dʲ", "ə5", "tɕh", "ts.h", "mʲ", "ɯ", "dʑ", "vʲ", "e̞", "tʃʲ", "ei5", "o5", "onɡ5", "ɑu5", "iɑ5", "ai5", "aɪɚ", "kh", "ə1", "ʐ", "i2", "ʉ", "ħ", "t[", "aɪə", "ʲ", "ju", "ə2", "u2", "oɜ", "pː", "iɛɜ", "ou5", "y5", "uɜ", "tː", "uo5", "d[", "uoɜ", "tsh", "ɑɜ", "ɵ", "i̪5", "uei5", "ɟ", "aɜ", "ɑɨ", "i.ɜ", "eʊ", "o2", "ɐ̃", "ä", "pʲ", "kʲ", "n̩", "ɒ", "ph", "ɑu2", "uɨ", "əɪ", "ɫ", "ɬ", "yɜ", "bʲ", "ɑ2", "s̪", "aiɜ", "χ", "ɐ̃ʊ̃", "1", "ə4", "yæɜ", "a2", "ɨː", "t̪", "iouɜ", "ũ", "onɡɜ", "aɨ", "iɛ2", "ɔɨ", "ɑuɜ", "o̞", "ei2", "iou2", "c", "kː", "y2", "ɖ", "oe", "dˤ", "yɛɜ", "əʊ", "S", "ɡʲ", "onɡ2", "u\"", "eiɜ", "ʈ", "ɯᵝ", "iou5", "dZ", "r̝̊", "i.2", "tS", "s^", "ʝ", "yə5", "iɑɜ", "uə5", "pf", "ɨu", "iɑ2", "ou2", "ər2", "fʲ", "ai2", "r̝", "uəɜ", "ɳ", "əɨ", "ua5", "uɪ", "ɽ", "bː", "yu5", "uo2", "yɛ5", "l̩", "ɻ", "ərɜ", "ʂ", "i̪2", "ouɜ", "uaɜ", "a.", "a.ː", "yæ5", "dː", "r̩", "ee", "ɪu", "ər5", "i̪ɜ", "æi", "u:", "i.ː", "t^", "o1", "ɪ^", "ai", "ueiɜ", "æː", "ɛɪ", "eə", "i.", "ɴ", "ie", "ua2", "ɑ1", "o4", "tʃː", "o:", "ɑ:", "u1", "N", "i̪1", "au", "yæ2", "u.", "qː", "yəɜ", "y:", "kʰ", "tʃʰ", "iʊ", "sx", "õ", "uo", "tʰ", "uai5", "bʰ", "u.ː", "uə2", "ʊə", "d^", "s̪ː", "yiɜ", "dʰ", "r.", "oe:", "i1", "ɟː", "yu2", "nʲʲ", "i̪4", "uei2", "tsʲ", "ɸ", "ĩ", "ɑ4", "t̪ː", "eɑ", "u4", "e:", "tsː", "ʈʰ", "ɡʰ", "ɯɯ", "dʒʲ", "ʂʲ", "X", "ɵː", "uaiɜ", "tɕʲ", "ã", "t^ː", "ẽː", "yɛ2", "cː", "i.1", "ɛʊ", "dˤdˤ", "dʒː", "i4", "ɡː", "yi", "ɕʲ", "ɟʰ", "pʰ", "dʑʲ", "yuɜ", "ua1", "ua4", "æiː", "ɐɐ", "ui", "iou1", "ʊː", "a1", "iou4", "cʰ", "iɛ1", "yə2", "ɖʰ", "ẽ", "ʒʲ", "ää", "ər4", "iːː", "ɪː", "iɑ1", "ər1", "œː", "øi", "ɪuː", "cʰcʰ", "əː1", "iː1", "ũ", "kʰː", "o̞o̞", "xʲ", "ou1", "iɛ4", "e̞e̞", "y1", "dzː", "dʲʲ", "dʰː", "ɯᵝɯᵝ", "lː", "uo1", "i.4", "i:", "yɛ5ʲ", "a4"];

  // ---------- phone normalisation (ported from the evaluation script) ----------
  function coarse(tokens) {
    const out = [];
    for (let t of tokens) {
      t = t.normalize("NFD").replace(/[\u0300\u0301\u0302\u030c\u0304ˈˌ]/g, "").replace(/ː/g, "");
      t = t.replace(/[ɛ]/g, "e").replace(/[ɔ]/g, "o").replace(/[ɐæɑ]/g, "a").replace(/[ɪ]/g, "i").replace(/[ʊ]/g, "u").replace(/[ɯʉ]/g, "ɨ").replace(/[ɜɘ]/g, "ə")
        .replace(/ɾ|ɹ|ʁ|r/g, "r").replace(/tʃ|tɕ|c/g, "c").replace(/dʒ|dʑ|ɟ/g, "J").replace(/ɡ/g, "g").replace(/χ|x/g, "x").replace(/ʔ/g, "").replace(/\u0303/g, "~").replace(/ʰ/g, "");
      for (const ch of t) {
        if (ch === "~") { if (out.length) out[out.length - 1] += "~"; continue; }
        if (ch.trim()) out.push(ch === "J" ? "ɟ" : ch);
      }
    }
    return out.filter((p, i) => p !== out[i - 1]);
  }
  function ipaTokens(ipa) {
    const parts = [...String(ipa || "").normalize("NFD").replace(/[ˀ\s.\-?!,;:"“”()']/g, "")].reduce((a, c) => {
      if (/[\u0300-\u036f]/.test(c) && a.length) a[a.length - 1] += c; else a.push(c);
      return a;
    }, []);
    return coarse(parts);
  }
  const V = new Set(["a", "e", "i", "o", "u", "ɨ", "ə"]);
  function sub(a, b) {
    if (a === b) return 0;
    const A = a.replace("~", ""), B = b.replace("~", "");
    if (A === B) return 0.3;
    const va = V.has(A), vb = V.has(B);
    if (va && vb) { const close = { "ɨ": "iuə", "ə": "eaɨo", i: "eɨ", u: "oɨ", e: "iə", o: "uə", a: "ə" }; return (close[A] || "").includes(B) ? 0.5 : 0.8; }
    if (va !== vb) return 1;
    const grp = ["pb", "td", "kg", "cɟ", "szʃʒ", "mnŋɲ", "lr", "xh", "jɲ"];
    return grp.some((g) => g.includes(A) && g.includes(B)) ? 0.5 : 1;
  }
  function dist(x, y) {
    const n = x.length, m = y.length;
    let prev = new Float32Array(m + 1), cur = new Float32Array(m + 1);
    for (let j = 0; j <= m; j++) prev[j] = j;
    for (let i = 1; i <= n; i++) {
      cur[0] = i;
      for (let j = 1; j <= m; j++) cur[j] = Math.min(prev[j] + 0.8, cur[j - 1] + 0.8, prev[j - 1] + sub(x[i - 1], y[j - 1]));
      [prev, cur] = [cur, prev];
    }
    return prev[m] / Math.max(n, m, 1);
  }

  // ---------- candidates ----------
  let WORDS = null, SENTS = null;
  function wordCands() {
    if (WORDS) return WORDS;
    const seen = new Set();
    WORDS = [];
    (root.APATANI_LEXICON || []).forEach((e) => {
      const k = e.a.normalize("NFC");
      if (!e.i || seen.has(k)) return;
      seen.add(k);
      WORDS.push({ a: e.a, en: (root.ApataniLex ? root.ApataniLex.shortGloss({ e: e.e }) : e.e), au: e.au, t: ipaTokens(e.i) });
    });
    return WORDS;
  }
  function sentCands() {
    if (SENTS) return SENTS;
    const O = root.ApataniOrthography, L = root.ApataniLex, G = root.APATANI_GRAMMAR || {};
    const seen = new Set();
    SENTS = [];
    const add = (ap, en, src) => {
      if (!ap || ap.length > 90) return;
      const key = ap.toLowerCase().replace(/[.!?,\s]/g, "");
      if (seen.has(key)) return;
      seen.add(key);
      const t = ipaTokens(O ? O.toIPA(ap) : ap);
      if (t.length >= 4) SENTS.push({ ap, en, src, t });
    };
    (G.phrasebook || []).forEach((p) => add(p.aldc, p.en, "phrasebook"));
    (G.attested || []).forEach((s) => add(L && L.communityToAldc ? L.communityToAldc(s.ap) : s.ap, s.en, "DAL / Post & Kanno"));
    (root.APATANI_LEXICON || []).forEach((e) => (e.x || []).forEach(([ap, en]) => add(ap, en, "Tanw Aguñ")));
    const D = root.APATANI_DAL;
    if (D && D.examples) D.examples.forEach((x) => { if (!/^A:/.test(x.ap)) add(x.m, x.en, "DAL"); });
    return SENTS;
  }

  // ---------- model ----------
  let loading = null;
  function load(onProgress) {
    if (!loading) {
      loading = (async () => {
        const T = await root.ApataniML.load();
        const cb = root.ApataniML.progressAdapter(onProgress);
        const processor = await T.AutoProcessor.from_pretrained(MODEL, { progress_callback: cb });
        const model = await T.AutoModelForCTC.from_pretrained(MODEL, { dtype: "q4", progress_callback: cb });
        return { processor, model };
      })();
      loading.catch(() => { loading = null; });
    }
    return loading;
  }

  async function phones(audio16k, onProgress) {
    const { processor, model } = await load(onProgress);
    const { logits } = await model(await processor(audio16k));
    const [, T, Vn] = logits.dims;
    const d = logits.data;
    const ids = [];
    for (let t = 0; t < T; t++) {
      let bi = 0, bv = -Infinity;
      for (let v = 0; v < Vn; v++) { const x = d[t * Vn + v]; if (x > bv) { bv = x; bi = v; } }
      ids.push(bi);
    }
    const col = [];
    let prev = -1;
    for (const id of ids) { if (id !== prev) col.push(id); prev = id; }
    return col.filter((i) => i > 3).map((i) => VOCAB[i] || "");
  }

  /** recognize(audio16k) → { heard, words: top 8, sentences: top 5 } */
  async function recognize(audio16k, onProgress) {
    const ph = await phones(audio16k, onProgress);
    const hyp = coarse(ph);
    if (!hyp.length) return { heard: "", words: [], sentences: [] };
    const rank = (list, n) => list.map((c) => ({ c, d: dist(hyp, c.t) })).sort((a, b) => a.d - b.d).slice(0, n)
      .map((x) => Object.assign({}, x.c, { t: undefined, score: Math.max(0, 1 - x.d) }));
    const words = hyp.length <= 14 ? rank(wordCands(), 8) : [];
    const sentences = hyp.length >= 5 ? rank(sentCands(), 5) : [];
    return { heard: ph.join(""), words, sentences };
  }

  root.ApataniSTT = { MODEL, load, recognize, isLoaded: () => !!loading, _test: { coarse, ipaTokens, dist, wordCands, sentCands } };
})(typeof window !== "undefined" ? window : globalThis);
