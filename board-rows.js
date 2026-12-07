import { T } from './lang.js';
import { AWARDS, medalOf, pretty, latestPrize, medalTally, firstYear, resTxt } from './A-common.js';
export const COLS = 26;
export const GEOM = { CW: 0.62, CHh: 0.92, GAP: 0.07, ROWG: 0.16 };
export const pad = (s, n) => (s + ' '.repeat(n)).slice(0, n);
const MED = T({ plat: 'PLATINA', gold: 'AUR', silver: 'ARGINT', bronze: 'BRONZ' }, { plat: 'PLATINUM', gold: 'GOLD', silver: 'SILVER', bronze: 'BRONZE' });
const medals = AWARDS.filter(a => medalOf(a.result)).map(a => ({ a, mk: medalOf(a.result) }));
const rank = { plat: 0, gold: 1, silver: 2, bronze: 3 };
const LP = latestPrize(), LP_MK = medalOf(LP.result);
const LP_TAIL = LP_MK ? MED[LP_MK] : resTxt(LP.result).split(' · ')[0].toUpperCase().normalize('NFD').replace(/[^A-Z0-9 ]/g, '');
const pick = [];
const add = x => { if (x && x.a !== LP && !pick.includes(x) && pick.length < 3) pick.push(x); };
add(medals.find(m => m.mk === 'plat'));
add(medals.filter(m => m.a.code === 'IATI').sort((x, y) => rank[x.mk] - rank[y.mk])[0]);
medals.filter(m => m.mk === 'gold').sort((x, y) => y.a.date.localeCompare(x.a.date)).forEach(add);
const nameOf = a => pretty(a.code).toUpperCase().replace(/[^A-Z0-9 ]/g, '');
const MT = medalTally().total;   // aceeasi numaratoare ca afisul din statie si orarul
export const ROWS = [
  { text: pad('  IOAN CRISTIAN CHELARU', COLS), tone: 'white' },
  { text: pad(LP.date.slice(0, 4) + ' ' + nameOf(LP), 18) + pad(LP_TAIL, 8), tone: 'led', tail: 'led' },
  ...pick.map(({ a, mk }) => ({ text: pad(a.date.slice(0, 4) + ' ' + nameOf(a), 18) + pad(MED[mk], 8), tone: 'white', tail: mk })),
  { text: pad(T(`${MT}${MT % 100 >= 20 ? ' DE' : ''} MEDALII DIN ${firstYear()}`, `${MT} MEDALS SINCE ${firstYear()}`), COLS), tone: 'dim' },
];
