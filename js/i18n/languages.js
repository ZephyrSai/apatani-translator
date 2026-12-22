/*
 * Languages on the other side of the translator. Apatani is always one side.
 * direct: true  — English and Hindi have their own engines (js/core/en2ap.js, ap2en.js, hi2ap.js, ap2hi.js).
 * The rest go through English (X → English → Apatani, Apatani → English → X).
 *
 * bcp:   BCP-47 tag used for browser speech (speechSynthesis / SpeechRecognition).
 * opus:  Opus-MT ONNX models (Helsinki-NLP, Apache-2.0, converted by Xenova) for on-device
 *        translation through transformers.js. `mul` means the many-language model
 *        (opus-mt-mul-en / opus-mt-en-mul) with its target-language token; quality is basic.
 * whisper: language name Whisper expects, for the offline speech-recognition fallback.
 */
(function (root) {
  "use strict";
  const O = (toEn, fromEn, tok) => ({ toEn, fromEn, tok });
  const MUL = (tok) => O("Xenova/opus-mt-mul-en", "Xenova/opus-mt-en-mul", tok);

  const LANGS = [
    { code: "en", name: "English", native: "English", bcp: "en-IN", group: "Main", direct: true, whisper: "english" },
    { code: "hi", name: "Hindi", native: "हिन्दी", bcp: "hi-IN", group: "Main", direct: true, whisper: "hindi", opus: O("Xenova/opus-mt-hi-en", "Xenova/opus-mt-en-hi") },

    { code: "as", name: "Assamese", native: "অসমীয়া", bcp: "as-IN", group: "Indian languages", whisper: "assamese", opus: MUL("asm") },
    { code: "bn", name: "Bengali", native: "বাংলা", bcp: "bn-IN", group: "Indian languages", whisper: "bengali", opus: MUL("ben") },
    { code: "gu", name: "Gujarati", native: "ગુજરાતી", bcp: "gu-IN", group: "Indian languages", whisper: "gujarati", opus: MUL("guj") },
    { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", bcp: "kn-IN", group: "Indian languages", whisper: "kannada", opus: MUL("kan") },
    { code: "ml", name: "Malayalam", native: "മലയാളം", bcp: "ml-IN", group: "Indian languages", whisper: "malayalam", opus: MUL("mal") },
    { code: "mr", name: "Marathi", native: "मराठी", bcp: "mr-IN", group: "Indian languages", whisper: "marathi", opus: MUL("mar") },
    { code: "ne", name: "Nepali", native: "नेपाली", bcp: "ne-NP", group: "Indian languages", whisper: "nepali", opus: MUL("npi") },
    { code: "or", name: "Odia", native: "ଓଡ଼ିଆ", bcp: "or-IN", group: "Indian languages", whisper: null, opus: MUL("ori") },
    { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", bcp: "pa-IN", group: "Indian languages", whisper: "punjabi", opus: MUL("pan_Guru") },
    { code: "ta", name: "Tamil", native: "தமிழ்", bcp: "ta-IN", group: "Indian languages", whisper: "tamil", opus: MUL("tam") },
    { code: "te", name: "Telugu", native: "తెలుగు", bcp: "te-IN", group: "Indian languages", whisper: "telugu", opus: MUL("tel") },
    { code: "ur", name: "Urdu", native: "اردو", bcp: "ur-IN", group: "Indian languages", whisper: "urdu", dir: "rtl", opus: MUL("urd") },

    { code: "ar", name: "Arabic", native: "العربية", bcp: "ar-SA", group: "International", whisper: "arabic", dir: "rtl", opus: O("Xenova/opus-mt-ar-en", "Xenova/opus-mt-en-ar") },
    { code: "zh", name: "Chinese", native: "中文", bcp: "zh-CN", group: "International", whisper: "chinese", opus: O("Xenova/opus-mt-zh-en", "Xenova/opus-mt-en-zh") },
    { code: "fr", name: "French", native: "Français", bcp: "fr-FR", group: "International", whisper: "french", opus: O("Xenova/opus-mt-fr-en", "Xenova/opus-mt-en-fr") },
    { code: "de", name: "German", native: "Deutsch", bcp: "de-DE", group: "International", whisper: "german", opus: O("Xenova/opus-mt-de-en", "Xenova/opus-mt-en-de") },
    { code: "ja", name: "Japanese", native: "日本語", bcp: "ja-JP", group: "International", whisper: "japanese", opus: O("Xenova/opus-mt-ja-en", null) },
    { code: "ko", name: "Korean", native: "한국어", bcp: "ko-KR", group: "International", whisper: "korean", opus: O("Xenova/opus-mt-ko-en", null) },
    { code: "ru", name: "Russian", native: "Русский", bcp: "ru-RU", group: "International", whisper: "russian", opus: O("Xenova/opus-mt-ru-en", "Xenova/opus-mt-en-ru") },
    { code: "es", name: "Spanish", native: "Español", bcp: "es-ES", group: "International", whisper: "spanish", opus: O("Xenova/opus-mt-es-en", "Xenova/opus-mt-en-es") }
  ];

  const APATANI = { code: "apt", name: "Apatani", native: "Tanw Aguñ", bcp: null, group: "Apatani" };
  const byCode = new Map(LANGS.map((l) => [l.code, l]));
  byCode.set("apt", APATANI);

  root.ApataniLangs = {
    list: LANGS,
    APATANI,
    get: (code) => byCode.get(code) || null,
    groups: () => [...new Set(LANGS.map((l) => l.group))]
  };
})(typeof window !== "undefined" ? window : globalThis);
