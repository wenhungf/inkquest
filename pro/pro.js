/* Language switch shared by the sample tools (same setting as the home page) */
let LANG = 'en';
try { LANG = localStorage.getItem('inkquest-lang') || ((navigator.language || '').startsWith('zh') ? 'zh' : 'en'); } catch (_) {}
const $ = s => document.querySelector(s), L = v => Array.isArray(v) ? v[LANG === 'zh' ? 1 : 0] : v;
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function setLang(l) {
  LANG = l; document.documentElement.lang = l === 'zh' ? 'zh-Hant-TW' : 'en';
  document.querySelectorAll('[data-en]').forEach(e => e.textContent = l === 'zh' ? e.dataset.zh : e.dataset.en);
  document.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  if (window.render) render();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) { try { localStorage.setItem('inkquest-lang', b.dataset.l); } catch (_) {} setLang(b.dataset.l); } });
function speak(text, lang) {
  if (!window.speechSynthesis) return; speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = .92;
  const v = speechSynthesis.getVoices().filter(x => x.lang.replace('_', '-').startsWith(lang)); if (v[0]) u.voice = v.find(x => /Natural|Samantha|Mei-Jia|HsiaoChen/i.test(x.name)) || v[0];
  speechSynthesis.speak(u);
}
