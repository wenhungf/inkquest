// Lamplight Reader: works offline. Everything is cached on the first visit; a new version replaces the old cache.
// Books are never cached here: the reader keeps the last one in IndexedDB on the device.
const VERSION = 'f4d342e09a';
const FILES = ["./", "index.html", "jszip.min.js", "pdfjs/pdf.min.js", "pdfjs/pdf.worker.min.js", "manifest.webmanifest", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open('lr-' + VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('lr-') && k !== 'lr-fonts' && k !== 'lr-pdfjs' && k !== 'lr-' + VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) { // Google Fonts: cache what was fetched so the fonts work offline too
    if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname))
      e.respondWith(caches.open('lr-fonts').then(c => c.match(req).then(hit => hit || fetch(req).then(r => { c.put(req, r.clone()); return r; }))));
    return;
  }
  if (req.mode === 'navigate') { // the page: network first so updates arrive, the cache when offline
    e.respondWith(fetch(req).catch(() => caches.match('./index.html', { ignoreSearch: true })));
    return;
  }
  // PDF.js character maps and fonts: kept once fetched, so PDFs that need them open offline too
  if (url.pathname.includes('/pdfjs/'))
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(r => { if (r.ok){ const copy = r.clone(); caches.open('lr-pdfjs').then(c => c.put(req, copy)); } return r; })));
  else e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req)));
});
