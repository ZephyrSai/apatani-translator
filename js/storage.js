// Browser storage (localStorage) for preferences, history, saved phrases and the person's own
// corrections. Corrections are fed back into both translation engines as translation memory.
window.ApataniStorage = (function () {
  "use strict";

  const KEYS = {
    HISTORY: "apatani.history.v2",
    FAVORITES: "apatani.favorites.v2",
    CORRECTIONS: "apatani.corrections.v1",
    PREFS: "apatani.prefs.v2"
  };
  const MAX_HISTORY = 150;

  function read(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (_) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; }
  }
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // ---------- preferences ----------
  const DEFAULT_PREFS = {
    orthography: "both",   // 'aldc' | 'everyday' | 'both'
    theme: "light",
    toApatani: true,       // translation direction
    otherLang: "en",       // the non-Apatani language
    rate: 1,               // speech rate
    offlineModels: false,  // allow downloading on-device models
    showGloss: true
  };
  const getPrefs = () => Object.assign({}, DEFAULT_PREFS, read(KEYS.PREFS, {}));
  function savePrefs(partial) { const next = Object.assign(getPrefs(), partial); write(KEYS.PREFS, next); return next; }

  // ---------- history: { id, from, to, src, out, pivot, engine, ts } ----------
  const getHistory = () => read(KEYS.HISTORY, []);
  function addHistory(item) {
    if (!item || !item.src || !item.out) return getHistory();
    const list = getHistory().filter((h) => !(h.src === item.src && h.from === item.from && h.to === item.to));
    list.unshift(Object.assign({ id: id(), ts: Date.now() }, item));
    write(KEYS.HISTORY, list.slice(0, MAX_HISTORY));
    return list;
  }
  const deleteHistory = (hid) => write(KEYS.HISTORY, getHistory().filter((h) => h.id !== hid));
  const clearHistory = () => write(KEYS.HISTORY, []);

  // ---------- saved phrases: { id, ap, en, note, ts } ----------
  const getFavorites = () => read(KEYS.FAVORITES, []);
  const isFavorite = (ap, en) => getFavorites().some((f) => f.ap === ap && f.en === en);
  function toggleFavorite(item) {
    const list = getFavorites();
    const i = list.findIndex((f) => f.ap === item.ap && f.en === item.en);
    if (i >= 0) { list.splice(i, 1); write(KEYS.FAVORITES, list); return false; }
    list.unshift({ id: id(), ap: item.ap, en: item.en, note: "", ts: Date.now() });
    write(KEYS.FAVORITES, list);
    return true;
  }
  function updateFavoriteNote(fid, note) { const list = getFavorites(); const f = list.find((x) => x.id === fid); if (f) { f.note = note; write(KEYS.FAVORITES, list); } }
  const deleteFavorite = (fid) => write(KEYS.FAVORITES, getFavorites().filter((f) => f.id !== fid));

  // ---------- corrections: { id, en, ap, note, ts } ----------
  const getCorrections = () => read(KEYS.CORRECTIONS, []);
  function addCorrection(en, ap, note) {
    en = String(en || "").trim(); ap = String(ap || "").trim();
    if (!en || !ap) return getCorrections();
    const list = getCorrections().filter((c) => c.en.toLowerCase() !== en.toLowerCase());
    list.unshift({ id: id(), en, ap, note: note || "", ts: Date.now() });
    write(KEYS.CORRECTIONS, list);
    return list;
  }
  const deleteCorrection = (cid) => write(KEYS.CORRECTIONS, getCorrections().filter((c) => c.id !== cid));

  // ---------- backup ----------
  function exportAll() {
    return JSON.stringify({ app: "tanw-agun-studio", version: 2, exportedAt: new Date().toISOString(), history: getHistory(), favorites: getFavorites(), corrections: getCorrections(), prefs: getPrefs() }, null, 2);
  }
  function importAll(json) {
    const p = JSON.parse(json);
    if (Array.isArray(p.history)) write(KEYS.HISTORY, p.history.slice(0, MAX_HISTORY));
    if (Array.isArray(p.favorites)) write(KEYS.FAVORITES, p.favorites);
    if (Array.isArray(p.corrections)) write(KEYS.CORRECTIONS, p.corrections);
    if (p.prefs && typeof p.prefs === "object") savePrefs(p.prefs);
    return true;
  }

  return {
    getPrefs, savePrefs,
    getHistory, addHistory, deleteHistory, clearHistory,
    getFavorites, isFavorite, toggleFavorite, updateFavoriteNote, deleteFavorite,
    getCorrections, addCorrection, deleteCorrection,
    exportAll, importAll
  };
})();
