import './lang.js';
import { INTERCHANGES, TEAMS, teamOf } from './echipe.js';

const docBtns = l => (l || []).map(d => `<button type="button" class="ct-go" data-doc="${d.img}" data-cap="FIRST LEGO League Masterpiece · ${d[state.lang]}">${d[state.lang]}</button>`).join('');
document.addEventListener('click', e => {
  const b = e.target.closest('button[data-doc]'); if (!b) return;
  const box = document.createElement('dialog'); box.className = 'lb';
  box.innerHTML = `<figure><img src="${b.dataset.doc}" alt="${b.dataset.cap}"><figcaption><b>${b.dataset.cap}</b><span>QuantumBits</span></figcaption></figure><button class="x" aria-label="${t('Close', 'Închide')}">×</button>`;
  box.addEventListener('click', ev => { if (ev.target === box || ev.target.closest('.x')) box.close(); });
  box.addEventListener('close', () => box.remove());
  document.body.appendChild(box); box.showModal();
});
import { PROJECTS } from './proiecte.js';
import { iconOf, iconSrc, medalList, ABOUT, MEDALS, medalOf, medalOfIds, displayed, isPrize, AWARDS, competitions, EDITIONS, LINES, ZONE, STAGES, SOURCES, byId, singles, lineOf, zoneOfAward, isMedal, firstYear, lastYear, state, t, resTxt, fmtDate, stageName, olyName, openAward, openStop, noteHTML, pretty, stageSuffix, reduce, fixName, KINDS, pressInYear, imgFor } from './A-common.js';

const NS = 'http://www.w3.org/2000/svg';
const $ = id => document.getElementById(id);
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const classNo = d => { const y = +d.slice(0, 4), m = d.length >= 7 ? +d.slice(5, 7) : 6; return (m >= 9 ? y : y - 1) - 2017; };   // 2018-19 = clasa I
const classTxt = n => n <= 0 ? t('preparatory', 'pregătitoare') : t(`grade ${n}`, n === 1 ? 'clasa I' : `clasa a ${ROMAN[n]}-a`);
const ICON_RANK = ['medalie-platina', 'medalie-aur', 'medalie-argint', 'medalie-bronz', 'premiul-1', 'premiul-2', 'premiul-3', 'premiu-special', 'mentiune'];
const rankOf = a => { const i = ICON_RANK.indexOf(iconOf(a.result)); return i < 0 ? 99 : i; };
const resShort = a => resTxt(a.result).split(' · ')[0];
const metaOf = a => { const k = lineOf(a), tm = teamOf(a); return `<span class="ct-meta"><i style="--c:${LINES[k] ? LINES[k].c : '#888'}" title="${LINES[k] ? LINES[k][state.lang] : ''}"></i><em>${STAGES[zoneOfAward(a) - 1][state.lang]}</em><small>${fmtDate(a.date.split('/')[0])}${tm ? ' · ' + t('team', 'echipă') + ' ' + tm.label : ''}</small></span>`; };
const best = (x, y) => (y.rk || 0) - (x.rk || 0) || (x.ro ?? 999) - (y.ro ?? 999) || rankOf(x) - rankOf(y) || y.date.localeCompare(x.date);
const pressRow = y => { const l = pressInYear(y); if (!l.length) return '';
  return `<div class="ct-press"><p>${t('IN THE PRESS AND ON AIR', 'ÎN PRESĂ ȘI LA MICROFON')}</p><ul>${l.map(p => { const inner = `${imgFor(p) ? `<img src="${imgFor(p)}" alt="" loading="lazy" onerror="this.remove()">` : ''}<b>${p.channel}</b><small>${KINDS[p.kind][state.lang]} · ${fmtDate(p.date)}</small>`, ttl = p.title[state.lang].replace(/"/g, '&quot;');
    return `<li>${p.url ? `<a href="${p.url}" target="_blank" rel="noopener" title="${ttl}">${inner}</a>` : `<span class="chip" title="${ttl}">${inner}</span>`}</li>`; }).join('')}</ul>${l.some(imgFor) ? `<small class="src">${t('Images from public sources, discreetly blurred to protect the other children (GDPR).', 'Imagini din surse publice, estompate discret pentru protejarea celorlalți copii (GDPR).')}</small>` : ''}</div>`; };
function steps() {
  const box = $('ct-list'); box.innerHTML = '';
  const all = displayed(competitions).filter(a => isPrize(a.result) && /^\d{4}/.test(a.date));
  const meds = medalList(); const years = [...new Set(all.map(a => +a.date.slice(0, 4)))].sort();
  const seen = new Set(); let cum = 0;
  const bar = document.createElement('div'); bar.className = 'ct-cum'; bar.setAttribute('aria-live', 'polite'); box.appendChild(bar);
  const setCum = n => { bar.innerHTML = `<b>${n}</b><span>${t(n === 1 ? 'medal so far' : 'medals so far', n === 1 ? 'medalie până aici' : 'medalii până aici')}</span>`; };
  setCum(0);
  const ol = document.createElement('ol'); ol.className = 'ct-steps'; box.appendChild(ol);
  for (const y of years) {
    const ra = all.filter(a => +a.date.slice(0, 4) === y), my = meds.filter(a => +a.date.slice(0, 4) === y).length; cum += my;
    const top = ra.slice().sort(best), lv = zoneOfAward(top[0]);
    const cl = [...new Set(ra.map(a => classNo(a.date)))].sort((p, q) => p - q), c0 = cl[0], c1 = cl[cl.length - 1];
    const clTxt = c0 === c1 ? classTxt(c0) : t(`grades ${c0}–${c1}`, `clasele ${ROMAN[c0]}–${ROMAN[c1]}`);
    const isMed = a => (iconOf(a.result) || '').startsWith('medalie');
    const isTeam = a => !!teamOf(a);
    const shown = top.filter(isMed);
    for (const a of top) { if (isMed(a) || isTeam(a) || !iconOf(a.result) || shown.some(x => x.code === a.code)) continue; shown.push(a); if (shown.length >= top.filter(isMed).length + 2) break; }
    for (const a of top) if (isTeam(a) && !isMed(a) && iconOf(a.result) && !shown.some(x => x.code === a.code && x.level === a.level)) shown.push(a);
    shown.sort(best);
    const teams = TEAMS.filter(m => competitions.some(a => +a.date.slice(0, 4) === y && teamOf(a)?.team === m));
    const fresh = Object.keys(LINES).filter(k => k !== 'astron' && ra.some(a => lineOf(a) === k) && !seen.has(k)); fresh.forEach(k => seen.add(k));
    if (ra.some(a => lineOf(a) === 'astron')) seen.add('astron');
    const li = document.createElement('li'); li.className = 'ct-step'; li.dataset.cum = cum; li.style.setProperty('--lv', lv);
    li.innerHTML = `<span class="ct-stn" aria-hidden="true"></span><div class="ct-card">
      <header><b class="ct-sy">${y}</b><span class="ct-cl">${clTxt}</span></header>
      <div class="ct-lvl" aria-label="${STAGES[lv - 1][state.lang]}"><i class="${lv >= 1 ? 'on' : ''}"></i><i class="${lv >= 2 ? 'on' : ''}"></i><i class="${lv >= 3 ? 'on' : ''}"></i><i class="${lv >= 4 ? 'on' : ''}"></i><span>${t('Highest level', 'Cel mai înalt nivel')}: <b>${STAGES[lv - 1][state.lang]}</b></span></div>
      <p class="ct-nums">${my ? `<b>+${my}</b> ${t(my === 1 ? 'medal' : 'medals', my === 1 ? 'medalie' : 'medalii')}` : t('Prizes this year', 'Premii în acest an')}<small>${t('total', 'total')} ${cum}</small></p>
      <ul class="ct-res">${shown.map(a => `<li><button type="button" data-id="${a.id}"><img src="${iconSrc(iconOf(a.result))}" width="40" height="40" alt=""><span><b>${pretty(a.code)}${stageSuffix(a)}</b>${resShort(a)}</span>${metaOf(a)}</button></li>`).join('')}</ul>
      ${pressRow(y)}
      ${teams.length ? `<p class="ct-team">${t('In a team', 'În echipă')}: ${teams.map(m => `<b>${m.name}</b>`).join(', ')}</p>` : ''}
      ${fresh.length ? `<div class="ct-new"><p>${t('New field', 'Domeniu nou')}</p>${fresh.map(k => { const f = ra.filter(a => lineOf(a) === k).sort((p, q) => p.date.localeCompare(q.date))[0]; return `<button type="button" data-id="${f.id}" style="--c:${LINES[k].c}"><i></i><b>${LINES[k][state.lang]}</b><span>${t('opened by', 'deschis de')} ${pretty(f.code)}${stageSuffix(f)} · ${resShort(f)}${iconOf(f.result) ? `<img src="${iconSrc(iconOf(f.result))}" width="24" height="24" alt="">` : ''}</span></button>`; }).join('')}</div>` : ''}</div>`;
    li.querySelectorAll('button').forEach(bt => bt.addEventListener('click', () => openAward(bt.dataset.id)));
    ol.appendChild(li);
  }
  const lis = [...ol.children];
  let io = null;
  if ('IntersectionObserver' in window) { io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) setCum(+e.target.dataset.cum); }, { rootMargin: '-40% 0px -50% 0px' }); lis.forEach(l => io.observe(l)); }
  else setCum(cum);
  const ser = document.createElement('div'); ser.className = 'ct-series'; ser.dataset.cum = cum; box.appendChild(ser); if (io) io.observe(ser);   // dupa ultimul an, contorul ramane la total
  const chain = (title, items, note) => { if (items.length < 2) return; const d = document.createElement('article'); d.className = 'ct-ser';
    d.innerHTML = `<h4>${title}</h4><ol>${items.map(a => `<li><button type="button" data-id="${a.id}">${iconOf(a.result) ? `<img src="${iconSrc(iconOf(a.result))}" width="36" height="36" alt="">` : '<i class="pt"></i>'}<span><b>${resShort(a)}</b>${a.date.slice(0, 4)}${a.stageLbl ? ' · ' + a.stageLbl : ''}</span></button></li>`).join('')}</ol>${note ? `<p>${note}</p>` : ''}`;
    d.querySelectorAll('button').forEach(bt => bt.addEventListener('click', () => openAward(bt.dataset.id))); ser.appendChild(d); };
  const bestOf = ids => (ids || []).map(i => byId[i]).filter(a => a && a.result !== 'Participare').sort((p, q) => rankOf(p) - rankOf(q) || (isMedal(q.result) - isMedal(p.result)))[0];
  const oni = EDITIONS.filter(e => e.o.id === 'OI').sort((p, q) => p.year - q.year).map(e => bestOf(e.stops.filter(s => s.stage === 'national').flatMap(s => s.awards))).filter(Boolean);
  chain(t('National Informatics Olympiad, national final', 'ONI, finala națională'), oni, t('Three national finals.', 'Trei finale naționale.'));
  const inf = displayed(competitions).filter(a => a.code === 'Infomatrix' && iconOf(a.result)).sort((p, q) => p.date.localeCompare(q.date));
  chain('Infomatrix', inf);
  const fll = EDITIONS.find(e => e.o.id === 'FLL' && e.year === 2025);
  if (fll) chain(t('FIRST LEGO League 2025 · QuantumBits', 'FIRST LEGO League 2025 · QuantumBits'), fll.stops.map(s => { const a = bestOf(s.awards); return a && { ...a, stageLbl: stageName(s.stage) }; }).filter(Boolean), t('From the regional round to the International Open in Greece.', 'De la etapa regională până la Open-ul internațional din Grecia.'));
  const tm = document.createElement('div'); tm.className = 'ct-teams'; box.appendChild(tm);
  const row = a => `<li><button type="button" data-id="${a.id}">${iconOf(a.result) ? `<img src="${iconSrc(iconOf(a.result))}" width="36" height="36" alt="">` : '<i class="pt"></i>'}<span><b>${resTxt(a.result)}</b>${a.level === 'Regionala' ? t('Regional', 'Regională') : STAGES[zoneOfAward(a) - 1][state.lang]} · ${fmtDate(a.date)}</span></button></li>`;
  for (const m of TEAMS) {
    const parts = m.projects.map(p => ({ p, list: competitions.filter(a => p.has(a) && isPrize(a.result)).sort((x, y) => x.date.localeCompare(y.date) || best(x, y)) })).filter(x => x.list.length);
    if (!parts.length) continue;
    const d = document.createElement('article'); d.className = 'ct-ser ct-tm';
    d.innerHTML = `<h4>${m.name}</h4><p class="yr">${m.years}</p><p>${m[state.lang]}</p>${parts.map(({ p, list }) => `<h5>${p.title[state.lang]}</h5><p>${p[state.lang]}</p><ol>${list.map(row).join('')}</ol>`).join('')}${m.link ? `<a class="ct-go" href="${m.link.href}" target="_blank" rel="noopener">${m.link[state.lang]}</a>` : ''}${m.docs ? `<p class="ct-prlinks">${docBtns(m.docs)}</p>` : ''}`;
    d.querySelectorAll('button[data-id]').forEach(bt => bt.addEventListener('click', () => openAward(bt.dataset.id)));
    tm.appendChild(d);
  }
  if (tm.children.length) { const h = document.createElement('h3'); h.className = 'ct-subh'; h.textContent = t('In a team', 'În echipă'); box.insertBefore(h, tm); }
  $('ct-rides').textContent = t('Stop by stop, ever higher.', 'Stație cu stație, tot mai sus.');
  $('ct-legend').innerHTML = '';
}

function interchanges() {
  $('ct-ix').innerHTML = INTERCHANGES.map(x => `<article class="ct-ixcard" style="--c:${LINES[x.line].c}">
    <svg viewBox="0 0 50 80" aria-hidden="true"><rect x="17" y="18" width="16" height="44"/><circle cx="25" cy="18" r="14"/><circle cx="25" cy="62" r="14"/></svg>
    <p class="ct-to">${x.to[state.lang]}</p><h3>${x.title[state.lang]}</h3>${x.note ? `<p class="ct-note">${noteHTML(x.note)}</p>` : ''}<p>${x.text[state.lang]}</p>
    <p class="ct-src">${t('Source', 'Sursa')}: ${x.src.url ? `<a href="${x.src.url}" target="_blank" rel="noopener">${x.src.label}</a>` : x.src.label}</p></article>`).join('');
}

function projects() {
  $('ct-pr').innerHTML = PROJECTS.map(p => {
    const aw = (p.awards || []).map(id => byId[id]).filter(Boolean);
    return `<article class="ct-prcard${p.wide ? ' wide' : ''}">${p.img ? `<img src="${p.img}" alt="${p.alt[state.lang]}" loading="lazy">` : ''}
      <div><p class="yr">${p.years}</p><h3>${p.title[state.lang]}</h3>${p.logo ? `<img class="lg" src="${p.logo}" alt="">` : ''}<p>${p.text[state.lang]}</p>${p.credit ? `<p class="cr">${p.credit[state.lang]}</p>` : ''}
      <p class="ct-prlinks">${aw.map(a => `<button type="button" class="ct-go" data-id="${a.id}">${t('Diploma', 'Diploma')}: ${pretty(a.code)} ${fmtDate(a.date)} · ${resShort(a)}</button>`).join('')}${docBtns(p.docs)}${p.link ? `<a class="ct-go" href="${p.link.href}" target="_blank" rel="noopener">${p.link[state.lang]}</a>` : ''}</p></div></article>`;
  }).join('');
  $('ct-pr').querySelectorAll('button[data-id]').forEach(b => b.addEventListener('click', () => openAward(b.dataset.id)));
}

const MONTHS = { en: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], ro: ['ian','feb','mar','apr','mai','iun','iul','aug','sep','oct','nov','dec'] };
const MONTHS_LONG = { en: ['January','February','March','April','May','June','July','August','September','October','November','December'], ro: ['ianuarie','februarie','martie','aprilie','mai','iunie','iulie','august','septembrie','octombrie','noiembrie','decembrie'] };
const isMedalStrict = r => /(^|-)(Aur|Argint|Bronz|Platina)(-|$)/.test(r);
const dot = (a, extra = '') => { const ic = iconOf(a.result); if (ic) return `<span class="ct-dot ic${a.noscan ? ' ns' : ''}" style="--c:${LINES[lineOf(a)].c}${extra}" title="${resTxt(a.result).split(' · ')[0]}"><img src="${iconSrc(ic)}" alt="" loading="lazy"></span>`; const mk = medalOf(a.result); return `<span class="ct-dot${mk ? ' m ' + mk : ''}${a.noscan ? ' ns' : ''}" style="--c:${LINES[lineOf(a)].c};--mc:${mk ? MEDALS[mk].css : 'none'}${extra}"${mk ? ` title="${MEDALS[mk][state.lang]}"` : ''}></span>`; };
let mbox;
function monthList(title, list) {
  if (!mbox) { mbox = document.createElement('dialog'); mbox.className = 'lb'; mbox.addEventListener('click', e => { if (e.target === mbox) mbox.close(); }); document.body.appendChild(mbox); }
  mbox.innerHTML = `<div class="ct-mlist"><p>${list.length} ${list.length === 1 ? t('diploma', 'diplomă') : t('diplomas', 'diplome')}</p><h3>${title}</h3>` +
    list.map(a => `<button data-id="${a.id}">${dot(a)}${pretty(a.code)}${stageSuffix(a)}<small>${resTxt(a.result).split(' · ')[0]}</small></button>`).join('') +
    `</div><button class="x" aria-label="${t('Close', 'Închide')}">×</button>`;
  mbox.querySelector('.x').onclick = () => mbox.close();
  mbox.querySelectorAll('.ct-mlist button').forEach(b => b.onclick = () => { mbox.close(); openAward(b.dataset.id); });
  mbox.showModal();
}
function timetable() {
  const C = displayed(competitions); const years = []; for (let y = firstYear(); y <= lastYear(); y++) years.push(y);   // anii din date
  const key = a => (a.date.length >= 7 ? +a.date.slice(5, 7) : 0); // 0 = doar anul
  const cellOf = (y, m) => C.filter(a => +a.date.slice(0, 4) === y && key(a) === m).sort((a, b) => a.date.localeCompare(b.date));
  const M = MONTHS[state.lang], g = $('ct-grid');
  let h = `<div class="h y"></div>` + M.map(m => `<div class="h">${m}</div>`).join('') + `<div class="h yo">${t('year only', 'doar anul')}</div><div class="h">${t('Total', 'Total')}</div>`;
  let k = 0; const colTot = Array(13).fill(0);
  for (const y of years) {
    h += `<div class="y">${y}</div>`;
    let rowTot = 0;
    for (const m of [1,2,3,4,5,6,7,8,9,10,11,12,0]) {
      const list = cellOf(y, m); rowTot += list.length; colTot[m] += list.length;
      const yo = m === 0 ? 'yo' : '';
      if (!list.length) { h += `<div class="${yo}"><span class="cell"><i class="e"></i></span></div>`; continue; }
      const label = m ? `${MONTHS_LONG[state.lang][m - 1]} ${y}` : `${y} · ${t('month not printed', 'fără lună pe diplomă')}`;
      h += `<div class="${yo}"><button class="cell" data-y="${y}" data-m="${m}" aria-label="${label}: ${list.length}">` + list.map(a => dot(a, `;--d:${(k++ * 0.012).toFixed(3)}s`)).join('') + `</button></div>`;
    }
    h += `<div class="tot${rowTot ? '' : ' z'}">${rowTot}</div>`;
  }
  h += `<div class="foot y">Σ</div>` + [1,2,3,4,5,6,7,8,9,10,11,12,0].map(m => `<div class="foot${m ? '' : ' yo'}">${colTot[m]}</div>`).join('') + `<div class="foot tot">${C.length}</div>`;
  g.innerHTML = h;
  g.querySelectorAll('button.cell').forEach(b => b.onclick = () => {
    const y = +b.dataset.y, m = +b.dataset.m;
    monthList(m ? `${MONTHS_LONG[state.lang][m - 1]} ${y}` : `${y} · ${t('month not printed', 'fără lună pe diplomă')}`, cellOf(y, m));
  });
  const counts = {}; for (const a of C) if (key(a)) { const kk = a.date.slice(0, 7); counts[kk] = (counts[kk] || 0) + 1; }
  const busiest = Object.entries(counts).sort((a, b) => b[1] - a[1] || b[0].localeCompare(a[0]))[0];
  const [by, bm] = busiest[0].split('-').map(Number);
  $('ct-tth1').textContent = t('Contest results by month', 'Rezultate la concursuri, pe luni');
  $('ct-tth2').textContent = `${Object.keys(counts).length} ${t('active months', 'luni active')} · ${t('busiest', 'cea mai plină')}: ${MONTHS[state.lang][bm - 1]} ${by} (${busiest[1]})`;
  const yo = C.filter(a => !key(a)).length;
  $('ct-ttnote').textContent = t(
    `A dot marks the month of the contest, not the hours of practice behind it. ${yo} results have only the year; they sit in the "year only" column instead of a guessed month.`,
    `Punctul arată luna concursului, nu orele de pregătire din spatele lui. ${yo} rezultate au doar anul; stau în coloana „doar anul”, nu într-o lună ghicită.`);
  const prize = competitions.filter(a => isPrize(a.result));
  const med = C.filter(a => isMedalStrict(a.result));
  const INTL_CORE = ['IATI', 'AcadNet', 'Infomatrix', 'FLL'];
  const exc = AWARDS.filter(a => a.section === 'Scoala' && a.code === 'ICHB' && a.result === 'Excelenta' && /media 10/.test(a.name));
  $('ct-kpis').innerHTML = [
    ['var(--astro)', med.length, t('medals', 'medalii') + `<span class="ct-tally">${['plat', 'gold', 'silver', 'bronze'].map(m => `<span><i class="ct-md" style="--mc:${MEDALS[m].css}"></i>${med.filter(a => medalOf(a.result) === m).length} ${MEDALS[m][state.lang].toLowerCase()}</span>`).join('')}</span>`],
    ['var(--info)', prize.filter(a => a.level === 'Internationala' && INTL_CORE.includes(a.code)).length, t('international awards in informatics and robotics', 'premii internaționale la informatică și robotică')],
    ['var(--math)', prize.filter(a => a.level === 'Nationala').length, t('national awards', 'premii naționale')],
    ['var(--ai)', exc.length === 4 ? '10.00' : '–', t('school average, grades 5 to 8', 'media generală, clasele V–VIII')],
  ].map(([c, n, l]) => `<div class="ct-kpi" style="--c:${c}"><b>${n}</b><span>${l}</span></div>`).join('');
}

function board() {
  const edOf = nm => { let m = nm.match(/\s*\((ed\.[^)]*)\)/i); if (m) return { nm: nm.replace(m[0], ''), ed: m[1].replace(/;\s*/g, ' · ') };
    m = nm.match(/,?\s*edi[țt]ia\s+([^,(]+?(?:\s*\(\d{4}\))?)(?=,|$)/i); if (m) return { nm: nm.replace(m[0], ''), ed: t('ed. ', 'ediția ') + m[1].trim() }; return { nm, ed: '' }; };
  const rows = displayed(singles).slice().reverse().map(a => {
    const k = lineOf(a), L = LINES[k], ic = iconOf(a.result), tm = teamOf(a), e = edOf(fixName(a.name || ''));
    const cn = a.cls ? +a.cls : classNo(a.date), lbl = (x, v) => `<span><em>${x}</em> ${v}</span>`;
    return `<li><button type="button" data-id="${a.id}" style="--c:${L.c}"><span class="d">${fmtDate(a.date)}</span><i title="${L[state.lang]}"></i><span class="n"><b>${pretty(a.code)}${stageSuffix(a)}</b>${e.nm && e.nm !== a.code ? `<em>${e.nm}</em>` : ''}${e.ed ? `<small class="ed">${e.ed}</small>` : ''}</span><span class="r">${ic ? `<img src="${iconSrc(ic)}" width="40" height="40" alt="">` : '<i class="nop"></i>'}<span><b>${resTxt(a.result).split(' · ')[0]}</b><em>${STAGES[zoneOfAward(a) - 1][state.lang]}</em></span></span><span class="z">${a.org ? lbl(t('Organiser', 'Organizator'), fixName(a.org)) : ''}${cn >= 0 ? lbl(t('Class', 'Clasa'), classTxt(cn).replace(/^clasa /, '')) : ''}${tm ? lbl(t('Team', 'Echipa'), tm.label) : ''}${a.noscan ? lbl(t('Diploma', 'Diploma'), t('no scan yet', 'fără scan')) : ''}</span></button></li>`; });
  $('ct-dep').innerHTML = `<div class="ct-dephead" aria-hidden="true"><span>${t('Date', 'Data')}</span><span></span><span>${t('Contest', 'Concurs')}</span><span>${t('Result', 'Rezultat')}</span><span class="z">${t('Details', 'Detalii')}</span></div><ul>${rows.join('')}</ul>`;
  let lg = document.getElementById('ct-deplg'); if (!lg) { lg = document.createElement('div'); lg.id = 'ct-deplg'; lg.className = 'ct-deplg'; $('ct-dep').before(lg); }
  lg.innerHTML = Object.keys(LINES).map(k => `<span style="--c:${LINES[k].c}"><i></i>${LINES[k][state.lang]}</span>`).join('');
  $('ct-dep').querySelectorAll('button[data-id]').forEach(r => r.onclick = () => openAward(r.dataset.id));
}

function sources() {
  const used = new Set(EDITIONS.flatMap(e => e.stops.filter(s => s.status !== 'diploma').map(s => s.src)));
  $('ct-srcs').innerHTML = t('Inferred and unreached stops: ', 'Stații deduse și neatinse: ') + [...used].map(k => SOURCES[k]).filter(s => s && s.url).map(s => `<a href="${s.url}" target="_blank" rel="noopener">${s.label}</a>`).join(', ');
}

interchanges(); projects(); steps(); timetable(); board(); sources();

gsap.registerPlugin(ScrollTrigger);
const hero = document.querySelector('.scrolly .hero');
const veilST = ScrollTrigger.create({ trigger: '#continut', start: 'top bottom', end: 'top 35%', scrub: true,
  onUpdate: s => { gsap.set('.ct-veil', { opacity: s.progress }); hero.style.setProperty('--ct-t', Math.max(0, 1 - s.progress * 1.6).toFixed(3)); dim(s.progress > 0.98); },
  onLeave: () => dim(true), onLeaveBack: () => dim(false) });
function dim(on) { const c = document.getElementById('c2'); if (on) c.dataset.dim = '1'; else delete c.dataset.dim; }
ScrollTrigger.addEventListener('refresh', () => { const p = veilST.progress; gsap.set('.ct-veil', { opacity: p }); hero.style.setProperty('--ct-t', Math.max(0, 1 - p * 1.6).toFixed(3)); dim(p > 0.98); });

const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
if (target && target.closest('#continut')) target.scrollIntoView();

const tt = $('orar');
if (!reduce && 'IntersectionObserver' in window) {
  tt.classList.add('anim');
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { tt.classList.add('on'); o.disconnect(); } }, { threshold: 0.2 }).observe(tt);
}
