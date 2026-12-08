import { AWARDS as DOCS } from './data.js';
import { EXTRA } from './palmares_extra.js';
import { ABOUT, NOTES } from './descrieri.js';
import { KINDS, pressFor, pressInYear, imgFor } from './aparitii.js';
export { ABOUT, KINDS, pressInYear, imgFor };
import { OLYMPIADS, STAGES, SOURCES, SINGLE_LINE } from './editions.js';

export const AWARDS = [...DOCS, ...EXTRA].filter(a => !a.hidden).sort((a, b) => a.date.localeCompare(b.date));
export { OLYMPIADS, STAGES, SOURCES };
export const displayed = list => list.filter(a => a.result !== 'Participare' || !list.some(b => b !== a && b.code === a.code && b.date.slice(0, 7) === a.date.slice(0, 7) && b.result !== 'Participare'));
export const isPrize = r => !/^(Participare|Punctaj100|Scor\d|Absolvire|Certificat|Bursier|Locul[1-9][0-9])/.test(r);

export const LINES = {
  info:  { c: 'var(--info)',  en: 'Informatics',         ro: 'Informatică' },
  math:  { c: 'var(--math)',  en: 'Maths & Languages',   ro: 'Matematică & Limbi' },
  astro: { c: 'var(--astro)', en: 'Science & Astronomy', ro: 'Științe & Astronomie' },
  ai:    { c: 'var(--ai)',    en: 'AI & Robotics',       ro: 'IA & Robotică' },
  astron:{ c: 'var(--astron)',en: 'Astronomy',           ro: 'Astronomie' },
};
export const ZONE = Object.fromEntries(STAGES.map(s => [s.key, s.zone]));

export const byId = Object.fromEntries(AWARDS.map(a => [a.id, a]));
export const competitions = AWARDS.filter(a => a.section === 'Concursuri');
export const lineOf = a => SINGLE_LINE[a.disc] || 'ai';

export const EDITIONS = [];
for (const o of OLYMPIADS) for (const e of o.editions) EDITIONS.push({ o, ...e, stops: e.stops.filter(st => st.status !== 'inferred') });
export const inOlympiad = new Set(EDITIONS.flatMap(e => e.stops.flatMap(s => s.awards || [])));
export const singles = competitions.filter(a => !inOlympiad.has(a.id));

const LEVEL_ZONE = { Locala: 1, Judeteana: 2, Interjudeteana: 2, Regionala: 2, Nationala: 3, Internationala: 4 };
export const zoneOfAward = a => LEVEL_ZONE[a.level] || 1;

export const MEDALS = {
  plat:   { en: 'Platinum', ro: 'Platină', css: 'var(--plat)', svg: 'url(#platG)' },
  gold:   { en: 'Gold',     ro: 'Aur',     css: 'var(--gold)', svg: 'var(--gold)' },
  silver: { en: 'Silver',   ro: 'Argint',  css: 'var(--silver)', svg: 'var(--silver)' },
  bronze: { en: 'Bronze',   ro: 'Bronz',   css: 'var(--bronze)', svg: 'var(--bronze)' },
};
export const medalOf = r => { const p = String(r).split('-'); return p.includes('Platina') ? 'plat' : p.includes('Aur') ? 'gold' : p.includes('Argint') ? 'silver' : p.includes('Bronz') ? 'bronze' : null; };
export const medalOfIds = ids => { const order = ['plat', 'gold', 'silver', 'bronze']; const ms = (ids || []).map(id => byId[id] && medalOf(byId[id].result)).filter(Boolean); return order.find(m => ms.includes(m)) || null; };
export const iconOf = r => { const s = String(r), p = s.split('-');
  return p.includes('Platina') ? 'medalie-platina' : p.includes('Aur') ? 'medalie-aur' : p.includes('Argint') ? 'medalie-argint' : p.includes('Bronz') ? 'medalie-bronz'
    : /^(Premiul|Locul)[123](?![0-9])/.test(s) ? 'premiul-' + s.match(/[123]/)[0] : /^Mentiune/.test(s) ? 'mentiune' : /^(PremiuSpecial|Champions?Award)/.test(s) ? 'premiu-special' : null; };
export const iconSrc = f => 'medalii/' + f + '.svg';
export const isMedal = r => /(^|-)(Aur|Argint|Bronz|Platina|Locul1)(-|$)/.test(r);

const M_RANK = { plat: 0, gold: 1, silver: 2, bronze: 3 };
export const medalList = () => displayed(competitions).filter(a => /(^|-)(Aur|Argint|Bronz|Platina)(-|$)/.test(a.result));
export const medalTally = () => { const l = medalList(); return { total: l.length, ...Object.fromEntries(Object.keys(M_RANK).map(m => [m, l.filter(a => medalOf(a.result) === m).length])) }; };
export const latestPrize = () => displayed(competitions).filter(a => isPrize(a.result)).reduce((b, a) =>
  !b || a.date > b.date || (a.date === b.date && (M_RANK[medalOf(a.result)] ?? 9) < (M_RANK[medalOf(b.result)] ?? 9)) ? a : b, null);
export const firstYear = () => Math.min(...competitions.map(a => +a.date.slice(0, 4)));
export const lastYear = () => Math.max(...competitions.map(a => +a.date.slice(0, 4)));

export const state = { lang: 'en' };
const RES = {
  Aur: ['Gold', 'Aur'], Argint: ['Silver', 'Argint'], Bronz: ['Bronze', 'Bronz'], Platina: ['Platinum', 'Platină'],
  Premiul1: ['1st prize', 'Premiul I'], Premiul2: ['2nd prize', 'Premiul II'], Premiul3: ['3rd prize', 'Premiul III'],
  Mentiune: ['Honourable mention', 'Mențiune'], Mentiune1: ['1st mention', 'Mențiunea I'], MentiuneOnoare: ['Mention of honour', 'Mențiune de onoare'],
  PremiuSpecial: ['Special prize', 'Premiu special'], Participare: ['Participant', 'Participare'],
  Locul1: ['1st place', 'Locul 1'], Locul2: ['2nd place', 'Locul 2'], Locul3: ['3rd place', 'Locul 3'], Locul4: ['4th place', 'Locul 4'],
  ChampionAward: ['Champion Award', 'Champion Award'], ChampionsAward: ['Champion’s Award', 'Champion’s Award'],
  RobotPerformance: ['Robot Performance', 'Robot Performance'], AlliancesCup: ['Alliances Cup', 'Alliances Cup'],
  CalificareInternationala: ['Qualified for the international stage', 'Calificat la etapa internațională'],
  CalificatNational: ['qualified for nationals', 'calificat la națională'], CalificareFinala: ['Final stage', 'Etapa finală'],
  Finalist: ['Finalist', 'Finalist'], Vicecampion: ['Runner-up', 'Vicecampion'],
  Etapa1: ['Stage 1', 'Etapa 1'], Etapa2: ['Stage 2', 'Etapa a II-a'], EtapaNationala: ['National stage', 'Etapa națională'], Finala: ['Final', 'Finala'], Runda1: ['Round 1', 'Runda 1'],
  Locul5: ['5th place', 'Locul 5'], Locul49: ['49th place', 'Locul 49'], Punctaj100: ['100 points', '100 de puncte'], Absolvire: ['Course completed', 'Curs absolvit'], Certificat: ['Certificate', 'Certificat'],
  Bursier: ['Scholarship', 'Bursier'], Echivalent: ['equivalent', 'echivalent'], Premiu: ['Award', 'Premiu'],
};
export const alsoWon = (a, lang = state.lang) => {
  const l = displayed(competitions).filter(b => b !== a && b.code === a.code && b.date.slice(0, 4) === a.date.slice(0, 4) && /^(Premiul\d|PremiuSpecial|Mentiune)/.test(b.result) && !medalOf(b.result));
  return l.filter(b => !l.some(c => c !== b && c.date === b.date && c.result.startsWith(b.result + '-'))).sort((x, y) => x.date.localeCompare(y.date))
    .map(b => resTxt(b.result) + stageSuffix(b, lang));
};
export const t = (en, ro) => (state.lang === 'en' ? en : ro);
const resPart = p => RES[p] || (/^Scor\d+$/.test(p) && [`${p.slice(4)}% score`, `scor ${p.slice(4)}%`]) || [p.replace(/([a-z])([A-Z0-9])/g, '$1 $2'), p.replace(/([a-z])([A-Z0-9])/g, '$1 $2')];
export const resPair = r => [0, 1].map(i => r.split('-').map(p => resPart(p)[i]).join(' · '));
export const resTxt = r => resPair(r)[state.lang === 'en' ? 0 : 1];
const MON = { en: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], ro: ['ian','feb','mar','apr','mai','iun','iul','aug','sep','oct','nov','dec'] };
export function fmtDate(d) {
  if (!d) return '';
  const [a, b] = d.split('/'); const p = a.split('-').map(Number); const m = MON[state.lang];
  if (p.length === 1) return String(p[0]);
  if (p.length === 2) return `${m[p[1] - 1]} ${p[0]}`;
  if (!b) return `${p[2]} ${m[p[1] - 1]} ${p[0]}`;
  const q = b.split('-').map(Number);
  return q.length === 1 ? `${p[2]}–${q[0]} ${m[p[1] - 1]} ${p[0]}` : `${p[2]} ${m[p[1] - 1]} – ${q[1]} ${m[q[0] - 1]} ${p[0]}`;
}
export const stageName = k => { const s = STAGES.find(x => x.key === k); return s ? s[state.lang] : k; };
export const olyName = o => o[state.lang];
export const fixName = s => (s || '').replace(/FIRSTEP/gi, 'FirSTep');
const KEEP = new Set(['AcadNet', 'FirSTep', 'LuminaMath', 'DaVinci', 'MathChallenge', 'UpperSchool', 'BrioChallenge']);
export const pretty = c => KEEP.has(c) ? c : c.replace(/([a-z])([A-Z])/g, '$1 $2');
const STAGED = new Set(['ONI', 'ONAA', 'OLM', 'ONCS']);
export const stageSuffix = (a, lang = state.lang) => {
  const k = a.level === 'Judeteana' ? ['county stage', 'etapa județeană'] : a.level === 'Locala' ? ['local stage', 'etapa locală'] : null;
  return k && STAGED.has(a.code) ? ', ' + k[lang === 'en' ? 0 : 1] : '';
};

const LEVEL_TXT = { Internationala: ['International', 'Internațional'], Nationala: ['National', 'Național'], Judeteana: ['County', 'Județean'], Interjudeteana: ['Inter-county', 'Interjudețean'], Regionala: ['Regional', 'Regional'], Locala: ['Local', 'Local'] };
const FORM_TXT = { olimpiada: ['olympiad', 'olimpiadă'], concurs: ['competition', 'concurs'] };
export const levelForm = (a, lang = state.lang) => a.section === 'Concursuri' ? [LEVEL_TXT[a.level], FORM_TXT[a.form]].filter(Boolean).map(x => x[lang === 'en' ? 0 : 1]).join(' · ') : '';

let box;
function ensureBox() {
  if (box) return box;
  box = document.createElement('dialog'); box.className = 'lb';
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  document.body.appendChild(box); return box;
}
export const aboutHTML = code => { const x = ABOUT[code]; return x ? `<span class="ab">${x[state.lang]}${x.src ? ` <a href="${x.src}" target="_blank" rel="noopener">${t('Source', 'Sursa')}</a>` : ''}</span>` : ''; };
export const noteHTML = (id, lang = state.lang) => { const n = NOTES[id]; if (!n) return '';
  return `<span class="note">${n[lang]}${n.img ? `<img src="${n.img}" alt="${n[lang]}" loading="lazy" style="display:block;width:min(240px,100%);height:auto;margin-top:10px;border-radius:10px">` : ''}${n.link ? ` <a href="${n.link.href}" target="_blank" rel="nofollow noopener">${n.link[lang]}</a>` : ''}</span>`; };
export const pressHTML = id => { const l = pressFor(id); if (!l.length) return '';
  return `<div class="ap"><p>${t('ALSO FEATURED IN', 'A APĂRUT ȘI ÎN')}</p>${l.map(p => { const d = fmtDate(p.date), tx = `${imgFor(p) ? `<img src="${imgFor(p)}" alt="" loading="lazy" onerror="this.remove()">` : ''}<b>${p.channel}</b><span>${d}</span>`; const ttl = p.title[state.lang].replace(/"/g, '&quot;');
    return p.url ? `<a href="${p.url}" target="_blank" rel="noopener" title="${ttl}">${tx}</a>` : `<em title="${ttl}">${tx}</em>`; }).join('')}${l.some(imgFor) ? `<small class="src">${t('Images from public sources, discreetly blurred to protect the other children (GDPR).', 'Imagini din surse publice, estompate discret pentru protejarea celorlalți copii (GDPR).')}</small>` : ''}</div>`; };
export function openAward(id) {
  const a = byId[id]; if (!a) return; const b = ensureBox();
  if (a.noscan) {
    b.innerHTML = `<div class="stopinfo" style="--c:var(--next)"><span class="kind">${t('Diploma not scanned yet', 'Diplomă încă nescanată')}</span>
      <h3>${stageSuffix(a) ? pretty(a.code) + stageSuffix(a) + ' · ' : ''}${resTxt(a.result)}</h3><p>${fixName(a.name)}</p>${levelForm(a) ? `<p class="m">${levelForm(a)}</p>` : ''}<p class="m">${fmtDate(a.date)}${a.org ? ' · ' + fixName(a.org) : ''}</p><p>${noteHTML(a.id)}</p><p>${aboutHTML(a.code)}</p>
      <p class="src">${t('Listed on the previous site (iccjoc.me); the scan will be added.', 'Trecută pe site-ul anterior (iccjoc.me); scanarea va fi adăugată.')}</p></div>
      <button class="x" aria-label="${t('Close', 'Închide')}">×</button>`;
    b.querySelector('.x').onclick = () => b.close(); b.showModal(); return;
  }
  b.innerHTML = `<figure><img src="${a.thumb}" alt="${a.name}" width="${a.w}" height="${a.h}"><figcaption>
    <b>${stageSuffix(a) ? pretty(a.code) + stageSuffix(a) + ' · ' : ''}${resTxt(a.result)}</b><span>${fixName(a.name)}</span>${levelForm(a) ? `<span class="m">${levelForm(a)}</span>` : ''}<span class="m">${fmtDate(a.date)}${a.org ? ' · ' + fixName(a.org) : ''}</span>${noteHTML(a.id)}${aboutHTML(a.code)}${pressHTML(a.id)}</figcaption></figure>
    <button class="x" aria-label="${t('Close', 'Închide')}">×</button>`;
  b.querySelector('.x').onclick = () => b.close(); b.showModal();
}
export function openStop(o, s) {
  const b = ensureBox(); const src = SOURCES[s.src];
  const why = s.status === 'inferred'
    ? t('No diploma for this stage. It must have happened: the next stage of the same edition needs it. Date from the official calendar.', 'Nu există diplomă pentru etapa asta. A avut loc sigur: etapa următoare a aceleiași ediții o cere. Data e din calendarul oficial.')
    : t('A stage of this edition he did not reach. Date from the official calendar.', 'O etapă a acestei ediții la care nu a ajuns. Data e din calendarul oficial.');
  b.innerHTML = `<div class="stopinfo" style="--c:${LINES[o.line].c}"><span class="kind">${s.status === 'inferred' ? t('Inferred stop', 'Stație dedusă') : t('Stage not reached', 'Etapă neatinsă')}</span>
    <h3>${olyName(o)} · ${stageName(s.stage)}</h3><p class="m">${fmtDate(s.date)}${s.place ? ' · ' + s.place : ''}</p><p>${why}</p>
    ${src ? `<p class="src">${t('Source', 'Sursa')}: ${src.url ? `<a href="${src.url}" target="_blank" rel="noopener">${src.label}</a>` : src.label}</p>` : ''}</div>
    <button class="x" aria-label="${t('Close', 'Închide')}">×</button>`;
  b.querySelector('.x').onclick = () => b.close(); b.showModal();
}

export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function parallax(extra) {
  if (reduce) return;
  const els = [...document.querySelectorAll('[data-speed]')]; let ticking = false;
  const run = () => {
    const y = scrollY;
    for (const el of els) {
      const r = el.parentElement.getBoundingClientRect(); const mid = r.top + r.height / 2 - innerHeight / 2;
      const sp = +el.dataset.speed, ax = el.dataset.axis || 'y'; // axa x (benzile A3): deplasare mica, fixa
      const lim = ax === 'x' ? (innerWidth < 760 ? 0 : 16) : r.height * 0.12; const v = Math.max(-lim, Math.min(lim, -mid * sp));
      el.style.transform = ax === 'x' ? `translate3d(${v.toFixed(1)}px,0,0)` : `translate3d(0,${v.toFixed(1)}px,0)`;
    }
    extra && extra(y); ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
  run();
}

export function langToggle(render) {
  document.querySelectorAll('[data-lang]').forEach(btn => btn.addEventListener('click', () => {
    state.lang = btn.dataset.lang; document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-lang]').forEach(x => x.setAttribute('aria-pressed', x.dataset.lang === state.lang));
    document.querySelectorAll('[data-en]').forEach(el => { el.innerHTML = el.dataset[state.lang] || el.dataset.en; });
    render();
  }));
}

export function legendHTML() {
  return Object.values(LINES).map(L => `<span class="lg" style="--c:${L.c}"><i></i>${L[state.lang]}</span>`).join('') +
    `<span class="lg k"><b class="ring"></b>${t('Diploma', 'Diplomă')}</span><span class="lg k"><b class="ring medal"></b>${t('Medal / 1st place', 'Medalie / locul 1')}</span>` +
    `<span class="lg k"><b class="ring dash"></b>${t('Inferred from calendar', 'Dedus din calendar')}</span><span class="lg k"><b class="ring next"></b>${t('Stage not reached', 'Etapă neatinsă')}</span>`;
}
