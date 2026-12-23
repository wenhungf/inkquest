/* InkQuest: bring saved progress over from the old address (wenhungf.github.io), once per browser.
   Runs before the page's own scripts. Goes to the old address, which hands its localStorage back in the
   part of the URL after #, a part that browsers never send to a server. Only for pages that keep saves. */
(function () {
  var OLD = 'https://wenhungf.github.io/coaching/move/', DONE = 'iq-moved', L, S;
  if (!/(^|\.)inkquestenglish\.com$/.test(location.hostname) || top !== self) return;
  try { L = localStorage; S = sessionStorage; if (L.getItem(DONE)) return; } catch (e) { return; }
  var here = location.href.split('#')[0], m = /^#iqmove=([a-z0-9]+)\.(\d+)\.(\d+)\.(.*)$/.exec(location.hash);
  function ask(n, part) { window.stop(); location.replace(OLD + '?to=' + encodeURIComponent(here) + '&n=' + n + '&part=' + part); }
  function back() { var b = S.getItem('iq-back') || here; S.removeItem('iq-back'); S.removeItem('iq-n'); S.removeItem('iq-data'); history.replaceState(null, '', b); location.reload(); }
  if (m && m[1] === S.getItem('iq-n')) {                       // an answer to our own question
    window.stop();
    var part = +m[2], of = +m[3], data = (part ? S.getItem('iq-data') || '' : '') + m[4];
    if (part + 1 < of) { try { S.setItem('iq-data', data); return ask(m[1], part + 1); } catch (e) { return back(); } }
    if (!data) { L.setItem(DONE, '1'); return back(); }
    var bin = atob(data.replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).json().then(function (o) {
      Object.keys(o).forEach(function (k) { if (L.getItem(k) === null) L.setItem(k, o[k]); });   // never overwrite newer progress
      L.setItem(DONE, '1');
    }).catch(function () {}).then(back);
    return;
  }
  if (m) history.replaceState(null, '', here);                 // someone else's link: ignore it
  if (S.getItem('iq-tried') || !navigator.onLine || !window.DecompressionStream || /bot|crawl|spider|facebookexternalhit|preview/i.test(navigator.userAgent)) return;
  if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) return;   // a home-screen app has its own storage
  try { var n = Math.random().toString(36).slice(2); S.setItem('iq-tried', '1'); S.setItem('iq-n', n); S.setItem('iq-back', m ? here : location.href); } catch (e) { return; }
  ask(n, 0);
})();
