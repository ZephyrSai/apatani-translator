/*
 * Language of the page: English or Hindi (हिंदी), for speakers who read Hindi but not English.
 *
 *   ApataniUI.t("Send directly")            → "सीधे भेजें" when the page is in Hindi
 *   ApataniUI.t("{n} of {m} done", {n, m})  → placeholders filled in either language
 *   <span data-i18n="key">English</span>    → swapped by apply(); the English stays in the HTML
 *   data-i18n-ph / -title / -aria="key"     → the same for placeholder, title and aria-label
 *
 * Strings come from js/i18n/hi.js (window.APATANI_UI_HI); a missing string shows in English.
 * The choice is kept in localStorage; a link with ?ui=hi or ?ui=en sets it.
 * Changing it fires a "uilang" event on window so scripts can redraw what they built.
 */
(function () {
  "use strict";
  const KEY = "apatani.ui.v1";
  const HI = window.APATANI_UI_HI || {};
  const NOUNS = window.APATANI_UI_HI_NOUNS || {};

  let lang = null;
  try {
    const q = new URLSearchParams(location.search).get("ui");
    if (q === "hi" || q === "en") { lang = q; localStorage.setItem(KEY, q); }
    else lang = localStorage.getItem(KEY);
  } catch (e) { /* private mode: no storage */ }
  if (lang !== "hi" && lang !== "en") lang = /^hi\b/i.test(navigator.language || "") ? "hi" : "en";

  const fill = (s, v) => (v ? String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m)) : s);
  /** The string in the page's language, with {placeholders} filled. */
  function t(s, v) { return fill(lang === "hi" && HI[s] != null ? HI[s] : s, v); }
  /** "3 sentences" / "3 वाक्य". */
  function pl(n, one, many) {
    if (lang === "hi" && NOUNS[one]) return `${n} ${NOUNS[one][n === 1 ? 0 : 1]}`;
    return `${n} ${n === 1 ? one : many || one + "s"}`;
  }

  const ATTRS = [["i18nPh", "placeholder"], ["i18nTitle", "title"], ["i18nAria", "aria-label"]];
  function apply(root) {
    const r = root || document;
    r.querySelectorAll("[data-i18n]").forEach((el) => {
      if (el.dataset.en == null) el.dataset.en = el.innerHTML;
      const k = el.dataset.i18n || el.dataset.en.trim();
      el.innerHTML = lang === "hi" && HI[k] != null ? HI[k] : el.dataset.en;
    });
    for (const [d, attr] of ATTRS) {
      r.querySelectorAll(`[data-${d.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}]`).forEach((el) => {
        const store = "en" + d;
        if (el.dataset[store] == null) el.dataset[store] = el.getAttribute(attr) || "";
        const k = el.dataset[d] || el.dataset[store];
        el.setAttribute(attr, lang === "hi" && HI[k] != null ? HI[k] : el.dataset[store]);
      });
    }
    if (r === document) {
      document.documentElement.lang = lang;
      document.querySelectorAll("[data-ui]").forEach((b) => {
        b.classList.toggle("active", b.dataset.ui === lang);
        b.setAttribute("aria-pressed", b.dataset.ui === lang ? "true" : "false");
      });
    }
  }
  function set(l) {
    if (l !== "hi" && l !== "en" || l === lang) return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) { /* ignore */ }
    apply();
    window.dispatchEvent(new CustomEvent("uilang", { detail: l }));
  }

  window.ApataniUI = { t, pl, apply, set, lang: () => lang, has: (s) => HI[s] != null };

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ui]");
    if (b) set(b.dataset.ui);
  });
  // loaded right after the page's own markup, so the page is in the right language while the dictionaries load
  apply();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => apply());
})();
