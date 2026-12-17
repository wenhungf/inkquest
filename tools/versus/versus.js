// versus.js — two-device play for InkQuest PWA games (WebRTC through PeerJS).
// One copy shared by every game: published at inkquest/tools/versus/, loaded by a game as ../tools/versus/versus.js.
// Method and the reason behind each rule: tools/versus/WORKFLOW.md.
//
// The module moves messages and keeps the link alive; the game owns the rules, the screens and the dialogs.
// Rooms: a 4-digit code. The host listens on one of three addresses, PREFIX-CODE-h1/h2/h3. The guest uses a random
// address and dials all three. A phone that was killed (quit Safari, powered off) cannot release its address, and
// the PeerJS server holds it for about a minute, so a returning host simply takes the next free one.
// A dropped link is found by silence (ping every 2 s, lost after 7 s, or 3 s after the page becomes visible again
// with nothing heard), never by the connection's "open" flag: a locked iPhone leaves it saying "open".
//
// const NET = Versus({
//   prefix: 'mygame-tw-',              // unique per game
//   inGame: () => bool,                // a two-device game is running (the link is watched only then)
//   ended: () => bool,                 // that game has finished (a closed link then is not a loss)
//   hiData: () => ({ name }),          // host: extra fields for the {t:'hi'} sent to each new guest connection
//   onConnect: role => {},             // a link is up: host has a guest, guest has found the host
//   onMessage: m => {},                // every game message (ping and hi are handled here)
//   onLost: role => {},                // the link died during a game; reconnecting has already started
//   onStep: step => {},                // optional, for the connecting screen: 'server' (reaching the matchmaking
//                                      // server), 'find' (server reached, guest looking for the room), 'room' (guest:
//                                      // the host answered, connecting device to device), 'guest' (host: a guest found
//                                      // the room), 'direct-failed' (the devices could not reach each other: the network
//                                      // blocks direct links and no relay got through), 'server-failed'
// });
// await NET.host(resumeCode?) -> 'ok' | 'resumed' | 'fail' | 'stale'   (new room: NET.code holds the code)
// await NET.join(code, onNoRoom?) -> 'ok' | 'fail'
// NET.send(m), NET.teardown(), NET.back() (the game shows the link as restored)
// NET.role 'host' | 'join', NET.code, NET.lost, NET.pending (a game message held until the player is ready),
// NET.route after a link: 'host' (same local network), 'srflx'/'prflx' (through the internet) or 'relay' (relay server).
// NET.deaf (tests only: true acts like a frozen page). Test server: open the game with ?peer=127.0.0.1:9000.
//
// Hub mode (Versus({ hub: true, guestId: () => id, ... })) for 3-4 player games: the host keeps one link per guest.
// A guest sends {t:'id', gid} as soon as it finds the host, and its gid in every ping; the host then calls onConnect('host', gid), passes each
// message as onMessage(m, gid) and calls onLost('host', gid) after 7 s of silence from that guest. NET.send(m, gid)
// sends to one guest, NET.send(m) to all of them; NET.guests is a Map of gid -> connection. The guest side and
// everything else work as in two-device mode, and games without hub: true are unchanged.
(function () {
  const here = (document.currentScript && document.currentScript.src) || '';
  const PEERJS = here ? new URL('peerjs.min.js', here).href : 'peerjs.min.js';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let peerLoad = null;
  function loadPeer() {
    if (window.Peer) return Promise.resolve();
    return peerLoad || (peerLoad = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = PEERJS; s.onload = res;
      s.onerror = () => { peerLoad = null; rej(); }; document.head.appendChild(s);
    }));
  }
  function peerOpts() {
    const q = new URLSearchParams(location.search).get('peer'); // local test server, e.g. ?peer=127.0.0.1:9000
    const o = { debug: 1 };
    if (q) { const [host, port] = q.split(':'); Object.assign(o, { host, port: +port || 9000, path: '/', secure: false }); }
    return o;
  }
  const dropConn = c => { if (!c) return; c._dead = true; try { c.close(); } catch (e) {} };

  window.Versus = function (opt) {
    const nop = () => {};
    const inGame = opt.inGame, ended = opt.ended || (() => false);
    const onConnect = opt.onConnect || nop, onMessage = opt.onMessage || nop, onLost = opt.onLost || nop, onStep = opt.onStep || nop;
    const hostId = (code, s) => `${opt.prefix}${code}-h${s}`;
    const N = { role: 'host', peer: null, conn: null, dials: [], code: '', pending: null, last: 0, hb: null,
      loopT: null, lobbyT: null, gen: 0, lost: false, deaf: false, registering: null, guests: new Map() };
    const hub = !!opt.hub, hubHost = () => hub && N.role === 'host';

    // Watch one connection's WebRTC link: when the other side has answered through the server, and whether the
    // direct link then fails. A link to a host address that nobody holds never gets an answer and is ignored.
    function watchLink(c, side) {
      c._t0 = Date.now();
      let tries = 0;
      const attach = () => {
        const pc = c.peerConnection;
        if (!pc) { if (tries++ < 20) setTimeout(attach, 50); return; }
        const failed = () => { if (c._failed || c.open) return; c._failed = true; if (!N.conn || N.conn === c) onStep('direct-failed'); };
        const answered = () => {
          if (c._answered || !pc.remoteDescription) return;
          c._answered = Date.now();
          if (side === 'join' && !N.conn) onStep('room');
          // Browsers can sit in "checking" for a long time without ever saying "failed": give the link 20 seconds.
          setTimeout(failed, 20000);
        };
        pc.addEventListener('signalingstatechange', () => { if (pc.signalingState === 'stable') answered(); });
        pc.addEventListener('iceconnectionstatechange', () => {
          const st = pc.iceConnectionState;
          if (st === 'failed') failed();
          if (st === 'connected' || st === 'completed') noteRoute(pc);
        });
        answered();
      };
      attach();
    }
    async function noteRoute(pc) {
      try {
        const stats = await pc.getStats(); let pair = null;
        stats.forEach(r => { if (r.type === 'transport' && r.selectedCandidatePairId) pair = stats.get(r.selectedCandidatePairId); });
        if (!pair) stats.forEach(r => { if (r.type === 'candidate-pair' && (r.selected || r.nominated) && r.state === 'succeeded') pair = pair || r; });
        const local = pair && stats.get(pair.localCandidateId);
        if (local) N.route = local.candidateType;
      } catch (e) {}
    }
    function send(m, gid) {
      if (N.deaf) return;
      if (hubHost()) { for (const [g, c] of N.guests) if (gid == null || g === gid) { try { if (c.open) c.send(m); } catch (e) {} } return; }
      try { if (N.conn && N.conn.open) N.conn.send(m); } catch (e) {}
    }
    // Hub host: one heartbeat for every guest link; a guest silent for 7 s is dropped and reported by its gid.
    function hubBeat() {
      clearInterval(N.hb);
      N.hb = setInterval(() => {
        send({ t: 'ping' });
        for (const [g, c] of [...N.guests]) if (Date.now() - (c._last || 0) > 7000) hubDrop(g, c);
      }, 2000);
    }
    function hubDrop(g, c) {
      if (N.guests.get(g) !== c) return;
      N.guests.delete(g); dropConn(c); onLost('host', g);
    }
    function teardown() {
      N.gen++; clearInterval(N.hb); clearTimeout(N.loopT); clearTimeout(N.lobbyT);
      N.hb = N.loopT = N.lobbyT = null;
      const old = [N.conn, ...N.dials, ...N.guests.values()]; N.conn = null; N.dials = []; N.guests = new Map();
      old.forEach(dropConn);
      try { N.peer && N.peer.destroy(); } catch (e) {}
      N.peer = null; N.pending = null; N.lost = false;
    }
    function startHeartbeat() {
      clearInterval(N.hb); N.last = Date.now();
      N.hb = setInterval(() => {
        send(hub ? { t: 'ping', gid: opt.guestId() } : { t: 'ping' });
        if (inGame() && !N.lost && N.conn && Date.now() - N.last > 7000) linkLost();
      }, 2000);
    }
    // Try one address. Resolves 'ok' (we hold it), 'taken' (someone, or our own dead session, still holds it), 'net' or 'stale'.
    function claim(id, gen) {
      return new Promise(res => {
        let done = false;
        const p = new Peer(id, peerOpts());
        const end = r => { if (done) return; done = true; if (r !== 'ok' || gen !== N.gen) { try { p.destroy(); } catch (e) {} } res(gen !== N.gen ? 'stale' : r); };
        p.on('open', () => { if (gen !== N.gen) return end('stale'); N.peer = p; wireHostPeer(p); end('ok'); });
        p.on('error', e => end(e.type === 'unavailable-id' ? 'taken' : 'net'));
        setTimeout(() => end('net'), 10000);
      });
    }
    // Host: hold one of the room's three addresses, trying again every few seconds until one is free.
    async function hostRegister(gen) {
      if (N.registering === gen) return false;
      N.registering = gen;
      try {
        for (let round = 0; gen === N.gen; round++) {
          for (let s = 1; s <= 3 && gen === N.gen; s++) {
            const r = await claim(hostId(N.code, s), gen);
            if (r === 'ok') return true;
            if (r === 'stale') return false;
          }
          await sleep(4000);
        }
        return false;
      } finally { if (N.registering === gen) N.registering = null; }
    }
    function wireHostPeer(p) {
      p.on('connection', c => {
        if (!N.conn) onStep('guest');
        watchLink(c, 'host');
        c.on('open', () => {
          if (N.peer !== p) return dropConn(c);
          if (hub) { c._last = Date.now(); try { c.send(Object.assign({ t: 'hi' }, opt.hiData ? opt.hiData() : {})); } catch (e) {} if (!N.hb) hubBeat(); return; } // waits for the guest's {t:'id'}
          if (N.conn && N.conn !== c) dropConn(N.conn); // the guest came back on a new connection
          N.conn = c; startHeartbeat();
          send(Object.assign({ t: 'hi' }, opt.hiData ? opt.hiData() : {}));
          onConnect('host');
        });
        wireData(c);
      });
      p.on('disconnected', () => { if (N.peer === p && !p.destroyed) setTimeout(() => { if (N.peer === p && !p.destroyed) try { p.reconnect(); } catch (e) {} }, 1500); });
      p.on('error', e => {
        if (N.peer !== p) return;
        // Lost our address while reconnecting to the server: take a free one again.
        if (e.type === 'unavailable-id' || e.type === 'server-error') { try { p.destroy(); } catch (x) {} N.peer = null; if (inGame() || hub) hostRegister(N.gen); }
      });
    }
    function wireData(c) {
      c.on('data', m => {
        if (N.deaf) return;
        if (hubHost()) {
          c._last = Date.now();
          if (!m || typeof m !== 'object') return;
          // A guest names itself with {t:'id'}, and again in every ping, so a lost 'id' (sent while this page was
          // frozen) can't leave a link the host never adopts. A returning guest replaces its old link.
          if ((m.t === 'id' || m.t === 'ping') && m.gid && N.guests.get(m.gid) !== c && !c._dead) {
            const old = N.guests.get(m.gid); c._gid = m.gid;
            if (old && old !== c) dropConn(old);
            N.guests.set(m.gid, c); onConnect('host', m.gid); return;
          }
          if (m.t === 'ping' || m.t === 'id') return;
          if (c._gid && N.guests.get(c._gid) === c) onMessage(m, c._gid);
          return;
        }
        // The guest's first sign of the host is 'hi' (or a game message sent straight after it).
        if (N.role === 'join' && c !== N.conn && m && typeof m === 'object' && m.t !== 'ping') adoptHost(c);
        if (c === N.conn) receive(m);
      });
      c.on('close', () => {
        if (hubHost()) { if (c._gid && N.guests.get(c._gid) === c) { N.guests.delete(c._gid); c._dead = true; onLost('host', c._gid); } return; }
        c._dead = true;
        if (c === N.conn) { N.conn = null; if (inGame() && !ended()) linkLost(); }
      });
      c.on('error', () => {});
    }
    function receive(m) {
      N.last = Date.now();
      if (!m || typeof m !== 'object' || m.t === 'ping' || m.t === 'hi') return;
      onMessage(m);
    }
    async function host(resumeCode) {
      try { await loadPeer(); } catch (e) { return 'fail'; }
      teardown(); const gen = N.gen;
      N.role = 'host';
      if (resumeCode) { N.code = resumeCode; hostRegister(gen); return 'resumed'; }
      for (let i = 0; i < 6 && gen === N.gen; i++) {
        N.code = String(1000 + Math.floor(Math.random() * 9000));
        const r = await claim(hostId(N.code, 1), gen);
        if (r === 'ok') return 'ok';
        if (r === 'stale') return 'stale';
        if (r === 'net') break;
      }
      return gen === N.gen ? 'fail' : 'stale';
    }
    // Guest: one random address; dial all three host addresses and keep whichever the host answers on.
    async function join(code, onNoRoom) {
      onStep('server');
      try { await loadPeer(); } catch (e) { onStep('server-failed'); return 'fail'; }
      teardown(); const gen = N.gen;
      N.role = 'join'; N.code = code;
      // "No room" only when no host address answered at all; a room that answered but can't link is a direct-link failure.
      if (onNoRoom) N.lobbyT = setTimeout(() => { if (gen === N.gen && !N.conn && !N.dials.some(c => c._answered)) onNoRoom(); }, 12000);
      dialLoop(gen);
      return 'ok';
    }
    function dialAll() {
      N.dials.forEach(c => { if (c !== N.conn) dropConn(c); });
      N.dials = [];
      for (let s = 1; s <= 3; s++) {
        const c = N.peer.connect(hostId(N.code, s), { reliable: true, serialization: 'json' });
        N.dials.push(c); wireData(c); watchLink(c, 'join');
      }
    }
    // The host answered and the devices are still working out a direct link (over a phone carrier or through a relay
    // this can take well over 7 seconds): let it finish instead of cancelling it with a fresh dial.
    function linkInProgress() {
      return N.dials.some(c => c._answered && !c._failed && !c._dead && !c.open && Date.now() - c._answered < 25000);
    }
    function dialLoop(gen) {
      if (gen !== N.gen) return;
      if (!N.conn) {
        if (!N.peer || N.peer.destroyed) {
          const p = N.peer = new Peer(peerOpts());
          p.on('open', () => { if (N.peer === p && !N.conn) { onStep('find'); dialAll(); } });
          p.on('disconnected', () => { if (N.peer === p && !p.destroyed) setTimeout(() => { try { p.reconnect(); } catch (e) {} }, 1500); });
          p.on('error', e => { if (N.peer === p && ['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) { onStep('server-failed'); try { p.destroy(); } catch (x) {} } });
        } else if (N.peer.open && !linkInProgress()) dialAll();
      }
      clearTimeout(N.loopT);
      N.loopT = setTimeout(() => dialLoop(gen), 7000);
    }
    function adoptHost(c) {
      if (N.conn && N.conn !== c) dropConn(N.conn);
      N.conn = c; clearTimeout(N.lobbyT);
      N.dials.forEach(d => { if (d !== c) dropConn(d); });
      N.dials = [c];
      startHeartbeat();
      if (hub) send({ t: 'id', gid: opt.guestId() });
      onConnect('join');
    }
    function linkLost() {
      if (!inGame()) return;
      N.lost = true;
      const old = N.conn; N.conn = null; dropConn(old); // drop the dead link even if it still says "open"
      onLost(N.role);
      if (N.role === 'host') {
        if (!N.peer || N.peer.destroyed) hostRegister(N.gen);
        else if (N.peer.disconnected) { try { N.peer.reconnect(); } catch (e) {} }
      } else dialLoop(N.gen);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      if (hubHost()) { // after a lock: retake an address if needed, then give each guest 3 seconds to answer a ping
        if (!N.peer || N.peer.destroyed) { if (N.code) hostRegister(N.gen); return; }
        if (N.peer.disconnected) { try { N.peer.reconnect(); } catch (e) {} }
        const probe = Date.now(); for (const c of N.guests.values()) c._last = Math.min(c._last || 0, probe - 4500);
        send({ t: 'ping' }); return;
      }
      if (!inGame()) return;
      N.last = Date.now();
      if (N.role === 'host' && (!N.peer || N.peer.destroyed)) { hostRegister(N.gen); return linkLost(); }
      if (N.peer && N.peer.disconnected && !N.peer.destroyed) { try { N.peer.reconnect(); } catch (e) {} }
      if (!(N.conn && N.conn.open)) return linkLost();
      // The link may only look open after the phone was locked: ask for a sign of life and give up on it after 3 seconds.
      const probe = Date.now(); send({ t: 'ping' });
      setTimeout(() => { if (inGame() && !N.lost && N.last < probe) linkLost(); }, 3000);
    });
    addEventListener('pagehide', () => { if (inGame()) { try { N.peer && N.peer.destroy(); } catch (e) {} } });

    return Object.assign(N, { host, join, send, teardown, back() { N.lost = false; } });
  };
})();
