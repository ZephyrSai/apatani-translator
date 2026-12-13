/*
 * Translation between English and the other supported languages (the pivot step).
 *
 * Engines, tried in this order unless one is chosen:
 *  1. chrome — the browser's built-in on-device Translator API (Chrome 138+ on desktop). Free,
 *     private, good quality; it downloads a language pack the first time.
 *  2. opus   — Opus-MT models run on-device with transformers.js (≈110 MB per direction, cached).
 *              Used only if the person has allowed offline model downloads.
 *  3. ai     — Claude, when AI mode is on (the text leaves the device).
 * If none is available a PivotError explains what to do.
 */
(function (root) {
  "use strict";

  class PivotError extends Error {}
  const translators = new Map();
  let chromeBroken = false; // set when the built-in API exists but never answers (some embedded browsers)

  function withTimeout(promise, ms, what) {
    let t;
    return Promise.race([promise, new Promise((_, rej) => { t = setTimeout(() => rej(new Error(what + " did not respond")), ms); })]).finally(() => clearTimeout(t));
  }

  function hasChrome() { return typeof root.Translator !== "undefined" && typeof root.Translator.availability === "function"; }

  async function chromeAvailability(from, to) {
    if (!hasChrome() || chromeBroken) return "unsupported";
    try { return await withTimeout(root.Translator.availability({ sourceLanguage: from, targetLanguage: to }), 4000, "The built-in translator"); }
    catch (e) { if (/did not respond/.test(e.message)) chromeBroken = true; return "unavailable"; }
  }

  async function chromeTranslate(text, from, to, onProgress) {
    const key = from + ">" + to;
    if (!translators.has(key)) {
      const t = root.Translator.create({
        sourceLanguage: from,
        targetLanguage: to,
        monitor(m) { m.addEventListener("downloadprogress", (e) => onProgress && onProgress({ status: "progress", fraction: e.loaded, engine: "chrome" })); }
      });
      t.catch(() => translators.delete(key));
      translators.set(key, t);
    }
    const tr = await withTimeout(translators.get(key), 180000, "The built-in translator's language download");
    return withTimeout(tr.translate(text), 30000, "The built-in translator");
  }

  const sentences = (text) => String(text).split(/(?<=[.!?।؟。！？])\s+/).map((s) => s.trim()).filter(Boolean);

  async function opusTranslate(text, model, tok, onProgress) {
    const pipe = await root.ApataniML.pipeline("translation", model, {}, (p) => onProgress && onProgress(Object.assign({ engine: "opus" }, p)));
    const out = [];
    for (const s of sentences(text)) {
      const r = await pipe((tok ? ">>" + tok + "<< " : "") + s, { max_new_tokens: 256 });
      out.push((Array.isArray(r) ? r[0] : r).translation_text);
    }
    return out.join(" ");
  }

  function prefs() { return (root.ApataniStorage && root.ApataniStorage.getPrefs && root.ApataniStorage.getPrefs()) || {}; }

  /** What can translate between `code` and English, for the settings panel. */
  async function availability(code) {
    const L = root.ApataniLangs.get(code);
    if (!L || code === "en") return { chrome: "n/a", opus: "n/a", ai: false };
    const [toEn, fromEn] = await Promise.all([chromeAvailability(code, "en"), chromeAvailability("en", code)]);
    return {
      chrome: toEn === fromEn ? toEn : toEn + " / " + fromEn,
      opus: L.opus ? (L.opus.fromEn ? (L.opus.tok ? "basic" : "yes") : "into English only") : "no",
      ai: !!(root.ApataniAI && root.ApataniAI.isEnabled())
    };
  }

  /**
   * translate(text, from, to, { engine, allowDownload, onProgress })
   * One side must be "en". Returns { text, engine, note }.
   */
  async function translate(text, from, to, o) {
    o = o || {};
    if (!text || !text.trim() || from === to) return { text, engine: "none" };
    const code = from === "en" ? to : from;
    const L = root.ApataniLangs.get(code);
    if (!L) throw new PivotError("Unsupported language: " + code);
    const allowDownload = o.allowDownload != null ? o.allowDownload : !!prefs().offlineModels;
    const want = o.engine || "auto";
    const tried = [];

    if (want === "auto" || want === "chrome") {
      const a = await chromeAvailability(from, to);
      if (a === "available" || a === "downloadable" || a === "downloading") {
        try { return { text: await chromeTranslate(text, from, to, o.onProgress), engine: "chrome", note: "Translated on this device by the browser's built-in translator." }; }
        catch (e) { tried.push("browser translator: " + e.message); }
      } else tried.push(chromeBroken ? "the browser's built-in translator is not responding" : a === "unsupported" ? "this browser has no built-in translator" : "the built-in translator does not offer " + L.name);
    }

    const model = L.opus && (from === "en" ? L.opus.fromEn : L.opus.toEn);
    if ((want === "auto" && allowDownload) || want === "opus") {
      if (model) {
        try {
          const t = await opusTranslate(text, model, from === "en" ? L.opus.tok : null, o.onProgress);
          return { text: t, engine: "opus", note: "Translated on this device with Opus-MT" + (L.opus.tok ? " (multilingual model — expect rough results)." : ".") };
        } catch (e) { tried.push("offline model: " + e.message); }
      } else tried.push("no offline model for " + (from === "en" ? "English → " + L.name : L.name + " → English"));
    } else if (model && want === "auto") tried.push("offline models are switched off in settings");

    if ((want === "auto" || want === "ai") && root.ApataniAI && root.ApataniAI.isEnabled()) {
      try {
        const r = await root.ApataniAI.plainTranslate(text, root.ApataniLangs.get(from).name, root.ApataniLangs.get(to).name);
        return { text: r, engine: "ai", note: "Translated by Claude (AI mode)." };
      } catch (e) { tried.push("AI mode: " + e.message); }
    }

    throw new PivotError(`Could not translate ${root.ApataniLangs.get(from).name} → ${root.ApataniLangs.get(to).name} here (${tried.join("; ")}). ` +
      "Use Chrome on a desktop, allow offline models in Settings, or turn on AI mode.");
  }

  root.ApataniPivot = { translate, availability, hasChrome, PivotError };
})(typeof window !== "undefined" ? window : globalThis);
