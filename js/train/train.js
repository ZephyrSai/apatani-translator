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
  const pl = (n, one, many) => `${n} ${n === 1 ? one : many || one + "s"}`;
  const toast = (m) => { const t = document.getElementById("toast"); if (!t) return; t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 3200); };

  // ------------------------------------------------------------------ saved state
  function loadState() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  let st = Object.assign({ id: null, profile: null, sentences: {}, words: {}, own: [], opts: { record: true } }, loadState());
  if (!st.id) st.id = "c-" + Math.random().toString(36).slice(2, 10);
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(st)); }
    catch (e) { toast("Could not save on this device: " + e.message); }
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
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("This browser cannot record. Try Chrome or Safari.");
    const mime = pickMime();
    if (mime === null) throw new Error("This browser cannot record audio.");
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
            ? `<button type="button" class="tr-rec-btn stop" data-a="stop">■ Stop</button><span class="tr-meter"><i></i></span><span class="tr-secs">0.0 s</span>`
            : `<button type="button" class="tr-rec-btn" data-a="rec">● ${has ? "Record again" : esc(opts.label || "Record")}</button>
               ${has ? `<button type="button" class="secondary-btn tr-play" data-a="play">▶ Play</button><span class="tr-secs">${rec.seconds.toFixed(1)} s</span>
                        <button type="button" class="text-btn" data-a="clear">Delete</button>` : ""}`}
        </div>
        ${msg ? `<p class="tr-rec-msg">${esc(msg)}</p>` : ""}`;
    }
    function quality(r) {
      if (r.seconds < 0.6) return "That was very short. Record again if it got cut off.";
      if (r.peak < 0.04) return "That was very quiet. Hold the phone closer and record again.";
      if (r.peak > 0.99) return "That was very loud and may be distorted. Hold the phone a little further away.";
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
          draw("", err && err.name === "NotAllowedError" ? "The microphone is blocked. Allow it in the browser's site settings, or carry on without recording." : "Could not record: " + (err.message || err));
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
        audio.play().catch((err) => toast("Could not play: " + err.message));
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
        <h2>Help teach this app Apatani</h2>
        <p>The translator learns from real speakers. Translate a few sentences, record a few words, then send them. A round takes about ten minutes and you can stop at any time. Your work stays on this device until you send it.</p>
        <div class="tr-stats">
          <div><b>${sDone}</b><span>of ${total} sentences</span></div>
          <div><b>${wDone}</b><span>of ${WORDS.length} words recorded</span></div>
          <div><b>${st.own.length}</b><span>of your own sentences</span></div>
          <div><b>${u.total}</b><span>not sent yet</span></div>
        </div>
        <div class="tr-actions">
          <button type="button" class="primary-btn" data-go="translate">${sDone ? "Continue translating" : "Start translating"}</button>
          <button type="button" class="secondary-btn" data-go="words">Record words</button>
          <button type="button" class="secondary-btn" data-go="own">Add your own sentence</button>
          <button type="button" class="secondary-btn tr-send-btn" data-go="send" ${u.total ? "" : "disabled"}>Send what I've done${u.total ? ` (${u.total})` : ""}</button>
        </div>
        <label class="check tr-opt"><input type="checkbox" id="tr-opt-record" ${st.opts.record ? "checked" : ""}/> Also record myself reading each translated sentence</label>
      </div>
      <div class="card">
        <div class="section-head"><h2>Sentence sets</h2><p>Each set covers one kind of sentence. Do them in any order.</p></div>
        <div class="tr-packs">${T.packs.map((p) => {
          const d = packDone(p);
          return `<button type="button" class="tr-pack${d === p.items.length ? " done" : ""}" data-pack="${esc(p.id)}">
            <span class="tr-pack-t">${esc(p.title)}</span><span class="tr-pack-h">${esc(p.hint)}</span>
            <span class="tr-pack-p"><i style="width:${(d / p.items.length) * 100}%"></i></span><span class="tr-pack-n">${d} / ${p.items.length}</span></button>`;
        }).join("")}</div>
      </div>
      <p class="fine tr-foot">${st.profile ? `Helping as <b>${esc(st.profile.credit === "name" && st.profile.name ? st.profile.name : "anonymous")}</b> · <button type="button" class="text-btn" data-go="profile">Change my details</button> · ` : ""}<button type="button" class="text-btn danger" data-a="wipe">Delete my work from this device</button></p>`;
    root.querySelector("#tr-opt-record").addEventListener("change", (e) => { st.opts.record = e.target.checked; save(); });
  }

  const VILLAGES = ["Hong", "Hari", "Bulla", "Hija", "Dutta", "Michi-Bamin", "Mudang-Tage", "Reru", "Tajang", "Siiro (Old Ziro)"];
  function profile() {
    const p = st.profile || {};
    root.innerHTML = `
      <div class="card tr-narrow">
        <div class="section-head"><h2>About you</h2><p>This helps us understand differences between villages and generations. Only the consent boxes are required.</p></div>
        <form id="tr-profile" class="tr-form">
          <label>Your name or initials <input type="text" name="name" value="${esc(p.name || "")}" autocomplete="name" /></label>
          <fieldset><legend>Credit my contributions as</legend>
            <label class="check"><input type="radio" name="credit" value="name" ${p.credit !== "anon" ? "checked" : ""}/> my name</label>
            <label class="check"><input type="radio" name="credit" value="anon" ${p.credit === "anon" ? "checked" : ""}/> anonymous</label></fieldset>
          <label>Village or area
            <select name="village"><option value="">Choose…</option>${VILLAGES.map((v) => `<option ${p.village === v ? "selected" : ""}>${esc(v)}</option>`).join("")}<option value="other" ${p.village && !VILLAGES.includes(p.village) ? "selected" : ""}>Somewhere else</option></select></label>
          <label class="tr-other" ${p.village && !VILLAGES.includes(p.village) ? "" : "hidden"}>Which place? <input type="text" name="villageOther" value="${esc(p.village && !VILLAGES.includes(p.village) ? p.village : "")}" /></label>
          <label>Age group
            <select name="age">${["", "under 18", "18–30", "31–50", "51–70", "over 70"].map((a) => `<option value="${esc(a)}" ${p.age === a ? "selected" : ""}>${a || "Prefer not to say"}</option>`).join("")}</select></label>
          <fieldset><legend>Apatani is</legend>
            ${[["first", "my first language"], ["second", "a language I speak well"], ["learner", "a language I'm learning"]].map(([v, t]) => `<label class="check"><input type="radio" name="speaker" value="${v}" ${(p.speaker || "first") === v ? "checked" : ""}/> ${t}</label>`).join("")}</fieldset>
          <fieldset><legend>When I write Apatani I usually use</legend>
            ${[["everyday", "everyday spelling (ii, ng, ny)"], ["aldc", "ALDC spelling (w, q, z)"], ["unsure", "not sure / mixed"]].map(([v, t]) => `<label class="check"><input type="radio" name="spelling" value="${v}" ${(p.spelling || "everyday") === v ? "checked" : ""}/> ${t}</label>`).join("")}</fieldset>
          <label>Phone or email, if we may ask you a follow-up question (optional) <input type="text" name="contact" value="${esc(p.contact || "")}" /></label>
          <div class="tr-consent">
            <label class="check"><input type="checkbox" name="consent" required ${p.consent ? "checked" : ""}/> I agree that my translations and voice recordings may be used to improve this free educational Apatani tool, and shared for non-commercial educational and research use, credited as I chose above. I can ask for them to be deleted at any time.</label>
            <label class="check"><input type="checkbox" name="adult" required ${p.adult ? "checked" : ""}/> I am 18 or older, or a parent or guardian has agreed.</label>
          </div>
          <div class="tr-actions"><button type="submit" class="primary-btn">Save and continue</button><button type="button" class="text-btn" data-go="home">Back</button></div>
        </form>
      </div>`;
    const f = root.querySelector("#tr-profile");
    f.village.addEventListener("change", () => { root.querySelector(".tr-other").hidden = f.village.value !== "other"; });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const village = f.village.value === "other" ? f.villageOther.value.trim() : f.village.value;
      st.profile = { name: f.name.value.trim(), credit: f.credit.value, village, age: f.age.value, speaker: f.speaker.value, spelling: f.spelling.value, contact: f.contact.value.trim(), consent: f.consent.checked, adult: f.adult.checked, consentAt: now() };
      save();
      go(view.next || { name: "home" });
    });
  }

  // ---- translate a sentence
  function translate() {
    if (needProfile({ name: "translate", pack: view.pack })) return;
    const pack = T.packs.find((p) => p.id === view.pack) || nextPack();
    if (!pack) { go({ name: "home" }); toast("You've translated every sentence. Thank you!"); return; }
    const i = view.i != null ? view.i : pack.items.findIndex((x) => !st.sentences[x.id]);
    const item = pack.items[i < 0 ? 0 : i];
    const idx = pack.items.indexOf(item);
    const prev = st.sentences[item.id] || {};
    let rec = null, recChanged = false;
    root.innerHTML = `
      <div class="tr-top"><button type="button" class="text-btn" data-go="home">← All sets</button>
        <span>${esc(pack.title)} · sentence ${idx + 1} of ${pack.items.length}</span></div>
      <div class="tr-progress"><i style="width:${(packDone(pack) / pack.items.length) * 100}%"></i></div>
      <div class="card tr-card" id="tr-stage1">
        <p class="tr-label">How would you say this in Apatani?</p>
        <p class="tr-en">${esc(item.en)}</p>
        <p class="tr-hi" lang="hi">${esc(item.hi)}</p>
        <textarea id="tr-ap" rows="3" placeholder="Write it in Apatani, the way you would say it. Any spelling is fine." lang="apt">${esc(prev.ap || "")}</textarea>
        <p class="fine">If there are two common ways to say it, put each on its own line.</p>
        <details class="tr-notes" ${prev.notes ? "open" : ""}><summary>Add a note (optional)</summary>
          <textarea id="tr-note" rows="2" placeholder="e.g. 'elders say it like this', 'only used with family'">${esc(prev.notes || "")}</textarea></details>
        ${st.opts.record ? `<p class="tr-label tr-mt">Read your sentence aloud</p><div id="tr-recorder"></div>` : ""}
        <fieldset class="tr-sure"><legend>How sure are you?</legend>
          ${[["sure", "Sure"], ["fairly", "Fairly sure"], ["unsure", "Not sure"]].map(([v, t]) => `<label class="check"><input type="radio" name="sure" value="${v}" ${(prev.sure || "sure") === v ? "checked" : ""}/> ${t}</label>`).join("")}</fieldset>
        <div class="tr-actions">
          <button type="button" class="primary-btn" id="tr-save">Save and continue →</button>
          <button type="button" class="text-btn" id="tr-skip">Skip this one</button>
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
      if (!ap) { toast("Write the Apatani first, or press Skip."); return; }
      if (widget && widget.busy()) { toast("Stop the recording first."); return; }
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
          <p class="tr-label">Thank you! This is what the app wrote:</p>
          <p class="tr-app">${appAp ? apBoth(appAp) : "<i>(nothing)</i>"}</p>
          <p class="tr-label">Is the app's version right?</p>
          <div class="tr-actions">
            ${[["right", "Right"], ["close", "Small mistakes"], ["wrong", "Wrong"], ["unsure", "Can't tell"]].map(([v, t]) => `<button type="button" class="secondary-btn" data-rate="${v}">${t}</button>`).join("")}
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
        <h2>Set finished: ${esc(pack ? pack.title : "")}</h2>
        <p>Thank you. You can send what you have done now, or carry on.</p>
        <div class="tr-actions">
          ${nx ? `<button type="button" class="primary-btn" data-pack="${esc(nx.id)}">Next set: ${esc(nx.title)}</button>` : ""}
          <button type="button" class="secondary-btn" data-go="words">Record words</button>
          <button type="button" class="secondary-btn" data-go="send">Send what I've done</button>
          <button type="button" class="text-btn" data-go="home">Back to the start</button>
        </div>
      </div>`;
  }

  // ---- record words
  function words() {
    if (needProfile({ name: "words" })) return;
    const todo = WORDS.filter((w) => !st.words[w.id]);
    if (!todo.length) { go({ name: "home" }); toast("Every word is recorded. Thank you!"); return; }
    const w = view.word ? WORDS.find((x) => x.id === view.word) : todo[0];
    const roundDone = view.round || 0;
    const prev = st.words[w.id] || {};
    let rec = null;
    root.innerHTML = `
      <div class="tr-top"><button type="button" class="text-btn" data-go="home">← Back</button>
        <span>Record words · ${roundDone + 1} of ${Math.min(ROUND, roundDone + todo.length)} this round · ${WORDS.length - todo.length} of ${WORDS.length} done</span></div>
      <div class="tr-progress"><i style="width:${((WORDS.length - todo.length) / WORDS.length) * 100}%"></i></div>
      <div class="card tr-card tr-word">
        <p class="tr-label">Say this word once, clearly, the way you normally would</p>
        <p class="tr-big">${apBoth(w.ap)}</p>
        <p class="tr-mean">Meaning: ${esc(w.en)}</p>
        <div id="tr-recorder"></div>
        <details class="tr-notes" id="tr-diff-box"><summary>We say it differently</summary>
          <input type="text" id="tr-diff" placeholder="Write how you say it, then record that" value="${esc(prev.saidAs || "")}" /></details>
        <div class="tr-actions">
          <button type="button" class="primary-btn" id="tr-wsave">Save and next →</button>
          <button type="button" class="text-btn" id="tr-wskip">I don't know this word</button>
        </div>
      </div>`;
    const widget = recorderWidget(root.querySelector("#tr-recorder"), { maxSeconds: 6, label: "Record", onChange: (r) => { rec = r; } });
    const nextWord = () => {
      const left = WORDS.filter((x) => !st.words[x.id]);
      if (roundDone + 1 >= ROUND || !left.length) go({ name: "home" }), toast(`Round done: ${roundDone + 1} words. Thank you!`);
      else go({ name: "words", round: roundDone + 1 });
    };
    root.querySelector("#tr-wskip").addEventListener("click", () => { st.words[w.id] = { status: "skipped", at: now() }; save(); nextWord(); });
    root.querySelector("#tr-wsave").addEventListener("click", async () => {
      if (widget.busy()) { toast("Stop the recording first."); return; }
      if (!rec) { toast("Record the word first, or press 'I don't know this word'."); return; }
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
      <div class="tr-top"><button type="button" class="text-btn" data-go="home">← Back</button><span>Your own sentences</span></div>
      <div class="card tr-card">
        <p class="tr-label">Add anything you would like the app to know: a greeting, a saying, a question, a sentence from daily life.</p>
        <label class="tr-field">Apatani <textarea id="tr-own-ap" rows="2" lang="apt" placeholder="Any spelling is fine"></textarea></label>
        <label class="tr-field">What it means in English <textarea id="tr-own-en" rows="2"></textarea></label>
        <label class="tr-field">Or in Hindi (optional) <textarea id="tr-own-hi" rows="1" lang="hi"></textarea></label>
        <p class="tr-label tr-mt">Read it aloud (optional)</p><div id="tr-recorder"></div>
        <div class="tr-actions"><button type="button" class="primary-btn" id="tr-own-save">Save</button></div>
      </div>
      ${st.own.length ? `<div class="card"><div class="section-head"><h2>Saved (${st.own.length})</h2></div>
        <ul class="tr-own-list">${st.own.map((o) => `<li><div>${apBoth(o.ap)}<span class="fine">${esc(o.en || o.hi || "")}${o.audio ? " · 🎙 recorded" : ""}${o.sentAt ? " · sent" : ""}</span></div><button type="button" class="text-btn danger" data-del="${esc(o.id)}">Delete</button></li>`).join("")}</ul></div>` : ""}`;
    const widget = recorderWidget(root.querySelector("#tr-recorder"), { maxSeconds: 30, label: "Record", onChange: (r) => { rec = r; } });
    root.querySelector("#tr-own-save").addEventListener("click", async () => {
      const ap = root.querySelector("#tr-own-ap").value.trim(), en = root.querySelector("#tr-own-en").value.trim(), hi = root.querySelector("#tr-own-hi").value.trim();
      if (!ap || !(en || hi)) { toast("Write the Apatani and what it means."); return; }
      if (widget.busy()) { toast("Stop the recording first."); return; }
      const id = "own-" + Date.now().toString(36);
      if (rec) await putAudio("o:" + id, rec);
      st.own.push({ id, ap, en, hi, audio: rec ? { type: rec.blob.type, seconds: +rec.seconds.toFixed(2) } : null, at: now(), sentAt: null });
      save();
      toast("Saved. Thank you!");
      go({ name: "own" });
    });
    root.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
      if (!confirm("Delete this sentence from this device?")) return;
      st.own = st.own.filter((o) => o.id !== b.dataset.del);
      await delAudio("o:" + b.dataset.del);
      save();
      go({ name: "own" });
    }));
  }

  // ------------------------------------------------------------------ packaging
  const CONSENT_TEXT = "My translations and voice recordings may be used to improve this free educational Apatani tool, and shared for non-commercial educational and research use, credited as I chose. I can ask for them to be deleted at any time.";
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
      consent: { agreed: !!p.consent, adultOrGuardian: !!p.adult, at: p.consentAt, text: CONSENT_TEXT },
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
      <div class="tr-top"><button type="button" class="text-btn" data-go="home">← Back</button><span>Send your work</span></div>
      <div class="card tr-card tr-narrow">
        <h2 class="tr-h2">Send what you've done</h2>
        <p>Not sent yet: <b>${pl(u.s, "sentence")}</b>, <b>${pl(u.w, "word")}</b>, <b>${pl(u.o, "own sentence")}</b>.</p>
        <label class="check"><input type="checkbox" id="tr-all" /> Include everything, also what I sent before</label>
        <p class="fine" id="tr-size">Preparing the file…</p>
        <div class="tr-send-opts">
          ${CFG.formsubmit ? `<div class="tr-send-opt"><button type="button" class="primary-btn" id="tr-direct">Send directly</button>
            <p class="fine">Sends the file by email through FormSubmit, a free form service. A page may ask you to tick “I'm not a robot”. Files up to 10 MB. It can take up to a minute; if you see an error page, come back here and try again, or use “Send by email or WhatsApp”. Your work counts as sent only once you are back here.</p></div>` : ""}
          <div class="tr-send-opt"><button type="button" class="${CFG.formsubmit ? "secondary-btn" : "primary-btn"}" id="tr-share">Send by email or WhatsApp</button>
            <p class="fine">Opens your phone's share menu with the file attached${email ? `. Send it to <b>${esc(email)}</b> <button type="button" class="text-btn" id="tr-copy">copy address</button>` : ""}. On a computer, the file downloads and an email draft opens: attach the file to it.</p></div>
          <div class="tr-send-opt"><button type="button" class="secondary-btn" id="tr-dl">Download the file</button>
            <p class="fine">Keep a copy, or send it any other way (Google Drive, a pen drive).</p></div>
        </div>
        <p class="fine">Your work stays on this device after sending. Use “Delete my work from this device” on the first page when you no longer need it.</p>
      </div>`;
    let pkg = null;
    const prepare = async () => {
      root.querySelector("#tr-size").textContent = "Preparing the file…";
      pkg = await buildPackage(!root.querySelector("#tr-all").checked);
      const mb = pkg.blob.size / 1048576;
      const c = pkg.data.counts;
      root.querySelector("#tr-size").innerHTML = `File: <b>${esc(pkg.name)}</b> · ${mb < 0.1 ? Math.max(1, Math.round(pkg.blob.size / 1024)) + " KB" : mb.toFixed(1) + " MB"} · ${pl(c.sentences, "sentence")}, ${pl(c.words, "word")}, ${pl(c.own, "own sentence")}, ${pl(c.recordings, "recording")}` +
        (CFG.formsubmit && mb > 9.5 ? `<br><b>Too big to send directly (limit 10 MB).</b> Use “Send by email” or “Download”, or send in two parts.` : "");
      const d = root.querySelector("#tr-direct"); if (d) d.disabled = mb > 9.5 || !c.sentences && !c.words && !c.own;
    };
    root.querySelector("#tr-all").addEventListener("change", prepare);
    prepare().catch((e) => { root.querySelector("#tr-size").textContent = "Could not prepare the file: " + e.message; });
    const copy = root.querySelector("#tr-copy");
    if (copy) copy.addEventListener("click", () => navigator.clipboard.writeText(email).then(() => toast("Address copied"), () => toast(email)));
    const ready = () => { if (!pkg) { toast("Still preparing the file…"); return false; } if (!pkg.data.counts.sentences && !pkg.data.counts.words && !pkg.data.counts.own) { toast("Nothing to send yet."); return false; } return true; };
    const subject = () => `Apatani contribution: ${pl(pkg.data.counts.sentences, "sentence")}, ${pl(pkg.data.counts.words, "word")}`;
    root.querySelector("#tr-dl").addEventListener("click", () => {
      if (!ready()) return;
      download(pkg.blob, pkg.name);
      afterSend("Downloaded. Send the file when you can.");
    });
    root.querySelector("#tr-share").addEventListener("click", async () => {
      if (!ready()) return;
      const file = new File([pkg.blob], pkg.name, { type: "application/zip" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: subject(), text: subject() + (email ? ` — please send to ${email}` : "") });
          afterSend("Shared. Thank you!");
        } catch (e) { if (e.name !== "AbortError") toast("Could not share: " + e.message); }
        return;
      }
      download(pkg.blob, pkg.name);
      const body = `Hello,\n\nPlease find attached my Apatani contribution (${pkg.name}).\n\n(The file has been downloaded to this computer: attach it to this email before sending.)\n`;
      location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(body)}`;
      afterSend("The file is downloaded. Attach it to the email draft.");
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
      toast("Sending… If a page asks, tick “I'm not a robot”.");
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
      if (!confirm(`Delete all your translations and recordings from this device?${u.total ? ` ${u.total} items have not been sent yet.` : ""} This cannot be undone.`)) return;
      const ids = [...Object.keys(st.sentences).map((k) => "s:" + k), ...Object.keys(st.words).map((k) => "w:" + k), ...st.own.map((o) => "o:" + o.id)];
      for (const id of ids) await delAudio(id);
      st = { id: st.id, profile: st.profile, sentences: {}, words: {}, own: [], opts: st.opts };
      save();
      go({ name: "home" });
      toast("Deleted from this device.");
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
    setTimeout(() => toast("Sent. Thank you for helping!"), 300);
  }
  window.ApataniTrain = { render: () => render(), buildPackage, state: () => st };
  render();
})();
