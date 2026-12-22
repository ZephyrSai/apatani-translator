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
  const HL = window.ApataniHindiLoad;
  const isDeva = (s) => /[\u0900-\u097F]/.test(String(s || ""));
  const wantsHindi = () => prefs.otherLang === "hi" || UI.lang() === "hi";
  /** The Hindi meaning of a dictionary entry, once the Hindi words are loaded. */
  function hiMeaning(e) {
    if (!HL.ready() || !e) return "";
    const m = window.ApataniAp2Hi.meaning(e);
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
    asHindi: "This was read as Hindi and translated into Apatani.",
    asEnglish: "This was read as English. For Hindi, type in Devanagari letters (हिंदी)."
  };
  const noteText = (n) => (typeof n === "string" ? n : t(NOTE[n.id] || n.id, { w: (n.words || []).map((w) => "“" + w + "”").join(", ") }));
  const fmtPct = (x) => Math.round((x || 0) * 100) + "%";
  const SRC_LABEL = { TA: "Tanw Aguñ dictionary", DAL: "Dictionary of the Apatani Language (2009)", grammar: "grammar", inferred: "built by rule (not attested)", unknown: "not found", approx: "nearest word (≈)", hindi: "no Apatani word found: the Hindi word is kept", memory: "translation memory", name: "name", loan: "loanword", number: "number" };

  // the older sources (STEDT, Abraham 1987, Tanilogy) from window.APATANI_EXTRA: full and short labels
  const extraSrc = (src) => (window.APATANI_EXTRA || []).find((s) => s.id === src);
  const extraLabel = (src) => { const x = extraSrc(src); return x ? x.label : ""; };
  const srcShort = (src) => src === "TA" ? "Tanw Aguñ" : src === "DAL" ? "DAL" : (extraSrc(src) || {}).short || String(src).replace(/^x-/, "");

  // ---------- header, theme, orthography ----------
  function applyTheme() { document.documentElement.setAttribute("data-theme", prefs.theme); }
  $("theme-toggle").addEventListener("click", () => { prefs = S.savePrefs({ theme: prefs.theme === "dark" ? "light" : "dark" }); applyTheme(); });
  document.querySelectorAll(".seg-btn[data-ortho]").forEach((b) => b.addEventListener("click", () => {
    prefs = S.savePrefs({ orthography: b.dataset.ortho });
    syncOrthoButtons();
    if (last) renderOutput(last);
    renderPhrasebook(); renderDictionary(true); renderSaved();
  }));
  function syncOrthoButtons() { document.querySelectorAll(".seg-btn[data-ortho]").forEach((b) => b.classList.toggle("active", b.dataset.ortho === prefs.orthography)); }

  // ---------- tabs ----------
  document.querySelectorAll(".nav-tab").forEach((t) => t.addEventListener("click", () => {
    document.querySelectorAll(".nav-tab").forEach((x) => { x.classList.toggle("active", x === t); x.setAttribute("aria-selected", x === t); });
    document.querySelectorAll(".tab-panel").forEach((p) => { const on = p.id === "tab-" + t.dataset.tab; p.hidden = !on; p.classList.toggle("active", on); });
    if (t.dataset.tab === "dictionary") renderDictionary(true);
    if (t.dataset.tab === "storage") renderSaved();
    if (t.dataset.tab === "settings") renderSettings();
  }));
  function showTab(name) { document.querySelector(`.nav-tab[data-tab="${name}"]`).click(); }
  document.querySelectorAll("[data-show-tab]").forEach((b) => b.addEventListener("click", () => { showTab(b.dataset.showTab); window.scrollTo({ top: 0, behavior: "smooth" }); }));
  // a shareable link straight to the training section: …/#train
  if (/^#train/.test(location.hash)) setTimeout(() => showTab("train"), 0);
  window.addEventListener("hashchange", () => { if (/^#train/.test(location.hash)) showTab("train"); });
  document.querySelectorAll("[data-goto]").forEach((b) => b.addEventListener("click", () => {
    showTab(b.dataset.goto);
    const s = document.getElementById("sources"); if (s) s.scrollIntoView({ behavior: "smooth", block: "start" });
  }));

  // ---------- language bar ----------
  function langSelect() {
    const groups = LANGS.groups().map((g) => `<optgroup label="${esc(t(g))}">` + LANGS.list.filter((l) => l.group === g)
      .map((l) => `<option value="${l.code}"${l.code === prefs.otherLang ? " selected" : ""}>${UI.lang() === "hi" ? esc(langName(l)) : esc(l.name) + (l.native !== l.name ? " · " + esc(l.native) : "")}</option>`).join("") + "</optgroup>").join("");
    return `<select id="lang-select" aria-label="${esc(t("Language"))}">${groups}</select>`;
  }
  const apPill = () => `<span class="lang-fixed">${t("Apatani")} <small>Tanw Aguñ</small></span>`;

  const EXAMPLES = {
    en: ["How are you?", "I eat rice today.", "I will go to Ziro tomorrow.", "Where do you live?", "The children are playing in the field.", "If it rains, we will stay at home.", "The woman who sells vegetables is my aunt.", "Please give me some water."],
    hi: ["आप कैसे हैं?", "कल मैं ज़ीरो जाऊँगा।", "तुम कहाँ रहते हो?", "बच्चे खेत में खेल रहे हैं।", "अगर बारिश होगी तो हम घर पर रहेंगे।", "मेरी माँ खाना बना रही है।", "मुझे थोड़ा पानी दो।", "मोबाइल चार्ज कर दो।"],
    apt: ["No aya swdo lo?", "Qo swlo apiñ dwdu.", "Mò lemba ho dùudo.", "Nwka armyañ nw la?", "Molu apiñ dwnañdo.", "Mòkw oho milo hiñe dùu.", "Ude ho áamì zima."]
  };

  function renderLangBar() {
    const lang = otherLang();
    $("lang-left").innerHTML = prefs.toApatani ? langSelect() : apPill();
    $("lang-right").innerHTML = prefs.toApatani ? apPill() : langSelect();
    $("lang-select").addEventListener("change", (e) => { prefs = S.savePrefs({ otherLang: e.target.value }); renderLangBar(); if (srcIsAp() && $("src-input").value.trim()) translate(); });
    if (wantsHindi() && !HL.ready()) HL.load().then(() => { renderPhrasebook(); if (!$("tab-dictionary").hidden) renderDictionary(true); }).catch(() => { /* asked for again on Translate */ });
    const input = $("src-input");
    $("src-pill").textContent = srcIsAp() ? t("Apatani") : langName(lang);
    $("out-pill").textContent = srcIsAp() ? langName(lang) : t("Apatani (Tanw Aguñ)");
    $("src-hint").textContent = srcIsAp() ? t("ALDC or everyday spelling") : (lang.direct ? t("Words, questions or whole sentences") : t("Translated to English first, then to Apatani"));
    input.setAttribute("dir", !srcIsAp() && lang.dir === "rtl" ? "rtl" : "ltr");
    input.placeholder = srcIsAp() ? t("Type Apatani, e.g. No aya swdo lo?") : (lang.code === "en" ? t("Type English, e.g. I will go to Ziro tomorrow.") : lang.code === "hi" ? t("Type Hindi, e.g. कल मैं ज़ीरो जाऊँगा।") : t("Type {lang}…", { lang: langName(lang) }));
    const ex = srcIsAp() ? EXAMPLES.apt : (EXAMPLES[lang.code] || (lang.code === "en" ? EXAMPLES.en : []));
    $("example-chips").innerHTML = ex.length ? `<span class="chips-label">${t("Try:")}</span>` + ex.map((x) => `<button type="button" class="chip" data-example="${esc(x)}">${esc(srcIsAp() ? apSpell(x) : x)}</button>`).join("") : "";
    $("ai-badge").hidden = !window.ApataniAI.isEnabled();
    $("mic-btn").title = srcIsAp() ? t("Speak Apatani (on-device recogniser, suggestions to pick from)") : t("Speak {lang}", { lang: langName(lang) });
  }
  $("example-chips").addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (b) { $("src-input").value = b.dataset.example; translate(); } });
  $("swap-btn").addEventListener("click", () => {
    const carry = last ? (last.toApatani ? last.ap : last.out) : "";
    prefs = S.savePrefs({ toApatani: !prefs.toApatani });
    renderLangBar();
    if (carry) { $("src-input").value = carry; translate(); } else clearOutput();
  });

  // ---------- translation ----------
  function setBusy(on, label) {
    busy = on;
    const b = $("translate-btn");
    b.disabled = on;
    b.innerHTML = on ? esc(label || t("Translating…")) : `${esc(t("Translate"))} <kbd>⌘↵</kbd>`;
  }
  function progressMsg(p) {
    if (!p) return;
    const what = t(p.engine === "chrome" ? "browser language pack" : "model");
    const pct = p.fraction ? Math.round(p.fraction * 100) + "%" : "";
    setBusy(true, t("Downloading {what} {pct}{of}…", { what, pct, of: p.totalMB ? t(" of {mb} MB", { mb: Math.round(p.totalMB) }) : "" }));
  }
  function clearOutput() {
    last = null;
    $("output-area").innerHTML = `<p class="placeholder-msg">${t("The translation appears here, with a word-by-word breakdown showing where each word came from.")}</p>`;
    ["gloss-panel", "ai-panel", "engine-badge"].forEach((id) => ($(id).hidden = true));
    ["speak-btn", "wav-btn", "copy-btn", "fav-btn"].forEach((id) => ($(id).disabled = true));
    $("voice-note").textContent = "";
  }

  async function translate() {
    const text = $("src-input").value.trim();
    if (!text || busy) return;
    window.ApataniVoice.stop(); window.ApataniSpeech.stopSpeaking(); setSpeaking(false);
    // Hindi typed while the page is set to read Apatani or English: translate it from Hindi
    let turned = false;
    if (isDeva(text) && !/[a-z]/i.test(text) && (srcIsAp() || prefs.otherLang === "en")) {
      prefs = S.savePrefs({ toApatani: true, otherLang: ["mr", "ne"].includes(prefs.otherLang) ? prefs.otherLang : "hi" });
      turned = prefs.otherLang === "hi"; renderLangBar();
    }
    const lang = otherLang();
    const ai = window.ApataniAI.isEnabled();
    setBusy(true);
    const notes = turned ? [{ id: "asHindi" }] : [];
    const hindi = lang.code === "hi";
    try {
      if (hindi && !HL.ready()) { setBusy(true, t("Loading the Hindi words…")); await HL.load(); setBusy(true); }
      if (prefs.toApatani) {
        // Hindi typed in Devanagari goes straight to Apatani; English typed by mistake is read as English
        const direct = hindi && isDeva(text);
        if (hindi && !direct) notes.push({ id: "asEnglish" });
        let english = direct ? null : text, pivot = null;
        if (!lang.direct) {
          try { pivot = await window.ApataniPivot.translate(text, lang.code, "en", { onProgress: progressMsg }); english = pivot.text; notes.push(pivot.note); }
          catch (e) { if (!ai) throw e; english = null; notes.push(e.message); }
          setBusy(true);
        }
        const rule = direct ? window.ApataniHi2Ap.translate(text) : english ? window.ApataniEn2Ap.translate(english) : null;
        let aiRes = null, aiErr = null;
        if (ai) {
          setBusy(true, t("Asking Claude…"));
          try { aiRes = await window.ApataniAI.translate({ direction: "en2ap", text, sourceLang: direct || !hindi ? lang.code : "en", pivotEnglish: english, draft: rule }); }
          catch (e) { aiErr = e.message; }
        }
        last = { toApatani: true, src: text, lang: lang.code, english, pivot, rule, ai: aiRes, aiErr, notes,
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
        last = { toApatani: false, src: text, lang: lang.code, english, pivot, rule, ai: aiRes, aiErr, notes, out: out || english, outIsEnglish: !out, ap: text, engine: aiRes ? "AI" : "Dictionary engine" };
      }
      renderOutput(last);
      S.addHistory({ from: prefs.toApatani ? lang.code : "apt", to: prefs.toApatani ? "apt" : lang.code, src: text, out: prefs.toApatani ? last.ap : last.out, pivot: last.english, engine: last.engine });
    } catch (e) {
      clearOutput();
      $("output-area").innerHTML = `<p class="error-msg">${esc(e.message)}</p>`;
    } finally {
      setBusy(false);
    }
  }
  $("translate-btn").addEventListener("click", translate);
  $("src-input").addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); translate(); } });
  $("clear-input-btn").addEventListener("click", () => { $("src-input").value = ""; clearOutput(); $("src-input").focus(); });

  // Tokenise exactly as the Apatani voice does, so word highlighting lines up.
  function apSentenceHTML(ap) {
    let wi = 0;
    return (String(ap).match(/[^\s.,!?;:"“”()]+|[.,!?;:]+|\s+/g) || []).map((t) => {
      if (/^\s+$/.test(t)) return " ";
      if (/^[.,!?;:]+$/.test(t)) return esc(t);
      const unk = /^⟨.*⟩$/.test(t), hi = isDeva(t);
      return `<span class="w${unk ? " w-unk" : hi ? " w-hi" : ""}"${hi ? ' lang="hi"' : ""} data-wi="${wi++}">${esc(unk || hi ? t : apSpell(t))}</span>`;
    }).join("");
  }

  function approxNote(rule) {
    const n = (rule && rule.approx || []).length;
    return n ? t(" · {n} by nearest word (≈)", { n }) : "";
  }

  /** The non-Apatani side of a translation, as saved with it: the text itself, Hindi, or the English in between. */
  const meaningOf = (r) => (r.toApatani ? r.src : r.english || r.out);

  function renderOutput(r) {
    const lang = LANGS.get(r.lang);
    let html = "";
    if (r.toApatani) {
      html += `<div class="out-main">${apSentenceHTML(r.ap)}</div>`;
      if (prefs.orthography === "both" && everyday(r.ap) !== r.ap) html += `<div class="out-alt">${esc(everyday(r.ap))}</div>`;
      const kept = [...new Set((String(r.ap).match(/[\u0900-\u097F]+/g) || []))];
      if (kept.length) html += `<div class="out-kept">${t("Hindi words kept, because no Apatani word was found: {w}", { w: kept.map((w) => `<b lang="hi">${esc(w)}</b>`).join(", ") })}</div>`;
      if (!(lang && lang.direct) && r.english) html += `<div class="out-pivot"><span>${t("Via English")}</span> ${esc(r.english)}</div>`;
      if (r.rule && !r.ai) html += `<div class="out-meta">${t("{pct} of words found in the dictionaries", { pct: fmtPct(r.rule.coverage) })}${approxNote(r.rule)}</div>`;
    } else {
      html += `<div class="out-main"${lang && lang.dir === "rtl" && !r.outIsEnglish ? ' dir="rtl"' : ""}>${esc(r.out)}</div>`;
      if (r.english && r.lang !== "en") html += `<div class="out-pivot"><span>${t("English")}</span> ${esc(r.english)}</div>`;
      const gl = (r.rule.sentences || []).map((s) => s.gloss).filter(Boolean).join("  ·  ");
      if (gl) html += `<div class="out-gloss"><span>${t("Literally")}</span> ${esc(gl)}</div>`;
      html += `<div class="out-meta">${t("{pct} of Apatani words recognised", { pct: fmtPct(r.rule.coverage) })}${approxNote(r.rule)}</div>`;
    }
    $("output-area").innerHTML = html;
    const badge = $("engine-badge");
    badge.hidden = false;
    badge.textContent = t(r.ai ? "AI · checked against dictionary" : (r.rule && r.rule.sentences && r.rule.sentences.every((s) => s.memory) ? "From the dictionaries' examples" : "Dictionary engine"));
    ["speak-btn", "copy-btn", "fav-btn"].forEach((id) => ($(id).disabled = false));
    $("wav-btn").disabled = !r.toApatani;
    $("fav-btn").textContent = S.isFavorite(r.ap, meaningOf(r)) ? "★" : "☆";
    updateVoiceNote();
    renderAI(r);
    renderGloss(r);
  }

  function renderAI(r) {
    const p = $("ai-panel");
    if (!r.ai && !r.aiErr) { p.hidden = true; return; }
    p.hidden = false;
    if (r.aiErr) { p.innerHTML = `<div class="ai-head">AI mode</div><p class="error-msg">${esc(r.aiErr)} The dictionary engine's translation is shown instead.</p>`; return; }
    const a = r.ai;
    const ruleText = r.toApatani ? (r.rule ? r.rule.text : "") : r.rule.text;
    let h = `<div class="ai-head">AI mode <span class="conf conf-${esc(a.confidence)}">${esc(a.confidence)} confidence</span></div>`;
    if (ruleText && ruleText !== a.translation) h += `<p class="fine"><b>Dictionary engine said:</b> ${esc(r.toApatani ? apSpell(ruleText) : ruleText)}</p>`;
    if (a.unverified && a.unverified.length) h += `<p class="warn">Not found in either dictionary: ${a.unverified.map((w) => `<b>${esc(w)}</b>`).join(", ")}. Treat these words with care.</p>`;
    if (a.notes) h += `<p class="fine">${esc(a.notes)}</p>`;
    if (a.words && a.words.length) h += `<div class="ai-words">${a.words.map((w) => `<span class="chip-sm${w.from_dictionary ? "" : " chip-warn"}" title="${esc(w.english)}">${esc(apSpell(w.apatani))}<small>${esc(w.gloss)}</small></span>`).join("")}</div>`;
    p.innerHTML = h;
  }

  function renderGloss(r) {
    const words = (r.rule && r.rule.words) || [];
    const panel = $("gloss-panel");
    panel.hidden = !words.length;
    glossWords = words; glossDir = r.toApatani ? "en" : "ap";
    $("gloss-chips").innerHTML = words.map((w, i) => {
      const src = w.approx ? "approx" : w.inferred ? "inferred" : (w.src || "unknown");
      const title = [t(SRC_LABEL[src] || extraLabel(src) || src), w.approx && w.src ? t("from {src}", { src: t(SRC_LABEL[w.src] || w.src) }) : "", w.note, w.ctx ? t("Context: {why}", { why: w.ctx }) : ""].filter(Boolean).join(" — ");
      const au = w.au || (window.ApataniVoice && window.ApataniVoice.clipFor(w.ap));
      const chip = `<button type="button" class="gchip src-${esc(src.split(/[:\s]/)[0])}${w.ctxChanged ? " g-ctx" : ""}" data-i="${i}" ${au ? `data-au="${esc(au)}"` : ""} title="${esc(title)}">
        <span class="g-ap">${esc(apSpell(w.ap || ""))}${au ? " <i>▶</i>" : ""}</span><span class="g-en">${esc(w.en || "")}${w.approx ? ` <b class="g-approx">≈ ${esc(r.toApatani ? w.approx.via : apSpell(w.approx.via))}</b>` : ""}${w.ctxChanged ? ` <b class="g-ctxmark" title="${esc(t("Meaning chosen from the rest of the sentence"))}">◆</b>` : ""}</span></button>`;
      const many = w.choices && w.choices.length > 1;
      return many ? `<span class="gwrap">${chip}<button type="button" class="g-more" data-more="${i}" aria-haspopup="true" aria-label="${esc(t("Other meanings of {w}", { w: w.ap }))}" title="${esc(t("Other meanings"))}">▾</button></span>` : chip;
    }).join("");
    const notes = [...(r.notes || []), ...((r.rule && r.rule.notes) || [])].filter((n) => n.id !== "kept"); // shown under the translation
    $("notes").innerHTML = notes.map((n) => `<li>${esc(noteText(n))}</li>`).join("");
    const hindi = r.lang === "hi" && (r.toApatani ? isDeva(r.src) : true);
    $("correct-en").placeholder = $("correct-en").ariaLabel = t(hindi ? "Hindi" : "English");
    $("correct-en").value = r.toApatani ? (r.english || r.src) : (r.english || r.out);
    $("correct-ap").value = r.toApatani ? r.ap : r.src;
  }
  $("gloss-chips").addEventListener("click", (e) => {
    const m = e.target.closest(".g-more");
    if (m) { openSenseMenu(m, +m.dataset.more); return; }
    const b = e.target.closest(".gchip[data-au]"); if (b) window.ApataniVoice.playClip(b.dataset.au).catch((err) => toast(err.message));
  });

  // ---------- other meanings (context) ----------
  // Words with several meanings get a ▾ menu. Picking one is remembered with the words around it
  // (ApataniContext.remember) and wins the next time those words appear together.
  let glossWords = [], glossDir = "en";
  const senseMenu = document.createElement("div");
  senseMenu.id = "sense-menu"; senseMenu.className = "sense-menu"; senseMenu.hidden = true; senseMenu.setAttribute("role", "menu");
  document.body.appendChild(senseMenu);
  function closeSenseMenu() { senseMenu.hidden = true; }
  function openSenseMenu(btn, i) {
    const w = glossWords[i];
    if (!w || !w.choices) return;
    const X = window.ApataniContext;
    const en = glossDir === "en", hindi = last && last.lang === "hi" && HL.ready();
    const mean = (c) => hindi && (en ? senseHi(c) : c.gloss) || (en ? c.sense : c.gloss);
    const cur = en ? w.choices[0] : w.choices.find((c) => w.entry && c.a === w.entry.a && c.e === w.entry.e) || w.choices[0];
    senseMenu.innerHTML = `
      <p class="sm-head">${en ? esc(t("Apatani words for “{w}”", { w: hindi ? w.en : w.lemma || w.en })) : t("Meanings of <b>{w}</b>", { w: esc(apSpell(w.ap)) })}</p>
      ${w.ctx ? `<p class="sm-why">${esc(t("Chosen because: {why}", { why: w.ctx }))}</p>` : ""}
      ${w.choices.map((c, k) => `<button type="button" class="sm-opt${c === cur ? " current" : ""}" data-k="${k}" role="menuitem">
        <span class="sm-ap">${esc(apSpell(c.a))}</span><span class="sm-en">${esc(mean(c))}</span>${c.src === "DAL" || /^x-/.test(c.src || "") ? `<span class="sm-src">${esc(srcShort(c.src))}</span>` : ""}</button>`).join("")}
      <p class="sm-foot">${t("Your pick is remembered with the other words in this sentence.")}</p>`;
    const rct = btn.getBoundingClientRect();
    senseMenu.hidden = false;
    const left = Math.min(window.scrollX + rct.left, window.scrollX + document.documentElement.clientWidth - senseMenu.offsetWidth - 8);
    senseMenu.style.left = Math.max(8, left) + "px";
    senseMenu.style.top = (window.scrollY + rct.bottom + 4) + "px";
    senseMenu.onclick = (e) => {
      const o = e.target.closest(".sm-opt");
      if (!o) return;
      const c = w.choices[+o.dataset.k];
      const others = glossWords.filter((x) => x !== w);
      const ctxWords = en
        ? X.words(others.map((x) => (hindi ? x.lemma : x.en) || "").join(" "))
        : X.words(others.map((x) => x.en || "").join(" ")).concat(others.map((x) => x.key).filter(Boolean));
      X.remember(glossDir, en ? X.stem(w.lemma || w.en) : w.key, { a: c.a, e: c.e }, ctxWords);
      closeSenseMenu();
      toast(t("Using “{a}” = {m}. Remembered for sentences like this.", { a: apSpell(c.a), m: mean(c) }));
      translate();
    };
    const first = senseMenu.querySelector(".sm-opt"); if (first) first.focus();
  }
  document.addEventListener("click", (e) => { if (!senseMenu.hidden && !e.target.closest("#sense-menu, .g-more")) closeSenseMenu(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSenseMenu(); });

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
    $("fav-btn").textContent = on ? "★" : "☆";
    toast(on ? t("Saved") : t("Removed from saved"));
    renderSaved();
  });

  // ---------- speech output ----------
  $("rate").value = prefs.rate;
  $("rate-val").textContent = Number(prefs.rate).toFixed(2) + "×";
  $("rate").addEventListener("input", (e) => { prefs = S.savePrefs({ rate: +e.target.value }); $("rate-val").textContent = (+e.target.value).toFixed(2) + "×"; });

  async function updateVoiceNote() {
    const n = $("voice-note");
    if (!last) { n.textContent = ""; return; }
    if (last.toApatani) {
      const c = window.ApataniVoice.coverage(last.ap);
      n.textContent = t("Native speaker: {r} of {w} words recorded whole", { r: c.recorded, w: c.words }) + (c.joined ? t(", {n} joined from parts", { n: c.joined }) : "") + (c.synthetic ? t(", {n} synthetic", { n: c.synthetic }) : "") + (c.hindi ? t(", {n} in Hindi", { n: c.hindi }) : "");
    } else {
      const lang = LANGS.get(last.outIsEnglish ? "en" : last.lang);
      const shown = last, v = await window.ApataniSpeech.voiceFor(lang.bcp);
      if (last === shown) n.textContent = v ? t("Voice: {name}", { name: v.name }) : t("No {lang} voice on this device", { lang: langName(lang) });
    }
  }

  let speaking = false;
  function setSpeaking(on) { speaking = on; $("speak-label").textContent = on ? t("Stop") : t("Listen"); $("speak-btn").querySelector(".speak-icon").textContent = on ? "■" : "▶"; }
  $("speak-btn").addEventListener("click", async () => {
    if (!last) return;
    if (speaking) { window.ApataniVoice.stop(); window.ApataniSpeech.stopSpeaking(); setSpeaking(false); return; }
    setSpeaking(true);
    try {
      if (last.toApatani) {
        await window.ApataniVoice.speak(last.ap, {
          rate: prefs.rate,
          onWord: (i) => document.querySelectorAll("#output-area .w").forEach((w) => w.classList.toggle("speaking", +w.dataset.wi === i)),
          onEnd: () => setSpeaking(false)
        });
      } else {
        const lang = LANGS.get(last.outIsEnglish ? "en" : last.lang);
        await window.ApataniSpeech.speak(last.out, lang.bcp, { rate: prefs.rate });
        setSpeaking(false);
      }
    } catch (e) { setSpeaking(false); toast(e.message, 5000); }
  });
  $("wav-btn").addEventListener("click", async () => {
    if (!last || !last.toApatani) return;
    try {
      const blob = await window.ApataniVoice.exportWav(last.ap, { rate: prefs.rate });
      if (!blob) return;
      if (isDeva(last.ap)) toast(t("The file has the Apatani words only. The Hindi words are read by this device's Hindi voice, which cannot be saved."), 5000);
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
    const item = (kind, ap, en, au, i) => `<li><button type="button" class="pick" data-kind="${kind}" data-i="${i}">${esc(apSpell(ap))}</button><span class="pick-en">${esc(en || "")}</span>${au ? `<button type="button" class="icon-btn sm" data-au="${esc(au)}" title="${esc(t("Hear the recording"))}">▶</button>` : ""}</li>`;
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
      closeMic();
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
          onInterim: (t) => { $("src-input").value = t; },
          onFinal: (t) => { $("src-input").value = t; translate(); },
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
      if (t) { $("src-input").value = t; translate(); } else toast(UI.t("Nothing was heard."));
    } catch (e) { micPanel.innerHTML = `<p class="error-msg">${esc(e.message)}</p>`; }
  }

  $("mic-btn").addEventListener("click", () => {
    if (micState) { micState.stop(); return; }
    srcIsAp() ? apatniMic() : otherMic();
  });

  // ---------- dictionary ----------
  let dictShown = 0, dictResults = [];
  const PAGE = 60;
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
    // no search: Tanw Aguñ by frequency, or the whole of the chosen source
    if (!q) list = src === "all" || src === "TA" ? L.entries.filter((e) => e.src === "TA").slice().sort((a, b) => (b.f || 0) - (a.f || 0))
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
    $("dict-grid").insertAdjacentHTML("beforeend", next.map((e) => {
      const ex = (e.rec && e.rec.x) || [];
      return `<article class="dict-card">
        <div class="dict-head"><div>${apHTML(e.a, "dict-word")}</div>${e.au ? `<button type="button" class="icon-btn sm" data-au="${esc(e.au)}" title="Hear a native speaker">▶</button>` : ""}</div>
        <div class="dict-sub">${e.ipa ? `<span class="ipa">/${esc(e.ipa)}/</span>` : ""}<span class="pos">${esc(e.p || "")}</span><span class="src-tag src-${esc(e.src)}"${e.extra ? ` title="${esc(e.extra.label)}"` : ""}>${esc(srcShort(e.src))}</span></div>
        ${showHi && hiMeaning(e) ? `<p class="dict-gloss" lang="hi">${esc(hiMeaning(e))}</p><p class="fine">${esc(e.e)}</p>` : `<p class="dict-gloss">${esc(e.e)}</p>`}
        ${ex.slice(0, 2).map(([a, en]) => `<p class="dict-ex">${esc(apSpell(a))}<br /><span>${esc(en)}</span></p>`).join("")}
      </article>`;
    }).join(""));
    $("dict-results-count").textContent = dictResults.length ? t("Showing {n} of {m}", { n: dictShown, m: dictResults.length }) : t("No entries found");
    $("dict-load-more").hidden = dictShown >= dictResults.length;
  }
  let dictTimer = 0;
  $("dict-search").addEventListener("input", () => { clearTimeout(dictTimer); dictTimer = setTimeout(() => renderDictionary(true), 220); });
  $("dict-src").addEventListener("change", () => renderDictionary(true));
  $("dict-audio").addEventListener("change", () => renderDictionary(true));
  $("dict-load-more").addEventListener("click", () => renderDictionary(false));
  $("dict-grid").addEventListener("click", (e) => { const b = e.target.closest("[data-au]"); if (b) window.ApataniVoice.playClip(b.dataset.au).catch((err) => toast(err.message)); });

  // ---------- phrasebook & grammar ----------
  function phraseHindi(p) {
    if (!HL.ready() || !wantsHindi()) return "";
    const r = window.ApataniAp2Hi.translate(p.aldc);
    return r.sentences.length && r.sentences.every((s) => s.memory) ? r.text : "";
  }
  function renderPhrasebook() {
    const cats = [...new Set((G.phrasebook || []).map((p) => p.category))];
    $("phrasebook-list").innerHTML = cats.map((c) => `<h3>${esc(c)}</h3>` + G.phrasebook.filter((p) => p.category === c).map((p, i) =>
      `<div class="phrase-row"><button type="button" class="icon-btn sm" data-say="${esc(p.aldc)}" title="Listen">▶</button>
        <div><div>${apHTML(p.aldc, "phrase-ap")}</div>${phraseHindi(p) ? `<div class="phrase-en" lang="hi">${esc(phraseHindi(p))}</div>` : ""}<div class="phrase-en">${esc(p.en)}</div>${p.note ? `<div class="fine">${esc(p.note)}</div>` : ""}</div>
        <button type="button" class="text-btn" data-use="${esc(p.aldc)}">Translate</button></div>`).join("")).join("");
  }
  $("phrasebook-list").addEventListener("click", (e) => {
    const s = e.target.closest("[data-say]");
    if (s) { window.ApataniVoice.speak(s.dataset.say, { rate: prefs.rate }).catch((err) => toast(err.message)); return; }
    const u = e.target.closest("[data-use]");
    if (u) { prefs = S.savePrefs({ toApatani: false }); renderLangBar(); $("src-input").value = u.dataset.use; showTab("translator"); translate(); }
  });

  function renderGrammarTables() {
    const P = G.pronouns || {};
    const PN = { "1sg": "I", "2sg": "you", "3sg": "he / she", "1pl": "we", "1pl.incl": "we (incl.)", "1pl.excl": "we (excl.)", "2pl": "you all", "3pl": "they" };
    $("pronoun-table").innerHTML = `<thead><tr><th></th><th>subject</th><th>my / your…</th><th>object</th><th>for</th><th>has</th></tr></thead><tbody>` +
      Object.keys(P).map((k) => `<tr><th>${esc(PN[k] || k)}</th>${["nom", "gen", "acc", "dat", "poss"].map((c) => `<td>${esc(apSpell(P[k][c] || "—"))}</td>`).join("")}</tr>`).join("") + "</tbody>";
    $("suffix-table").innerHTML = `<thead><tr><th>ending</th><th>meaning</th><th>source</th></tr></thead><tbody>` +
      (G.suffixes || []).map((s) => `<tr><td><b>-${esc(apSpell(s.form))}</b></td><td>${esc(s.gloss)}</td><td class="fine">${esc(s.src || "")}</td></tr>`).join("") + "</tbody>";
    $("classifier-table").innerHTML = `<thead><tr><th>word</th><th>used for</th><th>examples</th></tr></thead><tbody>` +
      (G.classifiers || []).map((c) => `<tr><td><b>${esc(apSpell(c.clf))}</b></td><td>${esc(c.gloss)}</td><td class="fine">${esc((c.nouns || []).slice(0, 8).join(", "))}</td></tr>`).join("") + "</tbody>";
    $("alphabet-table").innerHTML = `<thead><tr><th>letter</th><th>sound</th><th>everyday</th><th>example</th></tr></thead><tbody>` +
      (G.alphabet || []).map((a) => `<tr><td><b>${esc(a.letter)}</b></td><td>/${esc(a.ipa)}/</td><td>${esc(a.everyday)}</td><td>${esc(a.example || "")} <span class="fine">${esc(a.gloss || "")}</span></td></tr>`).join("") + "</tbody>";
  }

  // ---------- saved ----------
  function renderSaved() {
    const favs = S.getFavorites();
    $("saved-count-badge").textContent = favs.length;
    $("favorites-list").innerHTML = favs.length ? favs.map((f) => `<div class="saved-item" data-id="${f.id}">
        <div class="saved-main"><div>${apHTML(f.ap)}</div><div class="phrase-en">${esc(f.en)}</div>
        <input class="note-input" data-note="${f.id}" value="${esc(f.note)}" placeholder="Add a note…" /></div>
        <div class="saved-actions"><button type="button" class="icon-btn sm" data-say="${esc(f.ap)}">▶</button><button type="button" class="text-btn danger" data-del-fav="${f.id}">Delete</button></div></div>`).join("")
      : `<p class="fine">Nothing saved yet. Use ☆ on a translation.</p>`;
    const filter = ($("history-filter").value || "").toLowerCase();
    const hist = S.getHistory().filter((h) => !filter || (h.src + " " + h.out).toLowerCase().includes(filter));
    const name = (c) => (c === "apt" ? "Apatani" : (LANGS.get(c) || { name: c }).name);
    $("history-list").innerHTML = hist.length ? hist.slice(0, 80).map((h) => `<div class="saved-item">
        <div class="saved-main" data-load="${h.id}"><div class="fine">${esc(name(h.from))} → ${esc(name(h.to))}</div><div>${esc(h.src)}</div><div class="phrase-en">${esc(h.to === "apt" ? apSpell(h.out) : h.out)}</div></div>
        <div class="saved-actions"><button type="button" class="text-btn danger" data-del-hist="${h.id}">×</button></div></div>`).join("")
      : `<p class="fine">No translations yet.</p>`;
    const cor = S.getCorrections();
    $("corrections-list").innerHTML = cor.length ? cor.map((c) => `<div class="saved-item"><div class="saved-main"><div>${esc(c.en)}</div><div>${apHTML(c.ap)}</div></div>
        <div class="saved-actions"><button type="button" class="text-btn danger" data-del-cor="${c.id}">Delete</button></div></div>`).join("")
      : `<p class="fine">No corrections yet.</p>`;
  }
  $("tab-storage").addEventListener("click", (e) => {
    const t = e.target;
    if (t.dataset.say) { window.ApataniVoice.speak(t.dataset.say, { rate: prefs.rate }).catch((err) => toast(err.message)); return; }
    if (t.dataset.delFav) { S.deleteFavorite(t.dataset.delFav); renderSaved(); return; }
    if (t.dataset.delHist) { S.deleteHistory(t.dataset.delHist); renderSaved(); return; }
    if (t.dataset.delCor) { S.deleteCorrection(t.dataset.delCor); resetMemories(); renderSaved(); return; }
    const ld = t.closest("[data-load]");
    if (ld) {
      const h = S.getHistory().find((x) => x.id === ld.dataset.load);
      if (!h) return;
      prefs = S.savePrefs(h.to === "apt" ? { toApatani: true, otherLang: h.from } : { toApatani: false, otherLang: h.to });
      renderLangBar(); $("src-input").value = h.src; showTab("translator"); translate();
    }
  });
  $("tab-storage").addEventListener("change", (e) => { if (e.target.dataset.note) S.updateFavoriteNote(e.target.dataset.note, e.target.value); });
  $("history-filter").addEventListener("input", renderSaved);
  $("clear-history-btn").addEventListener("click", () => { if (confirm("Clear all translation history in this browser?")) { S.clearHistory(); renderSaved(); } });
  $("export-json-btn").addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([S.exportAll()], { type: "application/json" }));
    a.download = "tanw-agun-backup.json"; a.click();
  });
  $("import-json-input").addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { S.importAll(await f.text()); prefs = S.getPrefs(); renderSaved(); toast("Backup restored"); } catch (err) { toast("Could not read that file: " + err.message); }
    e.target.value = "";
  });

  // ---------- settings ----------
  function renderSettings() {
    const AI = window.ApataniAI;
    $("ai-model").textContent = AI.MODEL;
    $("ai-key").value = "";
    $("ai-key").placeholder = AI.getKey() ? "Key saved (••••" + AI.getKey().slice(-4) + ")" : "sk-ant-…";
    $("ai-on").checked = AI.isEnabled();
    $("ai-on").disabled = !AI.getKey();
    $("offline-on").checked = !!prefs.offlineModels;
    const X = window.ApataniContext;
    if (X) {
      $("ctx-on").checked = prefs.context !== false;
      const st = X.stats(), n = Object.keys(X.memory()).length;
      $("ctx-stats").textContent = `${st.examples.toLocaleString()} example sentences and ${st.classes.toLocaleString()} WordNet word classes. ${n ? `You have picked meanings for ${n} word${n === 1 ? "" : "s"}.` : "You have not picked any meanings yet."}`;
    }
  }
  $("ai-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const k = $("ai-key").value.trim();
    if (!/^sk-ant-/.test(k)) { toast("That does not look like an Anthropic API key (it should start with sk-ant-)."); return; }
    window.ApataniAI.setKey(k); window.ApataniAI.setEnabled(true);
    renderSettings(); renderLangBar(); toast("Key saved. AI mode is on.");
  });
  $("ai-remove").addEventListener("click", () => { window.ApataniAI.clearKey(); renderSettings(); renderLangBar(); toast("Key removed from this browser."); });
  $("ai-on").addEventListener("change", (e) => { window.ApataniAI.setEnabled(e.target.checked); renderLangBar(); });
  $("offline-on").addEventListener("change", (e) => { prefs = S.savePrefs({ offlineModels: e.target.checked }); });
  if (window.ApataniContext) window.ApataniContext.setEnabled(prefs.context !== false);
  $("ctx-on").addEventListener("change", (e) => { prefs = S.savePrefs({ context: e.target.checked }); window.ApataniContext.setEnabled(e.target.checked); toast(e.target.checked ? "Context is on." : "Context is off: each word gets its most common meaning."); });
  $("ctx-forget").addEventListener("click", () => { if (!confirm("Forget every meaning you picked?")) return; window.ApataniContext.forget(); renderSettings(); toast("Forgotten."); });

  $("check-support").addEventListener("click", async () => {
    const t = $("support-table");
    t.innerHTML = `<tbody><tr><td>Checking…</td></tr></tbody>`;
    const SP = window.ApataniSpeech;
    const rows = await Promise.all(LANGS.list.map(async (l) => {
      const v = await SP.voiceFor(l.bcp);
      const a = l.direct ? null : await window.ApataniPivot.availability(l.code);
      const tr = l.direct ? "direct, on this device" : [a.chrome === "available" ? "browser (ready)" : /downloadable|downloading/.test(a.chrome) ? "browser (pack download)" : null,
        a.opus !== "no" ? "offline model" + (a.opus === "basic" ? " (basic)" : a.opus === "into English only" ? " (into English only)" : "") : null, a.ai ? "AI mode" : null].filter(Boolean).join(", ") || "—";
      const stt = SP.sttSupported() ? "browser" : (l.whisper ? "Whisper (offline)" : "—");
      return `<tr><th>${esc(l.name)}</th><td>${esc(tr)}</td><td>${v ? esc(v.name) : "—"}</td><td>${esc(stt)}</td></tr>`;
    }));
    const ap = `<tr class="hl"><th>Apatani</th><td>dictionary engine${window.ApataniAI.isEnabled() ? " + AI mode" : ""}</td><td>native-speaker recordings</td><td>phone recogniser (offline, pick from suggestions)</td></tr>`;
    t.innerHTML = `<thead><tr><th>Language</th><th>Translation with Apatani</th><th>Voice on this device</th><th>Speech input</th></tr></thead><tbody>${ap}${rows.join("")}</tbody>`;
  });

  function renderSources() {
    const st = L.stats();
    const xCount = (id) => ((extraSrc(id) || {}).entries || []).length.toLocaleString();
    $("sources").innerHTML = `
      <p><b>Educational use.</b> This site is a free, non-commercial educational project for learners of Apatani. It is not an official translation service and is not affiliated with the Apatani Language Development Committee (ALDC), the Apatani Language Society or the dictionaries' authors. Please do not use it, or the data in it, commercially. If you are a rights holder and want something changed or removed, open an issue on the project's GitHub repository.</p>
      <p><b>Tanw Aguñ</b> — the ALDC Apatani dictionary by Tage Kanno, Hage Yaapa and others (language.apatani.org), ${st.ta.toLocaleString()} entries and 3,686 native-speaker recordings. Licence: CC BY 4.0.</p>
      <p><b>Dictionary of the Apatani Language</b> — Apatani Language Project, compiled by Pascal Bouchery with Apatani contributors (2009), ${st.dal.toLocaleString()} entries and ${((window.APATANI_DAL && window.APATANI_DAL.examples) || []).length.toLocaleString()} example sentences. Its notice allows private and educational, non-commercial use; this site is non-commercial.</p>
      <p><b>Older sources</b>, used with the permission of their rights holders, and only when the two dictionaries above have no word (marked with a dotted pink line): <b>STEDT</b>, the Sino-Tibetan Etymological Dictionary and Thesaurus (James A. Matisoff, University of California, Berkeley), whose Apatani records are Sun's (1993) transcription of Abraham (1985) and Simon (1972), ${xCount("x-STEDT")} words; <b>P. T. Abraham (1987)</b>, <i>Apatani–English–Hindi Dictionary</i>, Central Institute of Indian Languages, Mysore, ${xCount("x-ABR87")} words read from a scan; <b>P. T. Abraham (1985)</b>, <i>Apatani Grammar</i>, CIIL, ${((window.APATANI_EXTRA_EXAMPLES) || []).filter((x) => x.src === "x-ABR85").length.toLocaleString()} example sentences read from a scan; and the <b>Tanilogy</b> language dataset on GitHub (Hari dialect), ${xCount("x-TNL")} words and ${((window.APATANI_EXTRA_EXAMPLES) || []).filter((x) => x.src === "x-TNL").length.toLocaleString()} example sentences. Their spellings were converted to the ALDC alphabet, and their tone marks were not kept.</p>
      <p><b>Grammar</b> — Mark W. Post &amp; Tage Kanno (2013), “Apatani phonology and lexicon, with a special focus on tone”, <i>Himalayan Linguistics</i> 12(1); the DAL grammar notes; Tanw Aguñ.</p>
      <p><b>Hindi</b> — the dictionaries give their meanings in English. The Hindi meanings (for about 18,570 entries) and the Hindi versions of the example sentences were written for this project by Claude (Anthropic) from those English meanings, and no speaker has checked them yet. If one is wrong, please save a correction or open an issue.</p>
      <p><b>Nearest words and word classes</b> — WordNet 3.0, Princeton University (2006), for the synonyms and broader words marked ≈ and the word classes used to choose meanings by context (◆). WordNet 3.0 Copyright 2006 by Princeton University. All rights reserved.</p>
      <p><b>Help train</b> — translations and recordings sent by speakers belong to them, and are used only as they agreed: for this free tool and for non-commercial educational and research use.</p>
      <p><b>Software</b> — compromise (MIT) for English grammar; @anthropic-ai/sdk (Apache-2.0) for AI mode; transformers.js and ONNX Runtime (Apache-2.0/MIT); Opus-MT models (Helsinki-NLP, CC BY 4.0); Whisper (MIT); the phone recogniser air-air/xlsr-53-espeak-student (Apache-2.0).</p>
      <p><b>How accurate is it?</b> The dictionary engine finds about 97–99% of the words in everyday English sentences, and its grammar handles questions, negation, tense by person, possession, “if/when/because” clauses and relative clauses. Word order and endings are right for most simple sentences but not all; idioms and complex sentences are often wrong. Apatani → English recognises most attested forms. Compared with what speakers wrote in 107 example sentences of Abraham's 1985 grammar, 55% of the words match from English to Apatani and 55% back, 57% from Hindi and 63% into Hindi. On all 2,466 example sentences the figures are 38%, 39%, 38% and 47%. The word choices were tested on sentences they were not taken from; the grammar rules were written with the sentences in view. A sentence can often be said in more than one way, so a word that does not match is not always wrong. Apatani speech recognition picks the right word first about 44% of the time and within the top five about 73% of the time. Nothing here has yet been reviewed by a panel of fluent speakers: please save corrections, and check anything important with a native speaker.</p>`;
    $("lex-stats").textContent = t("{n} dictionary entries", { n: (st.ta + st.dal + (st.extra || 0)).toLocaleString() });
    $("dict-count-badge").textContent = (st.ta + st.dal + (st.extra || 0)).toLocaleString();
  }

  // ---------- start ----------
  // first visit with the page in Hindi (e.g. a ?ui=hi link): translate Hindi ⇄ Apatani
  if (UI.lang() === "hi" && prefs.otherLang === "en" && !S.getHistory().length) prefs = S.savePrefs({ otherLang: "hi" });
  applyTheme(); syncOrthoButtons(); renderLangBar(); renderPhrasebook(); renderGrammarTables(); renderSaved(); renderSources();
  setBusy(false); setSpeaking(false);
  // Page language changed (English ⇄ हिंदी): redraw what this file built.
  window.addEventListener("uilang", (e) => {
    // someone reading the page in Hindi most likely wants Hindi ⇄ Apatani, and the other way round
    if (e.detail === "hi" && prefs.otherLang === "en") prefs = S.savePrefs({ otherLang: "hi" });
    else if (e.detail === "en" && prefs.otherLang === "hi") prefs = S.savePrefs({ otherLang: "en" });
    renderLangBar();
    if (!busy) setBusy(false);
    setSpeaking(speaking);
    if (last) renderOutput(last); else clearOutput();
    renderSources(); renderPhrasebook();
    if (!$("tab-dictionary").hidden) renderDictionary(true);
  });
})();
