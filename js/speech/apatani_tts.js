/*
 * Apatani read-aloud built from native-speaker recordings.
 *
 * The Tanw Aguñ dictionary ships 3,686 word recordings by a native male speaker (audio/w/*.mp3,
 * CC BY 4.0). A sentence is spoken by joining recordings:
 *   1. the whole word, if it was recorded (best);
 *   2. otherwise its root plus recordings of its suffixes (the suffixes -do, -du, -ne, -to, -ma,
 *      -pa, -ho, -lo … are all recorded as words); joined with a short crossfade;
 *   3. otherwise the old formant synthesiser (js/tts.js) for that word only, marked "synthetic".
 * Joined speech is intelligible but not natural; prosody across words is not modelled.
 * Hindi words kept in an Apatani sentence (मोबाइल चार्ज mwto) are read by the device's Hindi voice.
 */
(function (root) {
  "use strict";
  const DIR = "audio/w/";
  const WORD_GAP = 0.07, COMMA_GAP = 0.18, STOP_GAP = 0.34, FADE = 0.012, MORPH_OVERLAP = 0.015;

  const DEVA = /[\u0900-\u097F]/;

  let idx = null;
  function index() {
    if (idx) return idx;
    const L = root.ApataniLex;
    const exact = new Map(), loose = new Map();
    (root.APATANI_LEXICON || []).forEach((e) => {
      if (!e.au) return;
      const k = L.toneKey(e.a);
      if (!exact.has(k)) exact.set(k, e.au);
      const lk = L.loose(e.a);
      if (!loose.has(lk)) loose.set(lk, e.au);
    });
    idx = { exact, loose };
    return idx;
  }

  function clipFor(word) {
    const L = root.ApataniLex, I = index();
    if (!word) return null;
    return I.exact.get(L.toneKey(word)) || I.exact.get(L.toneKey(L.communityToAldc ? L.communityToAldc(word) : word)) || I.loose.get(L.loose(word)) || null;
  }

  // A suffix with no recording of its own may split into two recorded pieces (kiñdo → kiñ + do).
  function suffixClips(form) {
    const one = clipFor(form);
    if (one) return [{ text: form, au: one }];
    for (let i = 1; i < form.length; i++) {
      const a = clipFor(form.slice(0, i)), b = clipFor(form.slice(i));
      if (a && b) return [{ text: form.slice(0, i), au: a }, { text: form.slice(i), au: b }];
    }
    return null;
  }

  /** Split text into a playback plan. Each word gets parts: [{ text, au | null }] and a quality. */
  function plan(text) {
    const out = [];
    const tokens = String(text || "").match(/[^\s.,!?;:"“”()]+|[.,!?;:]/g) || [];
    let wi = 0;
    for (const tok of tokens) {
      if (/^[.,!?;:]$/.test(tok)) { out.push({ pause: /[,;:]/.test(tok) ? COMMA_GAP : STOP_GAP }); continue; }
      const word = tok.replace(/[⟨⟩]/g, "");
      if (DEVA.test(word)) { out.push({ word, wordIndex: wi++, quality: "hindi", parts: [] }); continue; }
      const whole = clipFor(word);
      if (whole) { out.push({ word, wordIndex: wi++, quality: "recorded", parts: [{ text: word, au: whole }] }); continue; }
      let parts = null;
      const a = root.ApataniAp2En && root.ApataniAp2En.analyzeWord(word);
      const best = Array.isArray(a) ? a[0] : null;
      if (best && best.entry && best.sufs && best.sufs.length) {
        const r = clipFor(best.entry.a);
        if (r) {
          parts = [{ text: best.entry.a, au: r }];
          for (const s of best.sufs) parts.push(...(suffixClips(s.f) || [{ text: s.f, au: null }]));
        }
      }
      if (parts) out.push({ word, wordIndex: wi++, quality: parts.every((x) => x.au) ? "joined" : "partly synthetic", parts });
      else out.push({ word, wordIndex: wi++, quality: "synthetic", parts: [{ text: word, au: null }] });
    }
    return out;
  }

  function coverage(text) {
    const p = plan(text).filter((x) => x.word);
    const n = (q) => p.filter((x) => x.quality === q).length;
    return { words: p.length, recorded: n("recorded"), joined: n("joined") + n("partly synthetic"), synthetic: n("synthetic"), hindi: n("hindi"), plan: p };
  }

  // ---------- audio ----------
  let ctx = null;
  const AC = () => root.AudioContext || root.webkitAudioContext;
  function audioCtx() { if (!ctx || ctx.state === "closed") ctx = new (AC())(); return ctx; }
  const cache = new Map();

  function trim(buf) {
    const d = buf.getChannelData(0);
    let peak = 0; for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
    const thr = peak * 0.04;
    let s = 0, e = d.length - 1;
    while (s < e && Math.abs(d[s]) < thr) s++;
    while (e > s && Math.abs(d[e]) < thr) e--;
    const pad = Math.round(buf.sampleRate * 0.012);
    s = Math.max(0, s - pad); e = Math.min(d.length - 1, e + pad);
    const out = audioCtx().createBuffer(1, e - s + 1, buf.sampleRate);
    const o = out.getChannelData(0), g = peak > 0 ? 0.85 / peak : 1;
    for (let i = s; i <= e; i++) o[i - s] = d[i] * g;
    return out;
  }

  function loadClip(au) {
    if (!cache.has(au)) {
      const p = fetch(DIR + au + ".mp3")
        .then((r) => { if (!r.ok) throw new Error("missing recording " + au); return r.arrayBuffer(); })
        .then((ab) => audioCtx().decodeAudioData(ab))
        .then(trim);
      p.catch(() => cache.delete(au));
      cache.set(au, p);
    }
    return cache.get(au);
  }

  async function synthClip(text, speed) {
    if (!root.ApataniTTS || !root.ApataniTTS.synthesizeBuffer) return null;
    const r = await root.ApataniTTS.synthesizeBuffer(text, { speed: speed || 1 });
    return r ? trim(r.buffer) : null;
  }

  /** Render text to one AudioBuffer plus a word timeline. */
  async function render(text, o) {
    o = o || {};
    const rate = Math.max(0.7, Math.min(1.3, o.rate || 1));
    const p = o.plan || plan(text);
    // fetch everything first
    const pieces = [];
    for (const item of p) {
      if (item.pause != null) { pieces.push({ pause: item.pause }); continue; }
      const bufs = [];
      for (const part of item.parts) {
        let b = null;
        try { b = part.au ? await loadClip(part.au) : await synthClip(part.text, rate); } catch (e) { b = await synthClip(part.text, rate); }
        if (b) bufs.push(b);
      }
      pieces.push({ item, bufs });
    }
    // lay out
    const SR = 44100;
    let t = 0.05;
    const timeline = [], sched = [];
    for (const pc of pieces) {
      if (pc.pause != null) { t += pc.pause / rate; continue; }
      const start = t;
      pc.bufs.forEach((b, i) => {
        if (i > 0) t -= MORPH_OVERLAP;
        sched.push({ b, at: t });
        t += b.duration / rate;
      });
      timeline.push({ wordIndex: pc.item.wordIndex, word: pc.item.word, quality: pc.item.quality, start, end: t });
      t += WORD_GAP / rate;
    }
    if (!sched.length) return null;
    const total = t + 0.1;
    const off = new OfflineAudioContext(1, Math.ceil(total * SR), SR);
    for (const s of sched) {
      const src = off.createBufferSource();
      src.buffer = s.b; src.playbackRate.value = rate;
      const g = off.createGain();
      const dur = s.b.duration / rate;
      g.gain.setValueAtTime(0, s.at);
      g.gain.linearRampToValueAtTime(1, s.at + FADE);
      g.gain.setValueAtTime(1, Math.max(s.at + FADE, s.at + dur - FADE));
      g.gain.linearRampToValueAtTime(0, s.at + dur);
      src.connect(g); g.connect(off.destination);
      src.start(s.at);
    }
    const buffer = await off.startRendering();
    return { buffer, timeline, duration: total };
  }

  let current = null;
  function stop() { turn = null; halt(); }
  let started = 0; // stop() while the clips are still loading must stop them too
  function halt() { started++; const c = current; current = null; if (c) { try { c.stop(); } catch (e) { /* already stopped */ } } }

  /** speak(text, { rate, onWord(index), onEnd }) */
  async function speak(text, o) {
    o = o || {};
    if (!DEVA.test(text)) return play(text, o);
    // Apatani and Hindi stretches, one after the other
    stop();
    const run = (turn = {}), runs = [];
    plan(text).forEach((x) => { const hi = x.quality === "hindi", r = runs[runs.length - 1]; if (r && (r.hi === hi || x.pause != null)) r.items.push(x); else if (x.pause == null) runs.push({ hi, items: [x] }); });
    for (const r of runs) {
      if (turn !== run) return null;
      if (r.hi) {
        const words = r.items.filter((x) => x.word);
        o.onWord && o.onWord(words[0].wordIndex);
        try { await root.ApataniSpeech.speak(words.map((x) => x.word).join(" "), "hi-IN", { rate: o.rate }); } catch (e) { /* no Hindi voice on this device: go on with the rest */ }
      } else await new Promise((resolve, reject) => { play(text, Object.assign({}, o, { plan: r.items, onEnd: resolve })).then((x) => x || resolve(), reject); });
    }
    if (turn !== run) return null;
    o.onWord && o.onWord(-1); o.onEnd && o.onEnd();
    return null;
  }

  let turn = null;
  async function play(text, o) {
    halt();
    const mine = started, c = audioCtx();
    if (c.state === "suspended") await c.resume();
    const r = await render(text, o);
    if (!r || mine !== started) return null;
    const src = c.createBufferSource();
    src.buffer = r.buffer; src.connect(c.destination);
    current = src;
    const t0 = c.currentTime;
    src.start();
    let raf = 0;
    const tick = () => {
      if (current !== src) return;
      const el = c.currentTime - t0;
      const w = r.timeline.find((x) => el >= x.start && el <= x.end);
      o.onWord && o.onWord(w ? w.wordIndex : -1);
      raf = requestAnimationFrame(tick);
    };
    tick();
    src.onended = () => { cancelAnimationFrame(raf); if (current === src) current = null; o.onWord && o.onWord(-1); o.onEnd && o.onEnd(); };
    return r;
  }

  function toWav(buf) {
    const d = buf.getChannelData(0), n = d.length;
    const ab = new ArrayBuffer(44 + n * 2), v = new DataView(ab);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVE"); w(12, "fmt ");
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * 2, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
    for (let i = 0, o = 44; i < n; i++, o += 2) { const s = Math.max(-1, Math.min(1, d[i])); v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
    return new Blob([ab], { type: "audio/wav" });
  }

  async function exportWav(text, o) { const r = await render(text, o); return r ? toWav(r.buffer) : null; }

  /** Play one dictionary recording by id. */
  async function playClip(au) {
    stop();
    const c = audioCtx();
    if (c.state === "suspended") await c.resume();
    const b = await loadClip(au);
    const src = c.createBufferSource();
    src.buffer = b; src.connect(c.destination); current = src; src.start();
  }

  root.ApataniVoice = { plan, coverage, render, speak, stop, exportWav, playClip, clipFor };
})(typeof window !== "undefined" ? window : globalThis);
