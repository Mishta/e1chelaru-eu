import { APPEARANCES, KINDS, imgFor } from './aparitii.js';
import { LANG, T, applyDom, setLang } from './lang.js';

const QUOTES = {
  'republica-brio': '6.700 de copii au participat la Olimpiada Digitală Brio Challenge',
  'forbes-2021': 'am câștigat medalia de aur la FirStep 2021 – Science Fair',
  'zf-2025-05': 'au câştigat marele trofeu la competiţia internaţională de robotică First Lego League 2025',
  'spark-2025': 'Marele Trofeu al Campionilor și locul 1 la competiția internațională First Lego League 2025',
  'pozitivesti-2025': 'a obținut Marele Trofeu al Campionilor și locul 1 la competiția internațională',
  'protv-ilikeit-2026': 'În weekend, a avut loc Olimpiada Națională de Inteligență Artificială.',
};
const FB = 'https://www.facebook.com/';
const EMBED = 'https://www.facebook.com/plugins/post.php?show_text=true&width=340&href=';

applyDom();
const lang = document.getElementById('lang');
lang.textContent = LANG === 'en' ? 'RO' : 'EN';
lang.addEventListener('click', (e) => { e.preventDefault(); setLang(LANG === 'en' ? 'ro' : 'en'); });

const day = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : 'ro-RO', { day: 'numeric', month: 'long', year: 'numeric' });
const line = { tv: 'var(--math)', radio: 'var(--astro)', press: 'var(--info)', inst: 'var(--astron)', school: 'var(--ai)' };
const sorted = [...APPEARANCES].sort((a, b) => b.date.localeCompare(a.date));
const isFB = (p) => !!p.url && p.url.startsWith(FB);

const cover = (p) => imgFor(p)
  ? `<img class="shot" src="${imgFor(p)}" alt="${T('Imagine din sursa', 'Image from the source')}" loading="lazy">`
  : p.awards.length
  ? `<img src="./thumbs/${p.awards[0]}.jpg" alt="${T('Diploma legată de apariție', 'Diploma linked to this item')}" loading="lazy">`
  : `<div class="cover" aria-hidden="true"><span>${p.channel}</span></div>`;

document.getElementById('list').innerHTML = sorted.map((p) => `<article class="pcard" style="--c:${line[p.kind]}">
  <div class="media"${isFB(p) ? ` data-fb="${p.url}" data-title="${p.channel}"` : ''}>${cover(p)}</div>
  <p class="meta">${day.format(new Date(p.date + 'T12:00'))} · ${KINDS[p.kind][LANG]}</p>
  <h2>${p.channel}</h2>
  <p>${p.title[LANG]}</p>
  ${QUOTES[p.id] ? `<blockquote lang="ro">„${QUOTES[p.id]}”</blockquote>` : ''}
  ${p.url ? `<a class="src" href="${p.url}" target="_blank" rel="noopener">${isFB(p) ? T('Vedeți postarea pe Facebook', 'See the post on Facebook') : T('Vedeți sursa', 'See the source')}</a>` : ''}
</article>`).join('');

const KEY = 'ioan-fb';
const store = (v) => { try { v ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch { /* fara stocare */ } };
const remembered = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };

function showPosts() {
  document.getElementById('fb-ask').hidden = true;
  document.getElementById('fb-on').hidden = false;
  for (const box of document.querySelectorAll('[data-fb]')) {
    const frame = document.createElement('iframe');
    frame.src = EMBED + encodeURIComponent(box.dataset.fb);
    frame.title = box.dataset.title;
    frame.loading = 'lazy';
    box.classList.add('live');
    box.replaceChildren(frame);
  }
}
document.getElementById('fb').addEventListener('click', () => { store(true); showPosts(); });
document.getElementById('fb-off').addEventListener('click', () => { store(false); location.reload(); });
if (remembered()) showPosts();
