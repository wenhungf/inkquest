// Steel Aces audio: music and sound effects synthesized with Web Audio (no audio files)
(() => {
  let ctx = null, master, musicBus, sfxBus, delay, noiseBuf;
  const st = { music: true, sfx: true, vol: 0.8, track: null, timer: null, step: 0, next: 0 };

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    ctx = new AC();
    ['createOscillator', 'createBufferSource', 'createGain', 'createBiquadFilter', 'createWaveShaper'].forEach(m => {
      const orig = ctx[m].bind(ctx);
      ctx[m] = () => { const n = orig(); if (cur) cur.push(n); return n; };
    });
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master = ctx.createGain(); master.gain.value = st.vol;
    master.connect(comp); comp.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = st.music ? 0.55 : 0; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = st.sfx ? 1 : 0; sfxBus.connect(master);
    delay = ctx.createDelay(); delay.delayTime.value = 0.27;
    const fb = ctx.createGain(); fb.gain.value = 0.28;
    const dl = ctx.createGain(); dl.gain.value = 0.35;
    delay.connect(fb); fb.connect(delay); delay.connect(dl); dl.connect(musicBus);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (st.track && st.music) startLoop();
  }

  // Every sound is a "voice": the nodes it creates are disconnected once all its sources end.
  // iOS Safari keeps connected nodes alive, so without this memory grows until the tab is killed.
  let cur = null;
  function V(fn) {
    return function (...a) {
      const prev = cur, nodes = []; cur = nodes;
      try { return fn.apply(this, a); }
      finally {
        cur = prev;
        const srcs = nodes.filter(n => typeof n.start === 'function');
        let left = srcs.length;
        const free = () => nodes.forEach(n => { try { n.disconnect(); } catch (e) {} });
        if (!left) free();
        srcs.forEach(n => { n.onended = () => { if (--left === 0) free(); }; });
      }
    };
  }

  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function nm(s) { // "C#5" -> midi
    let pc = PC[s[0]], i = 1;
    if (s[i] === '#') { pc++; i++; } else if (s[i] === 'b') { pc--; i++; }
    return 12 * (parseInt(s.slice(i), 10) + 1) + pc;
  }

  function env(g, t, a, peak, dec, sus, rel, end) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(peak * sus, 0.0001), t + a + dec);
    g.gain.setValueAtTime(Math.max(peak * sus, 0.0001), end);
    g.gain.exponentialRampToValueAtTime(0.0001, end + rel);
  }
  function noise(t, dur, bus) {
    const n = ctx.createBufferSource(); n.buffer = noiseBuf;
    n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.05);
    return n;
  }

  // ---------- instruments ----------
  const kick = V(function (t, bus, v = 1) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.9 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.32);
  });
  const snare = V(function (t, bus, v = 1) {
    const n = noise(t, 0.2), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.8;
    g.gain.setValueAtTime(0.5 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    n.connect(f); f.connect(g); g.connect(bus);
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.08);
    og.gain.setValueAtTime(0.3 * v, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(og); og.connect(bus); o.start(t); o.stop(t + 0.12);
  });
  const hat = V(function (t, bus, v = 1) {
    const n = noise(t, 0.06), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'highpass'; f.frequency.value = 7500;
    g.gain.setValueAtTime(0.16 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    n.connect(f); f.connect(g); g.connect(bus);
  });
  const tom = V(function (t, bus, freq) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 0.6, t + 0.2);
    g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.27);
  });
  const bass = V(function (t, m, dur, bus) {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = mtof(m);
    f.type = 'lowpass'; f.Q.value = 6;
    f.frequency.setValueAtTime(1400, t); f.frequency.exponentialRampToValueAtTime(260, t + 0.18);
    env(g, t, 0.005, 0.32, 0.1, 0.6, 0.05, t + dur);
    o.connect(f); f.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.1);
  });
  const lead = V(function (t, m, dur, bus, wave = 'square', vol = 0.11) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = wave; o2.type = 'sawtooth';
    o.frequency.value = mtof(m); o2.frequency.value = mtof(m) * 1.004;
    const lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(mtof(m) * 0.012, t + Math.min(dur, 0.5));
    lfo.connect(lg); lg.connect(o.frequency);
    f.type = 'lowpass'; f.frequency.value = 3200;
    env(g, t, 0.01, vol, 0.12, 0.7, 0.08, t + dur);
    o.connect(f); o2.connect(f); f.connect(g); g.connect(bus); g.connect(delay);
    [o, o2, lfo].forEach(x => { x.start(t); x.stop(t + dur + 0.12); });
  });
  const brass = V(function (t, chord, dur, bus, vol = 0.045) {
    chord.forEach(m => {
      const f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'lowpass'; f.Q.value = 2;
      f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(1800, t + 0.08); f.frequency.exponentialRampToValueAtTime(700, t + 0.5);
      env(g, t, 0.03, vol, 0.3, 0.6, 0.15, t + dur);
      [-7, 7].forEach(dt => {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = dt;
        o.connect(f); o.start(t); o.stop(t + dur + 0.2);
      });
      f.connect(g); g.connect(bus);
    });
  });

  // ---------- songs ----------
  const SONGS = {
    menu: {
      bpm: 104, wave: 'square',
      chords: ['D3 F3 A3', 'Bb2 D3 F3', 'F3 A3 C4', 'A2 C#3 E3', 'D3 F3 A3', 'G2 Bb2 D3', 'A2 C#3 E3', 'D3 F#3 A3'],
      roots: ['D2', 'Bb1', 'F2', 'A1', 'D2', 'G1', 'A1', 'D2'],
      lead: [
        'D5 - - A4 D5 - F5 - E5 - D5 - A4 - - -',
        'Bb4 - - - D5 - F5 - Bb5 - - - A5 - G5 -',
        'F5 - - - C5 - F5 - A5 - G5 - F5 - E5 -',
        'E5 - - - C#5 - E5 - A5 - - - . . . .',
        'D5 - - A4 D5 - F5 - A5 - - F5 D5 - A4 -',
        'G5 - - - Bb5 - A5 - G5 - F5 - G5 - - -',
        'A5 - - - E5 - C#5 - E5 - G5 - F5 - E5 -',
        'D5 - - - - - - - F#5 - - - A5 - - -'
      ],
      drums: ['k.h.s.h.k.k.s.h.', 'k.h.s.h.k.k.s.h.', 'k.h.s.h.k.k.s.h.', 'k.h.s.h.k.s.s.rr', 'k.h.s.h.k.k.s.h.', 'k.h.s.h.k.k.s.h.', 'k.h.s.h.k.k.s.h.', 'k.r.s.r.k.s.rrrr'],
      bassPat: [0, null, null, null, 0, null, 7, null, 0, null, null, null, 0, null, 7, null]
    },
    battle: {
      bpm: 138, wave: 'sawtooth',
      chords: ['E3 G3 B3', 'C3 E3 G3', 'D3 F#3 A3', 'B2 D#3 F#3', 'E3 G3 B3', 'C3 E3 G3', 'A2 C3 E3', 'B2 D#3 F#3'],
      roots: ['E2', 'C2', 'D2', 'B1', 'E2', 'C2', 'A1', 'B1'],
      lead: [
        'E5 - - - B4 - E5 - G5 - - - F#5 - E5 -',
        'G5 - - - E5 - G5 - C6 - - - B5 - G5 -',
        'A5 - - - F#5 - A5 - D6 - - - C6 - A5 -',
        'B5 - - - - - D#5 - F#5 - - - B5 - - -',
        'E6 - - - D6 - B5 - G5 - - - A5 - B5 -',
        'C6 - - - B5 - G5 - E5 - - - G5 - - -',
        'A5 - - - C6 - E6 - D6 - C6 - B5 - A5 -',
        'B5 - - - D#5 - F#5 - B5 - - - . . . .'
      ],
      drums: ['x.hhs.hhx.xhs.hh', 'x.hhs.hhx.xhs.hh', 'x.hhs.hhx.xhs.hh', 'x.hhs.hhx.xhs.tT', 'x.hhs.hhx.xhs.hh', 'x.hhs.hhx.xhs.hh', 'x.hhs.hhx.xhs.hh', 'x.hhs.hhs.s.ssss'],
      bassPat: [0, null, 0, null, 12, null, 0, null, 0, null, 0, null, 12, null, 7, null]
    }
  };
  // parse lead strings into note events {step, midi, len}
  Object.values(SONGS).forEach(s => {
    s.ev = [];
    s.lead.forEach((bar, b) => {
      const tok = bar.split(/\s+/);
      tok.forEach((x, i) => {
        if (x === '-' || x === '.') return;
        let len = 1; while (tok[i + len] === '-') len++;
        s.ev.push({ step: b * 16 + i, m: nm(x), len });
      });
    });
    s.ch = s.chords.map(c => c.split(' ').map(nm));
    s.rt = s.roots.map(nm);
  });

  function scheduleStep(s, i, t, sp) {
    const bar = Math.floor(i / 16) % 8, k = i % 16, abs = bar * 16 + k;
    const dch = s.drums[bar][k];
    if (dch === 'k' || dch === 'x') kick(t, musicBus);
    if (dch === 'x' || dch === 'h') hat(t, musicBus, dch === 'x' ? 0.8 : 1);
    if (dch === 's') snare(t, musicBus);
    if (dch === 'r') snare(t, musicBus, 0.45);
    if (dch === 't') tom(t, musicBus, 160);
    if (dch === 'T') tom(t, musicBus, 110);
    const bp = s.bassPat[k];
    if (bp !== null) bass(t, s.rt[bar] + bp, sp * 1.7, musicBus);
    if (k === 0) brass(t, s.ch[bar], sp * 15, musicBus);
    s.ev.forEach(e => { if (e.step === abs) lead(t, e.m, sp * e.len * 0.92, musicBus, s.wave, s.wave === 'square' ? 0.085 : 0.06); });
  }
  function startLoop() {
    if (!ctx || !st.track) return;
    stopLoop();
    const s = SONGS[st.track], sp = 60 / s.bpm / 4;
    st.step = 0; st.next = ctx.currentTime + 0.1;
    st.timer = setInterval(() => {
      while (st.next < ctx.currentTime + 0.25) {
        scheduleStep(s, st.step, st.next, sp);
        st.next += sp; st.step = (st.step + 1) % 128;
      }
    }, 40);
  }
  function stopLoop() { if (st.timer) clearInterval(st.timer); st.timer = null; }

  // ---------- sound effects ----------
  const FX = {
    click() { const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = 880; g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.04); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.05); },
    flip() { const t = ctx.currentTime, n = noise(t, 0.12), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'bandpass'; f.frequency.setValueAtTime(1200, t); f.frequency.exponentialRampToValueAtTime(5000, t + 0.1); g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12); n.connect(f); f.connect(g); g.connect(sfxBus); },
    deal() { for (let i = 0; i < 6; i++) setTimeout(() => FX.flip(), i * 70); },
    t() { // tank cannon
      const t = ctx.currentTime, n = noise(t, 1.2), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'lowpass'; f.frequency.setValueAtTime(2500, t); f.frequency.exponentialRampToValueAtTime(120, t + 1);
      g.gain.setValueAtTime(1.1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
      n.connect(f); f.connect(g); g.connect(sfxBus);
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(30, t + 0.5);
      og.gain.setValueAtTime(1, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      o.connect(og); og.connect(sfxBus); o.start(t); o.stop(t + 0.62);
    },
    j() { // jet flyby
      const t = ctx.currentTime, n = noise(t, 1.4), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'bandpass'; f.Q.value = 1.4;
      f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(3800, t + 0.6); f.frequency.exponentialRampToValueAtTime(500, t + 1.3);
      g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.55); g.gain.exponentialRampToValueAtTime(0.001, t + 1.35);
      n.connect(f); f.connect(g); g.connect(sfxBus);
    },
    s() { // ship horn
      const t = ctx.currentTime, f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'lowpass'; f.frequency.value = 900;
      env(g, t, 0.08, 0.3, 0.1, 0.85, 0.3, t + 0.9);
      [98, 147, 196.5].forEach(fr => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(f); o.start(t); o.stop(t + 1.3); });
      f.connect(g); g.connect(sfxBus);
    },
    c() { // engine rev
      const t = ctx.currentTime, o = ctx.createOscillator(), o2 = ctx.createOscillator(), ws = ctx.createWaveShaper(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      const curve = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; curve[i] = Math.tanh(x * 4); }
      ws.curve = curve;
      o.type = 'sawtooth'; o2.type = 'square';
      [o, o2].forEach((x, i) => { x.frequency.setValueAtTime(48 * (i ? 0.5 : 1), t); x.frequency.exponentialRampToValueAtTime(230 * (i ? 0.5 : 1), t + 0.55); x.frequency.exponentialRampToValueAtTime(120 * (i ? 0.5 : 1), t + 1.1); x.connect(ws); x.start(t); x.stop(t + 1.2); });
      f.type = 'lowpass'; f.frequency.value = 1600;
      g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.1); g.gain.exponentialRampToValueAtTime(0.001, t + 1.15);
      ws.connect(f); f.connect(g); g.connect(sfxBus);
    },
    n() { // drum roll + crash
      const t = ctx.currentTime;
      for (let i = 0; i < 14; i++) snare(t + i * 0.045, sfxBus, 0.3 + i * 0.04);
      const c = t + 0.66, n = noise(c, 1), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'highpass'; f.frequency.value = 4000;
      g.gain.setValueAtTime(0.5, c); g.gain.exponentialRampToValueAtTime(0.001, c + 0.9);
      n.connect(f); f.connect(g); g.connect(sfxBus); kick(c, sfxBus);
    },
    win() { const t = ctx.currentTime; ['C5', 'E5', 'G5', 'C6'].forEach((x, i) => lead(t + i * 0.09, nm(x), i === 3 ? 0.4 : 0.1, sfxBus, 'square', 0.12)); },
    lose() { const t = ctx.currentTime; ['G4', 'E4', 'C4'].forEach((x, i) => lead(t + i * 0.16, nm(x), 0.18, sfxBus, 'sawtooth', 0.08)); },
    tie() { const t = ctx.currentTime; lead(t, nm('A4'), 0.12, sfxBus, 'square', 0.1); lead(t + 0.18, nm('A4'), 0.12, sfxBus, 'square', 0.1); },
    victory() {
      const t = ctx.currentTime;
      [['C5', 0, .15], ['C5', .17, .15], ['C5', .34, .15], ['C5', .52, .5], ['Ab4', 1.05, .4], ['Bb4', 1.5, .4], ['C5', 1.95, .25], ['Bb4', 2.25, .15], ['C5', 2.45, 1]].forEach(([n, d, l]) => lead(t + d, nm(n), l, sfxBus, 'square', 0.12));
      brass(t + 1.95, ['C4', 'E4', 'G4'].map(nm), 1.3, sfxBus, 0.07);
      [0, .52, 1.95].forEach(d => kick(t + d, sfxBus));
    },
    defeat() { const t = ctx.currentTime; [['E4', 0, .4], ['D#4', .45, .4], ['D4', .9, .4], ['C#4', 1.35, 1.1]].forEach(([n, d, l]) => lead(t + d, nm(n), l, sfxBus, 'sawtooth', 0.08)); }
  };

  Object.keys(FX).forEach(k => { if (k !== 'deal') FX[k] = V(FX[k]); });

  window.SFX = {
    unlock: init,
    play(name) { if (!st.sfx) return; init(); if (!ctx) return; try { FX[name] && FX[name](); } catch (e) {} },
    track(name) {
      if (st.track === name) { if (ctx && st.music && !st.timer) startLoop(); return; }
      st.track = name;
      if (ctx && st.music) startLoop();
    },
    setMusic(on) { st.music = on; if (!ctx) return; musicBus.gain.setTargetAtTime(on ? 0.55 : 0, ctx.currentTime, 0.1); if (on) startLoop(); else stopLoop(); },
    setSfx(on) { st.sfx = on; if (ctx) sfxBus.gain.value = on ? 1 : 0; },
    setVol(v) { st.vol = v; if (ctx) master.gain.setTargetAtTime(v, ctx.currentTime, 0.05); },
    pause() { stopLoop(); if (ctx) ctx.suspend(); },
    resume() { if (ctx) { ctx.resume(); if (st.music && st.track) startLoop(); } }
  };
})();
