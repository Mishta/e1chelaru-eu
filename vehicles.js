import { T as tr } from './lang.js'; // tr(ro, en); T e folosit mai jos pentru tren
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasTex } from './H-common.js';
import { latestPrize, firstYear, pretty } from './A-common.js';
const LP = latestPrize(), LAST_STOP = `${pretty(LP.code)} ${LP.date.slice(0, 4)}`, SINCE = firstYear();

const PI = Math.PI;
const V2 = (x, y) => new THREE.Vector2(x, y);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const hdr = (r, g, b) => new THREE.Color(r, g, b);
const clamp = THREE.MathUtils.clamp;

function mk(parent, geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (parent) parent.add(m); return m; }
const rb = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2) * 0.98);
function tf(geo, [x = 0, y = 0, z = 0] = [], [rx = 0, ry = 0, rz = 0] = [], s = null) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  return g.applyMatrix4(new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), s ? V3(...s) : V3(1, 1, 1)));
}
const merge = list => mergeGeometries(list.map(g => (g.index ? g.toNonIndexed() : g)), false);
function rodGeo(a, b, r, seg = 8) {
  const d = b.clone().sub(a), L = d.length();
  const g = new THREE.CylinderGeometry(r, r, L, seg).toNonIndexed();
  return g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()), V3(1, 1, 1)));
}
class Helix extends THREE.Curve {
  constructor(a, b, r, turns, sag = 0) {
    super(); Object.assign(this, { a, b, r, turns, sag });
    const d = b.clone().sub(a).normalize();
    this.u = (Math.abs(d.y) > 0.9 ? V3(1, 0, 0) : V3(0, 1, 0)).cross(d).normalize(); this.w = d.clone().cross(this.u).normalize();
  }
  getPoint(t, o = new THREE.Vector3()) {
    const ang = t * this.turns * 2 * PI; o.copy(this.a).lerp(this.b, t); o.y -= this.sag * 4 * t * (1 - t);
    return o.addScaledVector(this.u, Math.cos(ang) * this.r).addScaledVector(this.w, Math.sin(ang) * this.r);
  }
}
function quadGeo(a, b, c, d) { // a jos-stanga, b jos-dreapta, c sus-dreapta, d sus-stanga (vazut din fata)
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...a.toArray(), ...b.toArray(), ...c.toArray(), ...d.toArray()], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return g;
}
function loft(pts, n, f, off = 0) {
  const m = pts.length, pos = [], uv = [], idx = [], acc = [0];
  for (let j = 1; j < m; j++) acc.push(acc[j - 1] + pts[j].distanceTo(pts[j - 1]));
  const tot = acc[m - 1] || 1;
  for (let i = 0; i <= n; i++) { const s = i / n; for (let j = 0; j < m; j++) { const p = f(s, pts[j].x, pts[j].y); pos.push(p[0], p[1], p[2]); uv.push(s, acc[j] / tot); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = (i + 1) * m + j; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  if (off) { // impinge suprafata putin in afara (benzi, geamuri, usi lipite pe caroserie)
    const p = g.attributes.position, nn = g.attributes.normal;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + nn.getX(i) * off, p.getY(i) + nn.getY(i) * off, p.getZ(i) + nn.getZ(i) * off);
  }
  return g;
}

function materials() {
  const P = o => new THREE.MeshPhysicalMaterial(o), S = o => new THREE.MeshStandardMaterial(o), B = o => new THREE.MeshBasicMaterial(o);
  const M = {
    pearl: P({ color: 0xc8cbc8, roughness: 0.34, metalness: 0.04, clearcoat: 0.4, clearcoatRoughness: 0.12, envMapIntensity: 0.42 }),
    red: P({ color: 0xc8102e, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.5 }),
    roofGrey: S({ color: 0x5d646a, roughness: 0.55, metalness: 0.35 }),
    grey: S({ color: 0x3b4147, roughness: 0.55, metalness: 0.35 }),
    dark: S({ color: 0x17191c, roughness: 0.6, metalness: 0.25 }),
    black: S({ color: 0x070808, roughness: 0.72 }),
    rubber: S({ color: 0x111213, roughness: 0.93 }),
    steel: S({ color: 0x7b8187, metalness: 1, roughness: 0.4 }),
    darkSteel: S({ color: 0x3c4146, metalness: 1, roughness: 0.32 }),
    rail: S({ color: 0x9aa1a7, metalness: 1, roughness: 0.26 }),
    copper: S({ color: 0x7a5236, metalness: 1, roughness: 0.38 }),
    porcelain: P({ color: 0x6b3a22, roughness: 0.2, clearcoat: 1 }),
    concrete: S({ color: 0x8b8a86, roughness: 0.9 }),
    chrome: S({ color: 0xf2f4f6, metalness: 1, roughness: 0.05 }),
    alu: S({ color: 0xd9dde0, metalness: 1, roughness: 0.18 }),
    carbon: S({ color: 0x1d1d1f, roughness: 0.5, metalness: 0.2 }),
    glass: P({ color: 0x0c1418, roughness: 0.04, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.42, depthWrite: false, envMapIntensity: 0.55 }),
    glassBack: P({ color: 0x0a0f13, roughness: 0.05, metalness: 0.3, clearcoat: 1, side: THREE.DoubleSide, envMapIntensity: 0.5 }),
    tinted: P({ color: 0x0c1317, roughness: 0.02, metalness: 0.25, clearcoat: 1, transparent: true, opacity: 0.72, envMapIntensity: 2.6 }),
    cabRed: P({ color: 0x8e0b16, roughness: 0.3, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.7 }),
    graphite: P({ color: 0x2a2f34, roughness: 0.35, metalness: 0.5, clearcoat: 0.7 }),
    tank: S({ color: 0xe6e9eb, metalness: 1, roughness: 0.1 }),
    headTrain: B({ color: hdr(0.35, 0.35, 0.33), transparent: true, alphaTest: 0.35 }),
    tailTrain: B({ color: hdr(0.3, 0.02, 0.02), transparent: true, alphaTest: 0.35 }),
    lamp: B({ color: hdr(0.4, 0.4, 0.38) }),
    tail: B({ color: hdr(0.35, 0.03, 0.02) }),
    amber: B({ color: hdr(0.25, 0.1, 0) }),
    marker: B({ color: hdr(1.6, 0.65, 0.05) }),
    doorLed: B({ color: hdr(0.12, 0.12, 0.12) }),
    ceiling: B({ color: hdr(1.3, 1.15, 0.92) }),
  };
  for (const m of Object.values(M)) if (m.envMapIntensity === 1) m.envMapIntensity = 1.4;
  return M;
}

const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
function dotMatrix(text, cols = 120, rows = 14, flip = false) {
  const s = document.createElement('canvas'); s.width = cols; s.height = rows; const q = s.getContext('2d');
  q.fillStyle = '#000'; q.fillRect(0, 0, cols, rows); q.fillStyle = '#fff'; q.font = `700 ${rows - 3}px Overpass`; q.textBaseline = 'middle'; q.fillText(text, 2, rows / 2 + 1);
  const d = q.getImageData(0, 0, cols, rows).data, P = 6;
  const t = canvasTex(cols * P, rows * P, c => {
    c.fillStyle = '#0a0602'; c.fillRect(0, 0, cols * P, rows * P);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const on = d[(y * cols + x) * 4] > 110; c.fillStyle = on ? '#ffb21a' : '#2a1804';
      c.beginPath(); c.arc(x * P + P / 2, y * P + P / 2, on ? P * 0.42 : P * 0.3, 0, 2 * PI); c.fill();
    }
  });
  if (flip) { t.repeat.x = -1; t.offset.x = 1; }
  return t;
}
function doorTex(cls) {
  return canvasTex(256, 512, (c, w, h) => {
    c.fillStyle = '#eef0ed'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c8102e'; c.fillRect(0, 334, w, 54);           // banda rosie continua si pe usa
    c.fillStyle = '#b9bdbf'; c.fillRect(0, h - 26, w, 26);        // pragul de jos
    rr(c, 44, 46, 168, 200, 20); c.fillStyle = '#0d1418'; c.fill(); // geamul usii
    const g = c.createLinearGradient(44, 46, 212, 246); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fill();
    c.lineWidth = 7; c.strokeStyle = '#1b1f22'; c.stroke();
    rr(c, 5, 5, w - 10, h - 10, 16); c.lineWidth = 5; c.strokeStyle = '#8b9194'; c.stroke(); // rostul de cauciuc
    c.fillStyle = cls === 1 ? '#f2b600' : '#eef0ed'; c.fillRect(44, 262, 168, 8);           // dunga galbena = clasa 1
    c.fillStyle = '#23272a'; c.font = '800 64px Overpass'; c.textAlign = 'center'; c.fillText(String(cls), w / 2, 318);
  });
}
const mirrorTex = t => { const m = t.clone(); m.repeat.x = -1; m.offset.x = 1; m.needsUpdate = true; return m; };
function vestibuleTex() { // ce se vede cand usa e deschisa: vestibulul luminat, bare de sustinere, treapta
  return canvasTex(256, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff1d6'); g.addColorStop(0.55, '#d9b27c'); g.addColorStop(1, '#5a4129');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#3a3633'; c.fillRect(0, h - 120, w, 120);                    // podeaua
    c.fillStyle = '#ffd24a'; c.fillRect(0, h - 128, w, 8);                      // marginea treptei
    c.fillStyle = '#6d6a66'; c.fillRect(70, 30, 116, 250);                      // usa interioara
    c.fillStyle = '#f7e7c7'; c.fillRect(82, 44, 92, 150);
    c.fillStyle = '#d9dde0'; for (const x of [22, 228]) c.fillRect(x, 20, 8, h - 150); // bare de sustinere
  });
}
function headLedTex(red) { // semnatura farurilor: banda subtire LED + 4 proiectoare
  return canvasTex(512, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = red ? '#ff2a1a' : '#ffffff';
    c.beginPath(); c.moveTo(40, 150); c.lineTo(470, 92); c.lineTo(480, 122); c.lineTo(52, 176); c.closePath(); c.fill();
    if (!red) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(170 + i * 70, 168 - i * 8, 24, 0, 2 * PI); c.fill(); }
    else for (let i = 0; i < 3; i++) { c.fillRect(200 + i * 80, 134 - i * 10, 50, 14); }
  });
}
function shapeAlpha(draw) { return canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; draw(c, w, h); }, { srgb: false }); }
function lettering(text, w, h, color, font, flip = false) {
  const t = canvasTex(w, h, c => { c.clearRect(0, 0, w, h); c.fillStyle = color; c.font = font; c.textBaseline = 'middle'; c.fillText(text, 6, h / 2 + 2); });
  if (flip) { t.repeat.x = -1; t.offset.x = 1; }
  return t;
}

const YB = 1.05;  // marginea de jos a cutiei, deasupra sinei
const RW = 0.46;  // raza rotii
const HALF = (() => {
  const c = new THREE.SplineCurve([V2(1.2, 0), V2(1.37, 0.08), V2(1.435, 0.32), V2(1.45, 0.9), V2(1.43, 1.6), V2(1.385, 2.3), V2(1.33, 2.62), V2(1.2, 2.86), V2(0.86, 3.0), V2(0.42, 3.05), V2(0, 3.06)]);
  return [V2(0, 0), V2(0.6, 0), ...c.getSpacedPoints(96)];
})();
function band(y0, y1, P = HALF) { // bucata din sectiune intre doua inaltimi, cu capete exacte
  const out = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i]; if (a.y >= y0 && a.y <= y1) out.push(a.clone());
    const b = P[i + 1]; if (!b) break;
    [y0, y1].filter(yc => (a.y - yc) * (b.y - yc) < 0).map(yc => (yc - a.y) / (b.y - a.y)).sort((p, q) => p - q)
      .forEach(t => out.push(V2(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)));
  }
  return out;
}
const mirror = pts => pts.map(p => V2(-p.x, p.y)).reverse();
const loopTop = y0 => { const r = band(y0, 99); return [...r, ...mirror(r).slice(1)]; };
const loopBottom = y1 => { const r = band(-1, y1); return [...mirror(r).slice(0, -1), ...r]; };
const FULL = loopBottom(99);
function surfZ(y) { for (let i = 1; i < HALF.length; i++) { const a = HALF[i - 1], b = HALF[i]; if (a.y <= y && b.y >= y && b.y > a.y) return a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y); } return 0; }
const straight = (x0, x1) => (s, z, y) => [x0 + (x1 - x0) * s, YB + y, z];

const LH = 16, NL = 6.6, RT = 0.6, CAP = 0.14;
const smooth = k => k * k * (3 - 2 * k);
function noseAt(k, z, y) { const hs = 1 - 0.63 * smooth(k), yb = 0.2 * k ** 3, ws = 1 - 0.52 * k ** 2.3; return [LH + NL * k, YB + yb + y * hs, z * ws]; }
function noseF(s, z, y) {
  if (s <= 1 - CAP) return noseAt(s / (1 - CAP), z, y);
  const c = (s - (1 - CAP)) / CAP, q = Math.sqrt(Math.max(0, 1 - c * c));
  const [x, Y, Z] = noseAt(1, z, y), Yc = noseAt(1, 0, 1.45)[1];
  return [x + RT * c, Yc + (Y - Yc) * q, Z * q];
}
const noseRange = (k0, k1) => (s, z, y) => noseAt(k0 + (k1 - k0) * s, z, y);

function buildTrain(M) {
  const T = { g: new THREE.Group(), wheels: [], doors: [], displays: [], len: 0 };
  const G = {}; // geometrii impartite intre vagoane
  const tex = { door1: doorTex(1), door2: doorTex(2), vest: vestibuleTex(), headW: headLedTex(false), headR: headLedTex(true) };
  tex.door1m = mirrorTex(tex.door1); tex.door2m = mirrorTex(tex.door2);
  const vestMat = new THREE.MeshBasicMaterial({ map: tex.vest, color: hdr(1.25, 1.2, 1.1) });
  const doorMat = { 1: new THREE.MeshPhysicalMaterial({ map: tex.door1, color: 0xd2d4d2, roughness: 0.32, clearcoat: 0.7, envMapIntensity: 0.42 }), 2: new THREE.MeshPhysicalMaterial({ map: tex.door2, color: 0xd2d4d2, roughness: 0.32, clearcoat: 0.7, envMapIntensity: 0.42 }) };
  const doorMatM = { 1: doorMat[1].clone(), 2: doorMat[2].clone() }; doorMatM[1].map = tex.door1m; doorMatM[2].map = tex.door2m;

  {
    const fs = new THREE.Shape([V2(-1.62, 0.86), V2(-1.62, 1.0), V2(-0.78, 1.0), V2(-0.56, 0.8), V2(0.56, 0.8), V2(0.78, 1.0), V2(1.62, 1.0), V2(1.62, 0.86), V2(0.82, 0.86), V2(0.6, 0.62), V2(-0.6, 0.62), V2(-0.82, 0.86)]);
    const frame = new THREE.ExtrudeGeometry(fs, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 });
    const dark = [], steel = [], rubber = [];
    for (const sz of [1, -1]) {
      dark.push(tf(frame, [0, 0, sz * 1.0 - 0.08]));
      for (const ax of [-1.25, 1.25]) {
        steel.push(tf(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 20), [ax, RW, sz * 0.98], [PI / 2, 0, 0]));
        dark.push(tf(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 20), [ax, RW, sz * 1.09], [PI / 2, 0, 0]));
        steel.push(tf(new THREE.TubeGeometry(new Helix(V3(ax + 0.26, 0.6, sz * 1.0), V3(ax + 0.26, 0.88, sz * 1.0), 0.085, 4.5), 60, 0.022, 6)));
        steel.push(tf(new THREE.TubeGeometry(new Helix(V3(ax - 0.26, 0.6, sz * 1.0), V3(ax - 0.26, 0.88, sz * 1.0), 0.085, 4.5), 60, 0.022, 6)));
        dark.push(tf(rb(0.18, 0.2, 0.14, 0.03), [ax + (ax > 0 ? -0.42 : 0.42), 0.6, sz * 0.86]));          // etrierul franei
      }
      rubber.push(tf(new THREE.LatheGeometry([V2(0.16, 0), V2(0.25, 0.04), V2(0.27, 0.12), V2(0.25, 0.2), V2(0.2, 0.25)], 24), [0, 0.8, sz * 1.0]));
      steel.push(rodGeo(V3(-0.2, 0.66, sz * 1.24), V3(0.55, 0.96, sz * 1.24), 0.045, 12));                   // amortizor
      dark.push(rodGeo(V3(-0.2, 0.66, sz * 1.24), V3(0.1, 0.78, sz * 1.24), 0.06, 12));
    }
    dark.push(tf(rb(0.5, 0.16, 2.0, 0.03), [0, 0.7, 0]));
    G.bogieDark = merge(dark); G.bogieSteel = merge(steel); G.bogieRubber = merge(rubber);
    const wp = [V2(0.11, -0.065), V2(0.36, -0.05), V2(0.43, -0.075), V2(0.495, -0.075), V2(0.5, -0.055), V2(0.465, -0.035), V2(0.458, 0.065), V2(0.4, 0.068), V2(0.37, 0.03), V2(0.12, 0.07), V2(0.11, 0.07)];
    const wheel = new THREE.LatheGeometry(wp, 40);
    const ws = [], disc = [];
    for (const sz of [1, -1]) {
      ws.push(tf(wheel, [0, 0, sz * 0.7175], [PI / 2, 0, 0], [1, 1, sz]));
      disc.push(tf(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 36), [0, 0, sz * 0.82], [PI / 2, 0, 0]));
      disc.push(tf(new THREE.CylinderGeometry(0.12, 0.12, 0.09, 16), [0, 0, sz * 0.84], [PI / 2, 0, 0]));
    }
    ws.push(tf(new THREE.CylinderGeometry(0.085, 0.085, 1.6, 16), [], [PI / 2, 0, 0]));
    G.wheelset = merge(ws); G.discs = merge(disc);
  }
  M.wheelSteel = M.wheelSteel || new THREE.MeshStandardMaterial({ color: 0x8d9398, metalness: 1, roughness: 0.3, side: THREE.DoubleSide });
  const bogie = (car, x) => {
    const b = new THREE.Group(); b.position.x = x; car.add(b);
    mk(b, G.bogieDark, M.dark); mk(b, G.bogieSteel, M.steel); mk(b, G.bogieRubber, M.rubber);
    for (const ax of [-1.25, 1.25]) { const w = new THREE.Group(); w.position.set(ax, RW, 0); mk(w, G.wheelset, M.wheelSteel); mk(w, G.discs, M.darkSteel); b.add(w); T.wheels.push(w); }
  };

  {
    const seat = merge([tf(rb(0.5, 0.13, 0.48, 0.05), [0, 0.47, 0]), tf(rb(0.12, 0.8, 0.48, 0.05), [-0.24, 0.9, 0], [0, 0, 0.12]), tf(rb(0.24, 0.3, 0.3, 0.04), [0, 0.22, 0])]);
    G.seat = seat; G.head = rb(0.13, 0.2, 0.42, 0.05).translate(-0.31, 1.24, 0);
  }
  const seatMat = {
    1: new THREE.MeshStandardMaterial({ color: 0x6e1a22, roughness: 0.8, emissive: 0x2a0a0c }),
    2: new THREE.MeshStandardMaterial({ color: 0x2d4766, roughness: 0.8, emissive: 0x0e1824 }),
  };
  const headMat = new THREE.MeshStandardMaterial({ color: 0xf1ece2, roughness: 0.8, emissive: 0x4a463f });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x8a8174, roughness: 0.7, emissive: 0x241f19 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x3a3733, roughness: 0.9, emissive: 0x15130f });
  function interior(car, x0, x1, cls) {
    const L = x1 - x0, fy = YB + 0.2;
    mk(car, new THREE.BoxGeometry(L, 0.04, 2.6), floorMat, x0 + L / 2, fy, 0);
    mk(car, new THREE.PlaneGeometry(L, 2.7), wallMat, x0 + L / 2, fy + 1.35, -1.25);
    const ceil = mk(car, new THREE.PlaneGeometry(L, 2.4), wallMat, x0 + L / 2, YB + 2.8, 0); ceil.rotation.x = PI / 2;
    mk(car, new THREE.BoxGeometry(L - 0.4, 0.03, 0.14), M.ceiling, x0 + L / 2, YB + 2.77, 0.62);
    mk(car, new THREE.BoxGeometry(L - 0.4, 0.03, 0.14), M.ceiling, x0 + L / 2, YB + 2.77, -0.62);
    mk(car, new THREE.BoxGeometry(L - 0.2, 0.03, 0.42), M.glass, x0 + L / 2, YB + 2.42, 1.02);         // raftul de bagaje
    mk(car, new THREE.BoxGeometry(L - 0.2, 0.04, 0.03), M.alu, x0 + L / 2, YB + 2.42, 0.8);
    const zs = cls === 1 ? [0.98, 0.48, -0.85] : [1.0, 0.52, -0.52, -1.0], pitch = cls === 1 ? 1.2 : 1.02;
    const rows = Math.floor((L - 1.0) / pitch), n = rows * zs.length;
    const seats = new THREE.InstancedMesh(G.seat, seatMat[cls], n), heads = new THREE.InstancedMesh(G.head, headMat, n);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = V3(1, 1, 1); let i = 0;
    for (let r = 0; r < rows; r++) for (const z of zs) {
      const face = r < rows / 2 ? 0 : PI; // jumatate privesc inainte, jumatate inapoi (ca in vagoanele reale)
      q.setFromEuler(new THREE.Euler(0, face, 0)); m4.compose(V3(x0 + 0.6 + r * pitch + pitch / 2, fy, z), q, one);
      seats.setMatrixAt(i, m4); heads.setMatrixAt(i, m4); i++;
    }
    car.add(seats, heads);
  }
  function windowBand(car, segs, cls) {
    for (const [a, b, kind] of segs) {
      mk(car, loft(band(1.86, 2.62), 1, straight(a, b)), kind === 'g' ? M.glass : M.pearl);
      if (kind !== 'g') continue;
      interior(car, a, b, cls);
      for (let x = a + 1.95; x < b - 0.4; x += 1.95) {
        const p = mk(car, new THREE.BoxGeometry(0.1, 0.78, 0.05), M.black, x, YB + 2.24, surfZ(2.24) + 0.01); p.rotation.x = -0.1;
      }
    }
    mk(car, loft(band(1.78, 1.87), 1, straight(segs[0][0], segs[segs.length - 1][1]), 0.004), M.black);
    mk(car, loft(band(2.61, 2.69), 1, straight(segs[0][0], segs[segs.length - 1][1]), 0.004), M.black);
  }
  function door(car, xd, cls, dir, flip) {
    mk(car, loft(band(0.05, 2.32), 1, straight(xd - 0.5, xd + 0.5), 0.008), vestMat);
    const d = mk(car, loft(band(0.05, 2.32), 1, straight(xd - 0.56, xd + 0.56), 0.017), (flip ? doorMatM : doorMat)[cls]);
    const led = mk(car, new THREE.CircleGeometry(0.045, 24), M.doorLed, xd + 0.7 * (flip ? -1 : 1), YB + 1.18, surfZ(1.18) + 0.012);
    mk(car, new THREE.RingGeometry(0.045, 0.065, 24), M.chrome, led.position.x, led.position.y, led.position.z + 0.001);
    T.doors.push({ mesh: d, dir });
  }
  function display(car, x, flip, num) {
    const run = dotMatrix(tr(` ${num}    IOAN LINE    din ${SINCE}`, ` ${num}    IOAN LINE    since ${SINCE}`), 170, 14, flip), stop = dotMatrix(tr(` IOAN LINE   Stația anterioară: ${LAST_STOP}`, ` IOAN LINE   Previous station: ${LAST_STOP}`), 170, 14, flip);
    const m = new THREE.MeshBasicMaterial({ map: run, color: hdr(1.5, 1.5, 1.5) });
    const p = mk(car, new THREE.PlaneGeometry(1.75, 0.15), m, x, YB + 2.44, surfZ(2.44) - 0.03); p.rotation.x = -0.12;
    T.displays.push({ m, run, stop });
  }
  const endCap = (car, x, out) => { const s = new THREE.ShapeGeometry(new THREE.Shape(FULL.map(p => V2(p.x, p.y))), 1); const e = mk(car, s, M.grey, x, YB, 0); e.rotation.y = out > 0 ? PI / 2 : -PI / 2; };
  const lettersMat = (flip) => new THREE.MeshBasicMaterial({ map: lettering('IOAN LINE', 512, 64, '#3a3f44', '800 44px Overpass', flip), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  function underframe(car, x0, x1) {
    mk(car, rb(x1 - x0, 0.48, 2.3, 0.06), M.dark, (x0 + x1) / 2, YB - 0.22, 0);
    for (let x = x0 + 0.6; x < x1 - 1.2; x += 2.6) mk(car, rb(1.9, 0.36, 0.3, 0.04), M.grey, x + 0.95, YB - 0.3, 1.08);
  }
  function roofKit(car, x) { mk(car, rb(3.4, 0.22, 1.7, 0.09), M.roofGrey, x, YB + 3.1, 0); mk(car, rb(3.0, 0.04, 1.5, 0.02), M.dark, x, YB + 3.22, 0); }

  function headCar({ lamp, flip, num }) {
    const car = new THREE.Group();
    mk(car, loft(loopBottom(1.86), 1, straight(0, LH)), M.pearl);
    mk(car, loft(loopTop(2.62), 1, straight(0, LH)), M.pearl);
    mk(car, loft(loopTop(2.93), 1, straight(0, LH), 0.004), M.roofGrey);
    mk(car, loft(mirror(band(1.86, 2.62)), 1, straight(0, LH)), M.glassBack);
    windowBand(car, [[0, 3.1, 'p'], [3.1, 15.5, 'g'], [15.5, LH, 'p']], 2);
    mk(car, loft(FULL, 70, noseF), M.pearl);
    mk(car, loft(band(0.6, 0.84), 1, straight(0, LH), 0.004), M.red);
    mk(car, loft(band(0.6, 0.84), 30, noseRange(0, 0.62), 0.004), M.red);
    const wsAlpha = shapeAlpha((c, w, h) => { rr(c, 26, 40, w - 70, h - 80, [40, 150, 150, 40]); c.fill(); });
    const wsMap = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#050607'; c.fillRect(0, 0, w, h); rr(c, 46, 62, w - 110, h - 124, [30, 130, 130, 30]); const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#24323b'); g.addColorStop(0.5, '#0b1217'); g.addColorStop(1, '#1a252c'); c.fillStyle = g; c.fill(); });
    const wsMat = new THREE.MeshPhysicalMaterial({ map: wsMap, alphaMap: wsAlpha, alphaTest: 0.5, roughness: 0.03, metalness: 0.2, clearcoat: 1, envMapIntensity: 0.9 });
    mk(car, loft(loopTop(1.72), 40, noseRange(0.2, 0.64), 0.012), wsMat);
    const swAlpha = shapeAlpha((c, w, h) => { rr(c, 30, 60, w - 60, h - 120, [20, 90, 20, 20]); c.fill(); });
    mk(car, loft(band(1.92, 2.6), 16, noseRange(0.02, 0.19), 0.01), new THREE.MeshPhysicalMaterial({ color: 0x0b1115, alphaMap: swAlpha, alphaTest: 0.5, roughness: 0.03, metalness: 0.2, clearcoat: 1, envMapIntensity: 0.8 }));
    const eyeAlpha = shapeAlpha((c, w, h) => { c.beginPath(); c.moveTo(14, 250); c.lineTo(496, 120); c.lineTo(504, 300); c.lineTo(24, 440); c.closePath(); c.fill(); });
    const eyeMat = new THREE.MeshPhysicalMaterial({ color: 0x040506, alphaMap: eyeAlpha, alphaTest: 0.5, roughness: 0.05, clearcoat: 1, envMapIntensity: 2.6 });
    const ledMat = lamp.clone(); ledMat.map = flip ? tex.headR : tex.headW; lamp.userData.clones = [...(lamp.userData.clones || []), ledMat];
    for (const side of [band(0.38, 1.05), mirror(band(0.38, 1.05))]) {
      mk(car, loft(side, 20, noseRange(0.56, 0.84), 0.008), eyeMat);
      mk(car, loft(side, 20, noseRange(0.56, 0.84), 0.014), ledMat);
    }
    const x0p = LH + 3.4, x1p = LH + NL + 0.45;
    const pl = new THREE.Shape([V2(x0p, YB - 0.02), V2(LH + NL + 0.15, YB + 0.08), V2(x1p, YB - 0.18), V2(LH + NL, 0.3), V2(x0p, 0.34)]);
    const plg = new THREE.ExtrudeGeometry(pl, { depth: 1.9, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 }); plg.translate(0, 0, -0.95);
    { const a = plg.attributes.position; for (let i = 0; i < a.count; i++) { const t = clamp((a.getX(i) - x0p) / (x1p - x0p), 0, 1); a.setZ(i, a.getZ(i) * (1 - 0.45 * t * t)); } plg.computeVertexNormals(); }
    mk(car, plg, M.dark);
    underframe(car, 3.6, 12.6);
    bogie(car, 2.7); bogie(car, LH + 0.4);
    door(car, 2.1, 2, 1, flip);
    display(car, 4.0, flip, num);
    roofKit(car, 8.5);
    const lt = mk(car, new THREE.PlaneGeometry(2.0, 0.25), lettersMat(flip), 10.5, YB + 1.38, surfZ(1.38) + 0.006); lt.rotation.x = -0.015;
    endCap(car, 0, -1);
    return car;
  }
  function midCar({ cls, num, panto }) {
    const car = new THREE.Group(), L = 20;
    mk(car, loft(loopBottom(1.86), 1, straight(0, L)), M.pearl);
    mk(car, loft(loopTop(2.62), 1, straight(0, L)), M.pearl);
    mk(car, loft(loopTop(2.93), 1, straight(0, L), 0.004), M.roofGrey);
    mk(car, loft(mirror(band(1.86, 2.62)), 1, straight(0, L)), M.glassBack);
    windowBand(car, [[0, 3.1, 'p'], [3.1, 16.9, 'g'], [16.9, L, 'p']], cls);
    mk(car, loft(band(0.6, 0.84), 1, straight(0, L), 0.004), M.red);
    if (cls === 1) mk(car, loft(band(2.71, 2.75), 1, straight(3.1, 16.9), 0.004), new THREE.MeshPhysicalMaterial({ color: 0xf2b600, roughness: 0.3, clearcoat: 1 })); // dunga clasei 1
    underframe(car, 4.6, 15.4);
    bogie(car, 2.7); bogie(car, L - 2.7);
    door(car, 2.1, cls, 1, false); door(car, L - 2.1, cls, -1, false);
    display(car, 4.0, false, num); display(car, L - 4.0, false, num);
    if (!panto) roofKit(car, L / 2);
    const lt = mk(car, new THREE.PlaneGeometry(2.0, 0.25), lettersMat(false), 7.5, YB + 1.38, surfZ(1.38) + 0.006); lt.rotation.x = -0.015;
    endCap(car, 0, -1); endCap(car, L, 1);
    if (panto) pantograph(car, 14.2);
    return car;
  }
  function pantograph(car, x0) {
    const top = YB + 3.06;
    for (const [dx, dz] of [[-0.5, 0.45], [-0.5, -0.45], [0.5, 0.45], [0.5, -0.45]]) {
      mk(car, new THREE.LatheGeometry([V2(0, 0), V2(0.07, 0), V2(0.07, 0.04), V2(0.1, 0.06), V2(0.07, 0.09), V2(0.1, 0.12), V2(0.07, 0.15), V2(0.1, 0.18), V2(0.06, 0.22), V2(0, 0.22)], 16), M.porcelain, x0 + dx, top, dz);
    }
    mk(car, rb(1.35, 0.07, 1.1, 0.02), M.steel, x0, top + 0.25, 0);
    const base = V3(x0 - 0.45, top + 0.32, 0), knee = V3(x0 + 1.25, top + 0.86, 0), head = V3(x0 + 0.05, YB + 4.2, 0);
    const parts = [rodGeo(base, knee, 0.05, 12)];
    for (const z of [-0.3, 0.3]) parts.push(rodGeo(knee, V3(head.x, head.y - 0.05, z), 0.022, 8));
    parts.push(rodGeo(V3(x0 - 0.2, top + 0.32, 0), V3(knee.x - 0.15, knee.y - 0.06, 0), 0.012, 6));
    parts.push(rodGeo(V3(head.x - 0.15, head.y - 0.04, -0.4), V3(head.x + 0.15, head.y - 0.04, 0.4), 0.018, 6), rodGeo(V3(head.x - 0.15, head.y - 0.04, 0.4), V3(head.x + 0.15, head.y - 0.04, -0.4), 0.018, 6));
    for (const s of [-1, 1]) parts.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V3(head.x, head.y, s * 0.72), V3(head.x, head.y + 0.02, s * 0.95), V3(head.x, head.y - 0.18, s * 1.02)), 12, 0.02, 6).toNonIndexed());
    mk(car, merge(parts), M.steel);
    for (const dx of [-0.13, 0.13]) mk(car, rb(0.07, 0.045, 1.5, 0.015), M.carbon, head.x + dx, head.y + 0.03, 0);
    mk(car, rb(0.3, 0.16, 0.3, 0.04), M.dark, x0 - 0.45, top + 0.36, 0);
    const sparkTex = canvasTex(64, 64, (c, w, h) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(160,200,255,.8)'); g.addColorStop(1, 'rgba(80,120,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: hdr(3, 3.5, 6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    sp.position.set(head.x, head.y + 0.07, 0.2); sp.scale.setScalar(0.5); car.add(sp); T.spark = sp;
  }
  const bellowsTex = canvasTex(256, 64, (c, w, h) => { for (let x = 0; x < w; x += 16) { c.fillStyle = '#1a1c1e'; c.fillRect(x, 0, 9, h); c.fillStyle = '#060707'; c.fillRect(x + 9, 0, 7, h); } });
  const bellowsMat = new THREE.MeshStandardMaterial({ map: bellowsTex, roughness: 0.9 });
  const gang = x => mk(T.g, new THREE.BoxGeometry(0.72, 2.6, 2.4), bellowsMat, x, YB + 1.5, 0);

  const GAP = 0.72; let x = 0;
  const A = headCar({ lamp: M.headTrain, flip: false, num: 21 }); x -= LH + NL + RT; A.position.x = x; T.g.add(A);
  x -= GAP; gang(x + GAP / 2);
  const cars = [{ cls: 1, num: 22, panto: true }, { cls: 2, num: 23 }, { cls: 2, num: 24 }];
  T.carB = null;
  for (const c of cars) { const car = midCar(c); x -= 20; car.position.x = x; T.g.add(car); if (!T.carB) T.carB = car; x -= GAP; gang(x + GAP / 2); }
  const E = headCar({ lamp: M.tailTrain, flip: true, num: 25 }); E.scale.x = -1; E.position.x = x; T.g.add(E); x -= LH + NL + RT;
  T.len = -x;
  T.stopOffset = -(T.carB.position.x + 20 - 2.1) - 1.2;  // la oprire, usa din fata a vagonului 22 sta in fata camerei
  T.g.visible = false;
  return T;
}

function buildTrack(M) {
  const R = new THREE.Group(), LEN = 440;
  const ballastTex = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#4b4a47'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = 50 + Math.random() * 90 | 0; c.fillStyle = `rgb(${v},${v - 2},${v - 6})`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 3 + Math.random() * 7, 2 + Math.random() * 5, Math.random() * PI, 0, 2 * PI); c.fill(); }
  }, { repeat: [0.5, 0.5] });
  const bs = new THREE.Shape([V2(-2.3, -0.42), V2(2.3, -0.42), V2(1.55, -0.19), V2(-1.55, -0.19)]);
  const bg = new THREE.ExtrudeGeometry(bs, { depth: LEN, bevelEnabled: false }); bg.rotateY(PI / 2); bg.translate(-LEN / 2, 0, 0);
  mk(R, bg, new THREE.MeshStandardMaterial({ map: ballastTex, bumpMap: ballastTex, bumpScale: 3, roughness: 1 }));
  const n = Math.floor(LEN / 0.6);
  const sl = new THREE.InstancedMesh(rb(0.26, 0.2, 2.6, 0.03), M.concrete, n);
  const clips = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.05, 0.1), M.dark, n * 4);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const xx = -LEN / 2 + i * 0.6; m4.makeTranslation(xx, -0.27, 0); sl.setMatrixAt(i, m4);
    [-0.8, -0.63, 0.63, 0.8].forEach((z, k) => { m4.makeTranslation(xx, -0.15, z); clips.setMatrixAt(i * 4 + k, m4); });
  }
  R.add(sl, clips);
  const rs = new THREE.Shape([V2(-0.075, -0.172), V2(0.075, -0.172), V2(0.075, -0.16), V2(0.012, -0.145), V2(0.009, -0.05), V2(0.036, -0.036), V2(0.036, 0), V2(-0.036, 0), V2(-0.036, -0.036), V2(-0.009, -0.05), V2(-0.012, -0.145), V2(-0.075, -0.16)]);
  const rg = new THREE.ExtrudeGeometry(rs, { depth: LEN, bevelEnabled: false }); rg.rotateY(PI / 2); rg.translate(-LEN / 2, 0, 0);
  for (const z of [-0.7175, 0.7175]) mk(R, rg, M.rail, 0, 0, z);
  const C = new THREE.Group(); R.add(C);
  const steel = [], ins = [], wires = [], WY = 5.3, MY = 6.45, MZ = -2.95;
  const masts = []; for (let xx = -LEN / 2 + 10; xx <= LEN / 2 - 10; xx += 45) masts.push(xx);
  masts.forEach((xx, i) => {
    steel.push(tf(new THREE.BoxGeometry(0.26, 7.6, 0.26), [xx, 3.4, MZ]), tf(new THREE.BoxGeometry(0.6, 0.3, 0.6), [xx, -0.3, MZ]));
    steel.push(rodGeo(V3(xx, 6.6, MZ), V3(xx, MY + 0.05, 0.25), 0.04), rodGeo(V3(xx, 5.95, MZ), V3(xx, WY + 0.25, (i % 2 ? 0.2 : -0.2)), 0.035), rodGeo(V3(xx, 6.6, MZ), V3(xx, 5.95, MZ + 1.6), 0.025));
    ins.push(tf(new THREE.CylinderGeometry(0.07, 0.07, 0.45, 12), [xx, 6.6, MZ + 0.4], [PI / 2, 0, 0]), tf(new THREE.CylinderGeometry(0.07, 0.07, 0.45, 12), [xx, 5.95, MZ + 0.4], [PI / 2, 0, 0]));
    const nx = masts[i + 1]; if (nx === undefined) return;
    const z0 = i % 2 ? 0.2 : -0.2, z1 = -z0;
    wires.push(rodGeo(V3(xx, WY, z0), V3(nx, WY, z1), 0.014, 5));
    const sag = t => MY - 0.75 * 4 * t * (1 - t) * 0.9;
    for (let k = 0; k < 10; k++) { const t0 = k / 10, t1 = (k + 1) / 10; wires.push(rodGeo(V3(xx + (nx - xx) * t0, sag(t0), 0), V3(xx + (nx - xx) * t1, sag(t1), 0), 0.012, 5)); }
    for (let d = 4.5; d < 45; d += 4.5) { const t = d / 45; wires.push(rodGeo(V3(xx + d, WY, z0 + (z1 - z0) * t), V3(xx + d, sag(t), 0), 0.005, 4)); }
  });
  mk(C, merge(steel), M.steel); mk(C, merge(ins), M.porcelain); mk(C, merge(wires), M.copper);
  R.visible = false; R.userData.cat = C;
  return R;
}

function tyreTex() {
  return canvasTex(1024, 128, (c, w, h) => {
    c.fillStyle = '#808080'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#202020'; for (const y of [0.42, 0.5, 0.58]) c.fillRect(0, h * y - 3, w, 6);
    for (let x = 0; x < w; x += 12) { c.fillRect(x, h * 0.34, 3, h * 0.08); c.fillRect(x + 6, h * 0.58, 3, h * 0.08); }
  }, { srgb: false });
}
function sidewallTex(text) { // inscriptia pe flancul anvelopei, scrisa pe cerc
  return canvasTex(512, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#6e7174'; c.font = '700 24px Overpass'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const R = 214, chars = [...text], step = 2 * PI / chars.length;
    chars.forEach((ch, i) => { c.save(); c.translate(w / 2, h / 2); c.rotate(i * step); c.translate(0, -R); c.fillText(ch, 0, 0); c.restore(); });
  });
}
function rimTex() { // janta de aluminiu lustruit: 10 gauri, inelul prezoanelor, butucul
  return canvasTex(512, 512, (c, w, h) => {
    const g = c.createRadialGradient(256, 256, 20, 256, 256, 256); g.addColorStop(0, '#f4f6f7'); g.addColorStop(0.5, '#b7bdc1'); g.addColorStop(0.8, '#eef1f3'); g.addColorStop(1, '#9aa1a6');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#15181a'; for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI + 0.31; c.beginPath(); c.ellipse(256 + Math.cos(a) * 168, 256 + Math.sin(a) * 168, 34, 20, a, 0, 2 * PI); c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 4; c.beginPath(); c.arc(256, 256, 120, 0, 2 * PI); c.stroke(); c.beginPath(); c.arc(256, 256, 236, 0, 2 * PI); c.stroke();
  });
}
function curtainTex() { // prelata semiremorcii: IOAN LINE, cele patru linii ale hartii, chingile de jos
  return canvasTex(2048, 390, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d5d9dc'); g.addColorStop(1, '#b9bec2'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const cols = ['#2f7dff', '#ff4a3d', '#ffb400', '#12d48a'];
    cols.forEach((col, i) => { // liniile vin din spate si se strang spre ultima statie
      c.strokeStyle = col; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath();
      const y = 70 + i * 42; c.moveTo(w + 20, y); c.lineTo(1500, y); c.quadraticCurveTo(1380, y, 1330, 180); c.stroke();
    });
    c.fillStyle = '#fff'; c.strokeStyle = '#1b1f22'; c.lineWidth = 9; c.beginPath(); c.arc(1330, 180, 30, 0, 2 * PI); c.fill(); c.stroke();
    c.fillStyle = '#1b1f22'; c.font = '700 30px Overpass'; c.textAlign = 'center'; c.fillText(LAST_STOP, 1330, 248); c.textAlign = 'left';
    c.fillStyle = '#121518'; c.font = '900 150px Overpass'; c.textBaseline = 'alphabetic'; c.fillText('IOAN LINE', 90, 200);
    c.fillStyle = '#4a5157'; c.font = '700 38px Overpass'; c.fillText(tr(`Transport din ${SINCE}. Oprirea anterioară: ${LAST_STOP}`, `Freight since ${SINCE}. Previous stop: ${LAST_STOP}`), 96, 262);
    for (let x = 24; x < w; x += 94) { c.fillStyle = '#2a2e32'; c.fillRect(x, h - 80, 14, 80); c.fillStyle = '#b8bec3'; c.fillRect(x - 3, h - 62, 20, 14); } // chingi + catarame
  });
}
function cabDecalTex() { // rosturile usii, maner, banda grafit de jos, inscriptie mica
  return canvasTex(1024, 1024, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const X = x => (x / 2.1) * w, Y = y => h - ((y - 1.05) / 2.95) * h; // x de la 0 la 2.1 m, y de la 1.05 la 4.0 m
    c.fillStyle = '#20252a'; c.beginPath(); c.moveTo(0, Y(1.05)); c.lineTo(w, Y(1.05)); c.lineTo(w, Y(1.42)); c.bezierCurveTo(X(1.4), Y(1.5), X(0.7), Y(1.6), 0, Y(1.85)); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(10,10,12,.85)'; c.lineWidth = 5; rr(c, X(0.3), Y(3.12), X(1.47) - X(0.3), Y(1.2) - Y(3.12), 18); c.stroke();
    c.fillStyle = '#121416'; rr(c, X(1.5), Y(2.05), 70, 20, 8); c.fill();
    c.fillStyle = '#e8eaec'; c.font = '800 46px Overpass'; c.fillText('IOAN LINE', X(0.42), Y(1.24));
  });
}
function screenTex() { return canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#03080d'; c.fillRect(0, 0, w, h); c.strokeStyle = '#5fc8ff'; c.lineWidth = 6; for (const x of [70, 186]) { c.beginPath(); c.arc(x, 70, 40, PI * 0.8, PI * 2.2); c.stroke(); } c.fillStyle = '#e6f6ff'; c.font = '700 22px Overpass'; c.fillText('88', 112, 76); }); }

function buildTruck(M) {
  const K = { g: new THREE.Group(), wheels: [], front: [], lamps: [] };
  const g = K.g;
  const pivot = new THREE.Group(); pivot.position.set(2.3, 1.12, 0); g.add(pivot);
  const cab = new THREE.Group(); cab.position.set(-2.3, -1.12, 0); pivot.add(cab); K.pivot = pivot;
  const s = new THREE.Shape();
  s.moveTo(0.06, 1.12); s.lineTo(0.02, 2.05); s.quadraticCurveTo(0.0, 2.15, 0.03, 2.24); s.lineTo(0.2, 3.08);
  s.quadraticCurveTo(0.27, 3.36, 0.5, 3.52); s.quadraticCurveTo(0.78, 3.92, 1.3, 3.95); s.lineTo(2.28, 3.95); s.quadraticCurveTo(2.36, 3.95, 2.36, 3.88); s.lineTo(2.36, 1.12); s.lineTo(0.06, 1.12);
  s.holes.push(new THREE.Path([V2(0.3, 2.26), V2(0.27, 2.36), V2(0.48, 3.02), V2(1.5, 2.98), V2(1.47, 2.26)]));
  const cg = new THREE.ExtrudeGeometry(s, { depth: 2.32, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.08, bevelSegments: 4, curveSegments: 20 }); cg.translate(0, 0, -1.16);
  mk(cab, cg, M.cabRed);
  mk(cab, new THREE.BoxGeometry(2.1, 2.7, 2.3), new THREE.MeshStandardMaterial({ color: 0x24282c, roughness: 0.8, side: THREE.BackSide, emissive: 0x0a0b0c }), 1.25, 2.5, 0);
  const n = V2(-(3.08 - 2.24), 0.2 - 0.03).normalize().multiplyScalar(0.095);
  const wsA = shapeAlpha((c, w, h) => { rr(c, 8, 10, w - 16, h - 20, 46); c.fill(); });
  const wsMat = new THREE.MeshPhysicalMaterial({ color: 0x0b1216, alphaMap: wsA, transparent: true, opacity: 0.94, roughness: 0.02, metalness: 0.2, clearcoat: 1, envMapIntensity: 2.8, depthWrite: false });
  mk(cab, quadGeo(V3(0.03 + n.x, 2.24 + n.y, -1.12), V3(0.03 + n.x, 2.24 + n.y, 1.12), V3(0.2 + n.x, 3.08 + n.y, 1.12), V3(0.2 + n.x, 3.08 + n.y, -1.12)), wsMat);
  const sw = new THREE.ShapeGeometry(new THREE.Shape([V2(0.3, 2.26), V2(1.47, 2.26), V2(1.5, 2.98), V2(0.48, 3.02), V2(0.27, 2.36)]));
  const swMat = new THREE.MeshPhysicalMaterial({ color: 0x101a20, transparent: true, opacity: 0.55, roughness: 0.03, metalness: 0.2, clearcoat: 1, envMapIntensity: 2.4, depthWrite: false });
  mk(cab, sw, swMat, 0, 0, 1.256);
  const swR = mk(cab, sw, swMat, 0, 0, -1.256); swR.rotation.y = PI; swR.scale.x = -1;
  mk(cab, new THREE.PlaneGeometry(2.1, 2.95), new THREE.MeshBasicMaterial({ map: cabDecalTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 1.05, 2.525, 1.257);
  mk(cab, rb(0.5, 0.32, 2.1, 0.06), M.dark, 0.55, 2.02, 0);
  const scr = new THREE.MeshBasicMaterial({ map: screenTex(), color: hdr(1.6, 1.6, 1.6) });
  const s1 = mk(cab, new THREE.PlaneGeometry(0.36, 0.18), scr, 0.84, 2.26, 0.6); s1.rotation.y = PI / 2 + 0.25;
  const s2 = mk(cab, new THREE.PlaneGeometry(0.3, 0.17), scr, 0.82, 2.24, 0.1); s2.rotation.y = PI / 2;
  const whl = mk(cab, new THREE.TorusGeometry(0.21, 0.028, 10, 32), M.dark, 0.98, 2.28, 0.6); whl.rotation.set(0, PI / 2, 0.55);
  for (const z of [0.6, -0.6]) { mk(cab, rb(0.5, 0.14, 0.52, 0.06), M.dark, 1.4, 1.62, z); mk(cab, rb(0.14, 0.8, 0.5, 0.06), M.dark, 1.68, 2.1, z); }
  mk(cab, new THREE.PlaneGeometry(2.1, 1.0), new THREE.MeshStandardMaterial({ color: 0x5a1218, roughness: 0.9, emissive: 0x1c0507 }), 1.98, 2.7, 0).rotation.y = -PI / 2;
  for (const z of [0.55, -0.3]) { const wi = mk(cab, rb(0.03, 0.03, 0.95, 0.01), M.black, -0.02, 2.3, z); wi.rotation.x = 0.35; }
  mk(cab, rb(0.42, 0.06, 2.38, 0.02), M.graphite, -0.04, 3.17, 0).rotation.z = 0.18;
  for (let i = 0; i < 8; i++) { const l = mk(cab, rb(0.07, 0.06, 0.16, 0.02), M.lamp, -0.18, 3.24, -0.84 + i * 0.24); K.lamps.push(l); }
  const lt = mk(cab, new THREE.PlaneGeometry(1.5, 0.2), new THREE.MeshBasicMaterial({ map: lettering('IOAN LINE', 512, 72, '#f4f4f2', '900 56px Overpass'), transparent: true, depthWrite: false }), 0.34, 3.42, 0);
  lt.lookAt(V3(0.34 - 0.8, 3.42 + 0.6, 0));
  mk(cab, new THREE.PlaneGeometry(1.95, 0.85), M.black, -0.083, 1.63, 0).rotation.y = -PI / 2;
  for (let i = 0; i < 6; i++) mk(cab, rb(0.06, 0.05, 1.98, 0.02), M.chrome, -0.1, 1.27 + i * 0.145, 0);
  for (const sz of [1, -1]) {
    mk(cab, merge([rodGeo(V3(0.4, 2.98, sz * 1.24), V3(0.22, 3.02, sz * 1.42), 0.022), rodGeo(V3(0.22, 3.02, sz * 1.42), V3(0.14, 2.95, sz * 1.46), 0.022)]), M.black);
    mk(cab, rb(0.16, 0.2, 0.09, 0.03), M.black, 0.1, 2.9, sz * 1.47);
    mk(cab, rb(0.4, 2.45, 0.05, 0.02), M.cabRed, 2.62, 2.55, sz * 1.22).rotation.y = sz * 0.12; // deflector aerodinamic
    mk(cab, rodGeo(V3(1.86, 1.45, sz * 1.3), V3(1.86, 2.75, sz * 1.3), 0.02), M.chrome);       // maner
    mk(cab, rb(0.1, 0.06, 0.16, 0.02), M.amber, 0.28, 1.28, sz * 1.265);                       // semnalizare laterala
  }
  for (const [L, z] of [[0.62, 0.22], [0.48, 0.38]]) { const hn = mk(cab, new THREE.LatheGeometry([V2(0.02, 0), V2(0.025, L * 0.6), V2(0.045, L * 0.88), V2(0.07, L)], 16), M.chrome, 1.1, 4.1, z); hn.rotation.z = PI / 2; }
  mk(cab, rodGeo(V3(1.9, 4.03, -0.5), V3(1.9, 4.55, -0.5), 0.008), M.black);
  mk(g, rb(0.5, 0.64, 2.5, 0.12), M.graphite, 0.17, 0.79, 0);
  mk(g, rb(0.42, 0.1, 2.3, 0.04), M.black, 0.22, 0.42, 0);
  for (const sz of [1, -1]) {
    mk(g, rb(0.12, 0.26, 0.64, 0.06), M.black, -0.06, 0.99, sz * 0.86);
    mk(g, rb(0.04, 0.035, 0.58, 0.015), M.lamp, -0.125, 1.1, sz * 0.86);                     // lumina de zi
    for (const z of [0.66, 0.84, 1.02]) { const p = mk(g, new THREE.CircleGeometry(0.05, 20), M.lamp, -0.123, 0.97, sz * z); p.rotation.y = -PI / 2; }
    mk(g, rb(0.035, 0.035, 0.16, 0.012), M.amber, -0.122, 1.1, sz * 1.1);
    const fg = mk(g, new THREE.CircleGeometry(0.055, 20), M.lamp, -0.085, 0.6, sz * 0.92); fg.rotation.y = -PI / 2;
  }
  for (const z of [0.45, -0.45]) mk(g, rb(5.7, 0.26, 0.12, 0.02), M.black, 3.15, 0.98, z);
  const arch = new THREE.Shape(); arch.absarc(0, 0, 0.67, 0, PI, false); arch.absarc(0, 0, 0.59, PI, 0, true);
  const archG = new THREE.ExtrudeGeometry(arch, { depth: 0.44, bevelEnabled: false, curveSegments: 24 }); archG.translate(0, 0, -0.22);
  for (const sz of [1, -1]) {
    mk(g, archG, M.black, 0.95, 0.53, sz * 1.04);
    for (const [y, dx] of [[0.48, 0], [0.82, 0.04], [1.08, 0.08]]) { mk(g, rb(0.52, 0.05, 0.26, 0.02), M.black, 1.86 + dx, y, sz * 1.12); mk(g, rb(0.52, 0.015, 0.03, 0.006), M.alu, 1.86 + dx, y + 0.03, sz * 1.25); }
    mk(g, rb(1.25, 0.05, 0.66, 0.02), M.black, 4.75, 1.16, sz * 0.92);
    mk(g, rb(0.03, 0.62, 0.62, 0.01), M.rubber, 5.45, 0.62, sz * 0.92);
    mk(g, rb(0.06, 0.18, 0.46, 0.03), M.tail, 6.0, 0.86, sz * 0.92);
  }
  mk(g, rb(1.6, 0.62, 0.6, 0.24), M.tank, 2.78, 0.8, 0.92);
  for (const x of [2.25, 3.32]) mk(g, rb(0.07, 0.66, 0.64, 0.03), M.black, x, 0.8, 0.92);
  mk(g, new THREE.CylinderGeometry(0.07, 0.07, 0.05, 20), M.chrome, 2.4, 1.13, 0.98);
  mk(g, rb(0.42, 0.46, 0.46, 0.12), new THREE.MeshStandardMaterial({ color: 0xdfe3e6, roughness: 0.5 }), 3.86, 0.82, 0.95);
  mk(g, new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16), new THREE.MeshStandardMaterial({ color: 0x1f5fd1, roughness: 0.4 }), 3.86, 1.07, 0.95);
  mk(g, rb(1.0, 0.5, 0.6, 0.05), M.black, 2.9, 0.84, -0.92);
  mk(g, new THREE.CylinderGeometry(0.44, 0.44, 0.07, 32), M.darkSteel, 4.45, 1.2, 0);
  mk(g, new THREE.CylinderGeometry(0.1, 0.1, 1.8, 16), M.black, 4.75, 0.53, 0).rotation.x = PI / 2;
  mk(g, new THREE.SphereGeometry(0.26, 20, 14), M.black, 4.75, 0.53, 0);
  for (const [col, z] of [[0xd42222, 0.42], [0xf2c200, 0.22], [0x111111, 0.02]]) {
    mk(g, new THREE.TubeGeometry(new Helix(V3(2.5, 1.75, z), V3(2.95, 1.5, z - 0.05), 0.06, 7, 0.12), 260, 0.012, 6), new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 }));
  }
  const tb = tyreTex();
  const tyreMat = new THREE.MeshStandardMaterial({ color: 0x18191a, roughness: 0.9, bumpMap: tb, bumpScale: 4, side: THREE.DoubleSide });
  const swallMat = new THREE.MeshStandardMaterial({ map: sidewallTex('IOAN LINE    315/70 R22.5    EURO 7 READY    IOAN LINE    315/70 R22.5    '), transparent: true, depthWrite: false, roughness: 0.9 });
  const rimMat = new THREE.MeshStandardMaterial({ map: rimTex(), metalness: 1, roughness: 0.22 });
  const nuts = merge(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 2 * PI; return tf(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 6), [Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0.13], [PI / 2, 0, 0]); }));
  function wheel(R, W, { flank = true, dual = false } = {}) {
    const w = new THREE.Group(), h = W / 2;
    const prof = [V2(0.29, -h), V2(R - 0.11, -h - 0.01), V2(R - 0.03, -h + 0.01), V2(R, -h + 0.05), V2(R, h - 0.05), V2(R - 0.03, h - 0.01), V2(R - 0.11, h + 0.01), V2(0.29, h)];
    mk(w, new THREE.LatheGeometry(prof, 48).rotateX(PI / 2), tyreMat);
    if (dual) mk(w, new THREE.LatheGeometry(prof, 40).rotateX(PI / 2), tyreMat, 0, 0, -W - 0.04);
    if (flank) mk(w, new THREE.RingGeometry(R - 0.2, R - 0.04, 64), swallMat, 0, 0, h + 0.012);
    mk(w, new THREE.CircleGeometry(0.29, 48), rimMat, 0, 0, h - 0.04);
    mk(w, new THREE.TorusGeometry(0.29, 0.016, 8, 48), M.chrome, 0, 0, h - 0.02);
    mk(w, nuts, M.chrome, 0, 0, h - 0.15);
    mk(w, new THREE.CylinderGeometry(0.08, 0.09, 0.08, 24), M.chrome, 0, 0, h - 0.02).rotation.x = PI / 2;
    return w;
  }
  const placeWheel = (x, y, z, R, W, opt, front) => {
    for (const sz of [1, -1]) {
      const st = new THREE.Group(); st.position.set(x, y, sz * z); g.add(st);
      const w = wheel(R, W, opt); if (sz < 0) w.scale.z = -1; st.add(w);
      K.wheels.push({ w, R }); if (front) K.front.push(st);
    }
  };
  placeWheel(0.95, 0.53, 1.04, 0.53, 0.315, {}, true);
  placeWheel(4.75, 0.53, 1.05, 0.53, 0.3, { dual: true });

  const T0 = 2.88, TL = 13.6, TX = T0 + TL / 2;
  const cur = new THREE.PlaneGeometry(TL - 0.1, 2.54, 220, 8), cp = cur.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i), y = cp.getY(i), env = Math.sin(PI * (y + 1.27) / 2.54);
    cp.setZ(i, (0.022 * (0.5 + 0.5 * Math.cos(2 * PI * x / 0.94)) ** 2 + 0.016) * env);
  }
  cur.computeVertexNormals();
  const curMat = new THREE.MeshStandardMaterial({ map: curtainTex(), roughness: 0.55, metalness: 0, envMapIntensity: 0.4 });
  mk(g, cur, curMat, TX, 2.59, 1.245);
  const back = mk(g, cur, new THREE.MeshStandardMaterial({ color: 0xe3e6e8, roughness: 0.6 }), TX, 2.59, -1.245); back.rotation.y = PI;
  mk(g, rb(TL, 0.24, 2.5, 0.03), M.alu, TX, 1.2, 0);
  mk(g, rb(TL, 0.14, 2.52, 0.03), M.alu, TX, 3.93, 0);
  mk(g, new THREE.BoxGeometry(TL, 0.03, 2.44), new THREE.MeshStandardMaterial({ color: 0xf0f2f3, roughness: 0.6 }), TX, 3.985, 0);
  mk(g, rb(0.1, 2.9, 2.5, 0.03), new THREE.MeshStandardMaterial({ color: 0xe9ecee, roughness: 0.45 }), T0 + 0.05, 2.6, 0);
  for (const z of [1.2, -1.2]) { mk(g, rb(0.14, 2.8, 0.12, 0.02), M.alu, T0 + 0.07, 2.6, z); mk(g, rb(0.14, 2.8, 0.12, 0.02), M.alu, T0 + TL - 0.07, 2.6, z); }
  const rdoor = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#e5e8ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#b3b9bd'; c.fillRect(w / 2 - 3, 0, 6, h); for (const y of [60, 250, 440]) for (const x of [14, w - 40]) c.fillRect(x, y, 26, 18); c.fillStyle = '#d42222'; c.fillRect(0, h - 26, w, 12); c.fillStyle = '#fff'; for (let x = 0; x < w; x += 64) c.fillRect(x, h - 26, 32, 12); });
  mk(g, new THREE.PlaneGeometry(2.38, 2.7), new THREE.MeshStandardMaterial({ map: rdoor, roughness: 0.5 }), T0 + TL + 0.001, 2.6, 0).rotation.y = PI / 2;
  for (const z of [-0.9, -0.32, 0.32, 0.9]) mk(g, rodGeo(V3(T0 + TL + 0.05, 1.35, z), V3(T0 + TL + 0.05, 3.85, z), 0.022), M.chrome);
  for (const sz of [1, -1]) {
    mk(g, rb(0.06, 0.18, 0.6, 0.04), M.tail, T0 + TL + 0.03, 0.88, sz * 0.86);
    mk(g, rb(0.06, 0.08, 0.14, 0.02), M.amber, T0 + TL + 0.035, 0.88, sz * 1.1);
  }
  mk(g, rb(0.12, 0.14, 2.3, 0.03), M.red, T0 + TL - 0.1, 0.5, 0);
  const contour = canvasTex(1024, 16, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#ffd21f'; for (let x = 0; x < w; x += 24) c.fillRect(x, 0, 16, h); });
  contour.repeat.x = 1; mk(g, new THREE.PlaneGeometry(TL - 0.4, 0.06), new THREE.MeshBasicMaterial({ map: contour, color: hdr(1.3, 1.3, 1.3), transparent: true, depthWrite: false }), TX, 1.13, 1.256);
  for (let x = T0 + 0.6; x < T0 + TL - 0.4; x += 2.85) mk(g, rb(0.08, 0.05, 0.02, 0.01), M.marker, x, 1.02, 1.256);
  for (const z of [0.5, -0.5]) mk(g, rb(TL - 0.3, 0.3, 0.12, 0.02), M.black, TX, 0.93, z);
  for (const z of [0.82, -0.82]) { mk(g, rb(0.14, 0.82, 0.14, 0.02), M.black, T0 + 2.1, 0.69, z); mk(g, rb(0.3, 0.05, 0.3, 0.02), M.black, T0 + 2.1, 0.27, z); }
  mk(g, rodGeo(V3(T0 + 2.1, 0.95, 0.9), V3(T0 + 2.1, 0.95, 1.12), 0.02), M.steel); mk(g, rodGeo(V3(T0 + 2.1, 0.95, 1.12), V3(T0 + 2.1, 0.8, 1.14), 0.02), M.steel);
  const skirt = mk(g, rb(6.3, 0.68, 0.035, 0.02), new THREE.MeshPhysicalMaterial({ color: 0x2b3136, roughness: 0.4, metalness: 0.4, clearcoat: 0.6 }), T0 + 6.3, 0.74, 1.21);
  mk(g, new THREE.PlaneGeometry(6.2, 0.04), new THREE.MeshBasicMaterial({ color: hdr(1.4, 1.1, 0.1) }), skirt.position.x, 0.44, 1.23);
  const axles = [T0 + 10.35, T0 + 11.66, T0 + 12.97];
  axles.forEach((x, i) => { const lift = i === 0 ? 0.16 : 0; placeWheel(x, 0.54 + lift, 1.02, 0.54, 0.385, {}); mk(g, new THREE.CylinderGeometry(0.08, 0.08, 1.9, 12), M.black, x, 0.54 + lift, 0).rotation.x = PI / 2; });
  for (const sz of [1, -1]) { mk(g, rb(4.3, 0.05, 0.66, 0.02), M.black, T0 + 11.66, 1.12, sz * 0.96); mk(g, rb(0.03, 0.62, 0.66, 0.01), M.rubber, T0 + 13.5, 0.62, sz * 0.96); }
  K.len = T0 + TL;
  g.visible = false;
  return K;
}

const noiseCache = new WeakMap();
function noiseBuf(ac, brown) {
  let c = noiseCache.get(ac); if (!c) noiseCache.set(ac, (c = {}));
  const k = brown ? 'b' : 'w'; if (c[k]) return c[k];
  const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = b.getChannelData(0); let v = 0;
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { v = (v + 0.02 * w) / 1.02; d[i] = v * 3.5; } else d[i] = w; }
  return (c[k] = b);
}
const silent = { set() {}, stop() {} };
function trainVoice(ac) { // zumzetul invertoarelor (doua tonuri care urca cu viteza) + rulajul pe sine
  if (!ac) return silent;
  const out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
  const o1 = ac.createOscillator(), o2 = ac.createOscillator(); o1.type = 'sawtooth'; o2.type = 'triangle';
  const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 4; const wg = ac.createGain(); wg.gain.value = 0;
  o1.connect(bp); o2.connect(bp); bp.connect(wg).connect(out);
  const n = ac.createBufferSource(); n.buffer = noiseBuf(ac, true); n.loop = true;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 200; const rg = ac.createGain(); rg.gain.value = 0; n.connect(lp).connect(rg).connect(out);
  const h = ac.createBufferSource(); h.buffer = noiseBuf(ac, false); h.loop = true;
  const hp = ac.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 3200; hp.Q.value = 0.8; const hg = ac.createGain(); hg.gain.value = 0; h.connect(hp).connect(hg).connect(out);
  o1.start(); o2.start(); n.start(); h.start();
  return {
    set(v, near, braking) {
      const t = ac.currentTime, f = 140 + 1050 * v;
      o1.frequency.setTargetAtTime(f, t, 0.1); o2.frequency.setTargetAtTime(f * 1.5, t, 0.1); bp.frequency.setTargetAtTime(f * 1.3, t, 0.1);
      wg.gain.setTargetAtTime(0.035 * Math.min(1, v * 4), t, 0.15); rg.gain.setTargetAtTime(0.7 * v, t, 0.15);
      hg.gain.setTargetAtTime(braking && v < 0.18 && v > 0.01 ? 0.03 : 0.012 * v, t, 0.1); out.gain.setTargetAtTime(near, t, 0.12);
    },
    stop() { out.gain.setTargetAtTime(0, ac.currentTime, 0.4); setTimeout(() => { [o1, o2, n, h].forEach(x => { try { x.stop(); } catch {} }); out.disconnect(); }, 2500); },
  };
}
function dieselVoice(ac) { // motorul diesel: ardere la turatie variabila, filtru care se deschide la sarcina, suieratul turbinei
  if (!ac) return silent;
  const out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
  const o = ac.createOscillator(), o2 = ac.createOscillator(); o.type = 'sawtooth'; o2.type = 'square';
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 3; const eg = ac.createGain(); eg.gain.value = 0.16;
  o.connect(lp); o2.connect(lp); lp.connect(eg).connect(out);
  const tb = ac.createOscillator(); tb.type = 'sine'; const tg = ac.createGain(); tg.gain.value = 0; tb.connect(tg).connect(out);
  const n = ac.createBufferSource(); n.buffer = noiseBuf(ac, true); n.loop = true; const ng = ac.createGain(); ng.gain.value = 0; const nl = ac.createBiquadFilter(); nl.type = 'lowpass'; nl.frequency.value = 400; n.connect(nl).connect(ng).connect(out);
  o.start(); o2.start(); tb.start(); n.start();
  return {
    set(rpm, load, near, roll) {
      const t = ac.currentTime, f = rpm / 20;
      o.frequency.setTargetAtTime(f, t, 0.06); o2.frequency.setTargetAtTime(f / 2, t, 0.06); lp.frequency.setTargetAtTime(160 + rpm * 0.25 + load * 500, t, 0.08);
      tb.frequency.setTargetAtTime(1800 + rpm * 1.6, t, 0.2); tg.gain.setTargetAtTime(0.006 + 0.012 * load, t, 0.2);
      ng.gain.setTargetAtTime(0.35 * roll, t, 0.15); out.gain.setTargetAtTime(near, t, 0.12);
    },
    stop() { out.gain.setTargetAtTime(0, ac.currentTime, 0.4); setTimeout(() => { [o, o2, tb, n].forEach(x => { try { x.stop(); } catch {} }); out.disconnect(); }, 2500); },
  };
}
function hiss(ac, dur = 0.9, vol = 0.18, f = 3000) { // aer comprimat: frana, usi
  if (!ac) return; const t = ac.currentTime;
  const s = ac.createBufferSource(), hp = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf(ac, false);
  hp.type = 'highpass'; hp.frequency.value = f; s.connect(hp).connect(g).connect(ac.destination);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.start(t); s.stop(t + dur + 0.05);
}
function beeps(ac, n = 6) { if (!ac) return; const t = ac.currentTime; for (let i = 0; i < n; i++) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 1180; o.connect(g).connect(ac.destination); g.gain.setValueAtTime(0.0001, t + i * 0.22); g.gain.exponentialRampToValueAtTime(0.07, t + i * 0.22 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.22 + 0.13); o.start(t + i * 0.22); o.stop(t + i * 0.22 + 0.15); } }
function airHorn(ac, parts) { // claxonul pneumatic pe doua tonuri (terta mare), cu atac usor ca la aerul care intra in palnie
  if (!ac) return; const t = ac.currentTime;
  for (const [d, dur] of parts) for (const f of [233, 294]) {
    const o = ac.createOscillator(), bp = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(f * 0.94, t + d); o.frequency.linearRampToValueAtTime(f, t + d + 0.08);
    bp.type = 'bandpass'; bp.frequency.value = f * 3; bp.Q.value = 0.7; o.connect(bp).connect(g).connect(ac.destination);
    g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.11, t + d + 0.06); g.gain.setValueAtTime(0.11, t + d + dur - 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + d + dur);
    o.start(t + d); o.stop(t + d + dur + 0.05);
  }
}
function tick(ac, hi) { if (!ac) return; const t = ac.currentTime; const s = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf(ac, false); bp.type = 'bandpass'; bp.frequency.value = hi ? 3800 : 2600; bp.Q.value = 3; s.connect(bp).connect(g).connect(ac.destination); g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03); s.start(t); s.stop(t + 0.05); }

export function createVehicles({ scene, camera, renderer, ticks, FLOOR_Y, small, audio, chime, dim = () => {} }) {
  const M = materials();
  const RAIL_Y = FLOOR_Y + 0.42;
  const fill = new THREE.DirectionalLight(0xe6eeff, 0); scene.add(fill, fill.target);
  const beam = new THREE.SpotLight(0xf2f5ff, 0, 80, 0.36, 0.55, 1.1); scene.add(beam, beam.target);
  const glow = new THREE.PointLight(0xffd9a8, 0, 16, 1.6); scene.add(glow);
  const H = location.hash, HOLD = /[#&]hold/.test(H), VC = (H.match(/vcam=([-\d.,]+)/) || [])[1]?.split(',').map(Number);
  let TR = null, TRK = null, TK = null, active = null;
  const lanes = (() => {
    const t = canvasTex(256, 16, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fff'; c.fillRect(0, 0, w * 0.5, h); }, { repeat: [400 / 12, 1] });
    const m = new THREE.MeshBasicMaterial({ map: t, color: 0xdfe3e6, transparent: true, opacity: 0, depthWrite: false });
    const g = new THREE.Group(); for (const z of [-2.05, 2.05]) { const p = mk(g, new THREE.PlaneGeometry(400, 0.15), m, 0, 0, z); p.rotation.x = -PI / 2; }
    g.visible = false; scene.add(g); g.userData.m = m; return g;
  })();
  const getTrain = () => { if (!TR) { TR = buildTrain(M); TRK = buildTrack(M); scene.add(TR.g, TRK); } return TR; };
  const getTruck = () => { if (!TK) { TK = buildTruck(M); scene.add(TK.g); } return TK; };
  const setLamp = (m, k) => { m.color.copy(m.userData.base || (m.userData.base = m.color.clone())).multiplyScalar(k); for (const c of m.userData.clones || []) { c.color.copy(c.userData.base || (c.userData.base = c.color.clone())).multiplyScalar(k); } };

  const hall = { k: 1 };
  const dimTo = (k, d = 1) => gsap.to(hall, { k, duration: d, ease: 'sine.inOut', onUpdate: () => dim(hall.k) });
  function end() {
    if (!active) return; active.voice.stop(); dimTo(1, 1.2);
    for (const o of [TR?.g, TRK, TK?.g, lanes]) if (o) o.visible = false;
    beam.intensity = 0; glow.intensity = 0; fill.intensity = 0; active = null;
  }

  function runTrain() {
    if (active) return false;
    const T = getTrain(), ac = audio();
    const cx = camera.position.x, z = camera.position.z - (small ? 20 : 13.5);
    TRK.position.set(cx, RAIL_Y - 0.8, z); TRK.userData.cat.position.y = 9; TRK.visible = true;
    const S = { x: cx - 88, door: 0, plug: 0 }, xStop = cx + T.stopOffset;
    T.g.position.set(S.x, RAIL_Y, z); T.g.visible = true;
    fill.position.set(cx + 6, FLOOR_Y + 5, z + 20); fill.target.position.set(cx, RAIL_Y + 2, z);
    active = { kind: 'train', S, z, cx, lastX: S.x, v: 0, voice: trainVoice(ac), braking: true };
    T.displays.forEach(d => { d.m.map = d.run; });
    setLamp(M.headTrain, 12); setLamp(M.tailTrain, 10); M.doorLed.color.setRGB(0.12, 0.12, 0.12);
    dimTo(0.07, 1.2);
    const tl = gsap.timeline({ onComplete: end });
    tl.to(TRK.position, { y: RAIL_Y, duration: 0.9, ease: 'power2.out' }, 0)
      .to(TRK.userData.cat.position, { y: 0, duration: 1.2, ease: 'power3.out' }, 0.1)
      .to(fill, { intensity: 0.55, duration: 1.2 }, 0)
      .to(glow, { intensity: 0, duration: 1 }, 0.5)
      .to(S, { x: xStop, duration: 7.6, ease: 'power2.out' }, 0.3)
      .addLabel('stop', 7.9)
      .call(() => { hiss(audio(), 1.1, 0.14, 2400); active.braking = false; }, null, 'stop')
      .call(() => { M.doorLed.color.setRGB(0.3, 2.6, 0.7); hiss(audio(), 0.6, 0.09, 1800); chime(); T.displays.forEach(d => { d.m.map = d.stop; }); }, null, 'stop+=0.8')
      .to(S, { plug: 1, duration: 0.35, ease: 'power2.out' }, 'stop+=0.8')
      .to(S, { door: 1, duration: 1.1, ease: 'power2.inOut' }, 'stop+=1.1')
      .addLabel('open', 'stop+=2.2')
      .call(() => { M.doorLed.color.setRGB(2.6, 0.25, 0.12); beeps(audio(), 6); }, null, 'open+=4')
      .to(S, { door: 0, duration: 1.1, ease: 'power2.inOut' }, 'open+=5.4')
      .to(S, { plug: 0, duration: 0.3, ease: 'power2.in' }, 'open+=6.5')
      .call(() => { M.doorLed.color.setRGB(0.12, 0.12, 0.12); T.displays.forEach(d => { d.m.map = d.run; }); }, null, 'open+=6.8')
      .to(S, { x: xStop + 290, duration: 11, ease: 'power2.in' }, 'open+=7.4')
      .to(TRK.position, { y: RAIL_Y - 0.8, duration: 0.9, ease: 'power2.in' }, '>-0.3')
      .to(TRK.userData.cat.position, { y: 9, duration: 0.9, ease: 'power2.in' }, '<')
      .to([fill, glow], { intensity: 0, duration: 0.9 }, '<');
    if (HOLD) tl.call(() => tl.pause(), null, 'open+=0.5');
    return true;
  }
  function updTrain(t, dt) {
    const T = TR, { S } = active, dx = S.x - active.lastX; active.lastX = S.x;
    active.v += (dx / dt - active.v) * Math.min(1, dt * 6);
    const sp = Math.abs(active.v);
    T.g.position.x = S.x;
    T.g.rotation.x = Math.sin(t * 1.9) * 0.0022 * Math.min(1, sp / 15);
    for (const w of T.wheels) w.rotation.z -= dx / RW;
    for (const d of T.doors) d.mesh.position.set(d.dir * 1.08 * S.door, 0, 0.075 * S.plug);
    beam.position.set(S.x - 0.4, RAIL_Y + 1.3, active.z); beam.target.position.set(S.x + 30, RAIL_Y - 0.5, active.z);
    beam.intensity = S.x < active.cx + 60 ? 420 : 0;
    glow.position.set(S.x + T.stopOffset * 0 - 30, RAIL_Y + 2.6, active.z + 2.6);
    if (T.spark) { const m = T.spark.material; m.opacity = Math.max(0, m.opacity - dt * 9); if (sp > 6 && Math.random() < dt * 2.5) { m.opacity = 1; T.spark.scale.setScalar(0.3 + Math.random() * 0.6); } }
    const span0 = S.x - T.len, d = Math.max(0, span0 - active.cx, active.cx - S.x);
    active.voice.set(Math.min(1, sp / 32), 1 / (1 + (d / 26) ** 2), active.braking);
    active.ref = V3(S.x, RAIL_Y, active.z);
  }

  function runTruck() {
    if (active) return false;
    const K = getTruck(), ac = audio();
    const cx = camera.position.x, z = camera.position.z - (small ? 23 : 18);
    const S = { x: cx + 58, steer: 0, blink: 0, flash: 0 }, xStop = cx - (small ? 1.2 : 6.5);
    K.g.position.set(S.x, FLOOR_Y, z); K.g.visible = true;
    lanes.position.set(cx, FLOOR_Y + 0.012, z); lanes.visible = true;
    fill.position.set(cx + 6, FLOOR_Y + 5, z + 20); fill.target.position.set(cx, FLOOR_Y + 2, z);
    active = { kind: 'truck', S, z, cx, lastX: S.x, v: 0, a: 0, pitch: 0, pv: 0, voice: dieselVoice(ac), blinkT: 0, on: false, accel: false };
    setLamp(M.lamp, 9); setLamp(M.tail, 8);
    dimTo(0.07, 1.2);
    const tl = gsap.timeline({ onComplete: end });
    tl.to(lanes.userData.m, { opacity: 0.38, duration: 0.8 }, 0)
      .to(fill, { intensity: 0.5, duration: 1 }, 0)
      .to(S, { x: xStop, duration: 5.6, ease: 'power2.out' }, 0.2)
      .to(S, { steer: 0.07, duration: 1.1, ease: 'sine.inOut' }, 2.6).to(S, { steer: 0, duration: 1.3, ease: 'sine.inOut' }, 3.7)
      .addLabel('stop', 5.8)
      .call(() => hiss(audio(), 0.9, 0.2, 2600), null, 'stop')
      .call(() => airHorn(audio(), [[0, 0.32], [0.45, 1.05]]), null, 'stop+=0.6')
      .to(S, { flash: 1, duration: 0.08, yoyo: true, repeat: 3 }, 'stop+=0.6')
      .call(() => { S.blink = 1; }, null, 'stop+=2.0')
      .call(() => { active.accel = true; }, null, 'stop+=3.4')
      .to(S, { steer: -0.06, duration: 1.0, ease: 'sine.inOut' }, 'stop+=3.4').to(S, { steer: 0, duration: 1.4 }, 'stop+=4.6')
      .to(S, { x: xStop - 125, duration: 8.5, ease: 'power2.in' }, 'stop+=3.4')
      .call(() => { S.blink = 0; }, null, 'stop+=5.6')
      .to(lanes.userData.m, { opacity: 0, duration: 0.8 }, '>-0.8')
      .to(fill, { intensity: 0, duration: 0.8 }, '<');
    if (HOLD) tl.call(() => tl.pause(), null, 'stop+=1.2');
    return true;
  }
  const GEARS = [[0, 5], [5, 10], [10, 16], [16, 40]];
  function updTruck(t, dt) {
    const K = TK, A = active, { S } = A, dx = S.x - A.lastX; A.lastX = S.x;
    const v = -dx / dt, pv = A.v; A.v += (v - A.v) * Math.min(1, dt * 6);
    A.a += ((A.v - pv) / dt - A.a) * Math.min(1, dt * 4);
    K.g.position.x = S.x;
    for (const { w, R } of K.wheels) w.rotation.z += -dx / R;
    for (const f of K.front) f.rotation.y = S.steer;
    const target = clamp(-A.a * 0.0045, -0.025, 0.03);
    A.pv += ((target - A.pitch) * 60 - A.pv * 9) * dt; A.pitch += A.pv * dt; K.pivot.rotation.z = A.pitch;
    const fl = 1 + S.flash * 1.6; setLamp(M.lamp, 9 * fl);
    beam.position.set(S.x - 0.3, FLOOR_Y + 1.0, A.z); beam.target.position.set(S.x - 30, FLOOR_Y, A.z); beam.intensity = (S.x < A.cx + 55 ? 380 : 0) * fl;
    if (S.blink) { A.blinkT += dt; const on = (A.blinkT % 0.76) < 0.38; if (on !== A.on) { A.on = on; tick(audio(), on); } M.amber.color.setRGB(on ? 3.2 : 0.25, on ? 1.4 : 0.1, 0); }
    else if (A.on) { A.on = false; M.amber.color.setRGB(0.25, 0.1, 0); }
    const sp = Math.max(0, A.v), gi = GEARS.findIndex(([lo, hi]) => sp < hi), [lo, hi] = GEARS[Math.max(0, gi)];
    const rpm = A.accel ? 850 + 950 * clamp((sp - lo) / (hi - lo), 0, 1) : 600 + 700 * clamp(sp / 25, 0, 1);
    const d = Math.max(0, S.x - A.cx - 4, A.cx - (S.x + K.len));
    A.voice.set(rpm, A.accel ? 0.9 : 0.15, 1 / (1 + (d / 24) ** 2), Math.min(1, sp / 25));
    A.ref = V3(S.x, FLOOR_Y, A.z);
  }

  ticks.add((t, dt) => {
    if (!active || dt <= 0) return;
    if (active.kind === 'train') updTrain(t, dt); else updTruck(t, dt);
  });

  async function prepare() {
    getTrain(); getTruck();
    const objs = [TR.g, TRK, TK.g], far = 1e5;
    if (active) return;
    for (const o of objs) { o.userData.px = o.position.x; o.position.x = far; o.visible = true; }
    try { await renderer.compileAsync(scene, camera); } catch {}
    for (const o of objs) { if (o.position.x === far) o.position.x = o.userData.px; }
    if (!active) for (const o of objs) o.visible = false;
  }
  function debugCam() { if (!VC || !active?.ref) return; const r = active.ref; camera.position.set(r.x + VC[0], r.y + VC[1], r.z + VC[2]); camera.lookAt(r.x + VC[3], r.y + VC[4], r.z + VC[5]); }
  return { train: runTrain, truck: runTruck, prepare, debugCam, get busy() { return !!active; } };
}
