import { THREE, stage, canvasTex, fontsReady, jumpToEnd, reduce, small } from './H-common.js';
import { T, LANG } from './lang.js';
import { sound } from './sound.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { iconOf, iconSrc, fmtDate, AWARDS, competitions, displayed, lineOf, medalOf, LINES, pretty, stageSuffix, alsoWon, MEDALS, noteHTML, latestPrize, medalTally, firstYear, lastYear, resTxt } from './A-common.js';
import { createVehicles } from './vehicles.js';
gsap.registerPlugin(ScrollTrigger);
await fontsReady();
const canvas = document.getElementById('c2');
const { renderer, scene, camera, composer, ticks, after, resize } = stage(canvas, { bloom: [0.48, 0.38, 0.87], exposure: 1.0, fov: small ? 62 : 40 });
const BG = 0x0b0d0f;
scene.background = new THREE.Color(BG);
scene.fog = new THREE.FogExp2(BG, 0.026);
scene.environmentIntensity = 0.7;
const lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp;

import { COLS, pad, ROWS, GEOM } from './board-rows.js';   // randurile panoului: acelasi modul ca replica din statie
const LAST = ROWS.length - 1;
document.getElementById('rows').innerHTML = ROWS.map(r => `<li>${r.text.trim().replace(/\s{2,}/g, ', ')}</li>`).join('');

const CH = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-,.:;!?/∞';
const AC = 8, AR = Math.ceil(CH.length / AC), TW = 128, TH = 192;
const atlas = canvasTex(AC * TW, AR * TH, (c) => {
  for (let i = 0; i < CH.length; i++) {
    const x = (i % AC) * TW, y = Math.floor(i / AC) * TH;
    const g = c.createLinearGradient(0, y, 0, y + TH); g.addColorStop(0, '#202326'); g.addColorStop(0.5, '#16181a'); g.addColorStop(1, '#202326');
    c.fillStyle = g; c.fillRect(x, y, TW, TH);
    c.fillStyle = '#f4f4f0'; c.font = '800 150px Overpass'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(CH[i], x + TW / 2, y + TH / 2 + 12);
    c.fillStyle = '#060707'; c.fillRect(x, y + TH / 2 - 2, TW, 4); // fanta balamalei
  }
});
atlas.wrapS = atlas.wrapT = THREE.ClampToEdgeWrapping; atlas.repeat.set(1, 1);
const TONES = { white: 0xffffff, dim: 0x9aa3a8, led: 0xffb21a, gold: 0xffc93a, silver: 0xdfe6ec, bronze: 0xe39a5c, plat: 0xd9f1ff };
const mats = Object.fromEntries(Object.entries(TONES).map(([k, c]) => [k, new THREE.MeshStandardMaterial({ map: atlas, color: c, roughness: 0.42, metalness: 0.1, emissive: k === 'led' ? 0x3a2400 : 0 })]));
function setUV(geo, ch, half, flip = false) {
  const i = Math.max(0, CH.indexOf(ch)), u0 = (i % AC) / AC, u1 = u0 + 1 / AC;
  const vTop = 1 - Math.floor(i / AC) / AR, vMid = vTop - 0.5 / AR, vBot = vTop - 1 / AR;
  let [a, b] = half === 'top' ? [vTop, vMid] : [vMid, vBot];
  if (flip) [a, b] = [b, a]; // spatele clapetei e montat cu capul in jos
  const uv = geo.attributes.uv;
  uv.setXY(0, u0, a); uv.setXY(1, u1, a); uv.setXY(2, u0, b); uv.setXY(3, u1, b); uv.needsUpdate = true;
}
const { CW, CHh, GAP, ROWG } = GEOM;
const W = COLS * (CW + GAP) + 0.6, H = ROWS.length * (CHh + ROWG) + 0.6;
const BOARD_Y = small ? 1.4 : 0.9;
const FLOOR_Y = -H / 2 - 2.2 + BOARD_Y;
const board = new THREE.Group(); scene.add(board);
const housing = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.5), new THREE.MeshStandardMaterial({ color: 0x111314, roughness: 0.55, metalness: 0.5 }));
housing.position.z = -0.27; board.add(housing);
const trim = new THREE.MeshStandardMaterial({ color: 0xa7b0b6, metalness: 1, roughness: 0.25 });
for (const [w, h, x, y] of [[W + 0.12, 0.1, 0, H / 2], [W + 0.12, 0.1, 0, -H / 2], [0.1, H, -W / 2, 0], [0.1, H, W / 2, 0]]) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.56), trim); b.position.set(x, y, -0.25); board.add(b);
}
for (const x of [-W / 3, W / 3]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 30, 8), trim); r.position.set(x, H / 2 + 15, -0.3); board.add(r); }
const cells = [], rowCells = ROWS.map(() => []), flapMeshes = [];
ROWS.forEach((row, r) => {
  for (let c = 0; c < COLS; c++) {
    const mat = mats[row.tail && c >= COLS - 8 ? row.tail : row.tone];
    const mk = () => new THREE.Mesh(new THREE.PlaneGeometry(CW, CHh / 2), mat);
    const cell = new THREE.Group();
    cell.position.set(-W / 2 + 0.3 + CW / 2 + c * (CW + GAP), H / 2 - 0.3 - CHh / 2 - r * (CHh + ROWG), 0);
    const top = mk(); top.position.y = CHh / 4; const bot = mk(); bot.position.y = -CHh / 4;
    const leaf = new THREE.Group(); const front = mk(); front.position.y = CHh / 4; const back = mk(); back.position.y = CHh / 4; back.rotation.x = Math.PI;
    leaf.add(front, back); leaf.position.z = 0.004; leaf.visible = false;
    cell.add(top, bot, leaf); board.add(cell);
    const st = { top, bot, leaf, front, back, cur: ' ', target: row.text[c] || ' ', queue: [], t: 0, delay: 0, fast: false };
    setUV(top.geometry, ' ', 'top'); setUV(bot.geometry, ' ', 'bot');
    const o = { st, r, c }; cells.push(o); rowCells[r].push(o);
    top.userData.cell = o; bot.userData.cell = o; flapMeshes.push(top, bot);
  }
});
const bd = { y: BOARD_Y, z: 0 };
board.position.y = BOARD_Y;

function drumFrom(ch, target) { const q = []; const a = CH.indexOf(ch), b = Math.max(0, CH.indexOf(target)); for (let i = a; i !== b; i = (i + 1) % CH.length) q.push(CH[(i + 1) % CH.length]); return q; }
function plan(st, delay) {
  if (st.t > 0 && st.queue.length) { st.queue = [st.queue[0], ...drumFrom(st.queue[0], st.target)]; return; } // o clapeta in cadere nu se opreste in aer
  st.queue = drumFrom(st.cur, st.target); st.delay = delay; st.t = 0;
}
function settle(st) { st.cur = st.target; st.queue = []; st.t = 0; setUV(st.top.geometry, st.cur, 'top'); setUV(st.bot.geometry, st.cur, 'bot'); st.leaf.visible = false; }
const FLIP = 0.085;
function stepCell(st, dt) {
  if (!st.queue.length) return;
  if (st.delay > 0) { st.delay -= dt; return; }
  if (st.t === 0) {
    const nx = st.queue[0];
    setUV(st.top.geometry, nx, 'top'); setUV(st.front.geometry, st.cur, 'top'); setUV(st.back.geometry, nx, 'bot', true);
    st.leaf.visible = true; st.leaf.rotation.x = 0;
  }
  st.t += dt / (st.fast ? 0.05 : FLIP);
  const p = Math.min(1, st.t);
  st.leaf.rotation.x = -Math.PI * p * p; // cade accelerat, sub greutatea ei
  if (p >= 1) { st.cur = st.queue.shift(); setUV(st.bot.geometry, st.cur, 'bot'); st.leaf.visible = false; st.t = 0; sfx.flap(); if (!st.queue.length) st.fast = false; }
}
function setRow(r, text, base = 0) {
  const s = pad(String(text).toUpperCase(), COLS);
  for (const { st, c } of rowCells[r]) {
    const ch = CH.includes(s[c]) ? s[c] : ' ';
    if (st.target === ch) continue;
    st.target = ch; plan(st, base + c * 0.022);
  }
}
const restoreRow = r => setRow(r, ROWS[r].text);

const floor = new Reflector(new THREE.PlaneGeometry(420, 420), { textureWidth: innerWidth * (small ? 0.4 : 0.55), textureHeight: innerHeight * (small ? 0.4 : 0.55), color: 0x2b3137, clipBias: 0.003 });
floor.rotation.x = -Math.PI / 2; floor.position.set(0, FLOOR_Y, -40); scene.add(floor);
const floorVeil = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false }));
floorVeil.rotation.x = -Math.PI / 2; floorVeil.position.set(0, FLOOR_Y + 0.02, -40); scene.add(floorVeil);
const coneTex = canvasTex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,240,215,.0)'); g.addColorStop(0.15, 'rgba(255,240,215,.06)'); g.addColorStop(1, 'rgba(255,240,215,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const hallLights = []; // spoturile panoului: se sting partial cand trece trenul sau camionul
for (const x of [-W / 3, 0, W / 3]) {
  const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, 14, 32, 1, true), new THREE.MeshBasicMaterial({ map: coneTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  cone.position.set(x, 6.5 - BOARD_Y, 3.2); board.add(cone);
  const s = new THREE.SpotLight(0xfff0d8, 220, 40, 0.42, 0.7, 1.5); s.position.set(x, 12 - BOARD_Y, 4.5); s.target.position.set(x, -BOARD_Y, 0); board.add(s, s.target);
  hallLights.push({ s, cone });
}
const HALL_X = small ? 12 : 15.5, colZ = [];
for (let z = 16; z >= -40; z -= 9) colZ.push(z);
const colMat = new THREE.MeshStandardMaterial({ color: 0x2a2f34, metalness: 0.7, roughness: 0.4 });
const cols = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, 22, 0.7), colMat, colZ.length * 2);
const stripMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.9, 1.7) });
const strips = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.06, 5.5), stripMat, colZ.length * 2);
const m4 = new THREE.Matrix4(); let ci = 0;
for (const z of colZ) for (const s of [-1, 1]) { m4.makeTranslation(s * HALL_X, FLOOR_Y + 11, z); cols.setMatrixAt(ci, m4); m4.makeTranslation(s * 6, FLOOR_Y + 19, z - 4.5); strips.setMatrixAt(ci, m4); ci++; }
scene.add(cols, strips);
const mkDust = (n, sx, y0, sy, z0, sz, color, size) => {
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * sx; p[i * 3 + 1] = y0 + Math.random() * sy; p[i * 3 + 2] = z0 + Math.random() * sz; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const d = new THREE.Points(g, new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.55, depthWrite: false })); scene.add(d); return d;
};
const dustNear = mkDust(small ? 500 : 900, 30, FLOOR_Y + 1, 16, -6, 24, 0xfff3e0, 0.03);
const dustFar = mkDust(small ? 600 : 1300, 90, FLOOR_Y + 1, 16, -85, 60, 0xbfd3e6, 0.045);
scene.add(new THREE.HemisphereLight(0x8fa6bf, BG, 0.3));

const map = new THREE.Group(); map.position.set(0, FLOOR_Y + 3.4, -60); scene.add(map);
const HEX = { info: 0x2f7dff, math: 0xff4a3d, astro: 0xffb400, ai: 0x12d48a, astron: 0xa77bff };
const res = displayed(competitions).filter(a => /^\d{4}/.test(a.date));
const YL = lastYear(), Y0 = firstYear(), Y1 = YL + 1.2, XS = small ? 2.6 : 1, X0 = -26 * XS;
const PITCH = small ? 1.6 : 1.4, EMPTYW = small ? 0.9 : 0.4, MGAP = 0.3;
const NM = (YL - Y0 + 1) * 12 + 12;
const mIdx = d => (+d.slice(0, 4) - Y0) * 12 + (d.length >= 7 ? +d.slice(5, 7) - 1 : 6);
const MCNT = new Map();   // "linie|luna" -> rezultate
for (const a of res) { const key = lineOf(a) + '|' + mIdx(a.date); (MCNT.get(key) || MCNT.set(key, []).get(key)).push(a); }
const MMAX = new Array(NM).fill(0); for (const [key, v] of MCNT) { const i = +key.split('|')[1]; MMAX[i] = Math.max(MMAX[i], v.length); }
const MS = [0]; for (let i = 0; i < NM; i++) MS.push(MS[i] + (MMAX[i] ? MMAX[i] * PITCH + MGAP : EMPTYW));
const X1 = X0 + MS[NM];
const XR = new Map();   // pozitia fiecarui rezultat pe axa
for (const [key, v] of MCNT) { const i = +key.split('|')[1], c = X0 + MS[i] + (MS[i + 1] - MS[i]) / 2; v.sort((p, q) => p.date.localeCompare(q.date)); v.forEach((a, j) => XR.set(a, c + (j - (v.length - 1) / 2) * PITCH)); }
const xR = a => XR.get(a);
const xYear = y => X0 + MS[Math.min(NM, Math.max(0, (y - Y0) * 12))];
const yearAt = x => { const f = x - X0; let i = 0; while (i < NM - 1 && MS[i + 1] <= f) i++; return Y0 + Math.floor(i / 12); };
const XE = xYear(YL + 1);
const order = ['math', 'info', 'ai', 'astro', 'astron'];
const PARENT = { info: 'math', ai: 'info', astron: 'astro' };
const MERGE = { astron: 'astro' };
const xb = {}; for (const k of order) { const xs = res.filter(a => lineOf(a) === k).map(xR); xb[k] = PARENT[k] && xs.length ? Math.max(X0, Math.min(...xs) - 1.5 * XS) : X0; }
const ROW = small ? [3.2, 1.8, 0.4, -1.0, -2.4] : [3.6, 1.8, 0, -1.8, -3.6];   // randurile: sus -> jos, in ordinea din order
const ZL = small ? [0, 0, 0, 0, 0] : [0, -1.2, 1.2, -1.2, 1.2];                 // pe desktop liniile stau la adancimi usor diferite (paralaxa dupa mouse)
const lane = Object.fromEntries(order.map((k, i) => [k, [ROW[i], ZL[i]]]));
const RR = 0.14, RM = 1 / (1 - RR);
const ramp = t => t <= 0 ? 0 : t >= 1 ? 1 : t < RR ? RM * t * t / (2 * RR) : t <= 1 - RR ? RM * (RR / 2 + t - RR) : 1 - RM * (1 - t) * (1 - t) / (2 * RR);
const P0 = {}, RL = {};   // P0 = unde pleaca ramura (pe parinte), RL = lungimea rampei pe axa x
const xe = {}, EL = {};   // xe = unde incepe rampa de intoarcere in linia-mama, EL = lungimea ei
const posOn = (k, x) => {
  const own = new THREE.Vector3(x, lane[k][0], lane[k][1]), pr = PARENT[k]; if (!pr) return own;
  if (MERGE[k] && x > xe[k]) { const m = MERGE[k], e2 = ramp((x - xe[k]) / EL[k]); return new THREE.Vector3(x, own.y + (lane[m][0] - own.y) * e2, own.z + (lane[m][1] - own.z) * e2); }
  const t = (x - xb[k]) / RL[k]; if (t >= 1) return own; const p = P0[k]; const e = ramp(t);
  return new THREE.Vector3(x, p.y + (own.y - p.y) * e, p.z + (own.z - p.z) * e);
};
for (const k of order) if (PARENT[k]) { P0[k] = posOn(PARENT[k], xb[k]); RL[k] = Math.max(1, Math.abs(P0[k].y - lane[k][0]) * RM); }
for (const k of order) if (MERGE[k]) { const xs = res.filter(a => lineOf(a) === k).map(xR); EL[k] = Math.max(1, Math.abs(lane[k][0] - lane[MERGE[k]][0]) * RM); xe[k] = Math.min(Math.max(...xs) + 1.5 * XS, XE - EL[k]); }
const xEnd = k => MERGE[k] ? xe[k] + EL[k] : XE;
const lines = {};
const VOX = 0.5, voxGeo = new THREE.BoxGeometry(0.44, 0.44, 0.44);
const junctions = [];
for (const k of order) {
  if (PARENT[k]) { const j = new THREE.Mesh(new THREE.TorusGeometry(small ? 0.42 : 0.34, 0.08, 10, 36), new THREE.MeshBasicMaterial({ color: 0xf2f5f7 })); j.position.copy(P0[k]); j.scale.setScalar(0.0001); map.add(j); junctions.push({ j, x: xb[k] }); }   // cercul de corespondenta
  if (MERGE[k]) { const jm = new THREE.Mesh(new THREE.TorusGeometry(small ? 0.42 : 0.34, 0.08, 10, 36), new THREE.MeshBasicMaterial({ color: 0xf2f5f7 })); jm.position.copy(posOn(MERGE[k], xEnd(k))); jm.scale.setScalar(0.0001); map.add(jm); junctions.push({ j: jm, x: xEnd(k) }); }   // cerc de corespondenta si la reunire
  const pts = []; for (let x = xb[k]; x < xEnd(k); x += 0.5) pts.push(posOn(k, x)); pts.push(posOn(k, xEnd(k)));
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(120, Math.round(600 * XS * (xEnd(k) - xb[k]) / (XE - X0))), small ? 0.11 : 0.075, 10, false);
  const mat = new THREE.MeshStandardMaterial({ color: HEX[k], emissive: HEX[k], emissiveIntensity: 1.25, roughness: 0.3 });
  const tube = new THREE.Mesh(geo, mat); geo.setDrawRange(0, 0); map.add(tube);
  const vs = [], seen = new Set();
  for (let x = xb[k]; x <= xEnd(k); x += 0.25) { const p = posOn(k, x); const q = [p.x, p.y, p.z].map(v => Math.round(v / VOX) * VOX); const key = q.join(); if (!seen.has(key)) { seen.add(key); vs.push(q); } }
  const vox = new THREE.InstancedMesh(voxGeo, mat, vs.length);
  vs.forEach((q, i) => { m4.makeTranslation(q[0], q[1], q[2]); vox.setMatrixAt(i, m4); });
  vox.count = 0; vox.visible = false; map.add(vox);
  lines[k] = { tube, count: geo.index.count, vox, vx: vs.map(q => q[0]) };
}
const METAL = {
  gold:   new THREE.MeshPhysicalMaterial({ color: 0xe3ae1c, metalness: 1, roughness: 0.3, clearcoat: 0.6 }),
  silver: new THREE.MeshPhysicalMaterial({ color: 0xd6dde3, metalness: 1, roughness: 0.28, clearcoat: 0.6 }),
  bronze: new THREE.MeshPhysicalMaterial({ color: 0xc07a3f, metalness: 1, roughness: 0.28, clearcoat: 0.4 }),
  plat:   new THREE.MeshPhysicalMaterial({ color: 0xeef3f7, metalness: 1, roughness: 0.08, clearcoat: 1, iridescence: 0.9, iridescenceIOR: 1.6 }),
};
for (const m of Object.values(METAL)) m.envMapIntensity = 2.4;
const discGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.1, 64), rimGeo = new THREE.TorusGeometry(0.56, 0.06, 12, 64), ringGeo = new THREE.TorusGeometry(0.13, 0.035, 10, 32);
const cubeGeo = new THREE.BoxGeometry(0.9, 0.9, 0.9), smallCube = new THREE.BoxGeometry(0.3, 0.3, 0.3);
const ringMat = new THREE.MeshStandardMaterial({ color: 0xf2f5f7, roughness: 0.35, metalness: 0.2 });
const stations = [], pickables = [];
const iconCache = {}, ISC = small ? 1.6 : 1.4;   // marimea iconitei pe harta
const iconTex = f => iconCache[f] ||= (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const im = new Image(); im.onload = () => { c.getContext('2d').drawImage(im, 0, 0, 256, 256); tex.needsUpdate = true; }; im.src = iconSrc(f); return tex;
})();
const MK_RANK = ['medalie-platina', 'medalie-aur', 'medalie-argint', 'medalie-bronz', 'premiul-1', 'premiul-2', 'premiul-3', 'premiu-special', 'mentiune'];
const rankOf = a => { const i = MK_RANK.indexOf(iconOf(a.result)); return i < 0 ? 99 : i; };
const groups = new Map();
for (const a of res) { const k0 = lineOf(a), key = groups.size + '|' + a.id; if (!groups.has(key)) groups.set(key, { k: k0, items: [] }); groups.get(key).items.push(a); }
const badgeCache = {};
const badgeTex = n => badgeCache[n] ||= (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#0d1114'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.strokeStyle = '#f2f5f7'; x.lineWidth = 6; x.stroke();
  x.fillStyle = '#fff'; x.font = '800 58px Overpass, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('+' + n, 64, 68);
  const t2 = new THREE.CanvasTexture(c); t2.colorSpace = THREE.SRGBColorSpace; document.fonts.load('800 58px Overpass').then(() => { x.clearRect(0, 0, 128, 128); x.fillStyle = '#0d1114'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.strokeStyle = '#f2f5f7'; x.lineWidth = 6; x.stroke(); x.fillStyle = '#fff'; x.fillText('+' + n, 64, 68); t2.needsUpdate = true; }); return t2;
})();
const lastAt = {}, side = {};
for (const { k, items } of [...groups.values()].sort((u, v) => xR(u.items[0]) - xR(v.items[0]))) {
  items.sort((p, q) => rankOf(p) - rankOf(q));
  const a = items[0], mk = medalOf(a.result), ic = iconOf(a.result), x = xR(a);
  const p = posOn(k, x);
    const g = new THREE.Group(); g.position.copy(p);
  const round = new THREE.Group(), blocky = new THREE.Group(); blocky.visible = false; g.add(round, blocky);
  const addIcon = () => {
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.64, 0.7, 48), new THREE.MeshBasicMaterial({ color: HEX[k], transparent: true, opacity: 0.55, depthTest: false })); halo.renderOrder = 20; halo.position.z = -0.06; round.add(halo);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex(ic), transparent: true, depthWrite: false, depthTest: false, fog: false }));
    sp.renderOrder = 21; sp.scale.set(ISC, ISC, 1); sp.center.set(0.5, ic.startsWith('medalie') ? 0.4 : ic.startsWith('premiul') ? 0.62 : 0.5); sp.position.z = 0.05; round.add(sp);
  };
  if (mk) {
    const disc = new THREE.Mesh(discGeo, METAL[mk]); disc.rotation.x = Math.PI / 2; round.add(disc);
    const rim = new THREE.Mesh(rimGeo, METAL[mk]); round.add(rim);
    disc.visible = rim.visible = false; addIcon();
    const cube = new THREE.Mesh(cubeGeo, METAL[mk]); blocky.add(cube);
    for (const m of [disc, rim, cube]) { m.userData.group = g; pickables.push(m); }
  } else if (ic) {   // premiu / mentiune / premiu special: iconita + tinta invizibila pentru atingere
    addIcon();
    const hit = new THREE.Mesh(new THREE.CircleGeometry(0.75, 20), new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })); round.add(hit);
    blocky.add(new THREE.Mesh(smallCube, new THREE.MeshBasicMaterial({ color: HEX[k] })));
    hit.userData.group = g; pickables.push(hit);
  } else {
    round.add(new THREE.Mesh(ringGeo, ringMat));
    round.add(new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), new THREE.MeshBasicMaterial({ color: HEX[k] })));
    blocky.add(new THREE.Mesh(smallCube, new THREE.MeshBasicMaterial({ color: HEX[k] })));
  }
  if (items.length > 1) { const bd = new THREE.Sprite(new THREE.SpriteMaterial({ map: badgeTex(items.length - 1), transparent: true, depthWrite: false, depthTest: false, fog: false })); bd.scale.set(0.62, 0.62, 1); bd.position.set(0.55, 0.5, 0.08); round.add(bd); }
  g.userData = { a, mk, items };
  g.scale.setScalar(0.0001); map.add(g); stations.push({ g, x, medal: items.some(r => medalOf(r.result)), iconic: !!ic, shown: false, round, blocky, items });
}
document.getElementById('medals').textContent = res.filter(r => medalOf(r.result)).length;
{ const ny = YL - Y0 + 1, w = T(['Opt', 'Nouă', 'Zece', 'Unsprezece', 'Doisprezece'], ['Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'])[ny - 8] || String(ny);
  const h = document.getElementById('yrs-h'); h.removeAttribute('data-en');   // altfel applyDom ar pune la loc textul fix
  h.innerHTML = T(`${w} ani,<br>patru linii.`, `${w} years,<br>four lines.`); }
const tails = order.map(k => {
  const N = 9, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshStandardMaterial({ color: HEX[k], emissive: HEX[k], emissiveIntensity: 0.9, transparent: true, opacity: 0.7 }), N);
  for (let i = 0; i < N; i++) { const p = posOn(k, XE + 0.45 + i * 0.42), sc = 1 - i / N * 0.75; m4.makeScale(sc, sc, sc).setPosition(p); dots.setMatrixAt(i, m4); }
  dots.count = 0; dots.visible = !MERGE[k]; map.add(dots); return dots;
});
let nowM = null;
const yearBands = [], ylabels = document.createElement('div'); ylabels.className = 'ylabels'; ylabels.setAttribute('aria-hidden', 'true'); document.querySelector('.scrolly .hero').append(ylabels);
const pa = new THREE.Vector3(), pb = new THREE.Vector3();
{
  const BH = 13.5, BY = -1.4, BZ = 0.85;   // BZ = adancimea medie a celor 4 linii: aliniere cu anii cand camera se muta   // inaltimea benzii, centrul ei (fata de grupul hartii) si adancimea (in spatele liniilor)
  const gc = document.createElement('canvas'); gc.width = 4; gc.height = 128; { const x = gc.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.28, 'rgba(255,255,255,1)'); g.addColorStop(0.72, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 4, 128); }
  const fadeTex = new THREE.CanvasTexture(gc);
  const mkLabel = txt => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 96; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const draw = () => { const x = c.getContext('2d'); x.clearRect(0, 0, 256, 96); x.fillStyle = 'rgba(244,246,245,.85)'; x.font = '800 64px Overpass, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 128, 50); tex.needsUpdate = true; };
    draw(); document.fonts.load('800 64px Overpass').then(draw);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, opacity: 0 })); sp.scale.set(3.2, 1.2, 1); return sp;
  };
  for (let y = Y0; y <= YL + 1; y++) {
    const x0 = xYear(y), x1 = xYear(y + 1), w = x1 - x0;
    const band = new THREE.Mesh(new THREE.PlaneGeometry(w, BH), new THREE.MeshBasicMaterial({ color: 0xcfe0ee, map: fadeTex, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    band.position.set(x0 + w / 2, BY, BZ);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(0.07, BH), new THREE.MeshBasicMaterial({ color: 0xe9f1f7, map: fadeTex, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    wall.position.set(x0, BY, BZ + 0.01);
    const el = document.createElement('span'); el.textContent = String(y); ylabels.append(el);
    map.add(band, wall);
    yearBands.push({ x0, band, wall, el, p0: new THREE.Vector3(x0, BY, BZ).add(map.position), p1: new THREE.Vector3(x1, BY, BZ).add(map.position), pb: new THREE.Vector3(x0 + w / 2, small ? -2.7 : BY - BH / 2 + 1.6, BZ).add(map.position), odd: (y - Y0) % 2 === 1, fut: y > YL });
  }
  { const d = new Date(), i = (d.getFullYear() - Y0) * 12 + d.getMonth();
    if (i >= 0 && i < NM) {
      const xn = X0 + MS[i] + (MS[i + 1] - MS[i]) * (d.getDate() - 0.5) / new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.09, BH), new THREE.MeshBasicMaterial({ color: 0xf2a900, map: fadeTex, transparent: true, opacity: 0, depthWrite: false, fog: false }));
      line.position.set(xn, BY, BZ + 0.02); map.add(line);
      const el = document.createElement('span'); el.className = 'now'; el.textContent = T('Acum · ', 'Now · ') + d.toLocaleDateString(LANG === 'ro' ? 'ro-RO' : 'en-GB', { month: 'short', year: 'numeric' }).replace('.', ''); ylabels.append(el);
      nowM = { x: xn, line, el, top: new THREE.Vector3(xn, BY - BH / 2 + 2.9, BZ).add(map.position) };
    } }
}
const key = new THREE.DirectionalLight(0xdfe9ff, 3.2); key.position.set(-8, 14, -50); key.target = map; scene.add(key);
const rimL = new THREE.PointLight(0xffc27a, 30, 60, 1.6); rimL.position.set(14, map.position.y + 4, -52); scene.add(rimL);
document.querySelector('.legend').innerHTML = order.map(k => `<span><i style="background:#${HEX[k].toString(16).padStart(6, '0')}"></i>${LINES[k][LANG]}</span>`).join('');

const sfx = (() => {
  let ctx = null, last = 0;
  const bufs = {};
  const noise = (sec, brown) => {
    const id = sec + (brown ? 'b' : 'w'); if (bufs[id]) return bufs[id];
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * sec), ctx.sampleRate), d = b.getChannelData(0); let v = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { v = (v + 0.02 * w) / 1.02; d[i] = v * 3.5; } else d[i] = w; }
    return (bufs[id] = b);
  };
  const ok = () => { if (!sound.ready) return false; if (ctx !== sound.ctx) { ctx = sound.ctx; for (const k in bufs) delete bufs[k]; } return true; };
  const env = (g, t, peak, a, hold, r) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + r); };
  const tone = (f, t, dur, type = 'sine', vol = 0.12, lp = 0) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; let n = o;
    if (lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); n = fl; }
    n.connect(g).connect(ctx.destination); env(g, t, vol, 0.015, dur * 0.6, dur * 0.4); o.start(t); o.stop(t + dur + 0.05);
  };
  return {
    flap() { // clic scurt de clapeta; limitat, ca o cascada sa nu sune ca un zgomot alb
      if (!ok() || ctx.currentTime - last < 0.02) return; last = ctx.currentTime;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise(0.04);
      f.type = 'bandpass'; f.frequency.value = 2200 + Math.random() * 1400; f.Q.value = 1.4;
      s.connect(f).connect(g).connect(ctx.destination); env(g, ctx.currentTime, 0.08, 0.002, 0.004, 0.025); s.start();
    },
    found() { if (!ok()) return; const t = ctx.currentTime; tone(784, t, 0.16, 'triangle', 0.1); tone(1175, t + 0.12, 0.28, 'triangle', 0.1); },
    chime() { if (!ok()) return; const t = ctx.currentTime; [[659, 0], [523, 0.32], [392, 0.64]].forEach(([f, d]) => tone(f, t + d, 0.55, 'sine', 0.13)); },
    audio() { return ok() ? ctx : null; }, // pentru sunetele trenului si ale camionului (vehicles.js)
    block() { if (!ok()) return; const t = ctx.currentTime; tone(330, t, 0.08, 'square', 0.06); tone(660, t + 0.08, 0.12, 'square', 0.06); },
  };
})();

const dist = small ? 36 : 17.5; // pe telefon camera sta mai departe, ca panoul sa incapa pe latime
const cam0 = { x: -W * 0.55, y: -1.2, z: 9, tx: -W * 0.14, ty: BOARD_Y, tz: 0 };
const cam = { x: 0, y: 0.6, z: dist, tx: 0, ty: BOARD_Y, tz: 0 };
let started = false;
function startFlips(instant) { started = true; for (const { st, r, c } of cells) { if (instant) settle(st); else plan(st, 0.15 + r * 0.22 + c * 0.028 + Math.random() * 0.08); } }
const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
tl.addLabel('board', 0)
  .to(cam0, { x: 0, y: 0.6, z: dist, tx: 0, duration: 5.2, ease: 'power3.inOut' }, 'board')
  .call(() => startFlips(false), null, 0.4)
  .addLabel('done', 4.6)
  .from('.scrolly .c1 p', { opacity: 0, y: 12, duration: 0.7 }, 'done+=0.2')
  .to('.scrolly .hint', { opacity: 1, duration: 0.5 }, 'done+=0.6');
tl.eventCallback('onComplete', () => { for (const { st } of cells) if (st.queue.length && !st.fast) settle(st); });
const hs = location.hash.match(/^#s=([\d.]+)/);  // #s=0.5 = cadrul de la jumatatea derularii (pentru capturi)
if (jumpToEnd || hs) { tl.progress(1); startFlips(true); }
else ScrollTrigger.create({ trigger: '.scrolly', start: 'top 55%', once: true, onEnter: () => { if (scrollY > document.querySelector('.scrolly').offsetTop + innerHeight) { tl.progress(1); startFlips(true); } else tl.play(); } });
export function settleArrival() { if (tl.progress() < 1) { tl.progress(1); startFlips(true); } }
export const ROW_TEXT = r => ROWS[r].text;
const pv = new THREE.Vector3(), pcam = camera.clone();
export const passCtl = { lock: 1 };   // 1 = pass.js tine parallaxul oprit cat dureaza trecerea
let parW = 0;
export function boardRect() {
  pcam.fov = camera.fov; pcam.aspect = camera.aspect; pcam.updateProjectionMatrix();
  pcam.position.set(cam.x, cam.y, cam.z); pcam.lookAt(cam.tx, cam.ty, cam.tz); pcam.updateMatrixWorld();
  const rc = canvas.getBoundingClientRect();
  const P = (x, y) => { pv.set(x, y + BOARD_Y, 0); pv.project(pcam); return [rc.left + (pv.x + 1) / 2 * rc.width, rc.top + (1 - pv.y) / 2 * rc.height]; };
  const [ax, ay] = P(-W / 2, H / 2), [bx, by] = P(W / 2, -H / 2);
  return { x0: ax, x1: bx, y0: ay, y1: by, cx: (ax + bx) / 2, cy: (ay + by) / 2, w: bx - ax, h: by - ay };
}
export function rowRect(r) {
  pcam.fov = camera.fov; pcam.aspect = camera.aspect; pcam.updateProjectionMatrix();
  pcam.position.set(cam0.x, cam0.y, cam0.z); pcam.lookAt(cam0.tx, cam0.ty, cam0.tz); pcam.updateMatrixWorld();
  board.position.set(0, bd.y, bd.z); board.updateMatrixWorld();
  const rc = canvas.getBoundingClientRect();
  const P = o => { o.st.top.parent.getWorldPosition(pv); pv.project(pcam); return [rc.left + (pv.x + 1) / 2 * rc.width, rc.top + (1 - pv.y) / 2 * rc.height]; };
  const [ax, ay] = P(rowCells[r][0]), [bx, by] = P(rowCells[r][COLS - 1]), cw = (bx - ax) / (COLS - 1);
  return { x0: ax - cw / 2, x1: bx + cw / 2, y: (ay + by) / 2, h: cw * CHh / (CW + GAP) };
}
const mt = location.hash.match(/^#t=([\d.]+)/);
if (mt) { startFlips(false); let left = parseFloat(mt[1]) - 0.4; while (left > 0) { for (const { st } of cells) stepCell(st, 1 / 60); left -= 1 / 60; } }

const prog = { p: 0, g: 0 };
const WAX = X1 - X0, far = small ? { x: 2, z: -46 } : { x: 4 + (X0 + X1) / 2, z: -60 + 31 * Math.min(1.5, Math.max(1, WAX / 52)) };   // desktop: camera se departeaza (cel mult 1,5x), restul se parcurge cu mouse-ul
const VIS = 52 * Math.min(1.5, Math.max(1, WAX / 52));   // latimea vizibila pe desktop   // telefon: z -14 -> -46 = medalii ~3x mai mari (plan telefon, 2026-12-05)
const MAP_LOOK = small ? 3.3 : 0.4;
const tl2 = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } });
tl2.to(bd, { y: BOARD_Y + 10.5, z: -10, duration: 3, ease: 'power1.inOut' }, 0)                      // panoul urca si se departeaza
  .to(cam, { y: 0.3, z: 0, duration: 3, ease: 'power1.in' }, 0)                                       // camera inainteaza tarziu, ca sa nu se lipeasca de panou
  .to(cam, { ty: 8, tz: -10, duration: 3, ease: 'sine.inOut' }, 0)                                    // privirea urmareste panoul pana trece pe sub el
  .to(cam, { x: -9, y: 2.2, z: -24, tx: -16, ty: map.position.y - 0.5, tz: -60, duration: 1.6 }, 3)  // coboara privirea spre apa: harta
  .to(cam, { x: far.x, y: map.position.y + 3.4, z: far.z, tx: small ? 3 : 3 + (X0 + X1) / 2, ty: map.position.y + MAP_LOOK, tz: -60, duration: 4.4 }, 4.6)
  .to(prog, { p: 1, duration: 5.4, ease: 'none' }, 3.4)
  .to(prog, { g: 1, duration: 1, ease: 'power2.out' }, 8.8)
  .to('.scrolly .c1', { opacity: 0, y: -40, duration: 0.8, ease: 'power1.in' }, 0)
  .to(['.c2', '.year', '.legend', '.scrim'], { opacity: 1, duration: 0.8 }, 3.6)
  .from('.c2 h2', { y: 40, duration: 1 }, 3.6)
  .to({}, { duration: 0.2 }, 9.8);
if (!reduce) tl2.fromTo('.c2', { '--wipe': 0 }, { '--wipe': 1, duration: 2.4, ease: 'none', immediateRender: false }, 5);
if (hs) tl2.progress(parseFloat(hs[1]));
else ScrollTrigger.create({
  trigger: '.scrolly', endTrigger: '.ride-end', start: 'top top', end: 'bottom bottom',
  ...(reduce ? { onUpdate: s => tl2.progress(s.progress < 0.5 ? 0 : 1) } : { animation: tl2, scrub: 1 }),
});

const EGGS = [
  { id: 'flap',   name: T('Clapeta', 'Flip a flap'),       hint: T('Dă clic pe orice literă de pe panou.', 'Click any letter on the board.') },
  { id: 'type',   name: T('Scrii pe panou', 'Board writer'),      hint: T('Scrie ceva la tastatură.', 'Type something on your keyboard.'), btn: T('Scrie', 'Write'), run: () => toHall(() => kbd.focus()) },
  { id: 'medal',  name: T('Medalia', 'Medal in hand'),     hint: T('Derulează până la hartă și dă clic pe o medalie.', 'Scroll down to the map and click a medal.') },
  { id: 'train',  name: 'Mind the gap',      hint: T('Scrie „mind the gap” sau un cod celebru din jocuri.', 'Type “mind the gap”, or a famous cheat code.'), btn: T('Pornește', 'Run'), run: () => train() },
  { id: 'truck',  name: 'Honk honk',         hint: T('Șoferii de camion știu: apasă H.', 'Truck drivers know: press H.'), btn: T('Pornește', 'Run'), run: () => truck() },
  { id: 'blocks', name: 'Block mode',        hint: T('Apasă B și totul se face din cuburi.', 'Press B to build everything out of blocks.'), btn: T('Pornește', 'Run'), run: () => blocks() },
  { id: 'logo',   name: T('Linie fără capăt', 'Line forever'),      hint: T('Dă clic de cinci ori, repede, pe logo-ul „I”.', 'Click the “I” logo five times, fast.') },
  { id: 'idle',   name: T('Vânătorul de punct și virgulă', 'Semicolon hunter'),  hint: T('Lasă panoul în pace 30 de secunde.', 'Leave the board alone for 30 seconds.') },
  { id: 'leet',   name: '1337',              hint: T('Revino la ora 13:37.', 'Come back at 13:37.') },
  { id: 'dev',    name: T('Modul programator', 'Developer mode'),    hint: T('Programatori: deschideți consola (F12).', 'Developers: open the console (F12).') },
];
let got = new Set();
try { localStorage.removeItem('ioan-eggs'); } catch {}   // curăță cheia salvată de versiunile vechi
const eggBtn = document.querySelector('.egg-btn'), eggP = document.getElementById('eggp'), eggL = document.getElementById('eggl'), toastEl = document.querySelector('.toast');
const kbd = document.getElementById('kbd');
function renderEggs() {
  document.getElementById('eggn').textContent = `${got.size}/10`;
  eggL.innerHTML = EGGS.map((e, i) => got.has(e.id)
    ? `<li class="got">${e.name} ✓</li>`
    : `<li>${e.hint}${e.btn ? ` <button type="button" data-i="${i}">${e.btn}</button>` : ''}</li>`).join('');
}
eggL.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) EGGS[+b.dataset.i].run(); });
function find(id) {
  if (got.has(id)) return;
  got.add(id);
  renderEggs(); sfx.found();
  const e = EGGS.find(x => x.id === id);
  toast(got.size === 10 ? T(`Le-ai găsit pe toate 10. Ultimul: ${e.name}.`, `All 10 found. ${e.name} was the last one.`) : T(`Găsit: ${e.name}. ${got.size} din 10.`, `Found: ${e.name}. ${got.size} of 10.`));
  gsap.fromTo(eggBtn, { scale: 1 }, { scale: 1.08, duration: 0.15, yoyo: true, repeat: 1, ease: 'power2.out' });
}
function toast(msg) {
  toastEl.textContent = msg; gsap.killTweensOf(toastEl);
  gsap.timeline().fromTo(toastEl, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' }).to(toastEl, { opacity: 0, duration: 0.4, delay: 2.6 });
}
renderEggs();
const openP = v => { eggP.hidden = !v; eggBtn.setAttribute('aria-expanded', v); if (v) gsap.fromTo(eggP, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.18, ease: 'power2.out' }); };
eggBtn.addEventListener('click', () => openP(eggP.hidden));
const cornerBox = eggBtn.parentElement;
if (matchMedia('(hover: hover)').matches) { cornerBox.addEventListener('mouseenter', () => openP(true)); cornerBox.addEventListener('mouseleave', () => openP(false)); }
addEventListener('keydown', e => { if (e.key === 'Escape' && !eggP.hidden) { openP(false); eggBtn.focus(); } });

const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(9, 9);
const hero = document.querySelector('.scrolly .hero');
function flapAt(o) {
  const { st } = o; if (st.queue.length) return;
  st.queue = [...CH.slice(CH.indexOf(st.cur) + 1), ...CH.slice(0, CH.indexOf(st.cur) + 1)]; st.delay = 0; st.t = 0; st.fast = true;
  find('flap');
}
const dip = document.querySelector('.dip');
dip.querySelector('.x').onclick = () => dip.close();
dip.addEventListener('click', e => { if (e.target === dip) dip.close(); });
function openMedal(g, a0) {
  const a = a0 || g.userData.a, mk = medalOf(a.result); g.userData.spin = true;
  gsap.to(g.rotation, { y: g.rotation.y + Math.PI * 4, duration: 1.1, ease: 'power3.inOut', onComplete: () => { g.userData.spin = false; } });
  setTimeout(() => {
    const scan = a.thumb && !a.noscan;
    dip.querySelector('.body').innerHTML = `${scan ? `<img src="${a.thumb}" alt="Diploma: ${a.name}" width="${a.w || 800}" height="${a.h || 600}">` : ''}
      <div class="cap"><b>${pretty(a.code)} ${a.date.slice(0, 4)}${stageSuffix(a, LANG)}, ${mk ? MEDALS[mk][LANG] : resTxt(a.result).split(' · ')[0]}</b><span>${a.name}</span>${noteHTML(a.id, LANG)}${scan ? '' : `<span>${T('Diploma scanată va fi adăugată în curând.', 'The scan of this diploma will be added soon.')}</span>`}</div>`;
    dip.showModal();
  }, 650);
  find('medal');
}
hero.addEventListener('click', e => {
  if (e.target.closest('a, button')) return;
  if (touchUI && tl2.progress() > 0.45) { if (dragMoved) return; const n = nearestMedal(e.clientX, e.clientY); if (n) { setSel(n); return; } if (sel) { setSel(null); return; } }
  ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects([...flapMeshes, ...pickables], false)[0];
  if (!hit) { if (sel) setSel(null); return; }
  if (hit.object.userData.cell) flapAt(hit.object.userData.cell);
  else if (hit.object.userData.group && hit.object.userData.group.scale.x > 0.99) { const gp = hit.object.userData.group; if (gp.userData.items.length > 1) setSel(stations.find(s2 => s2.g === gp)); else openMedal(gp); }
});

let typed = '', typedTimer = 0, lastKey = 0, single = 0;
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let keys = [];
function typeChar(ch) {
  typed = (typed + ch).slice(-24);
  setRow(LAST, ' ' + typed);
  if (typed.replace(/\s/g, '').length >= 3) find('type');
  if (typed.replace(/\s/g, '').endsWith('MINDTHEGAP')) { typed = ''; train(); }
  clearTimeout(typedTimer); typedTimer = setTimeout(() => { typed = ''; restoreRow(LAST); }, 4000);
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || dip.open) return;
  if (e.target.closest && e.target.closest('input, textarea, button, a')) return;
  keys = [...keys, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-10);
  if (keys.join() === KONAMI.join()) { keys = []; train(); return; }
  if (e.key.length !== 1) return;
  const ch = e.key.toUpperCase(), now = performance.now();
  clearTimeout(single);
  if ((ch === 'H' || ch === 'B') && now - lastKey > 1200) single = setTimeout(() => { typed = ''; restoreRow(LAST); ch === 'H' ? truck() : blocks(); }, 650);
  lastKey = now;
  if (e.key === ' ' && typed) e.preventDefault(); // spatiul scrie pe panou, nu sare pagina
  if (CH.includes(ch)) typeChar(ch);
});
kbd.addEventListener('input', () => { const v = kbd.value.toUpperCase(); kbd.value = ''; for (const ch of v) if (CH.includes(ch)) typeChar(ch); });

const veh = createVehicles({ scene, camera, renderer, ticks, FLOOR_Y, small, audio: () => sfx.audio(), chime: () => sfx.chime(),
  dim: k => { for (const { s, cone } of hallLights) { s.intensity = 220 * k; cone.material.opacity = k; } key.intensity = 3.2 * Math.max(0.12, k); } });
const hallTop = () => document.querySelector('.scrolly').offsetTop;
function toHall(fn) {
  const far = Math.abs(scrollY - hallTop()) > innerHeight * 0.15;
  if (far) { scrollTo({ top: hallTop(), behavior: reduce ? 'auto' : 'smooth' }); if (tl.progress() < 1) { tl.progress(1); startFlips(true); } setTimeout(fn, reduce ? 50 : 1100); } else fn();
}
const busyMsg = () => toast(T('Un vehicul trece deja prin sală. Mai încearcă după ce pleacă.', 'A vehicle is already crossing the hall. Try again once it has left.'));
function train() { toHall(() => { if (veh.train()) find('train'); else if (veh.busy) busyMsg(); }); }
function truck() { toHall(() => { if (veh.truck()) find('truck'); else if (veh.busy) busyMsg(); }); }
tl.eventCallback('onComplete', () => { for (const { st } of cells) if (st.queue.length && !st.fast) settle(st); (window.requestIdleCallback || setTimeout)(() => veh.prepare(), { timeout: 4000 }); });
let blockOn = false; const basePR = renderer.getPixelRatio();
function blocks() {
  const first = !got.has('blocks');
  blockOn = !blockOn; sfx.block();
  if (blockOn && first) find('blocks'); else toast(blockOn ? T('Block mode pornit. Apasă B din nou ca să ieși.', 'Block mode on. Press B again to leave.') : T('Block mode oprit.', 'Block mode off.'));
  const pr = blockOn ? Math.max(0.22, basePR * 0.2) : basePR;
  renderer.setPixelRatio(pr); composer.setPixelRatio(pr); resize(); canvas.classList.toggle('blocky', blockOn);
  for (const k of order) { lines[k].tube.visible = !blockOn; lines[k].vox.visible = blockOn; }
  for (const s of stations) { s.round.visible = !blockOn; s.blocky.visible = blockOn; }
}
let logoHits = [];
document.querySelector('.logo').addEventListener('click', () => {
  const now = performance.now(); logoHits = [...logoHits.filter(t => now - t < 2500), now];
  gsap.fromTo('.logo', { rotate: 0 }, { rotate: 360, duration: 0.4, ease: 'power2.out' });
  if (logoHits.length >= 5) { logoHits = []; setRow(0, `  IOAN LINE  ${Y0} - ∞`); find('logo'); setTimeout(() => restoreRow(0), 7000); }
});
let idleT = 0, idleShown = false;
const wake = () => { idleT = 0; if (idleShown) { idleShown = false; restoreRow(LAST); } };
for (const ev of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart']) addEventListener(ev, wake, { passive: true });
const clockNow = () => { const q = new URLSearchParams(location.search).get('now'); if (q) { const [h, m] = q.split(':').map(Number); return { h, m }; } const d = new Date(); return { h: d.getHours(), m: d.getMinutes() }; };
let leetOn = false;
const checkLeet = () => { const { h, m } = clockNow(); const is = h === 13 && m === 37; if (is && !leetOn) { leetOn = true; setRow(1, pad(T('ESTE ORA 13:37', 'IT IS 13:37'), 19) + pad('1337', 7)); find('leet'); } else if (!is && leetOn) { leetOn = false; restoreRow(1); } };
(() => {
  const yrs = []; for (let y = Y0; y <= YL; y++) yrs.push(y);
  const sym = (k, y) => { const ms = res.filter(a => lineOf(a) === k && +a.date.slice(0, 4) === y); if (!ms.length) return '━━━━'; const m = ms.map(a => medalOf(a.result)); return '━' + (m.includes('plat') ? '★' : m.includes('gold') ? '◆' : m.some(Boolean) ? '◇' : '●') + '━━'; };
  const css = k => `color:#${HEX[k].toString(16).padStart(6, '0')};font:700 13px monospace`;
  console.log(`%c\n THE IOAN LINE  ${Y0} → ${YL}\n`, 'color:#f2a900;font:900 16px monospace');
  for (const k of order) console.log(`%c ${LINES[k].en.padEnd(20)} ${yrs.map(y => sym(k, y)).join('')}┄┄`, css(k));
  console.log('%c\n ★ platinum   ◆ gold   ◇ silver or bronze   ● result\n\n Hi, developer. This page is plain HTML, Three.js and GSAP, no framework.\n Type  ioan.help()  to drive the trains from here.\n', 'color:#a7b0b6;font:13px monospace');
  const api = {
    help() { console.log('%cioan.train()   a metro train crosses the hall\nioan.truck()   a truck honks\nioan.blocks()  Block mode on or off\nioan.eggs()    which easter eggs you found', 'font:13px monospace;color:#f2a900'); return 'Have fun.'; },
    train() { train(); return 'Mind the gap.'; }, truck() { truck(); return 'Honk honk.'; }, blocks() { blocks(); return blockOn ? 'Block mode on.' : 'Block mode off.'; },
    eggs() { return EGGS.map(e => `${got.has(e.id) ? '✓' : '·'} ${e.name}`).join('\n'); },
  };
  Object.defineProperty(window, 'ioan', { get() { find('dev'); return api; } });
})();
const he = location.hash.match(/egg=(\w+)/);
if (he) setTimeout(() => ({ train, truck, blocks, medal: () => { const s = stations.filter(x => x.medal && x.shown).pop(); if (s) openMedal(s.g); }, idle: () => { idleT = 31; }, logo: () => { setRow(0, `  IOAN LINE  ${Y0} - ∞`); find('logo'); } })[he[1]]?.(), 900);

const par = { x: 0, y: 0 };
const PAR_X = small ? 1.6 : 8.5, PAR_Y = small ? 0.8 : 4.6;
const PAN = small ? 0 : Math.max(15, (WAX - VIS) / 2 + 4);   // cat se deplaseaza camera lateral cand pointerul e la marginea ecranului (ca sa ajunga la capetele hartii)
const zoom = { v: 0 }, qz = gsap.quickTo(zoom, 'v', { duration: 1.1, ease: 'power3' }), ZOOM = small ? 0 : 18, dolly = new THREE.Vector3();
const qx = gsap.quickTo(par, 'x', { duration: 1.3, ease: 'power3' }), qy = gsap.quickTo(par, 'y', { duration: 1.3, ease: 'power3' });
const tip = document.querySelector('.tip');
let overHero = false;
addEventListener('pointermove', e => {
  qz(1 - clamp(Math.abs((e.clientY / innerHeight - 0.5) * 2 + 0.15) / 0.85, 0, 1)); qx((e.clientX / innerWidth - 0.5) * 2); qy((e.clientY / innerHeight - 0.5) * 2);
  const r = hero.getBoundingClientRect(); overHero = e.clientY >= r.top && e.clientY <= r.bottom && !e.target.closest('.corner, .nav, #continut');
  ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; lastMove = performance.now();
});
const copyC2 = document.querySelector('.copy.c2');
const medalText = a => resTxt(a.result);
let lastMove = 0, glimT = 0, glimpsed = false, sel = null, mapPanX = null, mapCamX = 0;   // telefon: medalia aleasa; centrul camerei (null = urmareste capul liniei)
function glimpse() {
  if (reduce) return;
  stations.filter(s => s.iconic && s.shown && s.g.scale.x > 0.99 && !s.g.userData.spin).sort((p, q) => p.x - q.x)
    .forEach((s, i) => gsap.fromTo(s.round.scale, { x: 1, y: 1, z: 1 }, { x: 1.5, y: 1.5, z: 1.5, duration: 0.3, delay: i * 0.07, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: 'auto' }));
}
const yearEl = document.querySelector('.year'), hintEl = document.querySelector('.scrolly .hint');
const look = new THREE.Vector3(), wp = new THREE.Vector3();
let hovered = null, cursor = '', leetT = 0;
ticks.add((t, dt) => {
  if (started && !mt && tl.timeScale() > 1) for (const { st } of cells) if (st.queue.length > 3 && !st.fast) settle(st);
  if (!mt) for (const { st } of cells) stepCell(st, dt);
  board.position.set(0, bd.y, bd.z);
  { const fv = clamp((tl2.progress() - 0.4) / 0.2, 0, 1); floorVeil.material.opacity = fv; floor.visible = floorVeil.visible = fv < 1; }
  cols.visible = strips.visible = !(small && tl2.progress() > 0.4);
  hintEl.style.visibility = tl2.progress() > 0.03 ? 'hidden' : '';
  const k = clamp(tl2.progress() * 30, 0, 1), m = 1 - tl2.progress() * 0.4;
  const rev = clamp((tl2.progress() - 0.45) / 0.15, 0, 1);
  if (tl2.progress() < 0.4) { mapPanX = null; if (sel) setSel(null); }
  if (small) mapCamX = clamp(mapPanX ?? (X0 + prog.p * (XE - X0) - 4), X0 + 5, XE - 5);
  const HW = (WAX - VIS) / 2, follow = HW > 1 ? lerp(-(HW + 6), HW + 5, prog.p) : 0;
  const pan = small ? (mapCamX - cam.x) * rev : (PAN * par.x * (0.3 + 0.7 * zoom.v) * 0.6 + follow) * rev;
  parW += ((passCtl.lock ? 0 : 1) - parW) * 0.06;
  camera.position.set(lerp(cam0.x, cam.x, k) + par.x * parW * PAR_X * m + pan, lerp(cam0.y, cam.y, k) - par.y * parW * PAR_Y * m, lerp(cam0.z, cam.z, k));
  look.set(lerp(cam0.tx, cam.tx, k) + par.x * parW * PAR_X * 0.35 + pan, lerp(cam0.ty, cam.ty, k), lerp(cam0.tz, cam.tz, k));
  { const zk = ZOOM * zoom.v * clamp((tl2.progress() - 0.45) / 0.15, 0, 1); if (zk > 0.001) camera.position.addScaledVector(dolly.subVectors(look, camera.position).normalize(), zk); }
  camera.lookAt(look);
  if (mhint) { const re = document.querySelector('.ride-end'), over = re && re.getBoundingClientRect().bottom < innerHeight + 140; mhint.style.visibility = tl2.progress() > 0.5 && !over ? '' : 'hidden'; }
  { copyC2.style.filter = ZOOM > 0 && zoom.v > 0.02 && tl2.progress() > 0.45 ? `opacity(calc(var(--ct-t, 1) * ${(1 - 0.75 * zoom.v).toFixed(2)}))` : ''; }   // --ct-t: titlul se stinge de tot cand urca textul, si cu harta marita
  const xHead = X0 + prog.p * (XE - X0), xDraw = small && tl2.progress() > 0.45 ? XE : xHead;   // telefon: liniile apar complete cand ajungi la harta; derularea doar muta camera
  for (const kk of order) {
    const L = lines[kk], f = clamp((xDraw - xb[kk]) / (xEnd(kk) - xb[kk]), 0, 1);
    L.tube.geometry.setDrawRange(0, Math.floor(f * L.count / 6) * 6);
    if (blockOn) { let n = 0; while (n < L.vx.length && L.vx[n] <= xDraw + 0.25) n++; L.vox.count = prog.p > 0 ? n : 0; }
  }
  yearEl.textContent = String(Math.min(YL, yearAt(xHead)));   // se opreste la ultimul an din date
  for (const jn of junctions) jn.j.scale.setScalar(xDraw >= jn.x ? 1 : 0.0001);
  for (const [si, s] of stations.entries()) {
    if (!s.shown && prog.p > 0 && s.x <= xDraw) {
      s.shown = true; gsap.to(s.g.scale, { x: 1, y: 1, z: 1, duration: reduce ? 0 : 0.7, delay: small && !reduce ? si * 0.04 : 0, ease: 'back.out(2.2)' });
      if (s.iconic) gsap.fromTo(s.g.rotation, { y: Math.PI * 1.5 }, { y: 0, duration: reduce ? 0 : 1.4, ease: 'power3.out' });
    } else if (s.shown && (prog.p === 0 || s.x > xDraw)) { s.shown = false; gsap.to(s.g.scale, { x: 0.0001, y: 0.0001, z: 0.0001, duration: 0.3 }); }
  }
  for (const b of yearBands) {
    const r = clamp((xDraw - (b.fut ? XE - 2.2 : b.x0)) / 2.2, 0, 1) * (b.fut ? 0.5 : 1);   // anul urmator: mai stins
    b.band.quaternion.copy(camera.quaternion); b.wall.quaternion.copy(camera.quaternion);
    b.band.visible = !small; b.band.material.opacity = r * (b.odd ? 0.1 : 0.04); b.wall.material.opacity = r * (small ? 0.1 : 0.25);
    pa.copy(b.p0).project(camera); pb.copy(b.p1).project(camera);
    const cw = canvas.clientWidth, xl = Math.max((pa.x * 0.5 + 0.5) * cw, 24), xr = Math.min((pb.x * 0.5 + 0.5) * cw, cw - 24);
    if (small) { pa.copy(b.pb).project(camera); b.el.style.bottom = 'auto'; b.el.style.top = (0.5 - pa.y * 0.5) * canvas.clientHeight + 'px'; }
    b.el.style.opacity = r; b.el.style.visibility = xr - xl > 56 && pa.z < 1 ? '' : 'hidden'; b.el.style.left = (xl + xr) / 2 + 'px';
  }
  if (nowM) {
    const rn = clamp((xDraw - nowM.x + 1.2) / 1.5, 0, 1); nowM.line.quaternion.copy(camera.quaternion); nowM.line.material.opacity = rn * (0.32 + 0.14 * Math.sin(t * 2.2)); nowM.line.visible = !small;
    pa.copy(nowM.top).project(camera); const cw3 = canvas.clientWidth;
    nowM.el.style.opacity = rn; nowM.el.style.visibility = pa.z < 1 && pa.x > -0.96 && pa.x < 0.96 && !small ? '' : 'hidden'; nowM.el.style.left = (pa.x * 0.5 + 0.5) * cw3 + 'px'; nowM.el.style.top = (0.5 - pa.y * 0.5) * canvas.clientHeight + 'px';
  }
  if (lnames) {
    const on = tl2.progress() > 0.5 && !sel && !dip.open;
    for (const k2 of order) lnames[k2].style.visibility = on ? '' : 'hidden';
    if (on) {
      const cw2 = canvas.clientWidth, ch2 = canvas.clientHeight, cx = camera.position.x, N = 71, P = {};
      for (const k2 of order) { const a2 = P[k2] = new Float32Array(N * 2); for (let i = 0; i < N; i++) { pa.copy(posOn(k2, clamp(cx - 70 + i * 2, X0, XE))).add(map.position).project(camera); a2[i * 2] = (pa.x * 0.5 + 0.5) * cw2; a2[i * 2 + 1] = (0.5 - pa.y * 0.5) * ch2; } }
      const at = (k2, tx) => { const a2 = P[k2], i0 = Math.max(0, Math.ceil((xb[k2] + (RL[k2] || 0) + 0.5 - (cx - 70)) / 2)); const i1 = MERGE[k2] ? Math.min(N - 1, Math.floor((xe[k2] - (cx - 70)) / 2)) : N - 1;   // nu pune numele pe portiunea reunita cu linia-mama
 for (let i = i0; i < i1; i++) { const x0 = a2[i * 2], x1 = a2[i * 2 + 2]; if ((x0 <= tx && tx <= x1) || (x1 <= tx && tx <= x0)) { const f = x1 === x0 ? 0 : (tx - x0) / (x1 - x0); return { wx: cx - 70 + (i + f) * 2, y: a2[i * 2 + 1] + f * (a2[i * 2 + 3] - a2[i * 2 + 1]), sl: Math.atan2(a2[i * 2 + 3] - a2[i * 2 + 1], x1 - x0) }; } } return null; };
      const lo = small ? 0.12 : 0.07, hi = small ? 0.85 : 0.9;
      const ic2 = []; for (const st of stations) { if (!st.iconic || st.g.scale.x < 0.5) continue; st.g.getWorldPosition(pa); pa.project(camera); ic2.push([(pa.x * 0.5 + 0.5) * cw2, (0.5 - pa.y * 0.5) * ch2]); }
      const IR = small ? 42 : 30;
      const now = performance.now();
      for (const k2 of order) {
        const el = lnames[k2];
        const scr = (wx) => { pa.copy(posOn(k2, clamp(wx, X0, XE))).add(map.position).project(camera); pb.copy(posOn(k2, clamp(wx + 1, X0, XE))).add(map.position).project(camera); return { x: (pa.x * 0.5 + 0.5) * cw2, y: (0.5 - pa.y * 0.5) * ch2, sl: Math.atan2((0.5 - pb.y * 0.5) * ch2 - (0.5 - pa.y * 0.5) * ch2, (pb.x - pa.x) * 0.5 * cw2) }; };
        const bad = (m) => m.x < cw2 * lo || m.x > cw2 * hi || ic2.some(q => q[0] > m.x - IR && q[0] < m.x + (small ? 100 : 130) + IR && q[1] > m.y - 30 - IR && q[1] < m.y + 10 + IR);
        let m = el._wx === undefined ? null : scr(el._wx);
        const hard = !m || m.x < cw2 * lo - 40 || m.x > cw2 * hi + 40;
        if (!m || (now - (el._t || 0) > 4000 && bad(m)) || hard) {
          if (m && !el._out) { el._out = now; el.classList.add('gone'); }
          if (m && now - el._out < 700) { /* inca se stinge */ }
          else {
            let best = null, bs = -1;
            for (let f = lo; f <= hi + 1e-6; f += 0.03) {
              const q = at(k2, cw2 * f); if (!q) continue; let sc = 1e9;
              for (const j of order) if (j !== k2) { const o = at(j, cw2 * f); if (o) sc = Math.min(sc, Math.abs(o.y - q.y)); }
              if (bad({ x: cw2 * f, y: q.y })) sc *= 0.001;
              if (sc > bs) { bs = sc; best = q; }
            }
            if (best) { el._wx = best.wx; el._t = now; el._out = 0; m = scr(best.wx); el.classList.remove('gone'); }
          }
        }
        if (!m) { el.style.visibility = 'hidden'; continue; }
        el.style.left = m.x + 'px'; el.style.top = m.y + 'px';
        el.style.transform = `translateY(-100%) rotate(${clamp(m.sl, -0.6, 0.6)}rad) translateY(-5px)`;
      }
    }
  }
  for (const d of tails) d.count = blockOn ? 0 : Math.round(prog.g * 9);
  dustNear.position.y = Math.sin(t * 0.2) * 0.1; dustFar.rotation.y = Math.sin(t * 0.03) * 0.04;
  let g = null, flap = false;
  if (overHero) {
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(prog.p > 0.02 ? [...pickables, housing] : [housing], false)[0];
    if (hit) { if (hit.object === housing) flap = true; else if (hit.object.userData.group.scale.x > 0.99) g = hit.object.userData.group; }
  }
  if (g !== hovered) {
    hovered = g;
    if (g) { const { a, items } = g.userData; tip.innerHTML = items.length > 1 ? `<b>${fmtDate(a.date)}</b>${items.map(x => `<em>${pretty(x.code)}${stageSuffix(x, LANG)} · ${medalText(x)}</em>`).join('')}<small>${T('Clic pentru lista rezultatelor', 'Click for the list of results')}</small>` : `<b>${pretty(a.code)} ${a.date.slice(0, 4)}${stageSuffix(a, LANG)}</b>${medalText(a)}${alsoWon(a, LANG).map(x => `<em>+ ${x}</em>`).join('')}<small>${T('Clic pentru diplomă', 'Click to see the diploma')}</small>`; gsap.to(tip, { opacity: 1, duration: 0.15 }); }
    else gsap.to(tip, { opacity: 0, duration: 0.2 });
  }
  if (g) { lastMove = performance.now(); glimT = 0; }
  if (prog.p > 0.35 && !dip.open) { glimT += dt; if (glimT > (glimpsed ? 7 : 1.2) && !g && !sel && performance.now() - lastMove > 2500) { glimT = 0; glimpsed = true; glimpse(); } } else glimT = 0;
  const cur = g || flap ? 'pointer' : '';
  if (cur !== cursor) { cursor = cur; hero.style.cursor = cur; }
  for (const s of stations) if (s.iconic && s.shown && s.g.scale.x > 0.99 && !s.g.userData.spin) {
    s.g.getWorldPosition(wp);
    const target = s.g === hovered ? Math.atan2(camera.position.x - wp.x, camera.position.z - wp.z) : Math.sin(t * 0.6 + s.x) * 0.35;
    s.g.rotation.y += (target - s.g.rotation.y) * Math.min(1, dt * 6);
  }
  if (tl2.progress() < 0.15 && tl.progress() === 1 && !dip.open) { idleT += dt; if (idleT > 30 && !idleShown) { idleShown = true; setRow(LAST, T('GASIT: PUNCT SI VIRGULA ;', 'FOUND: ONE SEMICOLON ;')); find('idle'); } }
  else if (!idleShown) idleT = 0;
  leetT -= dt; if (leetT <= 0) { leetT = 5; checkLeet(); }
  veh.debugCam();
});

const touchUI = small || matchMedia('(pointer: coarse)').matches;
let card = null, mhint = null, drag = null, dragMoved = false;
const sp = new THREE.Vector3();
let lnames = null;
function nearestMedal(cx, cy, R = 36) {
  const rc = canvas.getBoundingClientRect(); let best = null, bd = R;
  for (const st of stations) {
    if (!st.iconic || !st.shown || st.g.scale.x < 0.99) continue;
    st.g.getWorldPosition(sp); sp.project(camera); if (sp.z > 1) continue;
    const d = Math.hypot(rc.left + (sp.x + 1) / 2 * rc.width - cx, rc.top + (1 - sp.y) / 2 * rc.height - cy);
    if (d < bd) { bd = d; best = st; }
  }
  return best;
}
function setSel(st) {
  if (!card) return;
  if (sel) gsap.to(sel.round.scale, { x: 1, y: 1, z: 1, duration: 0.2, overwrite: 'auto' });
  sel = st; hero.classList.toggle('has-sel', !!st);
  for (const k2 of order) lines[k2].tube.material.emissiveIntensity = !st || lineOf(st.g.userData.a) === k2 ? (st ? 2.2 : 1.25) : 0.3;   // linia medaliei alese se aprinde, celelalte se estompeaza
  if (!st) { card.hidden = true; return; }
  gsap.to(st.round.scale, { x: 1.55, y: 1.55, z: 1.55, duration: 0.3, ease: 'back.out(2)', overwrite: 'auto' });
  mapPanX = st.x;   // harta se centreaza pe medalie
  const { a, mk, items } = st.g.userData, extras = alsoWon(a, LANG);
  card.classList.toggle('list', items.length > 1);
  if (items.length > 1) {   // statie cu mai multe rezultate: lista lor, fiecare cu iconita si buton spre diploma
    card.innerHTML = `<h4>${fmtDate(a.date)} · ${LINES[lineOf(a)][LANG]}</h4>` + items.map((x, i) => { const f = iconOf(x.result); return `<div class="mr">${f ? `<img src="${iconSrc(f)}" width="44" height="44" alt="">` : '<i class="pt"></i>'}<div class="tx"><b>${pretty(x.code)}${stageSuffix(x, LANG)}</b><span class="r">${medalText(x)}</span></div><button type="button" data-i="${i}">${T('Diploma', 'Diploma')}</button></div>`; }).join('');
    card.querySelectorAll('button').forEach(bt => { bt.onclick = () => openMedal(st.g, items[+bt.dataset.i]); });
    card.hidden = false; return;
  }
  card.innerHTML = `<img src="${iconSrc(iconOf(a.result))}" width="72" height="72" alt="">
    <div class="tx"><b>${pretty(a.code)} ${a.date.slice(0, 4)}${stageSuffix(a, LANG)}</b><span class="r">${medalText(a)}</span>${extras.map(x => `<em>+ ${x}</em>`).join('')}</div>
    <button type="button">${T('Vezi diploma', 'See the diploma')}</button>`;
  card.querySelector('button').onclick = () => openMedal(st.g);
  card.hidden = false;
}
card = document.createElement('div'); card.className = 'msel'; card.hidden = true; card.setAttribute('role', 'status'); hero.append(card);   // cardul de jos: si pe desktop, pentru statiile cu mai multe rezultate
if (touchUI) {
  hero.classList.add('touch');
  mhint = document.createElement('div'); mhint.className = 'mhint'; mhint.setAttribute('aria-hidden', 'true');
  mhint.innerHTML = `<img src="medalii/medalie-aur.svg" width="28" height="28" alt=""><span>${T(`${medalTally().total} de medalii · atinge o medalie`, `${medalTally().total} medals · tap a medal`)}</span>`;
  hero.append(mhint);
  hero.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; drag = { x: e.clientX, y: e.clientY, c: mapCamX }; dragMoved = false; });
  hero.addEventListener('pointermove', e => {
    if (!drag || !small) return; const dx = e.clientX - drag.x;
    if (!dragMoved && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(e.clientY - drag.y)) dragMoved = true;
    if (dragMoved) mapPanX = drag.c - dx * (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (camera.position.z - map.position.z) * camera.aspect / canvas.clientWidth);
  });
  const endDrag = () => { drag = null; setTimeout(() => { dragMoved = false; }, 80); };
  hero.addEventListener('pointerup', endDrag); hero.addEventListener('pointercancel', endDrag);
}

lnames = {}; for (const k2 of order) { const e = document.createElement('div'); e.className = 'lname'; e.textContent = small ? { info: T('Informatică', 'Informatics'), math: T('Matematică', 'Maths'), astro: T('Științe', 'Science'), ai: T('IA', 'AI'), astron: T('Astronomie', 'Astronomy') }[k2] : LINES[k2][LANG]; e.style.setProperty('--c', '#' + HEX[k2].toString(16).padStart(6, '0')); e.style.visibility = 'hidden'; hero.append(e); lnames[k2] = e; }
if (location.hash.includes('bula')) import('./lens.js').then(m => m.initLens({
  stations, camera, canvas, hero, after, small, openMedal,
  active: () => prog.p > 0.25 && !dip.open,
  caption: g => { const { a } = g.userData; return `<b>${pretty(a.code)} ${a.date.slice(0, 4)}${stageSuffix(a, LANG)}</b>${medalText(a)}${alsoWon(a, LANG).map(x => `<em>+ ${x}</em>`).join('')}`; },
  hint: T('Ține apăsat și trage degetul peste medalii', 'Press and hold, then drag over the medals'),
  open: T('Ridică degetul pentru diplomă', 'Lift your finger to open the diploma'),
}));
