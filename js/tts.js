// Web Audio API Klatt-Inspired Formant & Tonal Speech Synthesizer for Apatani (Tanw Aguñ)
window.ApataniTTS = (function () {
  "use strict";

  const SAMPLE_RATE = 24000;

  // Formant targets (F1, F2, F3 in Hz) for Apatani's 7 vowels
  const VOWEL_FORMANTS = {
    a: [730, 1240, 2550],
    e: [470, 1950, 2650],
    i: [295, 2320, 3050],
    o: [485, 860, 2480],
    u: [315, 750, 2320],
    w: [335, 1520, 2450], // [ɨ] close central unrounded
    "ɨ": [335, 1520, 2450],
    v: [510, 1450, 2500], // [ə] mid-central schwa
    "ə": [510, 1450, 2500]
  };

  // Consonant acoustic profiles
  const CONSONANT_SPEC = {
    p: { kind: "stop", voiced: false, burstFreq: 750, burstQ: 1.5, f2Target: 900 },
    b: { kind: "stop", voiced: true, burstFreq: 700, burstQ: 1.5, f2Target: 900 },
    t: { kind: "stop", voiced: false, burstFreq: 3300, burstQ: 2.0, f2Target: 1750 },
    d: { kind: "stop", voiced: true, burstFreq: 3000, burstQ: 2.0, f2Target: 1750 },
    k: { kind: "stop", voiced: false, burstFreq: 1850, burstQ: 2.2, f2Target: 1450 },
    g: { kind: "stop", voiced: true, burstFreq: 1700, burstQ: 2.2, f2Target: 1450 },
    c: { kind: "affricate", voiced: false, fricFreq: 3100, fricQ: 2.8, f2Target: 2150 },
    j: { kind: "affricate", voiced: true, fricFreq: 2800, fricQ: 2.6, f2Target: 2150 },
    s: { kind: "fricative", voiced: false, fricFreq: 4800, fricQ: 2.2, gain: 0.24 },
    x: { kind: "fricative", voiced: false, fricFreq: 1650, fricQ: 2.4, gain: 0.22 },
    h: { kind: "fricative", voiced: false, fricFreq: 1200, fricQ: 0.9, gain: 0.16 },
    m: { kind: "nasal", f1: 280, f2: 1050, f3: 2300 },
    n: { kind: "nasal", f1: 280, f2: 1650, f3: 2600 },
    z: { kind: "nasal", f1: 270, f2: 2150, f3: 2850 }, // [ɲ] palatal nasal
    q: { kind: "nasal", f1: 265, f2: 1300, f3: 2350 }, // [ŋ] velar nasal
    l: { kind: "liquid", f1: 360, f2: 1550, f3: 2650 },
    f: { kind: "liquid", f1: 340, f2: 2150, f3: 2850 }, // [ʎ] palatal lateral
    r: { kind: "tap", f1: 420, f2: 1450, f3: 2150 },
    y: { kind: "glide", f1: 290, f2: 2280, f3: 3000 }
  };

  let activeCtx = null;
  let activeSource = null;
  let rafHandle = null;

  function getBasePitch(voice) {
    if (voice === "low") return 118;
    if (voice === "high") return 205;
    return 152; // natural warm mid register
  }

  // Create a shared white-noise buffer for consonants
  function createNoiseBuffer(ctx, durationSec) {
    const len = Math.max(1, Math.ceil(ctx.sampleRate * durationSec));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  // Render an Apatani phrase into an OfflineAudioContext AudioBuffer + word timings
  async function synthesizeBuffer(aldcText, opts = {}) {
    const speed = Math.max(0.55, Math.min(1.6, opts.speed || 1.0));
    const baseF0 = getBasePitch(opts.voice || "mid");
    const parsedWords = window.ApataniOrthography
      ? window.ApataniOrthography.parsePhonemes(aldcText)
      : [];

    if (!parsedWords.length) return null;

    // Compute exact timeline
    const timeline = [];
    let t = 0.05; // lead-in
    const scale = 1 / speed;

    for (let wi = 0; wi < parsedWords.length; wi++) {
      const pw = parsedWords[wi];
      const wStart = t;
      const segs = [];
      for (const ph of pw.phonemes) {
        const dur = ph.dur * scale;
        segs.push({ ...ph, start: t, end: t + dur, dur });
        t += dur;
      }
      const wEnd = t;
      timeline.push({ wordIndex: wi, word: pw.word, start: wStart, end: wEnd, segs, punct: pw.punct });

      // Inter-word & punctuation pauses
      let gap = 0.065 * scale;
      if (pw.punct.includes(",") || pw.punct.includes(";")) gap = 0.22 * scale;
      else if (pw.punct.includes(".") || pw.punct.includes("!") || pw.punct.includes("?")) gap = 0.32 * scale;
      t += gap;
    }

    const totalDur = t + 0.08;
    const offCtx = new OfflineAudioContext(1, Math.ceil(totalDur * SAMPLE_RATE), SAMPLE_RATE);
    const masterGain = offCtx.createGain();
    masterGain.gain.value = 0.92;

    // Subtle room warmth / soft compressor
    const comp = offCtx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    masterGain.connect(comp);
    comp.connect(offCtx.destination);

    const noiseBuf = createNoiseBuffer(offCtx, totalDur);

    // Continuous glottal harmonic source for voiced segments
    const glottalOsc = offCtx.createOscillator();
    glottalOsc.type = "sawtooth";
    glottalOsc.frequency.setValueAtTime(baseF0, 0);

    // Sub-harmonic warmth oscillator
    const subOsc = offCtx.createOscillator();
    subOsc.type = "triangle";
    subOsc.frequency.setValueAtTime(baseF0, 0);

    const subGain = offCtx.createGain();
    subGain.gain.value = 0.25;
    subOsc.connect(subGain);

    // Glottal spectral tilt lowpass (makes sawtooth sound like human vocal cords)
    const tiltFilter = offCtx.createBiquadFilter();
    tiltFilter.type = "lowpass";
    tiltFilter.frequency.setValueAtTime(1600, 0);
    tiltFilter.Q.value = 0.7;

    glottalOsc.connect(tiltFilter);
    subGain.connect(tiltFilter);

    // Parallel 3-formant vocal tract bank + nasal formant branch
    const f1 = offCtx.createBiquadFilter();
    f1.type = "bandpass"; f1.Q.value = 6.0;
    const f2 = offCtx.createBiquadFilter();
    f2.type = "bandpass"; f2.Q.value = 8.5;
    const f3 = offCtx.createBiquadFilter();
    f3.type = "bandpass"; f3.Q.value = 11.0;
    const fn = offCtx.createBiquadFilter(); // nasal pole
    fn.type = "bandpass"; fn.frequency.value = 275; fn.Q.value = 5.0;

    const g1 = offCtx.createGain(); g1.gain.value = 0.75;
    const g2 = offCtx.createGain(); g2.gain.value = 0.45;
    const g3 = offCtx.createGain(); g3.gain.value = 0.18;
    const gn = offCtx.createGain(); gn.gain.value = 0.0;

    tiltFilter.connect(f1); f1.connect(g1);
    tiltFilter.connect(f2); f2.connect(g2);
    tiltFilter.connect(f3); f3.connect(g3);
    tiltFilter.connect(fn); fn.connect(gn);

    const voiceAmp = offCtx.createGain();
    voiceAmp.gain.setValueAtTime(0.0001, 0);

    g1.connect(voiceAmp);
    g2.connect(voiceAmp);
    g3.connect(voiceAmp);
    gn.connect(voiceAmp);
    voiceAmp.connect(masterGain);

    // Schedule each phoneme segment smoothly
    const lastWord = timeline[timeline.length - 1];
    const isOverallQuestion = lastWord && lastWord.punct.includes("?");

    for (let wi = 0; wi < timeline.length; wi++) {
      const w = timeline[wi];
      // Slight natural declination across the phrase
      const decl = 1.0 - (wi / Math.max(1, timeline.length)) * 0.06;

      for (let si = 0; si < w.segs.length; si++) {
        const seg = w.segs[si];
        const s = seg.start;
        const e = seg.end;
        const mid = s + seg.dur * 0.5;

        if (seg.type === "pause") {
          voiceAmp.gain.setTargetAtTime(0.0001, s, 0.008);
          continue;
        }

        if (seg.type === "glottal") {
          // Crisp glottal closure & release
          voiceAmp.gain.setValueAtTime(voiceAmp.gain.value || 0.001, s);
          voiceAmp.gain.exponentialRampToValueAtTime(0.0008, s + seg.dur * 0.35);
          voiceAmp.gain.setValueAtTime(0.0008, s + seg.dur * 0.85);
          continue;
        }

        if (seg.type === "vowel") {
          const targets = VOWEL_FORMANTS[seg.symbol] || VOWEL_FORMANTS.a;
          f1.frequency.setTargetAtTime(targets[0], s, 0.015);
          f2.frequency.setTargetAtTime(targets[1], s, 0.016);
          f3.frequency.setTargetAtTime(targets[2], s, 0.018);

          // Nasalization (ñ)
          gn.gain.setTargetAtTime(seg.nasal ? 0.52 : 0.0, s, 0.015);
          g1.gain.setTargetAtTime(seg.nasal ? 0.58 : 0.78, s, 0.015);

          // Amplitude envelope
          voiceAmp.gain.setTargetAtTime(0.95, s, 0.012);
          if (si === w.segs.length - 1) {
            voiceAmp.gain.setTargetAtTime(0.08, e - Math.min(0.025, seg.dur * 0.25), 0.015);
          }

          // F0 Tonal Contour (Level, Rising, Falling)
          let fStart = baseF0 * decl;
          let fMid = baseF0 * decl;
          let fEnd = baseF0 * decl;

          if (seg.tone === "rising") {
            fStart = baseF0 * decl * 0.90;
            fMid = baseF0 * decl * 1.04;
            fEnd = baseF0 * decl * 1.24;
          } else if (seg.tone === "falling") {
            fStart = baseF0 * decl * 1.18;
            fMid = baseF0 * decl * 0.98;
            fEnd = baseF0 * decl * 0.80;
          } else {
            fStart = baseF0 * decl * 1.01;
            fMid = baseF0 * decl * 1.00;
            fEnd = baseF0 * decl * 0.97;
          }

          // Question terminal lift on final syllable
          if (isOverallQuestion && wi === timeline.length - 1 && si >= w.segs.length - 2) {
            fEnd *= 1.16;
          }

          glottalOsc.frequency.setValueAtTime(fStart, s);
          glottalOsc.frequency.linearRampToValueAtTime(fMid, mid);
          glottalOsc.frequency.linearRampToValueAtTime(fEnd, e);

          subOsc.frequency.setValueAtTime(fStart, s);
          subOsc.frequency.linearRampToValueAtTime(fMid, mid);
          subOsc.frequency.linearRampToValueAtTime(fEnd, e);
          continue;
        }

        if (seg.type === "consonant") {
          const spec = CONSONANT_SPEC[seg.symbol] || { kind: "fricative", voiced: false, fricFreq: 1800, fricQ: 1.5, gain: 0.14 };

          if (spec.kind === "nasal" || spec.kind === "liquid" || spec.kind === "glide" || spec.kind === "tap") {
            f1.frequency.setTargetAtTime(spec.f1, s, 0.012);
            f2.frequency.setTargetAtTime(spec.f2, s, 0.012);
            f3.frequency.setTargetAtTime(spec.f3, s, 0.012);
            gn.gain.setTargetAtTime(spec.kind === "nasal" ? 0.65 : 0.0, s, 0.012);
            if (spec.kind === "tap") {
              voiceAmp.gain.setTargetAtTime(0.30, s, 0.008);
              voiceAmp.gain.setTargetAtTime(0.75, mid, 0.008);
            } else {
              voiceAmp.gain.setTargetAtTime(spec.kind === "nasal" ? 0.56 : 0.66, s, 0.01);
            }
            glottalOsc.frequency.setTargetAtTime(baseF0 * decl * 0.96, s, 0.02);
            subOsc.frequency.setTargetAtTime(baseF0 * decl * 0.96, s, 0.02);
          } else if (spec.kind === "stop") {
            // Closure silence (or faint voice bar for b/d/g)
            f2.frequency.setTargetAtTime(spec.f2Target, s, 0.01);
            voiceAmp.gain.setTargetAtTime(spec.voiced ? 0.16 : 0.0005, s, 0.005);

            // Release burst near end of stop duration
            const burstStart = s + seg.dur * 0.68;
            const burstDur = Math.max(0.014, seg.dur * 0.30);
            const nSrc = offCtx.createBufferSource();
            nSrc.buffer = noiseBuf;
            const nFilt = offCtx.createBiquadFilter();
            nFilt.type = "bandpass";
            nFilt.frequency.value = spec.burstFreq;
            nFilt.Q.value = spec.burstQ;
            const nGain = offCtx.createGain();
            nGain.gain.setValueAtTime(0.0001, burstStart);
            nGain.gain.linearRampToValueAtTime(spec.voiced ? 0.16 : 0.28, burstStart + 0.004);
            nGain.gain.exponentialRampToValueAtTime(0.0001, burstStart + burstDur);
            nSrc.connect(nFilt);
            nFilt.connect(nGain);
            nGain.connect(masterGain);
            nSrc.start(burstStart, Math.random() * 0.2, burstDur);
          } else if (spec.kind === "affricate" || spec.kind === "fricative") {
            const isAff = spec.kind === "affricate";
            if (isAff) {
              voiceAmp.gain.setTargetAtTime(spec.voiced ? 0.14 : 0.0005, s, 0.005);
            } else {
              voiceAmp.gain.setTargetAtTime(0.0005, s, 0.006);
            }
            const fStart = isAff ? s + seg.dur * 0.35 : s;
            const fDur = isAff ? seg.dur * 0.65 : seg.dur;
            const nSrc = offCtx.createBufferSource();
            nSrc.buffer = noiseBuf;
            const nFilt = offCtx.createBiquadFilter();
            nFilt.type = spec.symbol === "s" ? "highpass" : "bandpass";
            nFilt.frequency.value = spec.fricFreq;
            nFilt.Q.value = spec.fricQ;
            const nGain = offCtx.createGain();
            const peak = spec.gain || 0.24;
            nGain.gain.setValueAtTime(0.0001, fStart);
            nGain.gain.linearRampToValueAtTime(peak, fStart + fDur * 0.25);
            nGain.gain.exponentialRampToValueAtTime(0.0001, fStart + fDur);
            nSrc.connect(nFilt);
            nFilt.connect(nGain);
            nGain.connect(masterGain);
            nSrc.start(fStart, Math.random() * 0.2, fDur);
          }
        }
      }
    }

    glottalOsc.start(0);
    subOsc.start(0);
    glottalOsc.stop(totalDur);
    subOsc.stop(totalDur);

    const rendered = await offCtx.startRendering();
    return { buffer: rendered, timeline, duration: totalDur };
  }

  function stop() {
    if (rafHandle) {
      cancelAnimationFrame(rafHandle);
      rafHandle = null;
    }
    if (activeSource) {
      try {
        activeSource.stop();
      } catch (_) {}
      activeSource = null;
    }
  }

  async function speak(aldcText, opts = {}) {
    stop();
    if (!aldcText || !aldcText.trim()) return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      fallbackSystemTTS(aldcText, opts);
      return;
    }
    if (!activeCtx || activeCtx.state === "closed") {
      activeCtx = new AudioCtx();
    }
    if (activeCtx.state === "suspended") {
      await activeCtx.resume();
    }

    const result = await synthesizeBuffer(aldcText, opts);
    if (!result) return;

    const { buffer, timeline, duration } = result;
    const src = activeCtx.createBufferSource();
    src.buffer = buffer;

    // Optional analyser for live waveform visualization
    let analyser = null;
    if (opts.onVisualizer) {
      analyser = activeCtx.createAnalyser();
      analyser.fftSize = 128;
      src.connect(analyser);
      analyser.connect(activeCtx.destination);
    } else {
      src.connect(activeCtx.destination);
    }

    activeSource = src;
    const playStart = activeCtx.currentTime;
    src.start(playStart);

    if (opts.onStart) opts.onStart(timeline);

    function tick() {
      if (!activeSource) return;
      const elapsed = activeCtx.currentTime - playStart;
      if (opts.onWordProgress) {
        const cur = timeline.find((w) => elapsed >= w.start && elapsed <= w.end + 0.05);
        opts.onWordProgress(cur ? cur.wordIndex : -1, elapsed / duration);
      }
      if (opts.onVisualizer && analyser) {
        const arr = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteTimeDomainData(arr);
        opts.onVisualizer(arr);
      }
      if (elapsed < duration + 0.05) {
        rafHandle = requestAnimationFrame(tick);
      }
    }
    rafHandle = requestAnimationFrame(tick);

    src.onended = () => {
      if (activeSource === src) {
        activeSource = null;
        if (rafHandle) cancelAnimationFrame(rafHandle);
        if (opts.onEnd) opts.onEnd();
      }
    };
  }

  // Fallback using browser SpeechSynthesis with everyday spelling if AudioContext unavailable
  function fallbackSystemTTS(aldcText, opts = {}) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const readable = window.ApataniOrthography
      ? window.ApataniOrthography.aldcToEveryday(aldcText)
      : aldcText;
    const utt = new SpeechSynthesisUtterance(readable);
    utt.rate = opts.speed || 0.9;
    utt.onend = () => opts.onEnd && opts.onEnd();
    window.speechSynthesis.speak(utt);
  }

  // Encode AudioBuffer to 16-bit PCM WAV Blob for download
  async function exportWav(aldcText, opts = {}) {
    const res = await synthesizeBuffer(aldcText, opts);
    if (!res) return null;
    const buf = res.buffer;
    const chData = buf.getChannelData(0);
    const numSamples = chData.length;
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    function writeStr(offset, str) {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    }
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, buf.sampleRate, true);
    view.setUint32(28, buf.sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, numSamples * 2, true);

    let offset = 44;
    for (let i = 0; i < numSamples; i++) {
      const sample = Math.max(-1, Math.min(1, chData[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
    return new Blob([buffer], { type: "audio/wav" });
  }

  return {
    speak,
    stop,
    exportWav,
    fallbackSystemTTS,
    synthesizeBuffer
  };
})();
