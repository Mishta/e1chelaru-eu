import { state } from './A-common.js';

export const LANG = (() => {
  let l = 'ro';
  try { l = localStorage.getItem('ioan-lang') || 'ro'; } catch {}
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'en' || q === 'ro') l = q;
  return l === 'en' ? 'en' : 'ro';
})();
state.lang = LANG; // A-common.js (t, resTxt, MEDALS, LINES) foloseste aceeasi limba

export const T = (ro, en) => (LANG === 'en' ? en : ro);

export function applyDom(root = document) {
  document.documentElement.lang = LANG;
  for (const el of root.querySelectorAll('[data-en]')) if (LANG === 'en') el.innerHTML = el.dataset.en;
  for (const el of root.querySelectorAll('[data-en-label]')) if (LANG === 'en') el.setAttribute('aria-label', el.dataset.enLabel);
}

export function setLang(l) {
  try { localStorage.setItem('ioan-lang', l); } catch {}
  const u = new URL(location.href); u.searchParams.delete('lang');
  location.replace(u.toString());
}
