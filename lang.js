/* Dil seçimi (EN / TR). Hem ana sayfada hem case study sayfalarında çalışır.
   Metinler <span lang="en">…</span><span lang="tr">…</span> çiftleriyle yazılır; CSS aktif olmayanı gizler.
   Varsayılan dil config.js içindeki "lang" ayarından gelir. */
(() => {
  const html = document.documentElement, KEY = 'site-lang';
  const cfg = (window.SITE && window.SITE.lang) || 'auto';
  let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  const detect = () => /^tr\b/i.test(navigator.language || '') ? 'tr' : 'en';
  let lang = (saved === 'en' || saved === 'tr') ? saved : (cfg === 'en' || cfg === 'tr') ? cfg : detect();
  const titles = { en: document.title, tr: html.dataset.titleTr };
  const homeTitle = l => (l === 'tr' && titles.tr) || titles.en;
  let btns = [];

  function set(l, persist) {
    lang = l; html.lang = l; document.title = homeTitle(l);
    btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.set === l)));
    if (persist) { try { localStorage.setItem(KEY, l); } catch (e) {} }
    alts(); document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
  }
  const alts = () => document.querySelectorAll('img[data-alt-en]').forEach(im => im.alt = lang === 'tr' ? (im.dataset.altTr || im.dataset.altEn) : im.dataset.altEn);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) html.classList.add('rm');
  html.lang = lang;                       // ilk boyamadan önce: yanlış dilin görünmesini engeller
  window.LANG = { get: () => lang, set: l => set(l, true), homeTitle, refresh: alts };

  document.addEventListener('DOMContentLoaded', () => {
    const sw = document.createElement('div');
    sw.className = 'langsw'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Language / Dil');
    [['en', 'EN', 'English'], ['tr', 'TR', 'Türkçe']].forEach(([v, t, name]) => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.set = v; b.textContent = t; b.setAttribute('aria-label', name);
      b.addEventListener('click', () => { if (v !== lang) set(v, true); });
      sw.append(b); btns.push(b);
    });
    document.body.prepend(sw); set(lang, false);
  });
})();
