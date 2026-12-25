/* Lamplight Radio service worker: the app opens with no signal, and saved bands play from the device. build.py fills in the version. */
const V = 'lr-shell-e9127ac4', FONT = 'lr-font', VAULT = 'lr-audio';   // VAULT is filled by the page's Save buttons
const SHELL = ["./", "manifest.webmanifest", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
// other apps on this site keep their own caches: only touch ours
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('lr-') && ![V, FONT, VAULT].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));

async function audio(req) {
  const hit = await (await caches.open(VAULT)).match(req.url);
  if (!hit) return fetch(req);
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || ''); if (!range) return hit;
  const b = await hit.blob(), a = +range[1], z = Math.min(range[2] ? +range[2] : b.size - 1, b.size - 1);   // Safari only plays files that answer range requests
  if (a >= b.size) return new Response(null, {status: 416, headers: {'Content-Range': `bytes */${b.size}`}});
  return new Response(b.slice(a, z + 1), {status: 206, headers: {'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Length': String(z - a + 1), 'Content-Range': `bytes ${a}-${z}/${b.size}`}});
}
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url); if (req.method !== 'GET') return;
  if (url.origin === location.origin && url.pathname.includes('/audio/')) return e.respondWith(audio(req));
  const font = /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!font && url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(font ? FONT : V), hit = await c.match(req, {ignoreSearch: !font});
    if (font && hit) return hit;
    const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; });
    if (!hit) return net;
    e.waitUntil(net.catch(() => {})); return hit;                                                          // open at once, refresh for next time
  })());
});
