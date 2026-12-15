// Villain Supplies audio: music and sound effects synthesized with Web Audio (no audio files).
// Same approach as Tin Toy Tussle: every sound frees its nodes when it ends (iOS Safari leaks otherwise).
//   VSAudio.unlock()                    call from a tap; audio can't start before one
//   VSAudio.track(name, layer)          'title' | 'backroom' | 'showroom' | 'showdown' | 'payday' | null; layer 1 = auction / monologue
//   VSAudio.sfx(name)                   'card' 'coin' 'gavel' 'door' 'sale' 'hit' 'capture' 'escape' 'prison' 'dice' 'tap' 'win' 'lose'
//   VSAudio.set({music, sfx, vol})      settings
(function (root) {
  'use strict';
  let ctx = null, master, mus, fx, verb, noise;
  const st = { music: true, sfx: true, vol: 0.8, track: null, layer: 0, bar: 0, next: 0, timer: null };
  let cur = null; // nodes made by the sound being built

  function unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* not supported */ }
    ctx = new AC();
    ['createOscillator', 'createBufferSource', 'createGain', 'createBiquadFilter'].forEach(m => {
      const orig = ctx[m].bind(ctx); ctx[m] = () => { const n = orig(); if (cur) cur.push(n); return n; };
    });
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12;
    master = ctx.createGain(); master.gain.value = st.vol;
    master.connect(comp); comp.connect(lim); lim.connect(ctx.destination);
    mus = ctx.createGain(); mus.gain.value = st.music ? 0.5 : 0; mus.connect(master);
    fx = ctx.createGain(); fx.gain.value = st.sfx ? 0.9 : 0; fx.connect(master);
    const len = ctx.sampleRate * 1.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb = ctx.createConvolver(); verb.buffer = ir; const vg = ctx.createGain(); vg.gain.value = 0.22; verb.connect(vg); vg.connect(master);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (st.track) startLoop();
  }
  // Every sound is a voice: its nodes are disconnected once all its sources have ended.
  function V(fn) {
    return function (...a) {
      if (!ctx) return;
      const prev = cur, nodes = []; cur = nodes;
      try { fn.apply(this, a); } finally {
        cur = prev;
        const srcs = nodes.filter(n => typeof n.start === 'function'); let left = srcs.length;
        const free = () => nodes.forEach(n => { try { n.disconnect(); } catch (e) { /* already */ } });
        if (!left) free(); srcs.forEach(n => { n.onended = () => { if (--left === 0) free(); }; });
      }
    };
  }
  const f = m => 440 * Math.pow(2, (m - 69) / 12);
  const env = (g, t, a, peak, dec) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); };
  function out(n, bus, wet) { n.connect(bus); if (wet) { const s = ctx.createGain(); s.gain.value = wet; n.connect(s); s.connect(verb); } }
  function osc(type, fr, t, d) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = fr; o.start(t); o.stop(t + d); return o; }
  function nz(t, d) { const s = ctx.createBufferSource(); s.buffer = noise; s.start(t); s.stop(t + d); return s; }
  function filt(type, fr, q) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = fr; if (q) b.Q.value = q; return b; }

  // ---------- instruments ----------
  const bass = V((t, m, d, v = 0.5, bus) => {
    const g = ctx.createGain(); env(g, t, 0.008, v, d * 0.9);
    const lp = filt('lowpass', 900); lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(220, t + 0.25);
    osc('triangle', f(m), t, d + 0.1).connect(lp);
    const g2 = ctx.createGain(); g2.gain.value = 0.35; osc('sawtooth', f(m), t, d + 0.1).connect(g2); g2.connect(lp);
    lp.connect(g); out(g, bus || mus, 0.05);
  });
  const harpsi = V((t, m, d, v = 0.15) => {
    const g = ctx.createGain(); env(g, t, 0.003, v, Math.min(d, 0.9) + 0.25);
    const hp = filt('highpass', 350), lp = filt('lowpass', 7000); lp.frequency.exponentialRampToValueAtTime(1800, t + 0.4);
    [0, 7].forEach(c => { const o = osc('sawtooth', f(m), t, d + 0.4); o.detune.value = c; o.connect(hp); });
    hp.connect(lp); lp.connect(g); out(g, mus, 0.25);
  });
  const pizz = V((t, m, v = 0.28) => {
    const g = ctx.createGain(); env(g, t, 0.004, v, 0.22);
    const lp = filt('lowpass', 2400, 2); osc('triangle', f(m), t, 0.35).connect(lp);
    const g2 = ctx.createGain(); g2.gain.value = 0.18; osc('square', f(m), t, 0.35).connect(g2); g2.connect(lp);
    lp.connect(g); out(g, mus, 0.35);
  });
  const organ = V((t, ms, d, v = 0.04) => {
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.08); g.gain.setValueAtTime(v, t + Math.max(0.1, d - 0.1)); g.gain.linearRampToValueAtTime(0.0001, t + d);
    const tr = osc('sine', 5.5, t, d), tg = ctx.createGain(); tg.gain.value = v * 0.3; tr.connect(tg); tg.connect(g.gain);
    for (const m of ms) for (const [h, a] of [[1, 1], [2, 0.5], [3, 0.3], [4, 0.2]]) { const og = ctx.createGain(); og.gain.value = a; osc('sine', f(m) * h, t, d + 0.05).connect(og); og.connect(g); }
    out(g, mus, 0.4);
  });
  const brass = V((t, ms, d, v = 0.07, bus) => {
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.04); g.gain.exponentialRampToValueAtTime(v * 0.5, t + d * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + d);
    const lp = filt('lowpass', 600, 3); lp.frequency.setValueAtTime(600, t); lp.frequency.linearRampToValueAtTime(2600, t + 0.06); lp.frequency.exponentialRampToValueAtTime(900, t + d);
    for (const m of ms) [-6, 6].forEach(c => { const o = osc('sawtooth', f(m), t, d + 0.05); o.detune.value = c; o.connect(lp); });
    lp.connect(g); out(g, bus || mus, 0.3);
  });
  const click = V((t, v = 0.22, fr = 3200, bus) => {
    const g = ctx.createGain(); env(g, t, 0.001, v, 0.05); const b = filt('bandpass', fr, 6); nz(t, 0.1).connect(b); b.connect(g); out(g, bus || mus, 0.1);
  });
  const hat = V((t, v = 0.06) => { const g = ctx.createGain(); env(g, t, 0.001, v, 0.04); const h = filt('highpass', 7000); nz(t, 0.08).connect(h); h.connect(g); out(g, mus); });
  const kick = V((t, v = 0.5) => { const g = ctx.createGain(); env(g, t, 0.002, v, 0.25); const o = osc('sine', 110, t, 0.3); o.frequency.exponentialRampToValueAtTime(42, t + 0.2); o.connect(g); out(g, mus); });
  const snare = V((t, v = 0.2) => { const g = ctx.createGain(); env(g, t, 0.001, v, 0.14); const b = filt('bandpass', 1800, 0.8); nz(t, 0.2).connect(b); b.connect(g); out(g, mus, 0.15); });
  const timp = V((t, m, v = 0.45, bus) => {
    const g = ctx.createGain(); env(g, t, 0.004, v, 0.9); const o = osc('sine', f(m) * 1.04, t, 1.1); o.frequency.exponentialRampToValueAtTime(f(m), t + 0.15); o.connect(g);
    const g2 = ctx.createGain(); env(g2, t, 0.002, v * 0.4, 0.1); const lp = filt('lowpass', 400); nz(t, 0.15).connect(lp); lp.connect(g2); out(g, bus || mus, 0.3); out(g2, bus || mus);
  });
  // "cha" on the beat: the drawer ratchets and slams shut with a solid thunk; "ching" an eighth later: a small bell
  const chaChing = V((t, v = 0.6, bus, eighth = 0.25) => {
    bus = bus || mus;
    for (let i = 0; i < 4; i++) { const g = ctx.createGain(); env(g, t + i * 0.024, 0.001, 1.1 * v, 0.035); const b = filt('bandpass', 1500 - i * 120, 3); nz(t + i * 0.024, 0.06).connect(b); b.connect(g); out(g, bus); }
    const tt = t + 0.1, g = ctx.createGain(); env(g, tt, 0.002, 2.2 * v, 0.16); const o = osc('sine', 150, tt, 0.2); o.frequency.exponentialRampToValueAtTime(70, tt + 0.12); o.connect(g);
    const g2 = ctx.createGain(); env(g2, tt, 0.001, 1.5 * v, 0.1); const bp = filt('bandpass', 600, 1); nz(tt, 0.12).connect(bp); bp.connect(g2); out(g, bus); out(g2, bus, 0.1);
    const tc = t + eighth;
    for (const [fr, a] of [[1760, 1], [4857, 0.35], [9504, 0.12]]) { const gb = ctx.createGain(); env(gb, tc, 0.002, v * a * 0.14, 0.45); osc('sine', fr, tc, 0.6).connect(gb); out(gb, bus, 0.25); }
  });

  // ---------- music ----------
  const CH = { Dm: [38, [62, 65, 69]], Gm: [43, [62, 67, 70]], A7: [45, [61, 64, 67]], Bb: [46, [62, 65, 70]], F: [41, [60, 65, 69]], E7: [40, [62, 64, 68]],
    Am: [45, [60, 64, 69]], Dm7: [38, [60, 65, 69]], C7: [36, [58, 64, 67]], Bb7: [46, [62, 65, 68]], Fm: [41, [60, 65, 68]] };
  const TRACKS = {
    // black-market tango: habanera bass, tiptoe pizzicato, harpsichord, castanets
    title: { bpm: 112, bars: 16, play(bar, t, B) {
      const A = [['Dm', [[0, 62], [1, 65], [1.5, 69], [2, 68], [2.5, 69]]], ['Dm', [[0, 70], [0.5, 69], [1, 68], [1.5, 69], [2, 65]]], ['Gm', [[0, 67], [1, 70], [1.5, 74], [2, 73], [2.5, 74]]], ['A7', [[0, 76], [0.5, 74], [1, 73], [1.5, 70], [2, 69], [2.5, 67], [3, 64], [3.5, 61]]],
        ['Dm', [[0, 62], [1, 65], [1.5, 69], [2, 74], [2.5, 72]]], ['Bb', [[0, 70], [0.5, 69], [1, 67], [1.5, 65], [2, 62]]], ['Gm', [[0, 67], [0.5, 70], [1, 69], [1.5, 67], [2, 64], [2.5, 65], [3, 61]]], ['Dm', [[0, 62]]]];
      const Bs = [['Bb', [74, 72, 70, 69]], ['F', [72, 0, 69, 65]], ['Gm', [70, 69, 67, 65]], ['A7', [64, 0, 61, 0]], ['Bb', [74, 72, 70, 74]], ['F', [77, 0, 76, 74]], ['E7', [76, 74, 71, 68]], ['A7', [69, 0, 0, 0]]];
      const sec = bar < 8 ? A[bar] : Bs[bar - 8], [root, notes] = CH[sec[0]], r = root + 12;
      bass(t, r, B * 0.7); bass(t + B * 1.5, r + 7, B * 0.4); bass(t + B * 2, r + 12, B * 0.7); bass(t + B * 3, r + 7, B * 0.7);
      [0, 1.5, 2, 3, 3.5].forEach(b => click(t + b * B, b === 0 ? 0.26 : 0.15));
      if (bar < 8) { [1, 3].forEach(b => notes.forEach((m, i) => harpsi(t + b * B + i * 0.012, m, B * 0.4, 0.06))); sec[1].forEach(([b, m]) => pizz(t + b * B, m)); }
      else { organ(t, notes.map(n => n - 12), 4 * B, 0.035); sec[1].forEach((m, i) => { if (m) harpsi(t + i * B, m, B * 0.9, 0.15); }); }
      if (bar === 7 || bar === 15) chaChing(t + 2 * B, 0.55, mus, B / 2);
    } },
    // the back room: a sneaky tiptoe swing; layer 1 (auction) adds a ticking clock and an organ drone
    backroom: { bpm: 100, bars: 8, play(bar, t, B, layer) {
      const prog = ['Dm', 'Dm', 'Gm', 'A7', 'Dm', 'Bb', 'Gm', 'A7'], [root, notes] = CH[prog[bar]], r = root + 12;
      [0, 7, 12, 11].forEach((iv, b) => bass(t + b * B, r + iv - (b === 3 ? 12 : 0), B * 0.45, 0.45));
      [0.66, 1.66, 2.66, 3.66].forEach(b => hat(t + b * B, 0.05));
      const mel = [[[0.66, 69], [1.66, 70], [2, 69]], [[0.66, 65], [1.66, 64], [2.66, 62]], [[0.66, 70], [1.66, 74], [2, 73]], [[1, 73], [2, 76], [2.66, 73]],
        [[0.66, 69], [1.66, 72], [2, 69]], [[0.66, 70], [1.66, 69], [2.66, 65]], [[0.66, 67], [1.66, 70], [2, 69]], [[1, 64], [2, 61], [3, 64]]][bar];
      mel.forEach(([b, m]) => pizz(t + b * B, m, 0.24));
      if (layer) { for (let i = 0; i < 8; i++) click(t + i * B / 2, i % 2 ? 0.1 : 0.16, 1400); organ(t, [root + 24], 4 * B, 0.03); if (bar % 4 === 3) [3, 3.25, 3.5, 3.75].forEach(b => snare(t + b * B, 0.08)); }
      if (bar === 7) chaChing(t + 3 * B, 0.4, mus, B / 2);
    } },
    // the showroom: a sleazy salesman bossa with organ comping
    showroom: { bpm: 116, bars: 8, play(bar, t, B) {
      const prog = ['Am', 'Dm7', 'E7', 'Am', 'F', 'Dm7', 'E7', 'E7'], [root, notes] = CH[prog[bar]], r = root + 12;
      bass(t, r, B * 1.3, 0.42); bass(t + 1.5 * B, r + 7, B * 0.4, 0.35); bass(t + 2 * B, r + 7, B * 1.3, 0.42); bass(t + 3.5 * B, r, B * 0.4, 0.35);
      [0, 0.75, 1.5, 2.5, 3].forEach(b => click(t + b * B, 0.14, 2200));
      [0, 1, 2, 3].forEach(b => hat(t + (b + 0.5) * B, 0.04));
      [0.5, 1.75, 2.5, 3.5].forEach((b, i) => organ(t + b * B, notes.map(n => n - 12), B * (i === 1 ? 0.6 : 0.35), 0.03));
      if (bar % 2 === 0) [[0, 76], [1, 74], [1.5, 72], [2, 71], [3, 69]].forEach(([b, m]) => harpsi(t + b * B, m + (bar === 4 ? -3 : 0), B * 0.5, 0.09));
    } },
    // the showdown: villain organ and brass over drums; layer 1 (monologue) drops to a drone
    showdown: { bpm: 132, bars: 8, play(bar, t, B, layer) {
      const prog = ['Dm', 'Dm', 'Bb', 'A7', 'Dm', 'Dm', 'Gm', 'A7'], [root, notes] = CH[prog[bar]], r = root;
      if (layer) { organ(t, [r + 12, r + 19, r + 24], 4 * B, 0.035); if (bar % 2 === 0) timp(t, r + 12, 0.25); return; }
      const ost = [0, 0, 3, 0, 2, 0, -1, 0];
      ost.forEach((iv, i) => bass(t + i * B / 2, r + 12 + iv, B * 0.4, 0.4));
      kick(t); kick(t + 2 * B); snare(t + B); snare(t + 3 * B); [0, 1, 2, 3].forEach(b => hat(t + (b + 0.5) * B, 0.05));
      brass(t, notes, B * 0.5, 0.06); brass(t + 1.5 * B, notes, B * 0.4, 0.05);
      organ(t, notes.map(n => n - 12), 4 * B, 0.03);
      if (bar === 7) [3, 3.25, 3.5, 3.75].forEach((b, i) => timp(t + b * B, r + 12, 0.25 + i * 0.05));
    } },
    // counting the take: a bouncy gloat with claps and the register
    payday: { bpm: 108, bars: 4, play(bar, t, B) {
      const prog = ['F', 'Bb', 'F', 'C7'], [root, notes] = CH[prog[bar]], r = root + 12;
      [0, 1, 2, 3].forEach(b => bass(t + b * B, r + [0, 7, 12, 7][b], B * 0.4, 0.42));
      [1, 3].forEach(b => { snare(t + b * B, 0.12); click(t + b * B, 0.2, 1200); });
      [0.5, 1.5, 2.5, 3.5].forEach(b => notes.forEach((m, i) => harpsi(t + b * B + i * 0.01, m, B * 0.3, 0.05)));
      if (bar % 2 === 0) chaChing(t, 0.5, mus, B / 2);
    } },
  };

  function startLoop() {
    if (!ctx || !st.track) return;
    clearInterval(st.timer);
    st.bar = 0; st.next = ctx.currentTime + 0.12;
    const tick = () => {
      const T = TRACKS[st.track]; if (!T || !st.music) return;
      const B = 60 / T.bpm;
      while (st.next < ctx.currentTime + 0.35) { T.play(st.bar % T.bars, st.next, B, st.layer); st.next += 4 * B; st.bar++; }
    };
    tick(); st.timer = setInterval(tick, 80);
  }
  function track(name, layer) {
    layer = layer || 0;
    if (name === st.track) { st.layer = layer; return; }
    st.track = name; st.layer = layer; clearInterval(st.timer);
    if (!ctx) return;
    // fade out whatever is still ringing, then start the new loop
    const g = mus.gain; g.cancelScheduledValues(ctx.currentTime); g.setValueAtTime(g.value, ctx.currentTime); g.linearRampToValueAtTime(0, ctx.currentTime + 0.25);
    const old = mus; mus = ctx.createGain(); mus.gain.value = st.music ? 0.5 : 0; mus.connect(master);
    setTimeout(() => { try { old.disconnect(); } catch (e) { /* gone */ } }, 3000);
    if (name) startLoop();
  }

  // ---------- effects ----------
  const SFX = {
    tap: V(() => click(ctx.currentTime, 0.15, 2600, fx)),
    card: V(() => { const t = ctx.currentTime, g = ctx.createGain(); env(g, t, 0.01, 0.25, 0.12); const b = filt('bandpass', 1200, 1.2); b.frequency.exponentialRampToValueAtTime(4200, t + 0.12); nz(t, 0.18).connect(b); b.connect(g); out(g, fx); }),
    coin: V(() => { const t = ctx.currentTime; [[1976, 0], [2637, 0.06]].forEach(([fr, d]) => { const g = ctx.createGain(); env(g, t + d, 0.002, 0.12, 0.3); osc('sine', fr, t + d, 0.4).connect(g); const g2 = ctx.createGain(); env(g2, t + d, 0.002, 0.04, 0.2); osc('sine', fr * 2.7, t + d, 0.3).connect(g2); out(g, fx, 0.2); out(g2, fx); }); }),
    gavel: V(() => { const t = ctx.currentTime; [0, 0.32].forEach(d => { const g = ctx.createGain(); env(g, t + d, 0.001, 0.7, 0.12); const o = osc('sine', 180, t + d, 0.2); o.frequency.exponentialRampToValueAtTime(90, t + d + 0.1); o.connect(g); out(g, fx, 0.15); click(t + d, 0.5, 900, fx); }); }),
    door: V(() => { const t = ctx.currentTime; [[1318, 0], [988, 0.22]].forEach(([fr, d]) => { const g = ctx.createGain(); env(g, t + d, 0.002, 0.16, 0.9); osc('sine', fr, t + d, 1.1).connect(g); const g2 = ctx.createGain(); env(g2, t + d, 0.002, 0.05, 0.5); osc('sine', fr * 2.76, t + d, 0.7).connect(g2); out(g, fx, 0.35); out(g2, fx, 0.2); }); }),
    sale: V(() => chaChing(ctx.currentTime, 0.8, fx, 0.13)),
    hit: V(() => { const t = ctx.currentTime, g = ctx.createGain(); env(g, t, 0.002, 0.6, 0.18); const o = osc('sine', 130, t, 0.25); o.frequency.exponentialRampToValueAtTime(50, t + 0.18); o.connect(g); const g2 = ctx.createGain(); env(g2, t, 0.001, 0.4, 0.1); const b = filt('lowpass', 2500); nz(t, 0.15).connect(b); b.connect(g2); out(g, fx); out(g2, fx, 0.1); }),
    capture: V(() => { const t = ctx.currentTime; brass(t, [50, 57, 62, 65], 1.4, 0.09, fx); timp(t, 38, 0.6, fx); timp(t + 0.18, 38, 0.5, fx); }),
    escape: V(() => { const t = ctx.currentTime, g = ctx.createGain(); env(g, t, 0.02, 0.12, 0.6); const o = osc('sawtooth', 220, t, 0.7); o.frequency.exponentialRampToValueAtTime(1400, t + 0.55); const lp = filt('lowpass', 2500); o.connect(lp); lp.connect(g); out(g, fx, 0.3); }),
    prison: V(() => { const t = ctx.currentTime; for (const [fr, a] of [[220, 1], [541, 0.6], [873, 0.45], [1340, 0.3]]) { const g = ctx.createGain(); env(g, t, 0.002, 0.18 * a, 1.1); osc('square', fr, t, 1.3).connect(g); const lp = filt('lowpass', 3000); g.connect(lp); out(lp, fx, 0.3); } click(t, 0.6, 700, fx); }),
    dice: V(() => { const t = ctx.currentTime; for (let i = 0; i < 6; i++) click(t + i * 0.06 + Math.random() * 0.02, 0.35 - i * 0.04, 2000 + Math.random() * 1500, fx); }),
    win: V(() => { const t = ctx.currentTime; [[53, 0], [57, 0.18], [60, 0.36], [65, 0.54]].forEach(([m, d]) => brass(t + d, [m, m + 12], d === 0.54 ? 1.4 : 0.22, 0.09, fx)); timp(t + 0.54, 41, 0.6, fx); chaChing(t + 1.1, 0.7, fx, 0.13); }),
    lose: V(() => { const t = ctx.currentTime; [[58, 0, 0.35], [57, 0.4, 0.35], [56, 0.8, 0.35], [55, 1.2, 1.1]].forEach(([m, d, l]) => { const g = ctx.createGain(); env(g, t + d, 0.03, 0.1, l); const o = osc('sawtooth', f(m - 12), t + d, l + 0.1); if (l > 1) o.frequency.linearRampToValueAtTime(f(m - 13), t + d + l); const lp = filt('lowpass', 900, 4); o.connect(lp); lp.connect(g); out(g, fx, 0.2); }); }),
  };
  function sfx(name) { if (!ctx || !st.sfx || !SFX[name]) return; try { SFX[name](); } catch (e) { /* never let a sound break the game */ } }
  function set(o) {
    Object.assign(st, o);
    if (!ctx) return;
    master.gain.value = st.vol; mus.gain.value = st.music ? 0.5 : 0; fx.gain.value = st.sfx ? 0.9 : 0;
    if (st.music && st.track) startLoop(); else clearInterval(st.timer);
  }
  // render a track offline (for previews and tests)
  async function renderTrack(name, seconds, layer) {
    const OAC = root.OfflineAudioContext || root.webkitOfflineAudioContext, sr = 44100;
    const real = ctx; ctx = new OAC(2, sr * seconds, sr); const saved = { master, mus, fx, verb, noise };
    master = ctx.createGain(); master.gain.value = 0.8; const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; master.connect(comp); comp.connect(ctx.destination);
    mus = ctx.createGain(); mus.gain.value = 0.5; mus.connect(master); fx = ctx.createGain(); fx.gain.value = 0.9; fx.connect(master);
    const len = sr * 1.6, ir = ctx.createBuffer(2, len, sr); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb = ctx.createConvolver(); verb.buffer = ir; const vg = ctx.createGain(); vg.gain.value = 0.22; verb.connect(vg); vg.connect(master);
    noise = ctx.createBuffer(1, sr, sr); const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const T = TRACKS[name], B = 60 / T.bpm; let t = 0.1, bar = 0;
    while (t < seconds - 4 * B) { T.play(bar % T.bars, t, B, layer || 0); t += 4 * B; bar++; }
    const buf = await ctx.startRendering();
    ctx = real; ({ master, mus, fx, verb, noise } = saved);
    return buf;
  }
  root.VSAudio = { unlock, track, sfx, set, renderTrack, get state() { return { ...st }; } };
})(typeof window !== 'undefined' ? window : globalThis);
