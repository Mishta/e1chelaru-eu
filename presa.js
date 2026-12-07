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

const day = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : 'ro-RO', { day: 'numeric', month: 'long', year: 'numeric' });
const line = { tv: 'var(--math)', radio: 'var(--astro)', press: 'var(--info)', inst: 'var(--astron)', school: 'var(--ai)' };
const sorted = [...APPEARANCES].sort((a, b) => b.date.localeCompare(a.date));
const isFB = (p) => !!p.url && p.url.startsWith(FB);

const profile = (p) => PROFILES.find(([k]) => p.channel.startsWith(k)) || [null, null, p.channel];
const avatar = ([, file, name]) => file
  ? `<img class="avatar" src="./aparitii-logo/${file}.jpg" alt="" loading="lazy">`
  : `<span class="avatar" aria-hidden="true">${/[0-9]/.test(name.split(' ')[0]) ? name.split(' ')[0] : name[0]}</span>`;

const frame = (p) => {
  const who = profile(p);
  const shot = imgFor(p)
    ? `<img class="shot" src="${imgFor(p)}" alt="${T('Imagine din sursa', 'Image from the source')}" loading="lazy">`
    : p.awards.length
    ? `<img class="shot" src="./thumbs/${p.awards[0]}.jpg" alt="${T('Diploma legată de apariție', 'Diploma linked to this item')}" loading="lazy">`
    : '';
  return `<div class="media${shot ? '' : ' solo'}"><div class="who">${avatar(who)}<span>${who[2]}</span></div>${shot}</div>`;
};

document.getElementById('list').innerHTML = sorted.map((p) => `<article class="pcard" style="--c:${line[p.kind]}">
  ${frame(p)}
  <p class="meta">${day.format(new Date(p.date + 'T12:00'))} · ${KINDS[p.kind][LANG]}</p>
  <h2>${p.channel}</h2>
  <p>${p.title[LANG]}</p>
  ${QUOTES[p.id] ? `<blockquote lang="ro">„${QUOTES[p.id]}”</blockquote>` : ''}
  ${p.url ? `<a class="src" href="${p.url}" target="_blank" rel="noopener">${isFB(p) ? T('Vedeți postarea pe Facebook', 'See the post on Facebook') : T('Vedeți sursa', 'See the source')}</a>` : ''}
</article>`).join('');
