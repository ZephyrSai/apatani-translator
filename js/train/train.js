// "Help train": a guided way for Apatani speakers to translate sentences, record words and send
// the result as one file. Everything stays in this browser (localStorage + IndexedDB) until sent.
(function () {
  "use strict";
  const T = window.APATANI_TRAIN || { packs: [] };
  const WORDS = window.APATANI_TRAIN_WORDS || [];
  const CFG = window.APATANI_TRAIN_CONFIG || {};
  const EN = window.ApataniEn2Ap, O = window.ApataniOrthography;
  const KEY = "apatani.train.v1";
  const ROUND = 15;
  const root = document.getElementById("train-root");
  if (!root) return;

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const everyday = (ap) => (O && O.aldcToEveryday ? O.aldcToEveryday(ap) : ap);
  const now = () => new Date().toISOString();
  // Page language (js/i18n/ui.js): every visible string goes through tr(); Hindi comes from js/i18n/hi.js.
  const UI = window.ApataniUI || { t: (s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m)) : s), lang: () => "en" };
  const tr = UI.t;
  const hiUI = () => UI.lang() === "hi";
  const pl = (n, one, many) => (UI.pl ? UI.pl(n, one, many) : `${n} ${n === 1 ? one : many || one + "s"}`);
  /** A word's meaning, in Hindi when the page is in Hindi ("sit · present" → "बैठना · वर्तमान"). */
  function meaning(en) {
    const W = window.APATANI_UI_HI_WORDS || {}, G = window.APATANI_UI_HI_TAGS || {};
    const [b, ...tags] = String(en || "").split(" · ");
    if (!hiUI() || !W[b]) return esc(en);
    return esc([W[b], ...tags.map((x) => G[x] || x)].join(" · ")) + ` <span class="tr-mean-en" lang="en">(${esc(en)})</span>`;
  }
  const toast = (m) => { const t = document.getElementById("toast"); if (!t) return; t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 3200); };

  // ------------------------------------------------------------------ saved state
  function loadState() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  let st = Object.assign({ id: null, profile: null, sentences: {}, words: {}, own: [], opts: { record: true } }, loadState());
  if (!st.id) st.id = "c-" + Math.random().toString(36).slice(2, 10);
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(st)); }
    catch (e) { toast(tr("Could not save on this device: {e}", { e: e.message })); }
  }
  save();

  // ------------------------------------------------------------------ audio store (IndexedDB, memory fallback)
  const mem = new Map();
  let dbp = null;
  function db() {
    if (!dbp) dbp = new Promise((res, rej) => {
      if (!window.indexedDB) return rej(new Error("no IndexedDB"));
      const r = indexedDB.open("apatani-train", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("audio");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }).catch(() => null);
    return dbp;
  }
  async function idb(mode, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const tx = d.transaction("audio", mode);
      const out = fn(tx.objectStore("audio"));
      tx.oncomplete = () => res(out && "result" in out ? out.result : undefined);
      tx.onerror = () => rej(tx.error);
    });
  }
  const putAudio = async (id, rec) => ((await db()) ? idb("readwrite", (s) => s.put(rec, id)) : mem.set(id, rec));
  const getAudio = async (id) => ((await db()) ? (await idb("readonly", (s) => s.get(id))) || null : mem.get(id) || null);
  const delAudio = async (id) => ((await db()) ? idb("readwrite", (s) => s.delete(id)) : mem.delete(id));

  // ------------------------------------------------------------------ recorder
  function pickMime() {
    if (!window.MediaRecorder) return null;
    return ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/mp4", "audio/webm"].find((m) => MediaRecorder.isTypeSupported(m)) || "";
  }
  async function startRecording(onLevel) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error(tr("This browser cannot record. Try Chrome or Safari."));
    const mime = pickMime();
    if (mime === null) throw new Error(tr("This browser cannot record audio."));
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true, channelCount: 1 } });
    const mr = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 96000 } : undefined);
    const chunks = [];
    mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = new AC();
    const an = ac.createAnalyser();
    an.fftSize = 1024;
    ac.createMediaStreamSource(stream).connect(an);
    const buf = new Float32Array(an.fftSize);
    let raf = 0, peak = 0;
    const tick = () => {
      an.getFloatTimeDomainData(buf);
      let m = 0;
      for (let i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i]));
      peak = Math.max(peak, m);
      if (onLevel) onLevel(m);
      raf = requestAnimationFrame(tick);
    };
    tick();
    const t0 = performance.now();
    mr.start(250);
    return {
      stop: () => new Promise((res) => {
        mr.onstop = () => {
          cancelAnimationFrame(raf);
          stream.getTracks().forEach((t) => t.stop());
          ac.close();
          res({ blob: new Blob(chunks, { type: mr.mimeType || mime || "audio/webm" }), seconds: (performance.now() - t0) / 1000, peak });
        };
        mr.stop();
      })
    };
  }
  const extFor = (type) => (/mp4|aac|m4a/.test(type) ? "m4a" : /ogg/.test(type) ? "ogg" : "webm");

  /** A record / stop / play widget. Calls onChange(rec|null) when a take is kept or cleared. */
  function recorderWidget(el, opts) {
    let rec = opts.existing || null, session = null, timer = 0, url = null, audio = null;
    const max = opts.maxSeconds || 15;
    function draw(state, msg) {
      const has = !!rec;
      el.innerHTML = `
        <div class="tr-rec ${state || ""}">
          ${state === "recording"
            ? `<button type="button" class="tr-rec-btn stop" data-a="stop">${tr("■ Stop")}</button><span class="tr-meter"><i></i></span><span class="tr-secs">0.0 s</span>`
            : `<button type="button" class="tr-rec-btn" data-a="rec">● ${has ? tr("Record again") : esc(tr(opts.label || "Record"))}</button>
               ${has ? `<button type="button" class="secondary-btn tr-play" data-a="play">${tr("▶ Play")}</button><span class="tr-secs">${rec.seconds.toFixed(1)} s</span>
                        <button type="button" class="text-btn" data-a="clear">${tr("Delete")}</button>` : ""}`}
        </div>
        ${msg ? `<p class="tr-rec-msg">${esc(msg)}</p>` : ""}`;
    }
    function quality(r) {
      if (r.seconds < 0.6) return tr("That was very short. Record again if it got cut off.");
      if (r.peak < 0.04) return tr("That was very quiet. Hold the phone closer and record again.");
      if (r.peak > 0.99) return tr("That was very loud and may be distorted. Hold the phone a little further away.");
      return "";
    }
    el.addEventListener("click", async (e) => {
      const a = e.target.closest("[data-a]");
      if (!a) return;
      if (a.dataset.a === "rec") {
        try {
          if (audio) audio.pause();
          draw("recording");
          const meter = el.querySelector(".tr-meter i"), secs = el.querySelector(".tr-secs");
          const t0 = performance.now();
          session = await startRecording((lv) => { meter.style.width = Math.min(100, lv * 140) + "%"; secs.textContent = ((performance.now() - t0) / 1000).toFixed(1) + " s"; });
          timer = setTimeout(() => { const b = el.querySelector('[data-a="stop"]'); if (b) b.click(); }, max * 1000);
        } catch (err) {
          session = null;
          draw("", err && err.name === "NotAllowedError" ? tr("The microphone is blocked. Allow it in the browser's site settings, or carry on without recording.") : tr("Could not record: {e}", { e: err.message || err }));
        }
      } else if (a.dataset.a === "stop" && session) {
        clearTimeout(timer);
        const r = await session.stop();
        session = null;
        rec = r;
        if (url) URL.revokeObjectURL(url);
        url = null;
        draw("", quality(r));
        opts.onChange(rec);
      } else if (a.dataset.a === "play" && rec) {
        if (url) URL.revokeObjectURL(url);
        url = URL.createObjectURL(rec.blob);
        audio = new Audio(url);
        audio.play().catch((err) => toast(tr("Could not play: {e}", { e: err.message })));
      } else if (a.dataset.a === "clear") {
        rec = null;
        draw("");
        opts.onChange(null);
      }
    });
    draw("");
    return { busy: () => !!session };
  }

  // ------------------------------------------------------------------ helpers
  const allItems = () => T.packs.flatMap((p) => p.items.map((i) => Object.assign({ pack: p.id }, i)));
  const packDone = (p) => p.items.filter((i) => st.sentences[i.id]).length;
  const unsent = () => {
    const s = Object.values(st.sentences).filter((x) => !x.sentAt && !x.skipped).length;
    const w = Object.values(st.words).filter((x) => !x.sentAt).length; // "don't know this word" is worth sending too
    const o = st.own.filter((x) => !x.sentAt).length;
    return { s, w, o, total: s + w + o };
  };
  const nextPack = () => T.packs.find((p) => packDone(p) < p.items.length);
  function apBoth(ap) {
    const ev = everyday(ap);
    return `<span class="tr-ap">${esc(ap)}</span>${ev && ev !== ap ? `<span class="tr-ap-ev">${esc(ev)}</span>` : ""}`;
  }

  // ------------------------------------------------------------------ screens
  let view = { name: "home" };
  function go(v) {
    view = v;
    render();
    const h = document.querySelector(".site-header");
    const top = root.getBoundingClientRect().top + window.scrollY - (h && getComputedStyle(h).position === "sticky" ? h.offsetHeight : 0) - 12;
    if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
  }
  function needProfile(next) { if (!st.profile || !st.profile.consent) { go({ name: "profile", next }); return true; } return false; }

  function render() {
    const fn = { home, profile, translate, packDoneScreen, words, own, send }[view.name] || home;
    fn();
  }

  function home() {
    const u = unsent();
    const sDone = Object.values(st.sentences).filter((x) => !x.skipped).length;
    const wDone = Object.values(st.words).filter((x) => x.status === "recorded" || x.status === "different").length;
    const total = allItems().length;
    root.innerHTML = `
      <div class="card tr-hero">
        <h2>${tr("Help teach this app Apatani")}</h2>
        <p>${tr("The translator learns from real speakers. Translate a few sentences, record a few words, then send them. A round takes about ten minutes and you can stop at any time. Your work stays on this device until you send it.")}</p>
        <div class="tr-stats">
          <div><b>${sDone}</b><span>${tr("of {n} sentences", { n: total })}</span></div>
          <div><b>${wDone}</b><span>${tr("of {n} words recorded", { n: WORDS.length })}</span></div>
          <div><b>${st.own.length}</b><span>${tr("of your own sentences")}</span></div>
          <div><b>${u.total}</b><span>${tr("not sent yet")}</span></div>
        </div>
        <div class="tr-actions">
          <button type="button" class="primary-btn" data-go="translate">${sDone ? tr("Continue translating") : tr("Start translating")}</button>
          <button type="button" class="secondary-btn" data-go="words">${tr("Record words")}</button>
          <button type="button" class="secondary-btn" data-go="own">${tr("Add your own sentence")}</button>
          <button type="button" class="secondary-btn tr-send-btn" data-go="send" ${u.total ? "" : "disabled"}>${tr("Send what I've done")}${u.total ? ` (${u.total})` : ""}</button>
        </div>
        <label class="check tr-opt"><input type="checkbox" id="tr-opt-record" ${st.opts.record ? "checked" : ""}/> ${tr("Also record myself reading each translated sentence")}</label>
      </div>
      <div class="card">
        <div class="section-head"><h2>${tr("Sentence sets")}</h2><p>${tr("Each set covers one kind of sentence. Do them in any order.")}</p></div>
        <div class="tr-packs">${T.packs.map((p) => {
          const d = packDone(p);
          return `<button type="button" class="tr-pack${d === p.items.length ? " done" : ""}" data-pack="${esc(p.id)}">
            <span class="tr-pack-t">${esc(tr(p.title))}</span><span class="tr-pack-h">${esc(tr(p.hint))}</span>
            <span class="tr-pack-p"><i style="width:${(d / p.items.length) * 100}%"></i></span><span class="tr-pack-n">${d} / ${p.items.length}</span></button>`;
        }).join("")}</div>
      </div>
      <p class="fine tr-foot">${st.profile ? `${tr("Helping as <b>{name}</b>", { name: esc(st.profile.credit === "name" && st.profile.name ? st.profile.name : tr("anonymous")) })} · <button type="button" class="text-btn" data-go="profile">${tr("Change my details")}</button> · ` : ""}<button type="button" class="text-btn danger" data-a="wipe">${tr("Delete my work from this device")}</button></p>`;
    root.querySelector("#tr-opt-record").addEventListener("change", (e) => { st.opts.record = e.target.checked; save(); });
  }

  const VILLAGES = ["Hong", "Hari", "Bulla", "Hija", "Dutta", "Michi-Bamin", "Mudang-Tage", "Reru", "Tajang", "Siiro (Old Ziro)"];
  function profile() {
    const p = st.profile || {};
    root.innerHTML = `
      <div class="card tr-narrow">
        <div class="section-head"><h2>${tr("About you")}</h2><p>${tr("This helps us understand differences between villages and generations. Only the consent boxes are required.")}</p></div>
        <form id="tr-profile" class="tr-form">
          <label>${tr("Your name or initials")} <input type="text" name="name" value="${esc(p.name || "")}" autocomplete="name" /></label>
          <fieldset><legend>${tr("Credit my contributions as")}</legend>
            <label class="check"><input type="radio" name="credit" value="name" ${p.credit !== "anon" ? "checked" : ""}/> ${tr("my name")}</label>
            <label class="check"><input type="radio" name="credit" value="anon" ${p.credit === "anon" ? "checked" : ""}/> ${tr("anonymous")}</label></fieldset>
          <label>${tr("Village or area")}
            <select name="village"><option value="">${tr("Choose…")}</option>${VILLAGES.map((v) => `<option value="${esc(v)}" ${p.village === v ? "selected" : ""}>${esc(v)}</option>`).join("")}<option value="other" ${p.village && !VILLAGES.includes(p.village) ? "selected" : ""}>${tr("Somewhere else")}</option></select></label>
          <label class="tr-other" ${p.village && !VILLAGES.includes(p.village) ? "" : "hidden"}>${tr("Which place?")} <input type="text" name="villageOther" value="${esc(p.village && !VILLAGES.includes(p.village) ? p.village : "")}" /></label>
          <label>${tr("Age group")}
            <select name="age">${["", "under 18", "18–30", "31–50", "51–70", "over 70"].map((a) => `<option value="${esc(a)}" ${p.age === a ? "selected" : ""}>${a ? tr(a) : tr("Prefer not to say")}</option>`).join("")}</select></label>
          <fieldset><legend>${tr("Apatani is")}</legend>
            ${[["first", "my first language"], ["second", "a language I speak well"], ["learner", "a language I'm learning"]].map(([v, t]) => `<label class="check"><input type="radio" name="speaker" value="${v}" ${(p.speaker || "first") === v ? "checked" : ""}/> ${tr(t)}</label>`).join("")}</fieldset>
          <fieldset><legend>${tr("When I write Apatani I usually use")}</legend>
            ${[["everyday", "everyday spelling (ii, ng, ny)"], ["aldc", "ALDC spelling (w, q, z)"], ["unsure", "not sure / mixed"]].map(([v, t]) => `<label class="check"><input type="radio" name="spelling" value="${v}" ${(p.spelling || "everyday") === v ? "checked" : ""}/> ${tr(t)}</label>`).join("")}</fieldset>
          <label>${tr("Phone or email, if we may ask you a follow-up question (optional)")} <input type="text" name="contact" value="${esc(p.contact || "")}" /></label>
          <div class="tr-consent">
            <label class="check"><input type="checkbox" name="consent" required ${p.consent ? "checked" : ""}/> ${tr(CONSENT_UI)}</label>
            <label class="check"><input type="checkbox" name="adult" required ${p.adult ? "checked" : ""}/> ${tr(ADULT_UI)}</label>
          </div>
          <div class="tr-actions"><button type="submit" class="primary-btn">${tr("Save and continue")}</button><button type="button" class="text-btn" data-go="home">${tr("Back")}</button></div>
        </form>
      </div>`;
    const f = root.querySelector("#tr-profile");
    f.village.addEventListener("change", () => { root.querySelector(".tr-other").hidden = f.village.value !== "other"; });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const village = f.village.value === "other" ? f.villageOther.value.trim() : f.village.value;
      st.profile = { name: f.name.value.trim(), credit: f.credit.value, village, age: f.age.value, speaker: f.speaker.value, spelling: f.spelling.value, contact: f.contact.value.trim(), consent: f.consent.checked, adult: f.adult.checked, consentAt: now(), consentLang: UI.lang() };
      save();
      go(view.next || { name: "home" });
    });
  }

  // ---- translate a sentence
  function translate() {
    if (needProfile({ name: "translate", pack: view.pack })) return;
    const pack = T.packs.find((p) => p.id === view.pack) || nextPack();
    if (!pack) { go({ name: "home" }); toast(tr("You've translated every sentence. Thank you!")); return; }
    const i = view.i != null ? view.i : pack.items.findIndex((x) => !st.sentences[x.id]);
    const item = pack.items[i < 0 ? 0 : i];
    const idx = pack.items.indexOf(item);
    const prev = st.sentences[item.id] || {};
    let rec = null, recChanged = false;
    root.innerHTML = `
      <div class="tr-top"><button type="button" class="text-btn" data-go="home">${tr("← All sets")}</button>
        <span>${tr("{title} · sentence {i} of {n}", { title: esc(tr(pack.title)), i: idx + 1, n: pack.items.length })}</span></div>
      <div class="tr-progress"><i style="width:${(packDone(pack) / pack.items.length) * 100}%"></i></div>
      <div class="card tr-card" id="tr-stage1">
        <p class="tr-label">${tr("How would you say this in Apatani?")}</p>
        ${hiUI() && item.hi
          ? `<p class="tr-en" lang="hi">${esc(item.hi)}</p><p class="tr-hi" lang="en">${esc(item.en)}</p>`
          : `<p class="tr-en">${esc(item.en)}</p><p class="tr-hi" lang="hi">${esc(item.hi)}</p>`}
        <textarea id="tr-ap" rows="3" placeholder="${esc(tr("Write it in Apatani, the way you would say it. Any spelling is fine."))}" lang="apt">${esc(prev.ap || "")}</textarea>
        <p class="fine">${tr("If there are two common ways to say it, put each on its own line.")}</p>
        <details class="tr-notes" ${prev.notes ? "open" : ""}><summary>${tr("Add a note (optional)")}</summary>
          <textarea id="tr-note" rows="2" placeholder="${esc(tr("e.g. 'elders say it like this', 'only used with family'"))}">${esc(prev.notes || "")}</textarea></details>
        ${st.opts.record ? `<p class="tr-label tr-mt">${tr("Read your sentence aloud")}</p><div id="tr-recorder"></div>` : ""}
        <fieldset class="tr-sure"><legend>${tr("How sure are you?")}</legend>
          ${[["sure", "Sure"], ["fairly", "Fairly sure"], ["unsure", "Not sure"]].map(([v, t]) => `<label class="check"><input type="radio" name="sure" value="${v}" ${(prev.sure || "sure") === v ? "checked" : ""}/> ${tr(t)}</label>`).join("")}</fieldset>
        <div class="tr-actions">
          <button type="button" class="primary-btn" id="tr-save">${tr("Save and continue →")}</button>
          <button type="button" class="text-btn" id="tr-skip">${tr("Skip this one")}</button>
        </div>
      </div>
      <div id="tr-stage2"></div>`;
    let widget = null;
    if (st.opts.record) {
      getAudio("s:" + item.id).then((ex) => {
        widget = recorderWidget(root.querySelector("#tr-recorder"), { maxSeconds: 20, label: "Record", existing: ex, onChange: (r) => { rec = r; recChanged = true; } });
      });
    }
    root.querySelector("#tr-ap").focus();
    root.querySelector("#tr-skip").addEventListener("click", () => {
      st.sentences[item.id] = { skipped: true, at: now() };
      save();
      advance(pack, idx);
    });
    root.querySelector("#tr-save").addEventListener("click", async () => {
      const ap = root.querySelector("#tr-ap").value.trim();
      if (!ap) { toast(tr("Write the Apatani first, or press Skip.")); return; }
      if (widget && widget.busy()) { toast(tr("Stop the recording first.")); return; }
      const appAp = EN ? EN.translate(item.en).text : "";
      const entry = Object.assign({}, prev, { ap, notes: root.querySelector("#tr-note").value.trim(), sure: root.querySelector('input[name="sure"]:checked').value, app: appAp, at: now(), skipped: false, sentAt: null });
      if (recChanged) {
        if (rec) { await putAudio("s:" + item.id, rec); entry.audio = { type: rec.blob.type, seconds: +rec.seconds.toFixed(2) }; }
        else { await delAudio("s:" + item.id); entry.audio = null; }
      }
      st.sentences[item.id] = entry;
      save();
      // stage 2: only now show the app's attempt, so it cannot sway the translation
      root.querySelector("#tr-stage1").classList.add("tr-dim");
      root.querySelector("#tr-stage2").innerHTML = `
        <div class="card tr-card tr-rate">
          <p class="tr-label">${tr("Thank you! This is what the app wrote:")}</p>
          <p class="tr-app">${appAp ? apBoth(appAp) : `<i>${tr("(nothing)")}</i>`}</p>
          <p class="tr-label">${tr("Is the app's version right?")}</p>
          <div class="tr-actions">
            ${[["right", "Right"], ["close", "Small mistakes"], ["wrong", "Wrong"], ["unsure", "Can't tell"]].map(([v, t]) => `<button type="button" class="secondary-btn" data-rate="${v}">${tr(t)}</button>`).join("")}
          </div>
        </div>`;
      root.querySelector("#tr-stage2").scrollIntoView({ behavior: "smooth", block: "center" });
      root.querySelector("#tr-stage2").addEventListener("click", (e) => {
        const b = e.target.closest("[data-rate]");
        if (!b) return;
        st.sentences[item.id].appRating = b.dataset.rate;
        save();
        advance(pack, idx);
      });
    });
  }
  function advance(pack, idx) {
    const next = pack.items.findIndex((x, k) => k > idx && !st.sentences[x.id]);
    const anyLeft = pack.items.findIndex((x) => !st.sentences[x.id]);
    if (next >= 0) go({ name: "translate", pack: pack.id, i: next });
    else if (anyLeft >= 0) go({ name: "translate", pack: pack.id, i: anyLeft });
    else go({ name: "packDoneScreen", pack: pack.id });
  }
  function packDoneScreen() {
    const pack = T.packs.find((p) => p.id === view.pack);
    const nx = nextPack();
    root.innerHTML = `
      <div class="card tr-hero tr-narrow">
        <h2>${tr("Set finished: {title}", { title: esc(pack ? tr(pack.title) : "") })}</h2>
        <p>${tr("Thank you. You can send what you have done now, or carry on.")}</p>
        <div class="tr-actions">
          ${nx ? `<button type="button" class="primary-btn" data-pack="${esc(nx.id)}">${tr("Next set: {title}", { title: esc(tr(nx.title)) })}</button>` : ""}
          <button type="button" class="secondary-btn" data-go="words">${tr("Record words")}</button>
          <button type="button" class="secondary-btn" data-go="send">${tr("Send what I've done")}</button>
          <button type="button" class="text-btn" data-go="home">${tr("Back to the start")}</button>
        </div>
      </div>`;
  }

  // ---- record words
  function words() {
    if (needProfile({ name: "words" })) return;
    const todo = WORDS.filter((w) => !st.words[w.id]);
    if (!todo.length) { go({ name: "home" }); toast(tr("Every word is recorded. Thank you!")); return; }
    const w = view.word ? WORDS.find((x) => x.id === view.word) : todo[0];
    const roundDone = view.round || 0;
    const prev = st.words[w.id] || {};
    let rec = null;
    root.innerHTML = `
      <div class="tr-top"><button type="button" class="text-btn" data-go="home">${tr("← Back")}</button>
        <span>${tr("Record words · {i} of {n} this round · {d} of {t} done", { i: roundDone + 1, n: Math.min(ROUND, roundDone + todo.length), d: WORDS.length - todo.length, t: WORDS.length })}</span></div>
      <div class="tr-progress"><i style="width:${((WORDS.length - todo.length) / WORDS.length) * 100}%"></i></div>
      <div class="card tr-card tr-word">
        <p class="tr-label">${tr("Say this word once, clearly, the way you normally would")}</p>
        <p class="tr-big">${apBoth(w.ap)}</p>
        <p class="tr-mean">${tr("Meaning: {m}", { m: meaning(w.en) })}</p>
        <div id="tr-recorder"></div>
        <details class="tr-notes" id="tr-diff-box"><summary>${tr("We say it differently")}</summary>
          <input type="text" id="tr-diff" placeholder="${esc(tr("Write how you say it, then record that"))}" value="${esc(prev.saidAs || "")}" /></details>
        <div class="tr-actions">
          <button type="button" class="primary-btn" id="tr-wsave">${tr("Save and next →")}</button>
          <button type="button" class="text-btn" id="tr-wskip">${tr("I don't know this word")}</button>
        </div>
      </div>`;
    const widget = recorderWidget(root.querySelector("#tr-recorder"), { maxSeconds: 6, label: "Record", onChange: (r) => { rec = r; } });
    const nextWord = () => {
      const left = WORDS.filter((x) => !st.words[x.id]);
      if (roundDone + 1 >= ROUND || !left.length) go({ name: "home" }), toast(tr("Round done: {n} words. Thank you!", { n: roundDone + 1 }));
      else go({ name: "words", round: roundDone + 1 });
    };
    root.querySelector("#tr-wskip").addEventListener("click", () => { st.words[w.id] = { status: "skipped", at: now() }; save(); nextWord(); });
    root.querySelector("#tr-wsave").addEventListener("click", async () => {
      if (widget.busy()) { toast(tr("Stop the recording first.")); return; }
      if (!rec) { toast(tr("Record the word first, or press 'I don't know this word'.")); return; }
      const saidAs = root.querySelector("#tr-diff").value.trim();
      await putAudio("w:" + w.id, rec);
      st.words[w.id] = { status: saidAs ? "different" : "recorded", saidAs: saidAs || null, audio: { type: rec.blob.type, seconds: +rec.seconds.toFixed(2) }, at: now(), sentAt: null };
      save();
      nextWord();
    });
  }

  // ---- own sentences
  function own() {
    if (needProfile({ name: "own" })) return;
    let rec = null;
    root.innerHTML = `
      <div class="tr-top"><button type="button" class="text-btn" data-go="home">${tr("← Back")}</button><span>${tr("Your own sentences")}</span></div>
      <div class="card tr-card">
        <p class="tr-label">${tr("Add anything you would like the app to know: a greeting, a saying, a question, a sentence from daily life.")}</p>
        <label class="tr-field">${tr("Apatani")} <textarea id="tr-own-ap" rows="2" lang="apt" placeholder="${esc(tr("Any spelling is fine"))}"></textarea></label>
        ${hiUI()
          ? `<label class="tr-field">${tr("What it means in Hindi")} <textarea id="tr-own-hi" rows="2" lang="hi"></textarea></label>
             <label class="tr-field">${tr("Or in English (optional)")} <textarea id="tr-own-en" rows="1"></textarea></label>`
          : `<label class="tr-field">${tr("What it means in English")} <textarea id="tr-own-en" rows="2"></textarea></label>
             <label class="tr-field">${tr("Or in Hindi (optional)")} <textarea id="tr-own-hi" rows="1" lang="hi"></textarea></label>`}
        <p class="tr-label tr-mt">${tr("Read it aloud (optional)")}</p><div id="tr-recorder"></div>
        <div class="tr-actions"><button type="button" class="primary-btn" id="tr-own-save">${tr("Save")}</button></div>
      </div>
      ${st.own.length ? `<div class="card"><div class="section-head"><h2>${tr("Saved ({n})", { n: st.own.length })}</h2></div>
        <ul class="tr-own-list">${st.own.map((o) => `<li><div>${apBoth(o.ap)}<span class="fine">${esc(hiUI() ? o.hi || o.en || "" : o.en || o.hi || "")}${o.audio ? " · 🎙 " + tr("recorded") : ""}${o.sentAt ? " · " + tr("sent") : ""}</span></div><button type="button" class="text-btn danger" data-del="${esc(o.id)}">${tr("Delete")}</button></li>`).join("")}</ul></div>` : ""}`;
    const widget = recorderWidget(root.querySelector("#tr-recorder"), { maxSeconds: 30, label: "Record", onChange: (r) => { rec = r; } });
    root.querySelector("#tr-own-save").addEventListener("click", async () => {
      const ap = root.querySelector("#tr-own-ap").value.trim(), en = root.querySelector("#tr-own-en").value.trim(), hi = root.querySelector("#tr-own-hi").value.trim();
      if (!ap || !(en || hi)) { toast(tr("Write the Apatani and what it means.")); return; }
      if (widget.busy()) { toast(tr("Stop the recording first.")); return; }
      const id = "own-" + Date.now().toString(36);
      if (rec) await putAudio("o:" + id, rec);
      st.own.push({ id, ap, en, hi, audio: rec ? { type: rec.blob.type, seconds: +rec.seconds.toFixed(2) } : null, at: now(), sentAt: null });
      save();
      toast(tr("Saved. Thank you!"));
      go({ name: "own" });
    });
    root.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
      if (!confirm(tr("Delete this sentence from this device?"))) return;
      st.own = st.own.filter((o) => o.id !== b.dataset.del);
      await delAudio("o:" + b.dataset.del);
      save();
      go({ name: "own" });
    }));
  }

  // ------------------------------------------------------------------ packaging
  const CONSENT_TEXT = "My translations and voice recordings may be used to improve this free educational Apatani tool, and shared for non-commercial educational and research use, credited as I chose. I can ask for them to be deleted at any time.";
  // the wording shown on the form (English key; Hindi from js/i18n/hi.js), recorded with the consent
  const CONSENT_UI = "I agree that my translations and voice recordings may be used to improve this free educational Apatani tool, and shared for non-commercial educational and research use, credited as I chose above. I can ask for them to be deleted at any time.";
  const ADULT_UI = "I am 18 or older, or a parent or guardian has agreed.";
  async function buildPackage(onlyUnsent) {
    const pick = (x) => !onlyUnsent || !x.sentAt;
    const files = [], audioFiles = [];
    const byId = new Map(allItems().map((i) => [i.id, i]));
    const sentences = [];
    for (const [id, s] of Object.entries(st.sentences)) {
      if (s.skipped || !pick(s)) continue;
      const it = byId.get(id) || {};
      let audio = null;
      if (s.audio) {
        const r = await getAudio("s:" + id);
        if (r) { audio = `audio/sentences/${id}.${extFor(r.blob.type)}`; audioFiles.push({ name: audio, data: r.blob }); }
      }
      sentences.push({ id, pack: it.pack || id.split("-")[0], en: it.en, hi: it.hi, ap: s.ap, notes: s.notes || "", sure: s.sure, app: s.app, appRating: s.appRating || null, audio, seconds: s.audio ? s.audio.seconds : null, at: s.at });
    }
    const wordsOut = [];
    for (const [id, w] of Object.entries(st.words)) {
      if (!pick(w)) continue;
      const meta = WORDS.find((x) => x.id === id) || {};
      let audio = null;
      if (w.audio) {
        const r = await getAudio("w:" + id);
        if (r) { audio = `audio/words/${id}.${extFor(r.blob.type)}`; audioFiles.push({ name: audio, data: r.blob }); }
      }
      wordsOut.push({ id, ap: meta.ap, en: meta.en, status: w.status, saidAs: w.saidAs || null, audio, seconds: w.audio ? w.audio.seconds : null, at: w.at });
    }
    const ownOut = [];
    for (const o of st.own) {
      if (!pick(o)) continue;
      let audio = null;
      if (o.audio) {
        const r = await getAudio("o:" + o.id);
        if (r) { audio = `audio/own/${o.id}.${extFor(r.blob.type)}`; audioFiles.push({ name: audio, data: r.blob }); }
      }
      ownOut.push({ id: o.id, ap: o.ap, en: o.en, hi: o.hi, audio, seconds: o.audio ? o.audio.seconds : null, at: o.at });
    }
    const p = st.profile || {};
    const data = {
      format: "tanw-agun-contribution", version: 1, created: now(),
      app: { url: location.origin + location.pathname, prompts: T.version },
      contributor: { id: st.id, name: p.credit === "anon" ? "" : p.name, credit: p.credit, village: p.village, age: p.age, speaker: p.speaker, spelling: p.spelling, contact: p.contact },
      consent: Object.assign({ agreed: !!p.consent, adultOrGuardian: !!p.adult, at: p.consentAt, text: CONSENT_TEXT, shownIn: p.consentLang || "en" },
        p.consentLang === "hi" && window.APATANI_UI_HI ? { shownText: window.APATANI_UI_HI[CONSENT_UI], shownAdultText: window.APATANI_UI_HI[ADULT_UI] } : {}),
      counts: { sentences: sentences.length, words: wordsOut.length, own: ownOut.length, recordings: audioFiles.length },
      sentences, words: wordsOut, own: ownOut
    };
    files.push({ name: "contribution.json", data: JSON.stringify(data, null, 2) });
    files.push({ name: "README.txt", data:
      "Apatani contribution from Tanw Agun Studio (" + data.app.url + ")\n\n" +
      "contribution.json  the translations, word recordings and the helper's details and consent\n" +
      "audio/             the recordings (WebM/Opus, MP4/AAC or Ogg, depending on the device)\n\n" +
      "For educational, non-commercial use only, as agreed by the helper.\n" });
    files.push(...audioFiles);
    const blob = await window.ApataniZip.makeZip(files);
    const who = (p.credit !== "anon" && p.name ? p.name : st.id).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "helper";
    const name = `apatani-contribution-${who}-${new Date().toISOString().slice(0, 10)}.zip`;
    return { blob, name, data };
  }
  function markSent(data) {
    const t = now();
    data.sentences.forEach((s) => { if (st.sentences[s.id]) st.sentences[s.id].sentAt = t; });
    data.words.forEach((w) => { if (st.words[w.id]) st.words[w.id].sentAt = t; });
    data.own.forEach((o) => { const x = st.own.find((y) => y.id === o.id); if (x) x.sentAt = t; });
    st.lastSent = t;
    save();
  }
  function download(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }

  function send() {
    const u = unsent();
    const email = CFG.email || "";
    root.innerHTML = `
      <div class="tr-top"><button type="button" class="text-btn" data-go="home">${tr("← Back")}</button><span>${tr("Send your work")}</span></div>
      <div class="card tr-card tr-narrow">
        <h2 class="tr-h2">${tr("Send what you've done")}</h2>
        <p>${tr("Not sent yet: <b>{s}</b>, <b>{w}</b>, <b>{o}</b>.", { s: pl(u.s, "sentence"), w: pl(u.w, "word"), o: pl(u.o, "own sentence") })}</p>
        <label class="check"><input type="checkbox" id="tr-all" /> ${tr("Include everything, also what I sent before")}</label>
        <p class="fine" id="tr-size">${tr("Preparing the file…")}</p>
        <div class="tr-send-opts">
          ${CFG.formsubmit ? `<div class="tr-send-opt"><button type="button" class="primary-btn" id="tr-direct">${tr("Send directly")}</button>
            <p class="fine">${tr("Sends the file by email through FormSubmit, a free form service. A page may ask you to tick “I'm not a robot”. Files up to 10 MB. It can take up to a minute; if you see an error page, come back here and try again, or use “Send by email or WhatsApp”. Your work counts as sent only once you are back here.")}</p></div>` : ""}
          <div class="tr-send-opt"><button type="button" class="${CFG.formsubmit ? "secondary-btn" : "primary-btn"}" id="tr-share">${tr("Send by email or WhatsApp")}</button>
            <p class="fine">${tr("Opens your phone's share menu with the file attached.")}${email ? ` ${tr("Send it to {email}", { email: `<b>${esc(email)}</b>` })} <button type="button" class="text-btn" id="tr-copy">${tr("copy address")}</button>` : ""} ${tr("On a computer, the file downloads and an email draft opens: attach the file to it.")}</p></div>
          <div class="tr-send-opt"><button type="button" class="secondary-btn" id="tr-dl">${tr("Download the file")}</button>
            <p class="fine">${tr("Keep a copy, or send it any other way (Google Drive, a pen drive).")}</p></div>
        </div>
        <p class="fine">${tr("Your work stays on this device after sending. Use “Delete my work from this device” on the first page when you no longer need it.")}</p>
      </div>`;
    let pkg = null;
    const prepare = async () => {
      root.querySelector("#tr-size").textContent = tr("Preparing the file…");
      pkg = await buildPackage(!root.querySelector("#tr-all").checked);
      const mb = pkg.blob.size / 1048576;
      const c = pkg.data.counts;
      root.querySelector("#tr-size").innerHTML = `${tr("File:")} <b>${esc(pkg.name)}</b> · ${mb < 0.1 ? Math.max(1, Math.round(pkg.blob.size / 1024)) + " KB" : mb.toFixed(1) + " MB"} · ${pl(c.sentences, "sentence")}, ${pl(c.words, "word")}, ${pl(c.own, "own sentence")}, ${pl(c.recordings, "recording")}` +
        (CFG.formsubmit && mb > 9.5 ? `<br><b>${tr("Too big to send directly (limit 10 MB).")}</b> ${tr("Use “Send by email” or “Download”, or send in two parts.")}` : "");
      const d = root.querySelector("#tr-direct"); if (d) d.disabled = mb > 9.5 || !c.sentences && !c.words && !c.own;
    };
    root.querySelector("#tr-all").addEventListener("change", prepare);
    prepare().catch((e) => { root.querySelector("#tr-size").textContent = tr("Could not prepare the file: {e}", { e: e.message }); });
    const copy = root.querySelector("#tr-copy");
    if (copy) copy.addEventListener("click", () => navigator.clipboard.writeText(email).then(() => toast(tr("Address copied")), () => toast(email)));
    const ready = () => { if (!pkg) { toast(tr("Still preparing the file…")); return false; } if (!pkg.data.counts.sentences && !pkg.data.counts.words && !pkg.data.counts.own) { toast(tr("Nothing to send yet.")); return false; } return true; };
    const subject = () => `Apatani contribution: ${pl(pkg.data.counts.sentences, "sentence")}, ${pl(pkg.data.counts.words, "word")}`;
    root.querySelector("#tr-dl").addEventListener("click", () => {
      if (!ready()) return;
      download(pkg.blob, pkg.name);
      afterSend(tr("Downloaded. Send the file when you can."));
    });
    root.querySelector("#tr-share").addEventListener("click", async () => {
      if (!ready()) return;
      const file = new File([pkg.blob], pkg.name, { type: "application/zip" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: subject(), text: subject() + (email ? ` — please send to ${email}` : "") });
          afterSend(tr("Shared. Thank you!"));
        } catch (e) { if (e.name !== "AbortError") toast(tr("Could not share: {e}", { e: e.message })); }
        return;
      }
      download(pkg.blob, pkg.name);
      const body = `Hello,\n\nPlease find attached my Apatani contribution (${pkg.name}).\n\n(The file has been downloaded to this computer: attach it to this email before sending.)\n`;
      location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(body)}`;
      afterSend(tr("The file is downloaded. Attach it to the email draft."));
    });
    const direct = root.querySelector("#tr-direct");
    if (direct) direct.addEventListener("click", () => {
      if (!ready()) return;
      const f = document.createElement("form");
      f.action = CFG.formsubmit;
      f.method = "POST";
      f.enctype = "multipart/form-data";
      f.hidden = true;            // same tab: a new tab can be blocked, and then nothing would be sent
      const add = (n, v) => { const i = document.createElement("input"); i.type = "hidden"; i.name = n; i.value = v; f.appendChild(i); };
      add("_subject", subject());
      add("_template", "table");
      add("_next", location.origin + location.pathname + "#train-sent");
      add("helper", (st.profile && st.profile.credit !== "anon" && st.profile.name) || "anonymous");
      add("village", (st.profile && st.profile.village) || "");
      add("summary", `${pl(pkg.data.counts.sentences, "sentence")}, ${pl(pkg.data.counts.words, "word")}, ${pl(pkg.data.counts.own, "own sentence")}, ${pl(pkg.data.counts.recordings, "recording")}`);
      const fi = document.createElement("input");
      fi.type = "file";
      fi.name = "attachment";
      const dt = new DataTransfer();
      dt.items.add(new File([pkg.blob], pkg.name, { type: "application/zip" }));
      fi.files = dt.files;
      f.appendChild(fi);
      // Marked as sent only when FormSubmit brings the speaker back to …#train-sent.
      const d = pkg.data;
      st.pendingSend = { at: now(), sentences: d.sentences.map((x) => x.id), words: d.words.map((x) => x.id), own: d.own.map((x) => x.id) };
      save();
      document.body.appendChild(f);
      toast(tr("Sending… If a page asks, tick “I'm not a robot”."));
      f.submit();
    });
    function afterSend(msg) {
      toast(msg);
      markSent(pkg.data);
    }
  }

  // ------------------------------------------------------------------ events
  root.addEventListener("click", async (e) => {
    const g = e.target.closest("[data-go]");
    if (g) { go({ name: g.dataset.go }); return; }
    const p = e.target.closest("[data-pack]");
    if (p) { go({ name: "translate", pack: p.dataset.pack }); return; }
    const w = e.target.closest('[data-a="wipe"]');
    if (w) {
      const u = unsent();
      if (!confirm(tr("Delete all your translations and recordings from this device?{extra} This cannot be undone.", { extra: u.total ? tr(" {n} items have not been sent yet.", { n: u.total }) : "" }))) return;
      const ids = [...Object.keys(st.sentences).map((k) => "s:" + k), ...Object.keys(st.words).map((k) => "w:" + k), ...st.own.map((o) => "o:" + o.id)];
      for (const id of ids) await delAudio(id);
      st = { id: st.id, profile: st.profile, sentences: {}, words: {}, own: [], opts: st.opts };
      save();
      go({ name: "home" });
      toast(tr("Deleted from this device."));
    }
  });
  // Back from FormSubmit: the send went through, so mark what it carried as sent.
  if (location.hash === "#train-sent") {
    const ps = st.pendingSend;
    if (ps) {
      ps.sentences.forEach((id) => { if (st.sentences[id]) st.sentences[id].sentAt = ps.at; });
      ps.words.forEach((id) => { if (st.words[id]) st.words[id].sentAt = ps.at; });
      ps.own.forEach((id) => { const x = st.own.find((y) => y.id === id); if (x) x.sentAt = ps.at; });
      st.lastSent = ps.at;
      delete st.pendingSend;
      save();
    }
    history.replaceState(null, "", location.pathname + location.search + "#train");
    setTimeout(() => toast(tr("Sent. Thank you for helping!")), 300);
  }
  // Page language changed: redraw the current screen, keeping anything typed but not yet saved.
  window.addEventListener("uilang", () => {
    const typed = {};
    root.querySelectorAll("textarea[id], input[type=text][id], input[type=text][name]").forEach((el) => { typed[el.id || "n:" + el.name] = el.value; });
    render();
    root.querySelectorAll("textarea[id], input[type=text][id], input[type=text][name]").forEach((el) => { const k = el.id || "n:" + el.name; if (typed[k] != null) el.value = typed[k]; });
  });
  window.ApataniTrain = { render: () => render(), buildPackage, state: () => st };
  render();
})();
