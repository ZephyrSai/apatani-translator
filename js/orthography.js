// Apatani Orthography Converter (ALDC Standard <-> Everyday Romanization) & Phonological G2P / IPA Engine
window.ApataniOrthography = (function () {
  "use strict";

  // Build quick IPA lookup from verified lexicon
  const ipaMap = new Map();
  let mapReady = false;

  function ensureMap() {
    if (mapReady || !window.APATANI_LEXICON) return;
    for (const entry of window.APATANI_LEXICON) {
      if (entry.a && entry.i) {
        const k = entry.a.toLowerCase();
        if (!ipaMap.has(k)) ipaMap.set(k, entry.i);
      }
    }
    if (window.APATANI_GRAMMAR && window.APATANI_GRAMMAR.phrasebook) {
      for (const p of window.APATANI_GRAMMAR.phrasebook) {
        if (p.aldc && p.ipa) {
          ipaMap.set(p.aldc.replace(/[.!?]+$/g, "").toLowerCase(), p.ipa);
        }
      }
    }
    mapReady = true;
  }

  function stripToneMarks(str) {
    let out = "";
    for (const ch of str) {
      if (ch === "ñ" || ch === "Ñ") {
        out += ch;
      } else {
        out += ch.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      }
    }
    return out;
  }

  const PROPER_NOUN_SKIP = new Set([
    "ziro", "itanagar", "india", "assam", "delhi", "mumbai", "arunachal",
    "taro", "kago", "tage", "hage", "padi", "habung", "bamin", "michi", "hong", "hija", "hari", "bulla", "dutta"
  ]);

  // Convert Standard ALDC (Tanw Aguñ) -> Everyday Community Spelling (Tanii)
  function aldcToEveryday(text) {
    if (!text) return "";
    return text
      .split(/(\s+|[.,!?;:"()]+)/)
      .map((tok) => {
        if (!tok || /^[\s.,!?;:"()]+$/.test(tok)) return tok;
        if (PROPER_NOUN_SKIP.has(tok.toLowerCase())) return tok;
        return convertTokenToEveryday(tok);
      })
      .join("");
  }

  function convertTokenToEveryday(text) {
    const noTone = stripToneMarks(text);
    const rules = [
      ["ww", "ii"],
      ["vv", "ee"],
      ["w", "ii"],
      ["v", "e"],
      ["q", "ng"],
      ["z", "ny"],
      ["f", "ly"],
      ["x", "kh"],
      ["c", "ch"],
      ["ñ", "n"],
      ["’", ""],
      ["'", ""]
    ];
    let res = "";
    let i = 0;
    while (i < noTone.length) {
      let matched = false;
      for (const [k, v] of rules) {
        if (noTone.slice(i, i + k.length).toLowerCase() === k) {
          const first = noTone[i];
          if (first === first.toUpperCase() && first !== first.toLowerCase() && v.length > 0) {
            res += v[0].toUpperCase() + v.slice(1);
          } else {
            res += v;
          }
          i += k.length;
          matched = true;
          break;
        }
      }
      if (!matched) {
        res += noTone[i];
        i += 1;
      }
    }
    return res;
  }

  // Convert Everyday Community Spelling -> Approximate ALDC Standard
  function everydayToAldc(text) {
    if (!text) return "";
    const rules = [
      ["ng", "q"],
      ["ny", "z"],
      ["ly", "f"],
      ["kh", "x"],
      ["ch", "c"],
      ["ii", "w"]
    ];
    let res = "";
    let i = 0;
    while (i < text.length) {
      let matched = false;
      for (const [k, v] of rules) {
        if (text.slice(i, i + k.length).toLowerCase() === k) {
          const first = text[i];
          if (first === first.toUpperCase() && first !== first.toLowerCase()) {
            res += v.toUpperCase();
          } else {
            res += v;
          }
          i += k.length;
          matched = true;
          break;
        }
      }
      if (!matched) {
        res += text[i];
        i += 1;
      }
    }
    return res;
  }

  // G2P: Convert single ALDC word to IPA
  function wordToIPA(word) {
    ensureMap();
    const clean = word.trim();
    if (!clean) return "";
    if (PROPER_NOUN_SKIP.has(clean.toLowerCase())) return clean.toLowerCase();
    const exact = ipaMap.get(clean.toLowerCase());
    if (exact) return exact;

    // Rule-based ALDC -> IPA transcription
    let out = "";
    const s = clean.toLowerCase();
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === "w") out += "ɨ";
      else if (ch === "v") out += "ə";
      else if (ch === "q") out += "ŋ";
      else if (ch === "z") out += "ɲ";
      else if (ch === "f") out += "ʎ";
      else if (ch === "j") out += "ɉ";
      else if (ch === "y") out += "j";
      else if (ch === "'" || ch === "’") out += "ʔ";
      else if (ch === "ñ") {
        // Combine nasal tilde onto previous vowel
        if (out.length > 0) {
          out += "\u0303";
        } else {
          out += "ŋ";
        }
      } else {
        out += ch;
      }
    }
    return out.normalize("NFC");
  }

  function toIPA(text) {
    ensureMap();
    if (!text) return "";
    const fullExact = ipaMap.get(text.replace(/[.!?]+$/g, "").trim().toLowerCase());
    if (fullExact) return fullExact;
    return text
      .split(/(\s+|[.,!?;:"()]+)/)
      .map((tok) => {
        if (!tok || /^[\s.,!?;:"()]+$/.test(tok)) return tok;
        return tok.split("-").map(wordToIPA).join("-");
      })
      .join("")
      .trim();
  }

  // Tone & vowel decomposition for Phonetic TTS Synthesizer
  const TONE_MAP = {
    "á": { base: "a", tone: "rising" }, "à": { base: "a", tone: "falling" },
    "é": { base: "e", tone: "rising" }, "è": { base: "e", tone: "falling" },
    "í": { base: "i", tone: "rising" }, "ì": { base: "i", tone: "falling" },
    "ó": { base: "o", tone: "rising" }, "ò": { base: "o", tone: "falling" },
    "ú": { base: "u", tone: "rising" }, "ù": { base: "u", tone: "falling" },
    "ã": { base: "a", tone: "level", nasal: true },
    "ẽ": { base: "e", tone: "level", nasal: true },
    "ĩ": { base: "i", tone: "level", nasal: true },
    "õ": { base: "o", tone: "level", nasal: true },
    "ũ": { base: "u", tone: "level", nasal: true }
  };

  const VOWEL_CHARS = new Set(["a", "e", "i", "o", "u", "w", "v", "ɨ", "ə"]);

  function decomposeChar(ch) {
    const low = ch.toLowerCase();
    if (TONE_MAP[low]) return TONE_MAP[low];
    // Handle NFD combining acute (\u0301), grave (\u0300), tilde (\u0303)
    const nfd = low.normalize("NFD");
    const base = nfd[0];
    let tone = "level";
    let nasal = false;
    for (let i = 1; i < nfd.length; i++) {
      if (nfd[i] === "\u0301") tone = "rising";
      else if (nfd[i] === "\u0300") tone = "falling";
      else if (nfd[i] === "\u0303") nasal = true;
    }
    return { base, tone, nasal };
  }

  // Parse ALDC string into phoneme tokens for Web Audio TTS
  function parsePhonemes(aldcText) {
    const words = aldcText
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    const parsedWords = [];
    for (const rawWord of words) {
      const punctMatch = rawWord.match(/([.,!?;:]+)$/);
      const punct = punctMatch ? punctMatch[1] : "";
      const core = punct ? rawWord.slice(0, -punct.length) : rawWord;
      const phonemes = [];
      const chars = Array.from(core);

      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        if (ch === "-") {
          phonemes.push({ type: "pause", dur: 0.035 });
          continue;
        }
        if (ch === "'" || ch === "’") {
          phonemes.push({ type: "glottal", symbol: "ʔ", dur: 0.055 });
          continue;
        }
        const info = decomposeChar(ch);
        if (info.base === "ñ") {
          // Nasalize previous vowel if present
          for (let j = phonemes.length - 1; j >= 0; j--) {
            if (phonemes[j].type === "vowel") {
              phonemes[j].nasal = true;
              phonemes[j].dur = Math.max(phonemes[j].dur, 0.145);
              break;
            }
          }
          continue;
        }

        if (VOWEL_CHARS.has(info.base)) {
          // Check geminate/long vowel
          let isLong = false;
          let tone = info.tone;
          let nasal = info.nasal || false;
          if (i + 1 < chars.length) {
            const nextInfo = decomposeChar(chars[i + 1]);
            if (nextInfo.base === info.base) {
              isLong = true;
              if (nextInfo.tone !== "level") tone = nextInfo.tone;
              if (nextInfo.nasal) nasal = true;
              i += 1;
            }
          }
          phonemes.push({
            type: "vowel",
            symbol: info.base,
            tone,
            nasal,
            long: isLong,
            dur: isLong ? 0.21 : 0.125
          });
        } else {
          // Consonant
          const c = info.base;
          let isGeminate = false;
          if (i + 1 < chars.length && decomposeChar(chars[i + 1]).base === c) {
            isGeminate = true;
            i += 1;
          }
          phonemes.push({
            type: "consonant",
            symbol: c,
            long: isGeminate,
            dur: isGeminate ? 0.13 : 0.075
          });
        }
      }

      parsedWords.push({ word: rawWord, phonemes, punct });
    }
    return parsedWords;
  }

  return {
    aldcToEveryday,
    everydayToAldc,
    toIPA,
    parsePhonemes
  };
})();
