// STUDIO 04: runs the badge firmware (badge.wasm, built by build.sh) on a canvas, with three
// buttons, sound through Web Audio and saves in localStorage. No dependencies.
//
//   const b = await BadgeEmu.start({canvas, wasm: ArrayBuffer, store: 'studio04'});
//   b.press('up'|'down'|'ok'); b.release(...); b.sleep(seconds); b.sound(true|false);
(function () {
  'use strict';
  const EPOCH = () => new Date(2026, 0, 1).getTime();   // local midnight, as the badge counts

  function makeStore(prefix) {
    const mem = new Map();
    let ls = null;
    try { ls = window.localStorage; ls.getItem('x'); } catch (e) { ls = null; }
    const k = (key) => prefix + ':' + key;
    return {
      get(key) {
        if (mem.has(key)) return mem.get(key);
        if (!ls) return null;
        try {
          const s = ls.getItem(k(key));
          if (s == null) return null;
          const b = Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
          mem.set(key, b);
          return b;
        } catch (e) { return null; }
      },
      set(key, bytes) {
        mem.set(key, bytes);
        if (ls) try { ls.setItem(k(key), btoa(String.fromCharCode.apply(null, bytes))); } catch (e) {}
      },
      del(key) {
        mem.delete(key);
        if (ls) try { ls.removeItem(k(key)); } catch (e) {}
      },
      clear() {
        mem.clear();
        if (!ls) return;
        try {
          const kill = [];
          for (let i = 0; i < ls.length; i++) if (ls.key(i).startsWith(prefix + ':')) kill.push(ls.key(i));
          kill.forEach((x) => ls.removeItem(x));
        } catch (e) {}
      },
    };
  }

  async function start(opt) {
    const canvas = opt.canvas;
    const ctx2d = canvas.getContext('2d');
    const store = makeStore(opt.store || 'badge');
    let mem = null, ex = null;
    const u8 = () => new Uint8Array(mem.buffer);
    const cstr = (p) => { const b = u8(); let e = p; while (b[e]) e++; return new TextDecoder().decode(b.subarray(p, e)); };
    const listeners = [];

    const imports = {
      badge: {
        store_load(kp, buf, size) {
          const v = store.get(cstr(kp));
          if (!v || v.length !== size) return -1;
          u8().set(v, buf);
          return size;
        },
        store_save(kp, buf, size) { store.set(cstr(kp), u8().slice(buf, buf + size)); },
        store_erase(kp) { store.del(cstr(kp)); },
        random() { return (Math.random() * 0xffffffff) >>> 0; },
        event(kind, a, b) { listeners.forEach((f) => f(kind, a, b)); },
      },
      wasi_snapshot_preview1: {
        fd_write(fd, iovs, n, nwritten) {
          const dv = new DataView(mem.buffer);
          let total = 0;
          for (let i = 0; i < n; i++) total += dv.getUint32(iovs + i * 8 + 4, true);
          dv.setUint32(nwritten, total, true);
          return 0;
        },
        fd_seek() { return 0; },
        fd_close() { return 0; },
      },
    };
    const { instance } = await WebAssembly.instantiate(opt.wasm, imports);
    ex = instance.exports;
    mem = ex.memory;
    if (ex._initialize) ex._initialize();

    const t0 = performance.now();
    const ms = () => (performance.now() - t0) >>> 0;
    const localNow = () => Math.floor((Date.now() - EPOCH()) / 1000);
    ex.web_init(ms(), opt.localNow != null ? opt.localNow : localNow());

    // ---- screen
    const img = ctx2d.createImageData(240, 320);
    function paint() {
      img.data.set(new Uint8Array(mem.buffer, ex.web_screen(), 240 * 320 * 4));
      ctx2d.putImageData(img, 0, 0);
    }

    // ---- sound: the badge mixes at 16 kHz; resample to the page's rate.
    let actx = null, node = null, soundOn = opt.sound !== false;
    let pending = 0, lastPump = performance.now();
    const RATE = 16000;
    const pull = (n) => { ex.web_audio_render(n); return new Int16Array(mem.buffer, ex.web_audio_buffer(), n); };
    function startAudio() {
      if (actx || !soundOn) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { actx = new AC(); } catch (e) { return; }
      node = actx.createScriptProcessor(2048, 0, 1);
      let frac = 0, prev = 0, src = new Int16Array(0), si = 0;
      node.onaudioprocess = (e) => {
        const out = e.outputBuffer.getChannelData(0);
        const step = RATE / actx.sampleRate;
        for (let i = 0; i < out.length; i++) {
          frac += step;
          while (frac >= 1) {
            frac -= 1;
            if (si >= src.length) { src = pull(512).slice(); si = 0; }
            prev = src[si++];
          }
          out[i] = prev / 32768;
        }
      };
      node.connect(actx.destination);
      if (actx.state === 'suspended') actx.resume();
    }
    function stopAudio() {
      if (!actx) return;
      try { node.disconnect(); actx.close(); } catch (e) {}
      actx = node = null;
      lastPump = performance.now();
    }
    // With no sound, keep the voice and music clocks moving so the badge's captions advance.
    function silentPump() {
      const now = performance.now();
      pending += (now - lastPump) * RATE / 1000;
      lastPump = now;
      while (pending >= 512) { pull(512); pending -= 512; }
    }

    // ---- buttons: UP/DOWN act on press (held 0.5 s: long, for the clock); held UP 2 s opens
    // the home menu; OK clicks on release, or is a long press after 0.5 s (as the device).
    const KEY = { up: 0, down: 1, ok: 2 };
    const held = {};
    function press(name) {
      if (held[name]) return;
      startAudio();
      const k = KEY[name];
      const h = (held[name] = { long: false, timers: [] });
      if (name !== 'ok') ex.web_key(k, 0);
      h.timers.push(setTimeout(() => { h.long = true; ex.web_key(k, 2); }, 500));
      if (name === 'up') h.timers.push(setTimeout(() => ex.web_home(), 2000));
      kick();
    }
    function release(name) {
      const h = held[name];
      if (!h) return;
      delete held[name];
      h.timers.forEach(clearTimeout);
      if (name === 'ok' && !h.long) ex.web_key(2, 1);
      kick();
    }

    // ---- loop (paused while off screen)
    let running = true, raf = 0;
    function frame() {
      raf = 0;
      if (!running) return;
      if (!actx) silentPump();
      if (ex.web_frame(ms())) paint();
      raf = requestAnimationFrame(frame);
    }
    function kick() { if (running && !raf) raf = requestAnimationFrame(frame); }
    kick();

    return {
      press, release,
      pause() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; if (actx) actx.suspend(); },
      resume() { running = true; lastPump = performance.now(); if (actx) actx.resume(); kick(); },
      sleep(seconds) { ex.web_sleep(seconds | 0); kick(); },
      sound(on) { soundOn = on; if (on) startAudio(); else stopAudio(); },
      soundOn: () => soundOn,
      now: () => ex.web_now(),
      focusEnd: () => ex.web_focus_end(),
      onEvent(f) { listeners.push(f); },
      wipe() { store.clear(); },
      exports: ex,
    };
  }

  window.BadgeEmu = { start };
})();
