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
const PROFILES = [
  ['ICHB', 'ichb', 'Liceul Teoretic Internațional de Informatică București'],
  ['Radio România', 'rra', 'Radio România Actualități'],
  ['Ministerul Mediului', 'mediu', 'Ministerul Mediului'],
  ['Ministerul Educației', 'edu', 'Ministerul Educației'],
  ['ProTV', 'protv', 'Știrile ProTV'],
  ['Forbes', 'forbes', 'Forbes România'],
  ['ZF', 'zf', 'Ziarul Financiar'],
  ['Republica', 'republica', 'Republica.ro'],
  ['SparkNews', 'spark', 'SparkNews.ro'],
  ['pozitivesti', 'pozitivesti', 'pozitivesti.ro'],
  ['A7 TV', 'a7tv', 'A7 TV'],
  ['DaVinci', null, 'DaVinci · Rotary'],
];

applyDom();
const lang = document.getElementById('lang');
lang.textContent = LANG === 'en' ? 'RO' : 'EN';
lang.addEventListener('click', (e) => { e.preventDefault(); setLang(LANG === 'en' ? 'ro' : 'en'); });

const day = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : 'ro-RO', { day: 'numeric', month: 'short', year: 'numeric' });
const line = { tv: 'var(--math)', radio: 'var(--astro)', press: 'var(--info)', inst: 'var(--astron)', school: 'var(--ai)' };
const sorted = [...APPEARANCES].sort((a, b) => b.date.localeCompare(a.date));
const isFB = (p) => !!p.url && p.url.startsWith(FB);

const profile = (p) => PROFILES.find(([k]) => p.channel.startsWith(k)) || [null, null, p.channel];
const avatar = ([, file, name]) => file
  ? `<img class="avatar" src="./aparitii-logo/${file}.jpg" alt="" loading="lazy">`
  : `<span class="avatar" aria-hidden="true">${name[0]}</span>`;

const shot = (p) => imgFor(p)
  ? `<img class="shot" src="${imgFor(p)}" alt="${T('Imagine din sursa', 'Image from the source')}" loading="lazy">`
  : p.awards.length
  ? `<img class="shot" src="./thumbs/${p.awards[0]}.jpg" alt="${T('Diploma legată de apariție', 'Diploma linked to this item')}" loading="lazy">`
  : `<div class="shot solo">${avatar(profile(p))}</div>`;

const zip = document.getElementById('list');
zip.insertAdjacentHTML('beforeend', sorted.map((p, i) => `<article class="zst${i % 2 ? ' r' : ''}" style="--c:${line[p.kind]};--row:${i + 1};--col:${i % 2 ? 3 : 1}">
  ${shot(p)}
  <div class="tx">
    <div class="who">${avatar(profile(p))}<div><h2>${p.channel}</h2><p class="when">${day.format(new Date(p.date + 'T12:00'))} <span>${KINDS[p.kind][LANG]}</span></p></div></div>
    <p class="ttl">${p.title[LANG]}</p>
    ${QUOTES[p.id] ? `<blockquote lang="ro">„${QUOTES[p.id]}”</blockquote>` : ''}
    ${p.url ? `<a class="src" href="${p.url}" target="_blank" rel="noopener">${isFB(p) ? T('Vedeți postarea pe Facebook', 'See the post on Facebook') : T('Vedeți sursa', 'See the source')}</a>` : ''}
  </div>
</article>`).join(''));

const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: 0.15 });
zip.querySelectorAll('.zst').forEach((el) => io.observe(el));
const fill = zip.querySelector('.zfill'), train = zip.querySelector('.ztrain');
let queued = false;
const move = () => {
  queued = false;
  const r = zip.querySelector('.zrail').getBoundingClientRect();
  const y = Math.max(0, Math.min(r.height, innerHeight * 0.5 - r.top));
  fill.style.transform = `scaleY(${r.height ? y / r.height : 0})`;
  train.style.transform = `translateY(${y}px)`;
};
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(move); } };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
move();
