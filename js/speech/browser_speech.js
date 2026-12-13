/*
 * Speech for the non-Apatani side: the browser's own text-to-speech (speechSynthesis) and
 * speech recognition (SpeechRecognition), with Whisper as an on-device fallback for recognition.
 *
 * Availability depends on the browser and operating system:
 *  - Text-to-speech uses voices installed on the device. English and Hindi voices are on almost
 *    every phone and computer; Tamil, Kannada, Telugu, Bengali, Marathi… depend on the OS.
 *  - Speech recognition works in Chrome, Edge and Safari. Chrome sends audio to Google's servers
 *    unless it offers on-device recognition for that language. Firefox has none, so Whisper
 *    (≈80 MB download, runs on this device) is offered instead.
 */
(function (root) {
  "use strict";

  // ---------- text-to-speech ----------
  const ttsSupported = () => typeof root.speechSynthesis !== "undefined";
  let voicesReady = null;
  function voices() {
    if (!ttsSupported()) return Promise.resolve([]);
    if (!voicesReady) {
      voicesReady = new Promise((resolve) => {
        const v = root.speechSynthesis.getVoices();
        if (v.length) return resolve(v);
        const done = () => resolve(root.speechSynthesis.getVoices());
        root.speechSynthesis.addEventListener("voiceschanged", done, { once: true });
        setTimeout(done, 1500);
      });
    }
    return voicesReady;
  }

  async function voiceFor(bcp) {
    const all = await voices();
    const lang = bcp.split("-")[0].toLowerCase();
    const norm = (v) => v.lang.replace("_", "-").toLowerCase();
    return all.find((v) => norm(v) === bcp.toLowerCase()) ||
      all.find((v) => norm(v).split("-")[0] === lang && /india|IN$/i.test(v.lang + v.name) && lang !== "en") ||
      all.find((v) => norm(v).split("-")[0] === lang) || null;
  }

  async function canSpeak(bcp) { return !!(bcp && await voiceFor(bcp)); }

  async function speak(text, bcp, o) {
    o = o || {};
    if (!ttsSupported()) throw new Error("This browser has no text-to-speech.");
    const v = await voiceFor(bcp);
    if (!v) throw new Error("No " + bcp + " voice is installed on this device. Add one in your system's language or speech settings.");
    root.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang; u.rate = o.rate || 1;
    return new Promise((resolve) => {
      u.onend = () => { o.onEnd && o.onEnd(); resolve(); };
      u.onerror = () => { o.onEnd && o.onEnd(); resolve(); };
      root.speechSynthesis.speak(u);
    });
  }
  const stopSpeaking = () => { if (ttsSupported()) root.speechSynthesis.cancel(); };

  // ---------- speech recognition (browser) ----------
  const Rec = root.SpeechRecognition || root.webkitSpeechRecognition;
  const sttSupported = () => !!Rec;

  /** listen(bcp, { onInterim, onFinal, onError, onEnd }) → { stop() } */
  function listen(bcp, h) {
    if (!Rec) throw new Error("This browser has no speech recognition.");
    const r = new Rec();
    r.lang = bcp; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    let finalText = "";
    r.onresult = (ev) => {
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const t = ev.results[i][0].transcript;
        if (ev.results[i].isFinal) finalText += t; else interim += t;
      }
      if (interim && h.onInterim) h.onInterim(finalText + interim);
    };
    r.onerror = (e) => h.onError && h.onError(new Error(e.error === "not-allowed" ? "Microphone permission was denied." : e.error === "no-speech" ? "No speech was heard." : "Speech recognition error: " + e.error));
    r.onend = () => { if (finalText && h.onFinal) h.onFinal(finalText.trim()); h.onEnd && h.onEnd(); };
    r.start();
    return { stop: () => r.stop() };
  }

  // ---------- raw recording (for Whisper and Apatani recognition) ----------
  /** record({ maxSeconds, onLevel }) → { stop(): Promise<Float32Array @16 kHz mono> } */
  async function record(o) {
    o = o || {};
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("This browser cannot record audio.");
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
    const AC = root.AudioContext || root.webkitAudioContext;
    const ctx = new AC();
    const srcNode = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    srcNode.connect(analyser);
    const chunks = [];
    const mr = new MediaRecorder(stream);
    mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    mr.start();
    let raf = 0;
    const buf = new Uint8Array(analyser.fftSize);
    const tick = () => {
      analyser.getByteTimeDomainData(buf);
      let peak = 0; for (const b of buf) peak = Math.max(peak, Math.abs(b - 128));
      o.onLevel && o.onLevel(peak / 128);
      raf = requestAnimationFrame(tick);
    };
    tick();
    let stopped = null;
    const stop = () => {
      if (stopped) return stopped;
      stopped = new Promise((resolve, reject) => {
        mr.onstop = async () => {
          cancelAnimationFrame(raf);
          stream.getTracks().forEach((t) => t.stop());
          try {
            const blob = new Blob(chunks, { type: mr.mimeType });
            const ab = await blob.arrayBuffer();
            const decoded = await ctx.decodeAudioData(ab);
            ctx.close();
            resolve(await to16k(decoded));
          } catch (e) { reject(new Error("Could not decode the recording: " + e.message)); }
        };
        mr.stop();
      });
      return stopped;
    };
    const timer = setTimeout(stop, (o.maxSeconds || 10) * 1000);
    return { stop: () => { clearTimeout(timer); return stop(); } };
  }

  async function to16k(buffer) {
    const len = Math.ceil(buffer.duration * 16000);
    const off = new OfflineAudioContext(1, len, 16000);
    const s = off.createBufferSource();
    s.buffer = buffer; s.connect(off.destination); s.start();
    const r = await off.startRendering();
    return r.getChannelData(0);
  }

  async function decodeFile(file) {
    const AC = root.AudioContext || root.webkitAudioContext;
    const ctx = new AC();
    try { return await to16k(await ctx.decodeAudioData(await file.arrayBuffer())); } finally { ctx.close(); }
  }

  // ---------- Whisper fallback (on-device) ----------
  const WHISPER = "Xenova/whisper-base";
  async function whisper(audio16k, languageName, onProgress) {
    const asr = await root.ApataniML.pipeline("automatic-speech-recognition", WHISPER, {}, onProgress);
    const r = await asr(audio16k, { language: languageName || "english", task: "transcribe", chunk_length_s: 30 });
    return (r.text || "").trim();
  }

  root.ApataniSpeech = { ttsSupported, voices, voiceFor, canSpeak, speak, stopSpeaking, sttSupported, listen, record, decodeFile, to16k, whisper, WHISPER };
})(typeof window !== "undefined" ? window : globalThis);
