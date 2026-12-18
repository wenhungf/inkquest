// Villain Supplies service worker: app shell cache for offline play
const V = 'vs-shell-v12', FONT = 'vs-font-v1';
const SHELL = ['./', 'index.html', 'app.js', 'data.js', 'engine.js', 'bots.js', 'art.js', 'flavour.js', 'audio.js', 'manifest.webmanifest', 'manifest-en.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  '../tools/versus/versus.js', '../tools/versus/peerjs.min.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => ![V, FONT].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com')) {
    e.respondWith(caches.open(FONT).then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      const r = await fetch(req); if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r;
    }));
    return;
  }
  if (url.origin === location.origin) {
    // stale-while-revalidate for the app itself
    e.respondWith(caches.open(V).then(async c => {
      const hit = await c.match(req, { ignoreSearch: true });
      const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});
