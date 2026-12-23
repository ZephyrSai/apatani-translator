// Tanw Aguñ Studio — user interface.
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  // page language (js/i18n/ui.js); Hindi strings live in js/i18n/hi.js
  const UI = window.ApataniUI || { t: (s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m)) : s), lang: () => "en" };
  const t = UI.t;
  const langName = (l) => (l.code === "en" || l.code === "hi" ? t(l.name) : UI.lang() === "hi" ? l.native : l.name);
  const S = window.ApataniStorage, L = window.ApataniLex, O = window.ApataniOrthography;
  const LANGS = window.ApataniLangs, G = window.APATANI_GRAMMAR || {};
  let prefs = S.getPrefs();
  let last = null;      // the translation on screen
  let busy = false;

  // ---------- helpers ----------
  const ic = (name) => `<svg class="ic" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let toastTimer = 0;
  function toast(msg, ms) {
    const t = $("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), ms || 3200);
  }
  const everyday = (ap) => (O && O.aldcToEveryday ? O.aldcToEveryday(ap) : ap);
  /** One Apatani string in the spelling the person chose. */
  function apSpell(ap) { return prefs.orthography === "everyday" ? everyday(ap) : ap; }
  /** Apatani as HTML: main spelling, plus the other spelling underneath when "Both". */
  function apHTML(ap, cls) {
    const main = `<span class="${cls || "ap"}">${esc(apSpell(ap))}</span>`;
    if (prefs.orthography !== "both") return main;
    const ev = everyday(ap);
    return main + (ev && ev !== ap ? `<span class="ap-alt">${esc(ev)}</span>` : "");
  }
  const otherLang = () => LANGS.get(prefs.otherLang) || LANGS.get("en");
  const srcIsAp = () => !prefs.toApatani;

  // ---------- Hindi: its own engines, loaded when Hindi is first used ----------
  const HL = window.ApataniHindiLoad, HG = window.ApataniHinglish;
  const isDeva = (s) => /[\u0900-\u097F]/.test(String(s || ""));
  const wantsHindi = () => prefs.otherLang === "hi" || UI.lang() === "hi";
  /** The Hindi meaning of a dictionary entry, once the Hindi words are loaded. */
  function hiMeaning(e) {
    if (!HL.ready() || !e) return "";
    const m = window.ApataniAp2Hi.meaning(e, "", true);
    return m ? m.all.join(", ") : "";
  }
  const senseHi = (c) => hiMeaning((L.ap(c.a) || []).find((e) => e.e === (c.e || c.sense)) || (c.entry && c.entry.e ? c.entry : null));
  function resetMemories() {
    ["ApataniEn2Ap", "ApataniAp2En", "ApataniHi2Ap", "ApataniAp2Hi"].forEach((n) => window[n] && window[n].resetMemory && window[n].resetMemory());
  }
  /** The engines' notes: English sentences, or { id, words } from the Hindi engines. */
  const NOTE = {
    approx: "Nearest dictionary word used (marked ≈) for: {w}.",
    inferred: "Some words were built by rule from dictionary words and are not listed as they stand.",
    nearest: "Not in the dictionaries, read as the nearest spelling (marked ≈): {w}. Check the spelling.",
    unknown: "Not recognised: {w}. Shown as they are, in ⟨brackets⟩.",
    context: "Meaning chosen from the rest of the sentence: {w}. Tap the word to pick another.",
    loans: "English words that Apatani speakers use as they are: {w}.",
    asHindi: "This was read as Hindi and translated into Apatani."
  };
  const noteText = (n) => (typeof n === "string" ? n : t(NOTE[n.id] || n.id, { w: (n.words || []).map((w) => "“" + w + "”").join(", ") }));
  const fmtPct = (x) => Math.round((x || 0) * 100) + "%";
  const SRC_LABEL = { TA: "Tanw Aguñ dictionary", DAL: "Dictionary of the Apatani Language (2009)", grammar: "grammar", inferred: "built by rule (not attested)", unknown: "not found", approx: "nearest word (≈)", hindi: "no Apatani word found: the Hindi word is kept", memory: "translation memory", name: "name", loan: "loanword", number: "number", pron: "grammar", case: "grammar" };

  // the older sources (STEDT, Abraham 1987, Tanilogy) from window.APATANI_EXTRA: full and short labels
  const extraSrc = (src) => (window.APATANI_EXTRA || []).find((s) => s.id === src);
  const extraLabel = (src) => { const x = extraSrc(src); return x ? x.label : ""; };
  const srcShort = (src) => src === "TA" ? "Tanw Aguñ" : src === "DAL" ? "DAL" : (extraSrc(src) || {}).short || String(src).replace(/^x-/, "");

  // ---------- theme, spelling and the menu that holds them ----------
  const darkMq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : { matches: false };
  function applyTheme() {
    const theme = prefs.theme === "auto" ? (darkMq.matches ? "dark" : "light") : prefs.theme;
    document.documentElement.setAttribute("data-theme", theme);
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = theme === "dark" ? "#1a1f26" : "#ffffff";
    pressed("[data-theme-set]", (b) => b.dataset.themeSet === prefs.theme);
  }
  function pressed(sel, on) { document.querySelectorAll(sel).forEach((b) => { b.classList.toggle("active", !!on(b)); b.setAttribute("aria-pressed", on(b) ? "true" : "false"); }); }
  if (darkMq.addEventListener) darkMq.addEventListener("change", applyTheme);
  document.querySelectorAll("[data-theme-set]").forEach((b) => b.addEventListener("click", () => { prefs = S.savePrefs({ theme: b.dataset.themeSet }); applyTheme(); }));
  document.querySelectorAll("[data-ortho]").forEach((b) => b.addEventListener("click", () => {
    prefs = S.savePrefs({ orthography: b.dataset.ortho });
    syncOrthoButtons(); renderLangBar();
    if (last) renderOutput(last);
    renderPhrasebook(); renderGrammarTables(); renderDictionary(true); renderSaved();
  }));
  function syncOrthoButtons() { pressed("[data-ortho]", (b) => b.dataset.ortho === prefs.orthography); }
  const menu = $("menu"), menuBtn = $("menu-btn");
  function toggleMenu(on) { menu.hidden = !on; menuBtn.setAttribute("aria-expanded", on ? "true" : "false"); }
  menuBtn.addEventListener("click", () => toggleMenu(menu.hidden));
  document.addEventListener("click", (e) => { if (!menu.hidden && (!e.target.closest("#menu, #menu-btn") || e.target.closest(".menu-link"))) toggleMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { toggleMenu(false); menuBtn.focus(); } });

  // ---------- sections: each has its own address (#dictionary, #train…), so Back and links work ----------
  const ROUTES = { translate: "translator", dictionary: "dictionary", phrases: "grammar", saved: "storage", train: "train", settings: "settings" };
  let section = "";
  function showPanel(name) {
    if (name === section) return;
    section = name;
    document.querySelectorAll(".nav-tab").forEach((x) => { const on = x.dataset.tab === name; x.classList.toggle("active", on); on ? x.setAttribute("aria-current", "page") : x.removeAttribute("aria-current"); });
    document.querySelectorAll(".tab-panel").forEach((p) => { const on = p.id === "tab-" + name; p.hidden = !on; p.classList.toggle("active", on); });
    window.scrollTo(0, 0);
    if (name === "dictionary") renderDictionary(true);
    if (name === "storage") renderSaved();
    if (name === "settings") renderSettings();
  }
  function route() { const h = location.hash.slice(1); showPanel(/^train/.test(h) ? "train" : ROUTES[h] || "translator"); }
  function showTab(name) {
    showPanel(name);
    const key = Object.keys(ROUTES).find((k) => ROUTES[k] === name);
    if (location.hash !== "#" + key) location.hash = key;
  }
  window.addEventListener("hashchange", route);
  document.querySelectorAll("[data-goto]").forEach((b) => b.addEventListener("click", (e) => {
    e.preventDefault(); showTab(b.dataset.goto); $("sources-card").scrollIntoView({ block: "start" });
  }));

  // ---------- language bar ----------
  function langSelect() {
    const groups = LANGS.groups().map((g) => `<optgroup label="${esc(t(g))}">` + LANGS.list.filter((l) => l.group === g)
      .map((l) => `<option value="${l.code}"${l.code === prefs.otherLang ? " selected" : ""}>${UI.lang() === "hi" ? esc(langName(l)) : esc(l.name) + (l.native !== l.name ? " · " + esc(l.native) : "")}</option>`).join("") + "</optgroup>").join("");
    return `<span class="select-wrap lang-pick"><select id="lang-select" aria-label="${esc(t("Language"))}">${groups}</select>${ic("chevron")}</span>`;
  }
  const apPill = () => `<span class="lang-fixed">${t("Apatani")}</span>`;
  /** Hindi and English are translated on the device in an instant, so the translation follows the typing. */
  const live = () => !!otherLang().direct && !window.ApataniAI.isEnabled();

  const EXAMPLES = {
    en: ["How are you?", "I eat rice today.", "I will go to Ziro tomorrow.", "Where do you live?", "The children are playing in the field.", "If it rains, we will stay at home.", "The woman who sells vegetables is my aunt.", "Please give me some water."],
    hi: ["आप कैसे हैं?", "mujhe thoda paani chahiye", "कल मैं ज़ीरो जाऊँगा।", "तुम कहाँ रहते हो?", "बच्चे खेत में खेल रहे हैं।", "अगर बारिश होगी तो हम घर पर रहेंगे।", "मेरी माँ खाना बना रही है।", "मुझे थोड़ा पानी दो।", "मोबाइल चार्ज कर दो।"],
    apt: ["No aya swdo lo?", "Qo swlo apiñ dwdu.", "Mò lemba ho dùudo.", "Nwka armyañ nw la?", "Molu apiñ dwnañdo.", "Mòkw oho milo hiñe dùu.", "Ude ho áamì zima."]
  };

  function renderLangBar() {
    const lang = otherLang();
    $("lang-left").innerHTML = prefs.toApatani ? langSelect() : apPill();
    $("lang-right").innerHTML = prefs.toApatani ? apPill() : langSelect();
    $("lang-select").addEventListener("change", (e) => { prefs = S.savePrefs({ otherLang: e.target.value }); renderLangBar(); if ($("src-input").value.trim() && (srcIsAp() || live())) translate(); });
    if (wantsHindi() && !HL.ready()) HL.load().then(() => { renderPhrasebook(); if (!$("tab-dictionary").hidden) renderDictionary(true); }).catch(() => { /* asked for again on Translate */ });
    const input = $("src-input");
    $("src-hint").textContent = srcIsAp() ? t("ALDC or everyday spelling") : lang.code === "hi" ? t("Hindi letters or Hinglish") : (lang.direct ? "" : t("Translated to English first, then to Apatani"));
    $("translate-btn").hidden = live();
    input.setAttribute("dir", !srcIsAp() && lang.dir === "rtl" ? "rtl" : "ltr");
    input.placeholder = srcIsAp() ? t("Type Apatani, e.g. No aya swdo lo?") : (lang.code === "en" ? t("Type English, e.g. I will go to Ziro tomorrow.") : lang.code === "hi" ? t("Type Hindi, e.g. कल मैं ज़ीरो जाऊँगा। or kal main Ziro jaunga") : t("Type {lang}…", { lang: langName(lang) }));
    const ex = srcIsAp() ? EXAMPLES.apt : (EXAMPLES[lang.code] || (lang.code === "en" ? EXAMPLES.en : []));
    $("example-chips").innerHTML = ex.length ? `<span class="chips-label">${t("Try:")}</span>` + ex.map((x) => `<button type="button" class="chip" data-example="${esc(x)}">${esc(srcIsAp() ? apSpell(x) : x)}</button>`).join("") : "";
    syncInput();
    $("mic-btn").title = srcIsAp() ? t("Speak Apatani (on-device recogniser, suggestions to pick from)") : t("Speak {lang}", { lang: langName(lang) });
  }
  $("example-chips").addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (b) { readAs = ""; $("src-input").value = b.dataset.example; syncInput(); translate(); } });
  $("swap-btn").addEventListener("click", () => {
    const carry = last ? (last.toApatani ? last.say || last.ap : last.out) : "";
    readAs = "";
    prefs = S.savePrefs({ toApatani: !prefs.toApatani });
    renderLangBar();
    if (carry) { $("src-input").value = carry; syncInput(); translate(); } else clearOutput();
  });
  /** The text box grows with its text; the examples and the clear button follow whether it is empty. */
  function syncInput() {
    const i = $("src-input"), v = i.value;
    i.classList.toggle("long", v.length > 90);
    i.style.height = "auto"; i.style.height = Math.max(i.scrollHeight, 0) + "px";
    $("clear-input-btn").hidden = !v;
    $("example-chips").hidden = !!v.trim();
  }

  // ---------- translation ----------
  function setBusy(on, label) {
    busy = on;
    const b = $("translate-btn");
    b.disabled = on;
    b.textContent = on ? (label || t("Translating…")) : t("Translate");
    if (on && label && !last) $("output-area").innerHTML = `<p class="placeholder-msg">${esc(label)}</p>`;
  }
  function progressMsg(p) {
    if (!p) return;
    const what = t(p.engine === "chrome" ? "browser language pack" : "model");
    const pct = p.fraction ? Math.round(p.fraction * 100) + "%" : "";
    setBusy(true, t("Downloading {what} {pct}{of}…", { what, pct, of: p.totalMB ? t(" of {mb} MB", { mb: Math.round(p.totalMB) }) : "" }));
  }
  function clearOutput() {
    last = null;
    clearTimeout(histTimer);
    $("output-area").innerHTML = `<p class="placeholder-msg">${esc(t("Translation"))}</p>`;
    ["gloss-panel", "ai-panel", "out-tools"].forEach((id) => ($(id).hidden = true));
    renderReading(null);
    $("voice-note").textContent = "";
  }
  let histTimer = 0, liveTimer = 0;

  // ---------- Hindi typed in English letters ----------
  let readAs = "";   // "hi" or "en" once the user has said which it is; until the box is emptied
  const picksOf = () => new Map(Object.entries(prefs.readPicks || {}));
  const readHindi = (text) => HG.read(text, { picks: picksOf() });
  const wordCount = (text) => (text.match(/[A-Za-z]+/g) || []).length;
  /** Are these Latin letters Hindi or English? The clear cases first, then the better fit. */
  function lettersLang(text, typing) {
    if (readAs) return readAs;
    const now = prefs.otherLang === "hi" ? "hi" : "en", g = HG.guess(text);
    if (typing === true && wordCount(text) < 2 && (now === "hi" || text.length < 5)) return now; // one word, still being typed
    if (g) return g;
    if (now === "en" || !HL.ready()) return now;
    return window.ApataniEn2Ap.translate(text).coverage >= 0.75 && HG.fit(readHindi(text)) < 0.7 ? "en" : "hi";
  }
  /** Under the text box: how the text was read, each word a button to correct it. */
  function renderReading(r) {
    const box = $("read-as"), ask = r && !r.read && r.askHindi;
    const tips = box.querySelector("details") && box.querySelector("details").open;
    box.hidden = !(r && (r.read || ask));
    if (box.hidden) { box.innerHTML = ""; return; }
    if (ask) { box.innerHTML = `<p class="fine">${esc(t("Is this Hindi in English letters?"))} <button type="button" class="text-btn" data-read="hi">${esc(t("Read it as Hindi"))}</button></p>`; return; }
    let i = 0;
    const line = r.read.parts.map((p) => {
      if (typeof p === "string") return esc(p);
      const k = i++; if (p.fixed) return `<span class="rw-fixed">${esc(p.hi)}</span>`;
      return `<button type="button" class="rw${p.sure ? "" : " guess"}" data-rw="${k}" aria-haspopup="dialog" title="${esc(p.typed)}">${esc(p.hi)}</button>`;
    }).join("");
    box.innerHTML = `<p class="read-label">${esc(t("Read as Hindi"))}</p><p class="read-line" lang="hi">${line}</p>
      <p class="fine">${esc(t("Tap a word if it was read wrong."))}${r.read.words.some((w) => !w.sure) ? " " + esc(t("Words with a dotted line are a guess.")) : ""} <button type="button" class="text-btn" data-read="en">${esc(t("This is English"))}</button></p>
      <details class="read-tips"${tips ? " open" : ""}><summary>${esc(t("Tips for typing Hinglish"))}</summary><ul>
        <li>${esc(t("Hinglish is Hindi typed in English letters. The app works out the Hindi words, so it can be wrong now and then."))}</li>
        <li>${esc(t("Write words out in full: “nahi” is safer than “nhi”, and “main” than “m”."))}</li>
        <li>${esc(t("Some spellings stand for two words: “main” is मैं or में, “kam” is कम or काम. The sentence decides, and you can change it."))}</li>
        <li>${esc(t("For a name, tap the word and choose the spelling you typed."))}</li>
        <li>${esc(t("Hindi letters are always read exactly. You can mix both in one sentence."))}</li></ul></details>`;
  }
  $("read-as").addEventListener("click", (e) => {
    const b = e.target.closest("[data-read]"), w = e.target.closest("[data-rw]");
    if (w && last && last.read) return openReading(w, last.read.words[+w.dataset.rw]);
    if (!b) return;
    readAs = b.dataset.read;
    prefs = S.savePrefs({ toApatani: true, otherLang: readAs }); renderLangBar();
    translate();
  });

  /** typing: the translation follows a pause in the typing, and is kept in the history once the typing has settled */
  async function translate(typing) {
    const text = $("src-input").value.trim();
    clearTimeout(liveTimer);
    if (!text || busy) return;
    window.ApataniVoice.stop(); window.ApataniSpeech.stopSpeaking(); setSpeaking(false);
    // Hindi typed while the page is set to read Apatani or English: translate it from Hindi
    let turned = false;
    const latin = /[a-z]/i.test(text);
    if (isDeva(text) && (!latin || !srcIsAp() && HG.guess(text) !== "en") && (srcIsAp() || prefs.otherLang === "en")) {
      prefs = S.savePrefs({ toApatani: true, otherLang: ["mr", "ne"].includes(prefs.otherLang) ? prefs.otherLang : "hi" });
      turned = prefs.otherLang === "hi"; renderLangBar();
    }
    if (srcIsAp() && HG.surely(text)) { prefs = S.savePrefs({ toApatani: true, otherLang: "hi" }); turned = true; renderLangBar(); }
    // Latin letters can be English or Hinglish, whichever of the two it is set to: the language follows the text
    if (latin && !isDeva(text) && prefs.toApatani && ["hi", "en"].includes(prefs.otherLang)) {
      const is = lettersLang(text, typing);
      if (is !== prefs.otherLang) { prefs = S.savePrefs({ otherLang: is }); turned = is === "hi" && !readAs; renderLangBar(); }
    }
    const lang = otherLang();
    const ai = window.ApataniAI.isEnabled();
    setBusy(true);
    const notes = turned ? [{ id: "asHindi" }] : [];
    const hindi = lang.code === "hi";
    try {
      if (hindi && !HL.ready()) { setBusy(true, t("Loading the Hindi words…")); await HL.load(); setBusy(true); }
      if (prefs.toApatani) {
        // Hindi goes straight to Apatani, in its own letters or in English ones
        const read = hindi && latin ? readHindi(text) : null;
        const direct = hindi;
        let english = direct ? null : text, pivot = null;
        if (!lang.direct) {
          try { pivot = await window.ApataniPivot.translate(text, lang.code, "en", { onProgress: progressMsg }); english = pivot.text; notes.push(pivot.note); }
          catch (e) { if (!ai) throw e; english = null; notes.push(e.message); }
          setBusy(true);
        }
        const rule = read ? HG.asTyped(window.ApataniHi2Ap.translate(read.text), read) : direct ? window.ApataniHi2Ap.translate(text) : english ? window.ApataniEn2Ap.translate(english) : null;
        let aiRes = null, aiErr = null;
        if (ai) {
          setBusy(true, t("Asking Claude…"));
          try { aiRes = await window.ApataniAI.translate({ direction: "en2ap", text, sourceLang: direct || !hindi ? lang.code : "en", pivotEnglish: english, draft: rule }); }
          catch (e) { aiErr = e.message; }
        }
        last = { toApatani: true, src: text, lang: lang.code, english, pivot, rule, ai: aiRes, aiErr, notes, read, say: read && !aiRes ? rule.say : "",
          askHindi: lang.code === "en" && latin && (readAs === "en" || (rule && rule.coverage < 0.5 && typing !== true)),
          ap: aiRes ? aiRes.translation : (rule ? rule.text : ""), engine: aiRes ? "AI" : "Dictionary engine" };
      } else {
        const rule = hindi ? window.ApataniAp2Hi.translate(text) : window.ApataniAp2En.translate(text);
        let aiRes = null, aiErr = null;
        if (ai) {
          setBusy(true, t("Asking Claude…"));
          try { aiRes = await window.ApataniAI.translate({ direction: "ap2en", text, targetLang: hindi ? "hi" : "en", draft: rule }); }
          catch (e) { aiErr = e.message; }
        }
        let out = aiRes ? aiRes.translation : rule.text, pivot = null;
        const english = hindi ? null : out;
        if (!lang.direct) {
          setBusy(true, t("Translating to {lang}…", { lang: langName(lang) }));
          try { pivot = await window.ApataniPivot.translate(english, "en", lang.code, { onProgress: progressMsg }); out = pivot.text; notes.push(pivot.note); }
          catch (e) { notes.push(e.message); out = null; }
        }
        last = { toApatani: false, askHindi: rule.coverage < 0.75 && HG.guess(text) === "hi", src: text, lang: lang.code, english, pivot, rule, ai: aiRes, aiErr, notes, out: out || english, outIsEnglish: !out, ap: text, engine: aiRes ? "AI" : "Dictionary engine" };
      }
      renderOutput(last);
      const item = { from: prefs.toApatani ? lang.code : "apt", to: prefs.toApatani ? "apt" : lang.code, src: text, out: prefs.toApatani ? last.ap : last.out, pivot: last.english, engine: last.engine };
      clearTimeout(histTimer);
      if (typing === true) histTimer = setTimeout(() => S.addHistory(item), 2500); else S.addHistory(item);
    } catch (e) {
      clearOutput();
      $("output-area").innerHTML = `<p class="error-msg">${esc(e.message)}</p>`;
    } finally {
      setBusy(false);
      // typed on while this one was being worked out (the Hindi words load once, on first use)
      const now = $("src-input").value.trim();
      if (live() && now !== text) { if (now) translate(true); else clearOutput(); }
    }
  }
  $("translate-btn").addEventListener("click", () => translate());
  $("src-input").addEventListener("input", () => {
    syncInput();
    clearTimeout(liveTimer);
    if (!$("src-input").value.trim()) { readAs = ""; if (!busy) clearOutput(); return; }
    if (live() || (isDeva($("src-input").value) && prefs.otherLang === "en")) liveTimer = setTimeout(() => translate(true), $("src-input").value.length > 600 ? 700 : 280);
  });
  $("src-input").addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); translate(); } });
  $("clear-input-btn").addEventListener("click", () => { readAs = ""; $("src-input").value = ""; syncInput(); clearOutput(); $("src-input").focus(); });

  // Tokenise exactly as the Apatani voice does, so word highlighting lines up.
  // data-gi is the word's place in the word-by-word list: a tap on the sentence opens the same details.
  function apSentenceHTML(ap, words, keptWords) {
    const kept = new Set((keptWords || []).map((w) => w.toLowerCase()));
    const flat = (words || []).flatMap((w, i) => String(w.ap || "").toLowerCase().split(/\s+/).filter(Boolean).map((x) => [x, i]));
    let wi = 0, at = 0;
    return (String(ap).match(/[^\s.,!?;:"“”()]+|[.,!?;:]+|\s+/g) || []).map((t) => {
      if (/^\s+$/.test(t)) return " ";
      if (/^[.,!?;:]+$/.test(t)) return esc(t);
      const unk = /^⟨.*⟩$/.test(t), hi = isDeva(t) || kept.has(t.toLowerCase()), k = flat.findIndex(([x], j) => j >= at && j < at + 4 && x === t.toLowerCase());
      if (k >= 0) at = k + 1;
      return `<span class="w${unk ? " w-unk" : hi ? " w-hi" : ""}"${isDeva(t) ? ' lang="hi"' : ""} data-wi="${wi++}"${k >= 0 ? ` data-gi="${flat[k][1]}"` : ""}>${esc(unk || hi ? t : apSpell(t))}</span>`;
    }).join("");
  }
  $("output-area").addEventListener("click", (e) => { const w = e.target.closest("[data-gi]"); if (w && !String(getSelection())) openWord(w, +w.dataset.gi); });

  function approxNote(rule) {
    const n = (rule && rule.approx || []).length;
    return n ? t(" · {n} by nearest word (≈)", { n }) : "";
  }

  /** The non-Apatani side of a translation, as saved with it: the text itself, Hindi, or the English in between. */
  const meaningOf = (r) => (r.toApatani ? (r.read ? r.read.text : r.src) : r.english || r.out);

  function renderOutput(r) {
    const lang = LANGS.get(r.lang);
    let html = "";
    if (r.toApatani) {
      html += `<div class="out-main${String(r.ap).length > 90 ? " long" : ""}">${apSentenceHTML(r.ap, r.rule && !r.ai ? r.rule.words : [], r.rule && !r.ai && r.rule.keptWords)}</div>`;
      if (prefs.orthography === "both" && everyday(r.ap) !== r.ap) html += `<div class="out-alt">${esc(everyday(r.ap))}</div>`;
      const kept = r.read && !r.ai ? r.rule.keptWords : [...new Set((String(r.ap).match(/[\u0900-\u097F]+/g) || []))];
      if (kept.length) html += `<div class="out-kept">${t(r.read ? "Words kept as you typed them, because no Apatani word was found: {w}" : "Hindi words kept, because no Apatani word was found: {w}", { w: kept.map((w) => `<b${isDeva(w) ? ' lang="hi"' : ""}>${esc(w)}</b>`).join(", ") })}</div>`;
      if (!(lang && lang.direct) && r.english) html += `<div class="out-pivot"><span>${t("Via English")}</span> ${esc(r.english)}</div>`;
      if (r.rule && !r.ai && r.rule.coverage < 0.995) html += `<div class="out-meta">${t("{pct} of words found in the dictionaries", { pct: fmtPct(r.rule.coverage) })}${approxNote(r.rule)}</div>`;
    } else {
      html += `<div class="out-main${String(r.out).length > 90 ? " long" : ""}${r.lang === "hi" ? " deva" : ""}"${lang && lang.dir === "rtl" && !r.outIsEnglish ? ' dir="rtl"' : ""}>${esc(r.out)}</div>`;
      if (r.english && r.lang !== "en") html += `<div class="out-pivot"><span>${t("English")}</span> ${esc(r.english)}</div>`;
      if (r.rule.coverage < 0.995) html += `<div class="out-meta">${t("{pct} of Apatani words recognised", { pct: fmtPct(r.rule.coverage) })}${approxNote(r.rule)}</div>`;
    }
    // said only when it adds something: a speaker's own sentence, or AI mode
    const badge = r.ai ? "AI · checked against dictionary" : r.rule && r.rule.sentences && r.rule.sentences.length && r.rule.sentences.every((s) => s.memory) ? "From the dictionaries' examples" : "";
    if (badge) html += `<div class="badge-ok">${esc(t(badge))}</div>`;
    $("output-area").innerHTML = html;
    renderReading(r);
    $("out-tools").hidden = false;
    $("wav-btn").hidden = !r.toApatani;
    $("share-btn").hidden = !navigator.share;
    syncFav();
    updateVoiceNote();
    renderAI(r);
    renderGloss(r);
  }

  function syncFav() {
    const on = !!last && S.isFavorite(last.ap, meaningOf(last)), b = $("fav-btn");
    b.classList.toggle("saved", on); b.setAttribute("aria-pressed", on ? "true" : "false");
  }

  function renderAI(r) {
    const p = $("ai-panel");
    if (!r.ai && !r.aiErr) { p.hidden = true; return; }
    p.hidden = false;
    if (r.aiErr) { p.innerHTML = `<div class="ai-head">${t("AI mode")}</div><p class="error-msg">${esc(r.aiErr)} ${t("The dictionary translation is shown instead.")}</p>`; return; }
    const a = r.ai;
    const ruleText = r.toApatani ? (r.rule ? r.rule.text : "") : r.rule.text;
    let h = `<div class="ai-head">${t("AI mode")} <span class="conf conf-${esc(a.confidence)}">${esc(t(a.confidence + " confidence"))}</span></div>`;
    if (ruleText && ruleText !== a.translation) h += `<p class="fine"><b>${t("Without AI:")}</b> ${esc(r.toApatani ? apSpell(ruleText) : ruleText)}</p>`;
    if (a.unverified && a.unverified.length) h += `<p class="warn">${t("Not found in the dictionaries, so treat with care: {w}", { w: a.unverified.map((w) => `<b>${esc(w)}</b>`).join(", ") })}</p>`;
    if (a.notes) h += `<p class="fine">${esc(a.notes)}</p>`;
    if (a.words && a.words.length) h += `<div class="ai-words">${a.words.map((w) => `<span class="chip-sm${w.from_dictionary ? "" : " chip-warn"}" title="${esc(w.english)}">${esc(apSpell(w.apatani))}<small>${esc(w.gloss)}</small></span>`).join("")}</div>`;
    p.innerHTML = h;
  }

  // ---------- word by word ----------
  // Only words that need care are marked, and only the marks in this sentence are explained.
  const MARKS = {
    approx: ["≈", "nearest word in the dictionaries"], inferred: ["+", "built by rule"],
    hindi: ["", "Hindi word kept"], unknown: ["?", "not found"]
  };
  const markOf = (w) => (w.approx ? "approx" : w.inferred ? "inferred" : w.src === "hindi" ? "hindi" : !w.src || w.src === "unknown" ? "unknown" : "");
  let glossWords = [], glossDir = "en";
  function renderGloss(r) {
    const words = (r.rule && r.rule.words) || [];
    $("gloss-panel").hidden = !words.length;
    glossWords = words; glossDir = r.toApatani ? "en" : "ap";
    $("gloss-chips").innerHTML = words.map((w, i) => {
      const m = markOf(w), hi = isDeva(w.ap);
      return `<button type="button" class="iw${m ? " m-" + m : ""}" data-i="${i}" aria-haspopup="dialog"><span class="iw-ap"${hi ? ' lang="hi"' : ""}>${esc(apSpell(w.ap || ""))}${m && MARKS[m][0] ? `<sup>${MARKS[m][0]}</sup>` : ""}</span><span class="iw-en">${esc(w.en || "")}</span></button>`;
    }).join("");
    const used = Object.keys(MARKS).filter((m) => words.some((w) => markOf(w) === m));
    $("gloss-marks").hidden = !used.length;
    $("gloss-marks").innerHTML = used.map((m) => `<span class="m-${m}"><b>${MARKS[m][0] || "—"}</b> ${esc(t(MARKS[m][1]))}</span>`).join("");
    const notes = [...(r.notes || []), ...((r.rule && r.rule.notes) || [])].filter((n) => n.id !== "kept"); // shown under the translation
    $("notes").innerHTML = notes.map((n) => `<li>${esc(noteText(n))}</li>`).join("");
    const hindi = r.lang === "hi" && (r.toApatani ? !!r.read || isDeva(r.src) : true);
    $("correct-en-label").textContent = t(hindi ? "Hindi" : "English");
    $("correct-en").value = r.toApatani ? (r.read ? r.read.text : r.english || r.src) : (r.english || r.out);
    $("correct-ap").value = r.toApatani ? r.ap : r.src;
  }
  $("gloss-chips").addEventListener("click", (e) => { const b = e.target.closest(".iw"); if (b) openWord(b, +b.dataset.i); });

  // One word: hear it, where it comes from, its other meanings. A picked meaning is remembered with the
  // words around it (ApataniContext.remember) and wins the next time those words appear together.
  const wordCard = document.createElement("div");
  wordCard.id = "word-card"; wordCard.className = "word-card"; wordCard.hidden = true;
  wordCard.setAttribute("role", "dialog"); wordCard.tabIndex = -1;
  const shade = document.createElement("div"); shade.className = "shade"; shade.hidden = true;
  document.body.append(shade, wordCard);
  let wordFrom = null;
  function closeWord(back) {
    if (wordCard.hidden) return;
    wordCard.hidden = shade.hidden = true;
    if (wordFrom) wordFrom.classList.remove("open");
    if (back && wordFrom && wordFrom.focus) wordFrom.focus();
    wordFrom = null;
  }
  function showCard(from) {
    wordFrom = from; from.classList.add("open");
    wordCard.hidden = shade.hidden = false;
    // beside the word on a wide screen; a sheet at the bottom on a phone (css)
    const r = from.getBoundingClientRect(), W = document.documentElement.clientWidth;
    const left = Math.max(8, Math.min(scrollX + r.left, scrollX + W - wordCard.offsetWidth - 8));
    const below = r.bottom + 6 + wordCard.offsetHeight <= innerHeight, above = r.top - 6 - wordCard.offsetHeight >= 60;
    wordCard.style.setProperty("--x", left + "px");
    wordCard.style.setProperty("--y", (below || !above ? scrollY + r.bottom + 6 : scrollY + r.top - 6 - wordCard.offsetHeight) + "px");
    wordCard.focus({ preventScroll: true });
    wordCard.scrollIntoView({ block: "nearest" });
  }
  /** One word of the reading: the other Hindi words this spelling can be, or the spelling itself (a name). */
  function openReading(from, w) {
    if (!w) return;
    closeWord();
    const opts = [w.hi, ...w.options.filter((o) => o !== w.hi)].slice(0, 6).concat(w.hi === w.typed ? [] : [w.typed]);
    wordCard.setAttribute("aria-label", w.typed);
    wordCard.innerHTML = `
      <div class="wc-head"><p class="wc-ap wc-read">${esc(t("How should “{w}” be read?", { w: w.typed }))}</p>
        <button type="button" class="icon-btn bare" data-wc="close" aria-label="${esc(t("Close"))}">${ic("close")}</button></div>
      <div class="wc-opts">${opts.map((o, k) => `<button type="button" class="wc-opt${k ? "" : " current"}" data-k="${k}" aria-pressed="${!k}">
        <span class="wc-o-ap"${isDeva(o) ? ' lang="hi"' : ""}>${esc(o)}</span><span class="wc-o-en">${o === w.typed ? esc(t("as you typed it, for a name")) : ""}</span></button>`).join("")}</div>
      <p class="fine">${esc(t("Your choice is remembered on this device."))}</p>`;
    showCard(from);
    wordCard.onclick = (e) => {
      const o = e.target.closest(".wc-opt");
      if (e.target.closest("[data-wc]") || o && !+o.dataset.k) return closeWord(true);
      if (!o) return;
      const all = Object.entries(prefs.readPicks || {}).slice(-300), pick = opts[+o.dataset.k];
      // a word the app does not know is read the same way everywhere; "main" only after the same word
      const key = w.sure && pick !== w.typed ? w.key : "* " + w.typed.toLowerCase();
      prefs = S.savePrefs({ readPicks: Object.assign(Object.fromEntries(all), { [key]: pick }) });
      closeWord(); translate();
    };
  }
  function openWord(from, i) {
    const w = glossWords[i];
    if (!w) return;
    closeWord();
    const X = window.ApataniContext;
    const en = glossDir === "en", hindi = last && last.lang === "hi" && HL.ready(), inEnglish = UI.lang() !== "hi";
    const mean = (c) => hindi && (en ? senseHi(c) : c.gloss) || (en ? c.sense : c.gloss);
    // the same word with the same meaning from both dictionaries is one choice
    const said = new Set(), all = w.choices || [], choices = all.filter((c) => { const id = apSpell(c.a) + "|" + mean(c); return said.has(id) ? false : said.add(id); });
    const cur = !choices.length ? null : en ? choices[0] : choices.find((c) => w.entry && c.a === w.entry.a && c.e === w.entry.e) || choices[0];
    const m = markOf(w), apatani = m !== "hindi" && m !== "unknown", shown = apSpell(w.ap || "");
    const au = w.au || (apatani && window.ApataniVoice.clipFor(w.ap));
    const from1 = m === "approx" || m === "inferred" ? SRC_LABEL[m] : m === "unknown" ? "not found" : SRC_LABEL[w.src] || extraLabel(w.src) || w.src;
    const alt = apatani && prefs.orthography === "both" && everyday(w.ap) !== w.ap ? everyday(w.ap) : "";
    const look = cur ? cur.a : w.entry ? w.entry.a : apatani ? w.ap : w.en;
    wordCard.setAttribute("aria-label", shown);
    wordCard.innerHTML = `
      <div class="wc-head"><div><p class="wc-ap"${isDeva(w.ap) ? ' lang="hi"' : ""}>${esc(shown)}</p>${alt ? `<p class="wc-alt">${esc(alt)}</p>` : ""}</div>
        <button type="button" class="icon-btn bare" data-wc="close" aria-label="${esc(t("Close"))}">${ic("close")}</button></div>
      ${w.en && w.en !== w.ap ? `<p class="wc-en">${esc(w.en)}${w.approx ? ` <span class="m-approx">≈ ${esc(en ? w.approx.via : apSpell(w.approx.via))}</span>` : ""}</p>` : ""}
      <p class="fine">${esc(t(from1))}${w.approx && w.src ? " · " + esc(t("from {src}", { src: t(SRC_LABEL[w.src] || extraLabel(w.src) || w.src) })) : ""}</p>
      ${inEnglish && w.note && w.note !== w.en ? `<p class="fine">${esc(w.note)}</p>` : ""}
      ${inEnglish && w.ctx ? `<p class="fine">${esc(t("Chosen because: {why}", { why: w.ctx }))}</p>` : ""}
      <div class="wc-acts">${apatani ? `<button type="button" class="speak-btn" data-wc="say">${ic("play")}<span>${t("Listen")}</span></button>` : ""}
        <button type="button" class="tool-btn" data-wc="look">${ic("book")}<span>${t("Dictionary")}</span></button></div>
      ${choices.length > 1 ? `<p class="wc-label">${en ? esc(t("Apatani words for “{w}”", { w: hindi ? w.en : w.lemma || w.en })) : t("Meanings of <b>{w}</b>", { w: esc(shown) })}</p>
      <div class="wc-opts">${choices.map((c, k) => `<button type="button" class="wc-opt${c === cur ? " current" : ""}" data-k="${k}" aria-pressed="${c === cur}">
        <span class="wc-o-ap">${esc(apSpell(c.a))}</span><span class="wc-o-en">${esc(mean(c))}</span></button>`).join("")}</div>
      <p class="fine">${t("Your pick is remembered with the other words in this sentence.")}</p>` : ""}`;
    showCard(from);
    wordCard.onclick = (e) => {
      const act = e.target.closest("[data-wc]"), o = e.target.closest(".wc-opt");
      if (act) {
        if (act.dataset.wc === "close") return closeWord(true);
        if (act.dataset.wc === "say") return void (au ? window.ApataniVoice.playClip(au) : window.ApataniVoice.speak(w.ap, { rate: rate() })).catch((err) => toast(err.message));
        closeWord(); $("dict-search").value = look; showTab("dictionary"); return;
      }
      if (!o) return;
      const c = choices[+o.dataset.k];
      if (c === cur) return closeWord(true);
      const others = glossWords.filter((x) => x !== w);
      const ctxWords = en
        ? X.words(others.map((x) => (hindi ? x.lemma : x.en) || "").join(" "))
        : X.words(others.map((x) => x.en || "").join(" ")).concat(others.map((x) => x.key).filter(Boolean));
      X.remember(glossDir, en ? X.pickKey(w.lemma || w.en) : w.key, { a: c.a, e: c.e }, ctxWords);
      closeWord();
      toast(t("Using “{a}” = {m}. Remembered for sentences like this.", { a: apSpell(c.a), m: mean(c) }));
      translate();
    };
  }
  shade.addEventListener("click", () => closeWord());
  document.addEventListener("click", (e) => { if (!wordCard.hidden && !e.target.closest("#word-card, .iw, .rw, [data-gi]") && e.target.isConnected) closeWord(); });
  document.addEventListener("keydown", (e) => {
    if (wordCard.hidden) return;
    if (e.key === "Escape") return closeWord(true);
    if (e.key !== "Tab") return;
    const f = [...wordCard.querySelectorAll("button")], first = f[0], end = f[f.length - 1], a = document.activeElement;
    if (e.shiftKey ? a === first || a === wordCard : a === end) { e.preventDefault(); (e.shiftKey ? end : first).focus(); }
  });
  window.addEventListener("resize", () => closeWord());

  $("correct-form").addEventListener("submit", (e) => {
    e.preventDefault();
    S.addCorrection($("correct-en").value, $("correct-ap").value);
    resetMemories();
    toast(t("Correction saved. It will be used next time."));
    renderSaved();
  });

  // ---------- copy, save ----------
  $("copy-btn").addEventListener("click", async () => {
    if (!last) return;
    const t = last.toApatani ? apSpell(last.ap) : last.out;
    try { await navigator.clipboard.writeText(t); toast(UI.t("Copied")); } catch (e) { toast(UI.t("Copy failed: {e}", { e: e.message })); }
  });
  $("fav-btn").addEventListener("click", () => {
    if (!last) return;
    const on = S.toggleFavorite({ ap: last.ap, en: meaningOf(last) });
    syncFav();
    toast(on ? t("Saved") : t("Removed from saved"));
    renderSaved();
  });

  $("share-btn").addEventListener("click", () => {
    if (!last || !navigator.share) return;
    const out = last.toApatani ? apSpell(last.ap) : last.out;
    navigator.share({ text: last.src + "\n" + out }).catch((e) => { if (e.name !== "AbortError") toast(t("Could not share: {e}", { e: e.message })); });
  });

  // ---------- speech output ----------
  /** The speed set in Settings, or slow when the Slow button is on. */
  const rate = () => (prefs.slow ? 0.7 : prefs.rate);
  function syncSlow() { $("slow-btn").setAttribute("aria-pressed", prefs.slow ? "true" : "false"); $("slow-btn").classList.toggle("active", !!prefs.slow); }
  $("slow-btn").addEventListener("click", () => { prefs = S.savePrefs({ slow: !prefs.slow }); syncSlow(); });
  syncSlow();
  $("rate").value = prefs.rate;
  $("rate-val").textContent = Number(prefs.rate).toFixed(2) + "×";
  $("rate").addEventListener("input", (e) => { prefs = S.savePrefs({ rate: +e.target.value }); $("rate-val").textContent = (+e.target.value).toFixed(2) + "×"; });

  async function updateVoiceNote() {
    const n = $("voice-note");
    if (!last) { n.textContent = ""; return; }
    if (last.toApatani) {
      const c = window.ApataniVoice.coverage(last.say || last.ap);
      n.textContent = t("Native speaker: {r} of {w} words recorded whole", { r: c.recorded, w: c.words }) + (c.joined ? t(", {n} joined from parts", { n: c.joined }) : "") + (c.synthetic ? t(", {n} synthetic", { n: c.synthetic }) : "") + (c.hindi ? t(", {n} in Hindi", { n: c.hindi }) : "");
    } else {
      const lang = LANGS.get(last.outIsEnglish ? "en" : last.lang);
      const shown = last, v = await window.ApataniSpeech.voiceFor(lang.bcp);
      if (last === shown) n.textContent = v ? t("Voice: {name}", { name: v.name }) : t("No {lang} voice on this device", { lang: langName(lang) });
    }
  }

  let speaking = false;
  function setSpeaking(on) { speaking = on; $("speak-label").textContent = on ? t("Stop") : t("Listen"); $("speak-btn").querySelector(".speak-icon").innerHTML = ic(on ? "stop" : "play"); }
  $("speak-btn").addEventListener("click", async () => {
    if (!last) return;
    if (speaking) { window.ApataniVoice.stop(); window.ApataniSpeech.stopSpeaking(); setSpeaking(false); return; }
    setSpeaking(true);
    try {
      if (last.toApatani) {
        await window.ApataniVoice.speak(last.say || last.ap, {
          rate: rate(),
          onWord: (i) => document.querySelectorAll("#output-area .w").forEach((w) => w.classList.toggle("speaking", +w.dataset.wi === i)),
          onEnd: () => setSpeaking(false)
        });
      } else {
        const lang = LANGS.get(last.outIsEnglish ? "en" : last.lang);
        await window.ApataniSpeech.speak(last.out, lang.bcp, { rate: rate() });
        setSpeaking(false);
      }
    } catch (e) { setSpeaking(false); toast(e.message, 5000); }
  });
  $("wav-btn").addEventListener("click", async () => {
    if (!last || !last.toApatani) return;
    try {
      const blob = await window.ApataniVoice.exportWav(last.say || last.ap, { rate: rate() });
      if (!blob) return;
      if (isDeva(last.say || last.ap)) toast(t("The file has the Apatani words only. The Hindi words are read by this device's Hindi voice, which cannot be saved."), 5000);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = everyday(last.ap).replace(/[^\w\s-]/g, "").trim().slice(0, 40).replace(/\s+/g, "_") + ".wav";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch (e) { toast(e.message); }
  });

  // ---------- speech input ----------
  let micState = null;
  const micPanel = $("mic-panel");
  function closeMic() { micPanel.hidden = true; micPanel.innerHTML = ""; $("mic-btn").classList.remove("live"); micState = null; }

  function offlineConsent(what, size, onYes) {
    micPanel.hidden = false;
    micPanel.innerHTML = `<p>${esc(t("{what} needs a one-time download of about {size}, which then runs on this device and is cached.", { what: t(what), size }))}</p>
      <div class="row"><button type="button" class="primary-btn" id="mic-consent">${t("Download and continue")}</button><button type="button" class="text-btn" id="mic-cancel">${t("Cancel")}</button></div>`;
    $("mic-consent").onclick = () => { prefs = S.savePrefs({ offlineModels: true }); onYes(); };
    $("mic-cancel").onclick = closeMic;
  }

  async function recordWithPanel(label, maxSeconds) {
    micPanel.hidden = false;
    micPanel.innerHTML = `<div class="rec-row"><span class="rec-dot"></span><span>${esc(label)}</span><span class="meter"><i id="mic-level"></i></span><button type="button" class="secondary-btn" id="mic-stop">${t("Done")}</button></div>`;
    $("mic-btn").classList.add("live");
    const rec = await window.ApataniSpeech.record({ maxSeconds, onLevel: (v) => { const m = $("mic-level"); if (m) m.style.width = Math.min(100, v * 160) + "%"; } });
    micState = rec;
    $("mic-stop").onclick = () => rec.stop();
    return rec.stop();
  }

  async function apatniMic() {
    if (!prefs.offlineModels && !window.ApataniSTT.isLoaded()) return offlineConsent("Speaking Apatani", "77 MB", apatniMic);
    let audio;
    try { audio = await recordWithPanel(t("Say a word or a short sentence in Apatani…"), 8); }
    catch (e) { closeMic(); return toast(e.message, 5000); }
    $("mic-btn").classList.remove("live");
    micPanel.innerHTML = `<p class="fine" id="mic-status">${t("Listening back…")}</p>`;
    try {
      const r = await window.ApataniSTT.recognize(audio, (p) => { const s = $("mic-status"); if (s) s.textContent = t("Downloading the phone recogniser {pct}% of {mb} MB…", { pct: Math.round(p.fraction * 100), mb: Math.round(p.totalMB || 77) }); });
      renderPickList(r);
    } catch (e) { micPanel.innerHTML = `<p class="error-msg">${esc(e.message)}</p>`; }
  }

  function renderPickList(r) {
    if (prefs.otherLang === "hi" && HL.ready()) {
      const hi = (ap) => { try { return window.ApataniAp2Hi.translate(ap).text; } catch (e) { return ""; } };
      r.sentences.forEach((s) => { s.en = hi(s.ap) || s.en; });
      r.words.forEach((w) => { w.en = hiMeaning((L.ap(w.a) || [])[0]) || w.en; });
    }
    if (!r.words.length && !r.sentences.length) { micPanel.innerHTML = `<p class="fine">${t("Nothing was heard. Try again closer to the microphone.")}</p>`; return; }
    const item = (kind, ap, en, au, i) => `<li><button type="button" class="pick" data-kind="${kind}" data-i="${i}">${esc(apSpell(ap))}</button><span class="pick-en">${esc(en || "")}</span>${au ? `<button type="button" class="icon-btn sm" data-au="${esc(au)}" title="${esc(t("Hear the recording"))}" aria-label="${esc(t("Hear the recording"))}">${ic("play")}</button>` : ""}</li>`;
    micPanel.innerHTML = `<div class="pick-head"><span>${t("Heard:")} <code>${esc(r.heard)}</code></span><button type="button" class="text-btn" id="mic-close">${t("Close")}</button></div>
      <p class="fine">${t("Apatani speech recognition is experimental: the right answer is usually among these. Pick one.")}</p>
      ${r.sentences.length ? `<h4>${t("Sentences")}</h4><ul class="pick-list">${r.sentences.map((s, i) => item("s", s.ap, s.en, null, i)).join("")}</ul>` : ""}
      ${r.words.length ? `<h4>${t("Words")}</h4><ul class="pick-list">${r.words.map((w, i) => item("w", w.a, w.en, w.au, i)).join("")}</ul>` : ""}`;
    $("mic-close").onclick = closeMic;
    micPanel.onclick = (e) => {
      const au = e.target.closest("[data-au]");
      if (au) { window.ApataniVoice.playClip(au.dataset.au); return; }
      const p = e.target.closest(".pick");
      if (!p) return;
      const inp = $("src-input");
      if (p.dataset.kind === "s") inp.value = r.sentences[+p.dataset.i].ap;
      else inp.value = (inp.value.trim() ? inp.value.trim() + " " : "") + r.words[+p.dataset.i].a;
      closeMic(); syncInput();
      translate();
    };
  }

  async function otherMic() {
    const lang = otherLang();
    const SP = window.ApataniSpeech;
    if (SP.sttSupported()) {
      micPanel.hidden = false;
      micPanel.innerHTML = `<div class="rec-row"><span class="rec-dot"></span><span>${esc(t("Listening ({lang})…", { lang: langName(lang) }))}</span><button type="button" class="secondary-btn" id="mic-stop">${t("Done")}</button></div>`;
      $("mic-btn").classList.add("live");
      try {
        const h = SP.listen(lang.bcp, {
          onInterim: (t) => { $("src-input").value = t; syncInput(); },
          onFinal: (t) => { $("src-input").value = t; syncInput(); translate(); },
          onError: (e) => toast(e.message, 5000),
          onEnd: closeMic
        });
        micState = h;
        $("mic-stop").onclick = () => h.stop();
      } catch (e) { closeMic(); toast(e.message); }
      return;
    }
    if (!lang.whisper) return toast(t("Speech input for {lang} is not available in this browser.", { lang: langName(lang) }), 5000);
    if (!prefs.offlineModels) return offlineConsent("Speech input in this browser", "80 MB", otherMic);
    let audio;
    try { audio = await recordWithPanel(t("Speak now ({lang})…", { lang: langName(lang) }), 15); } catch (e) { closeMic(); return toast(e.message, 5000); }
    micPanel.innerHTML = `<p class="fine" id="mic-status">${t("Transcribing on this device…")}</p>`;
    try {
      const t = await SP.whisper(audio, lang.whisper, (p) => { const s = $("mic-status"); if (s) s.textContent = UI.t("Downloading Whisper {pct}%…", { pct: Math.round(p.fraction * 100) }); });
      closeMic();
      if (t) { $("src-input").value = t; syncInput(); translate(); } else toast(UI.t("Nothing was heard."));
    } catch (e) { micPanel.innerHTML = `<p class="error-msg">${esc(e.message)}</p>`; }
  }

  $("mic-btn").addEventListener("click", () => {
    if (micState) { micState.stop(); return; }
    srcIsAp() ? apatniMic() : otherMic();
  });

  // ---------- dictionary ----------
  let dictShown = 0, dictResults = [], topic = "Family";
  const PAGE = 60, TOPICS = window.APATANI_TOPICS || [];
  const POS = { n: "noun", v: "verb", adj: "adjective", adv: "adverb", pron: "pronoun", num: "number", class: "counting word", interj: "exclamation", conj: "conjunction", post: "after the noun", part: "particle" };
  /** The entries of a topic (js/data/topics.js), in its order: the dictionary entry with that headword and meaning. */
  const topicEntries = (id) => ((TOPICS.find((x) => x.id === id) || {}).words || []).map(([a, g]) => {
    const re = new RegExp("\\b" + g + "\\b", "i");
    return (L.ap(a) || []).filter((e) => e.a === a && re.test(e.e)).sort((x, y) => (y.src === "TA") - (x.src === "TA") || !!y.au - !!x.au)[0];
  }).filter(Boolean);
  function renderTopics() {
    const q = $("dict-search").value.trim();
    $("dict-topics").hidden = !!q;
    $("dict-topics").innerHTML = [...TOPICS.map((x) => x.id), ""].map((id) => `<button type="button" class="chip${id === topic ? " active" : ""}" aria-pressed="${id === topic}" data-topic="${esc(id)}">${esc(t(id || "All words"))}</button>`).join("");
  }
  $("dict-topics").addEventListener("click", (e) => { const b = e.target.closest("[data-topic]"); if (b) { topic = b.dataset.topic; if (topic && $("dict-src").value !== "TA") $("dict-src").value = "all"; renderDictionary(true); } });
  function dictSearch() {
    const q = $("dict-search").value.trim();
    const src = $("dict-src").value, audioOnly = $("dict-audio").checked;
    let list;
    if (isDeva(q)) {
      // Hindi search: whole words first, then the rest
      const ql = q.replace(/[।?!.,]/g, "").trim(), all = L.entries.map((e) => [e, hiMeaning(e)]).filter(([, h]) => h.includes(ql));
      const rank = (h) => (h.split(", ").indexOf(ql) + 1 || (h.split(/[ ,]+/).includes(ql) ? 20 : 40));
      return all.sort((a, b) => rank(a[1]) - rank(b[1]) || (b[0].f || 0) - (a[0].f || 0)).map(([e]) => e).filter((e) => (src === "all" || e.src === src || (src === "x" && e.extra)) && (!audioOnly || e.au));
    }
    // no search: the chosen topic; for all words Tanw Aguñ by frequency, or the whole of the chosen source
    if (!q && topic) list = topicEntries(topic);
    else if (!q) list = src === "all" || src === "TA" ? L.entries.filter((e) => e.src === "TA").slice().sort((a, b) => (b.f || 0) - (a.f || 0))
      : L.entries.filter((e) => (src === "x" ? e.extra : e.src === src));
    else {
      const seen = new Set(); list = [];
      const add = (e) => { if (e && !seen.has(e.id)) { seen.add(e.id); list.push(e); } };
      (L.ap(q) || []).forEach(add);
      (L.en(q.toLowerCase()) || []).forEach((c) => add(c.entry));
      const ql = q.toLowerCase(), qk = L.loose(q);
      for (const e of L.entries) {
        if (list.length > 400) break;
        if (L.loose(e.a).startsWith(qk) || (ql.length > 2 && new RegExp("\\b" + ql.replace(/[^\w\s]/g, "")).test(String(e.e).toLowerCase()))) add(e);
      }
    }
    return list.filter((e) => (src === "all" || e.src === src || (src === "x" && e.extra)) && (!audioOnly || e.au));
  }
  function renderDictionary(reset) {
    if (reset && isDeva($("dict-search").value) && !HL.ready()) {
      $("dict-results-count").textContent = t("Loading the Hindi words…");
      HL.load().then(() => renderDictionary(true)).catch((e) => { $("dict-results-count").textContent = e.message; });
      return;
    }
    const showHi = HL.ready() && (wantsHindi() || isDeva($("dict-search").value));
    if (reset) { dictResults = dictSearch(); dictShown = 0; $("dict-grid").innerHTML = ""; }
    const next = dictResults.slice(dictShown, dictShown + PAGE);
    dictShown += next.length;
    if (reset) renderTopics();
    $("dict-grid").insertAdjacentHTML("beforeend", next.map((e) => {
      const ex = (e.rec && e.rec.x) || [], hi = showHi ? hiMeaning(e) : "";
      return `<article class="dict-card">
        <div class="dict-head"><h3>${apHTML(e.a, "dict-word")}</h3>${e.au ? `<button type="button" class="icon-btn sound" data-au="${esc(e.au)}" title="${esc(t("Hear the recording"))}" aria-label="${esc(t("Hear the recording"))}: ${esc(apSpell(e.a))}">${ic("play")}</button>` : ""}</div>
        ${hi ? `<p class="dict-gloss" lang="hi">${esc(hi)}</p><p class="dict-en">${esc(e.e)}</p>` : `<p class="dict-gloss">${esc(e.e)}</p>`}
        ${ex.slice(0, 2).map(([a, en]) => `<p class="dict-ex"><span class="ap">${esc(apSpell(a))}</span><br />${esc((showHi && spokenHindi(a)) || en)}</p>`).join("")}
        <p class="dict-sub">${[POS[e.p] ? esc(t(POS[e.p])) : "", e.ipa ? `<span class="ipa">/${esc(e.ipa)}/</span>` : "", `<span${e.extra ? ` title="${esc(e.extra.label)}"` : ""}>${esc(srcShort(e.src))}</span>`].filter(Boolean).join(" · ")}</p>
      </article>`;
    }).join(""));
    $("dict-results-count").textContent = !dictResults.length ? t("No entries found") : dictShown < dictResults.length ? t("Showing {n} of {m}", { n: dictShown, m: dictResults.length }) : t("{n} words", { n: dictShown });
    $("dict-load-more").hidden = dictShown >= dictResults.length;
  }
  // the topics come from Tanw Aguñ, so choosing a source looks through all of its words
  $("dict-src").addEventListener("change", () => { if (!$("dict-search").value.trim()) topic = ""; });
  let dictTimer = 0;
  $("dict-search").addEventListener("input", () => { clearTimeout(dictTimer); dictTimer = setTimeout(() => renderDictionary(true), 220); });
  $("dict-src").addEventListener("change", () => renderDictionary(true));
  $("dict-audio").addEventListener("change", () => renderDictionary(true));
  $("dict-load-more").addEventListener("click", () => renderDictionary(false));
  $("dict-grid").addEventListener("click", (e) => { const b = e.target.closest("[data-au]"); if (b) window.ApataniVoice.playClip(b.dataset.au).catch((err) => toast(err.message)); });

  // ---------- phrasebook & grammar ----------
  /** A sentence of the dictionaries or the phrasebook in Hindi, when its Hindi version was written with it. */
  function spokenHindi(ap) {
    if (!HL.ready() || !wantsHindi()) return "";
    const r = window.ApataniAp2Hi.translate(ap);
    return r.sentences.length && r.sentences.every((s) => s.memory) ? r.text : "";
  }
  let phraseCat = "";
  function renderPhrasebook() {
    const all = G.phrasebook || [], cats = [...new Set(all.map((p) => p.category))], hiPage = UI.lang() === "hi";
    $("phrase-cats").innerHTML = ["", ...cats].map((c) => `<button type="button" class="chip${c === phraseCat ? " active" : ""}" aria-pressed="${c === phraseCat}" data-cat="${esc(c)}">${esc(t(c || "All"))}</button>`).join("");
    $("phrasebook-list").innerHTML = cats.filter((c) => !phraseCat || c === phraseCat).map((c) => `<section class="phrase-group"><h3>${esc(t(c))}</h3>` + all.filter((p) => p.category === c).map((p) => {
      const hi = spokenHindi(p.aldc), note = p.note && t(p.note);
      return `<div class="phrase-row"><button type="button" class="icon-btn sound" data-say="${esc(p.aldc)}" title="${esc(t("Listen"))}" aria-label="${esc(t("Listen"))}: ${esc(apSpell(p.aldc))}">${ic("play")}</button>
        <div class="phrase-main"><p>${apHTML(p.aldc, "phrase-ap")}</p>${hi ? `<p class="phrase-tr" lang="hi">${esc(hi)}</p>` : ""}${hi && hiPage ? "" : `<p class="${hi ? "phrase-en" : "phrase-tr"}">${esc(p.en)}</p>`}${note ? `<p class="fine">${esc(note)}</p>` : ""}</div>
        <button type="button" class="text-btn" data-use="${esc(p.aldc)}">${t("Word by word")}</button></div>`; }).join("") + "</section>").join("");
  }
  $("phrase-cats").addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (b) { phraseCat = b.dataset.cat; renderPhrasebook(); } });
  document.querySelectorAll("[data-learn]").forEach((b) => b.addEventListener("click", () => {
    pressed("[data-learn]", (x) => x === b);
    $("learn-phrases").hidden = b.dataset.learn !== "phrases"; $("learn-grammar").hidden = b.dataset.learn !== "grammar";
  }));
  $("phrasebook-list").addEventListener("click", (e) => {
    const s = e.target.closest("[data-say]");
    if (s) { window.ApataniVoice.speak(s.dataset.say, { rate: rate() }).catch((err) => toast(err.message)); return; }
    const u = e.target.closest("[data-use]");
    if (u) { prefs = S.savePrefs({ toApatani: false }); renderLangBar(); $("src-input").value = u.dataset.use; showTab("translator"); syncInput(); translate(); }
  });

  function renderGrammarTables() {
    const P = G.pronouns || {};
    const PN = { "1sg": "I", "2sg": "you", "3sg": "he / she", "1pl": "we", "1pl.incl": "we (with you)", "1pl.excl": "we (without you)", "2pl": "you all", "3pl": "they", "1du": "we two", "2du": "you two", "3du": "they two" };
    const hi = UI.lang() === "hi", head = (...h) => `<thead><tr>${h.map((x) => `<th scope="col">${x ? esc(t(x)) : ""}</th>`).join("")}</tr></thead>`;
    $("pronoun-table").innerHTML = head("", "subject", "my / your…", "object", "for", "has") + "<tbody>" +
      Object.keys(P).map((k) => `<tr><th scope="row">${esc(t(PN[k] || k))}</th>${["nom", "gen", "acc", "dat", "poss"].map((c) => `<td class="ap">${esc(P[k][c] ? apSpell(P[k][c]) : "—")}</td>`).join("")}</tr>`).join("") + "</tbody>";
    $("suffix-table").innerHTML = head("ending", "meaning") + "<tbody>" +
      (G.suffixes || []).map((s) => `<tr><td class="ap">-${esc(apSpell(s.form))}</td><td>${esc(t(s.gloss))}</td></tr>`).join("") + "</tbody>";
    $("classifier-table").innerHTML = head(...["word", "used for"].concat(hi ? [] : "examples")) + "<tbody>" +
      (G.classifiers || []).map((c) => `<tr><td class="ap">${esc(apSpell(c.clf))}</td><td>${esc(t(c.gloss))}</td>${hi ? "" : `<td class="fine">${esc((c.nouns || []).slice(0, 8).join(", "))}</td>`}</tr>`).join("") + "</tbody>";
    $("alphabet-table").innerHTML = head("letter", "sound", "everyday", "example") + "<tbody>" +
      (G.alphabet || []).map((a) => `<tr><td class="ap">${esc(a.letter)}</td><td>/${esc(a.ipa)}/</td><td>${esc(hi ? t(a.everyday) : a.everyday)}</td><td><span class="ap">${esc(a.example || "")}</span> ${esc(t(a.gloss || ""))}</td></tr>`).join("") + "</tbody>";
  }

  // ---------- saved ----------
  const del = (attr, id) => `<button type="button" class="icon-btn bare danger" data-${attr}="${id}" title="${esc(t("Delete"))}" aria-label="${esc(t("Delete"))}">${ic("trash")}</button>`;
  function renderSaved() {
    const favs = S.getFavorites();
    $("favorites-list").innerHTML = favs.length ? favs.map((f) => `<div class="saved-item">
        <button type="button" class="icon-btn sound" data-say="${esc(f.ap)}" title="${esc(t("Listen"))}" aria-label="${esc(t("Listen"))}: ${esc(apSpell(f.ap))}">${ic("play")}</button>
        <div class="saved-main"><p>${apHTML(f.ap, "phrase-ap")}</p><p>${esc(f.en)}</p>
        <input type="text" class="note-input" data-note="${f.id}" value="${esc(f.note)}" placeholder="${esc(t("Add a note"))}" aria-label="${esc(t("Add a note"))}" /></div>${del("del-fav", f.id)}</div>`).join("")
      : `<p class="empty">${t("Nothing saved yet. Press the star under a translation to keep it here.")}</p>`;
    const filter = ($("history-filter").value || "").toLowerCase(), every = S.getHistory();
    const hist = every.filter((h) => !filter || (h.src + " " + h.out).toLowerCase().includes(filter));
    const name = (c) => (c === "apt" ? t("Apatani") : LANGS.get(c) ? langName(LANGS.get(c)) : c);
    $("clear-history-btn").hidden = $("history-filter").hidden = !every.length;
    $("history-list").innerHTML = hist.length ? hist.slice(0, 80).map((h) => `<div class="saved-item">
        <button type="button" class="saved-main" data-load="${h.id}"><span class="fine">${esc(name(h.from))} → ${esc(name(h.to))}</span><span>${esc(h.from === "apt" ? apSpell(h.src) : h.src)}</span><b>${esc(h.to === "apt" ? apSpell(h.out) : h.out)}</b></button>${del("del-hist", h.id)}</div>`).join("")
      : `<p class="empty">${every.length ? t("No entries found") : t("Your translations will be listed here.")}</p>`;
    const cor = S.getCorrections();
    $("corrections-list").innerHTML = cor.length ? cor.map((c) => `<div class="saved-item"><div class="saved-main"><p>${apHTML(c.ap, "phrase-ap")}</p><p>${esc(c.en)}</p></div>${del("del-cor", c.id)}</div>`).join("")
      : `<p class="empty">${t("No corrections yet. You can add one under any translation.")}</p>`;
  }
  $("tab-storage").addEventListener("click", (e) => {
    const t = e.target.closest("button, input") || e.target;
    if (t.dataset.say) { window.ApataniVoice.speak(t.dataset.say, { rate: rate() }).catch((err) => toast(err.message)); return; }
    if (t.dataset.delFav) { S.deleteFavorite(t.dataset.delFav); renderSaved(); syncFav(); return; }
    if (t.dataset.delHist) { S.deleteHistory(t.dataset.delHist); renderSaved(); return; }
    if (t.dataset.delCor) { S.deleteCorrection(t.dataset.delCor); resetMemories(); renderSaved(); return; }
    const ld = t.closest("[data-load]");
    if (ld) {
      const h = S.getHistory().find((x) => x.id === ld.dataset.load);
      if (!h) return;
      prefs = S.savePrefs(h.to === "apt" ? { toApatani: true, otherLang: h.from } : { toApatani: false, otherLang: h.to });
      readAs = ""; renderLangBar(); $("src-input").value = h.src; showTab("translator"); syncInput(); translate();
    }
  });
  $("tab-storage").addEventListener("change", (e) => { if (e.target.dataset.note) S.updateFavoriteNote(e.target.dataset.note, e.target.value); });
  $("history-filter").addEventListener("input", renderSaved);
  $("clear-history-btn").addEventListener("click", () => { if (confirm(t("Clear all translation history in this browser?"))) { S.clearHistory(); renderSaved(); } });
  $("export-json-btn").addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([S.exportAll()], { type: "application/json" }));
    a.download = "tanw-agun-backup.json"; a.click();
  });
  $("import-json-input").addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { S.importAll(await f.text()); prefs = S.getPrefs(); renderSaved(); applyTheme(); syncOrthoButtons(); syncSlow(); renderLangBar(); toast(t("Backup restored")); } catch (err) { toast(t("Could not read that file: {e}", { e: err.message })); }
    e.target.value = "";
  });

  // ---------- settings ----------
  function renderSettings() {
    const AI = window.ApataniAI;
    $("ai-model").textContent = AI.MODEL;
    $("ai-key").value = "";
    $("ai-key").placeholder = AI.getKey() ? t("Key saved") + " (••••" + AI.getKey().slice(-4) + ")" : "sk-ant-…";
    $("ai-remove").hidden = !AI.getKey();
    $("ai-on").checked = AI.isEnabled();
    $("ai-on").disabled = !AI.getKey();
    $("offline-on").checked = !!prefs.offlineModels;
    const X = window.ApataniContext;
    if (X) {
      $("ctx-on").checked = prefs.context !== false;
      const st = X.stats(), n = Object.keys(X.memory()).length;
      $("ctx-stats").textContent = n ? t("Words you picked a meaning for: {n}", { n }) : t("You have not picked any meanings yet.");
      $("ctx-forget").hidden = !n;
    }
  }
  $("ai-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const k = $("ai-key").value.trim();
    if (!/^sk-ant-/.test(k)) { toast(t("That does not look like an Anthropic API key (it should start with sk-ant-).")); return; }
    window.ApataniAI.setKey(k); window.ApataniAI.setEnabled(true);
    renderSettings(); renderLangBar(); toast(t("Key saved. AI mode is on."));
  });
  $("ai-remove").addEventListener("click", () => { window.ApataniAI.clearKey(); renderSettings(); renderLangBar(); toast(t("Key removed from this browser.")); });
  $("ai-on").addEventListener("change", (e) => { window.ApataniAI.setEnabled(e.target.checked); renderLangBar(); });
  $("offline-on").addEventListener("change", (e) => { prefs = S.savePrefs({ offlineModels: e.target.checked }); });
  if (window.ApataniContext) window.ApataniContext.setEnabled(prefs.context !== false);
  $("ctx-on").addEventListener("change", (e) => { prefs = S.savePrefs({ context: e.target.checked }); window.ApataniContext.setEnabled(e.target.checked); toast(e.target.checked ? t("Context is on.") : t("Context is off: each word gets its most common meaning.")); });
  $("ctx-forget").addEventListener("click", () => { if (!confirm(t("Forget every meaning you picked?"))) return; window.ApataniContext.forget(); renderSettings(); toast(t("Forgotten.")); });

  $("check-support").addEventListener("click", async () => {
    const table = $("support-table");
    table.innerHTML = `<tbody><tr><td>${t("Checking…")}</td></tr></tbody>`;
    const SP = window.ApataniSpeech;
    const rows = await Promise.all(LANGS.list.map(async (l) => {
      const v = await SP.voiceFor(l.bcp);
      const a = l.direct ? null : await window.ApataniPivot.availability(l.code);
      const tr = l.direct ? t("on this device") : [a.chrome === "available" ? t("browser") : /downloadable|downloading/.test(a.chrome) ? t("browser, after a download") : null,
        a.opus !== "no" ? t("offline model") + (a.opus === "basic" ? " " + t("(basic)") : a.opus === "into English only" ? " " + t("(into English only)") : "") : null, a.ai ? t("AI mode") : null].filter(Boolean).join(", ") || "—";
      const stt = SP.sttSupported() ? t("browser") : (l.whisper ? t("Whisper, offline") : "—");
      return `<tr><th scope="row">${esc(langName(l))}</th><td>${esc(tr)}</td><td>${v ? esc(v.name) : "—"}</td><td>${esc(stt)}</td></tr>`;
    }));
    const ap = `<tr class="hl"><th scope="row">${t("Apatani")}</th><td>${t("on this device")}${window.ApataniAI.isEnabled() ? " + " + t("AI mode") : ""}</td><td>${t("a speaker's recordings")}</td><td>${t("pick from suggestions, after a download")}</td></tr>`;
    table.innerHTML = `<thead><tr>${[t("Language"), t("Translation with Apatani"), t("Voice"), t("Speech input")].map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${ap}${rows.join("")}</tbody>`;
  });

  function renderSources() {
    const st = L.stats();
    const xCount = (id) => ((extraSrc(id) || {}).entries || []).length.toLocaleString();
    const num = { ta: st.ta.toLocaleString(), dal: st.dal.toLocaleString(), dalx: ((window.APATANI_DAL && window.APATANI_DAL.examples) || []).length.toLocaleString(), stedt: xCount("x-STEDT"), abr87: xCount("x-ABR87"), tnl: xCount("x-TNL"),
      abr85: ((window.APATANI_EXTRA_EXAMPLES) || []).filter((x) => x.src === "x-ABR85").length.toLocaleString(), tnlx: ((window.APATANI_EXTRA_EXAMPLES) || []).filter((x) => x.src === "x-TNL").length.toLocaleString() };
    $("sources").innerHTML = UI.has("h.sources") && UI.lang() === "hi" ? t("h.sources", num) : `
      <p><b>Educational use.</b> This site is a free, non-commercial educational project for learners of Apatani. It is not an official translation service and is not affiliated with the Apatani Language Development Committee (ALDC), the Apatani Language Society or the dictionaries' authors. Please do not use it, or the data in it, commercially. If you are a rights holder and want something changed or removed, open an issue on the project's GitHub repository.</p>
      <p><b>Tanw Aguñ</b> — the ALDC Apatani dictionary by Tage Kanno, Hage Yaapa and others (language.apatani.org), ${st.ta.toLocaleString()} entries and 3,686 native-speaker recordings. Licence: CC BY 4.0.</p>
      <p><b>Dictionary of the Apatani Language</b> — Apatani Language Project, compiled by Pascal Bouchery with Apatani contributors (2009), ${st.dal.toLocaleString()} entries and ${((window.APATANI_DAL && window.APATANI_DAL.examples) || []).length.toLocaleString()} example sentences. Its notice allows private and educational, non-commercial use; this site is non-commercial.</p>
      <p><b>Older sources</b>, used with the permission of their rights holders, and only when the two dictionaries above have no word (the word’s own card says so): <b>STEDT</b>, the Sino-Tibetan Etymological Dictionary and Thesaurus (James A. Matisoff, University of California, Berkeley), whose Apatani records are Sun's (1993) transcription of Abraham (1985) and Simon (1972), ${xCount("x-STEDT")} words; <b>P. T. Abraham (1987)</b>, <i>Apatani–English–Hindi Dictionary</i>, Central Institute of Indian Languages, Mysore, ${xCount("x-ABR87")} words read from a scan; <b>P. T. Abraham (1985)</b>, <i>Apatani Grammar</i>, CIIL, ${((window.APATANI_EXTRA_EXAMPLES) || []).filter((x) => x.src === "x-ABR85").length.toLocaleString()} example sentences read from a scan; and the <b>Tanilogy</b> language dataset on GitHub (Hari dialect), ${xCount("x-TNL")} words and ${((window.APATANI_EXTRA_EXAMPLES) || []).filter((x) => x.src === "x-TNL").length.toLocaleString()} example sentences. Their spellings were converted to the ALDC alphabet, and their tone marks were not kept.</p>
      <p><b>Grammar</b> — Mark W. Post &amp; Tage Kanno (2013), “Apatani phonology and lexicon, with a special focus on tone”, <i>Himalayan Linguistics</i> 12(1); the DAL grammar notes; Tanw Aguñ.</p>
      <p><b>Hindi</b> — the dictionaries give their meanings in English. The Hindi meanings (for about 18,570 entries) and the Hindi versions of the example sentences were written for this project by Claude (Anthropic) from those English meanings, and no speaker has checked them yet. If one is wrong, please save a correction or open an issue.</p>
      <p><b>Nearest words and word classes</b> — WordNet 3.0, Princeton University (2006), for the synonyms and broader words marked ≈ and the word classes used to choose meanings by context. WordNet 3.0 Copyright 2006 by Princeton University. All rights reserved.</p>
      <p><b>Help train</b> — translations and recordings sent by speakers belong to them, and are used only as they agreed: for this free tool and for non-commercial educational and research use.</p>
      <p><b>Software</b> — compromise (MIT) for English grammar; @anthropic-ai/sdk (Apache-2.0) for AI mode; transformers.js and ONNX Runtime (Apache-2.0/MIT); Opus-MT models (Helsinki-NLP, CC BY 4.0); Whisper (MIT); the phone recogniser air-air/xlsr-53-espeak-student (Apache-2.0).</p>
      <p><b>How accurate is it?</b> The dictionary engine finds about 97–99% of the words in everyday English sentences, and its grammar handles questions, negation, tense by person, possession, “if/when/because” clauses and relative clauses. Word order and endings are right for most simple sentences but not all; idioms and complex sentences are often wrong. Apatani → English recognises most attested forms. Compared with what speakers wrote in 107 example sentences of Abraham's 1985 grammar, 55% of the words match from English to Apatani and 55% back, 57% from Hindi and 63% into Hindi. On all 2,466 example sentences the figures are 38%, 39%, 38% and 47%. The word choices were tested on sentences they were not taken from; the grammar rules were written with the sentences in view. A sentence can often be said in more than one way, so a word that does not match is not always wrong. Apatani speech recognition picks the right word first about 44% of the time and within the top five about 73% of the time. Nothing here has yet been reviewed by a panel of fluent speakers: please save corrections, and check anything important with a native speaker.</p>`;
    $("lex-stats").textContent = t("{n} dictionary entries", { n: (st.ta + st.dal + (st.extra || 0)).toLocaleString() });
  }

  // ---------- start ----------
  // first visit with the page in Hindi (e.g. a ?ui=hi link): translate Hindi ⇄ Apatani
  if (UI.lang() === "hi" && prefs.otherLang === "en" && !S.getHistory().length) prefs = S.savePrefs({ otherLang: "hi" });
  applyTheme(); syncOrthoButtons(); renderLangBar(); renderPhrasebook(); renderGrammarTables(); renderSaved(); renderSources();
  setBusy(false); setSpeaking(false); clearOutput(); route();
  if ($("src-input").value.trim()) { syncInput(); translate(true); } // typed before the dictionaries had loaded, or kept by the browser
  // Page language changed (English ⇄ हिंदी): redraw what this file built.
  window.addEventListener("uilang", (e) => {
    // someone reading the page in Hindi most likely wants Hindi ⇄ Apatani, and the other way round
    // (but a sentence already typed keeps the language it was typed in)
    const text = $("src-input").value.trim();
    if (prefs.toApatani && text) { /* keep */ }
    else if (e.detail === "hi" && prefs.otherLang === "en") prefs = S.savePrefs({ otherLang: "hi" });
    else if (e.detail === "en" && prefs.otherLang === "hi") prefs = S.savePrefs({ otherLang: "en" });
    renderLangBar();
    if (!busy) setBusy(false);
    setSpeaking(speaking);
    if (last && last.lang !== prefs.otherLang) translate(true); else if (last) renderOutput(last); else clearOutput();
    renderSources(); renderPhrasebook(); renderGrammarTables(); renderSaved();
    if (!$("tab-settings").hidden) { renderSettings(); $("support-table").innerHTML = ""; }
    if (!$("tab-dictionary").hidden) renderDictionary(true);
  });
})();
