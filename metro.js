import { THREE, stage, canvasTex, concrete, skippable, fontsReady, jumpToEnd, small } from './H-common.js';
import { T } from './lang.js';
import { latestPrize, medalTally, firstYear, lastYear, resTxt, medalOf, pretty, fmtDate, displayed, competitions, isPrize } from './A-common.js';
import { sound } from './sound.js';
import { COLS, ROWS, GEOM } from './board-rows.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
await fontsReady();
const { scene, camera, ticks, bloomPass } = stage(document.getElementById('c1'), { bloom: [0.75, 0.5, 0.92], exposure: 0.95, fov: 62 });
scene.background = new THREE.Color(0x07090b);
scene.fog = new THREE.FogExp2(0x0a0c0e, 0.02);
scene.environmentIntensity = 0.3;

const TUN_END = -330, STOP_Z = -356;        // tunelul se termina la -330; trenul opreste la -356
const LEN = 345;

const concreteTex = canvasTex(512, 512, (c, w, h) => concrete(c, w, h, [96, 98, 99]), { repeat: [6, LEN / 5] });
const vault = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, LEN, 64, 1, true, 0, Math.PI * 2),
  new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.92, metalness: 0, side: THREE.BackSide, color: 0x8a8d90 }));
vault.rotation.x = Math.PI / 2; vault.position.set(0, 1.0, 10 - LEN / 2); scene.add(vault);

const ribGeo = new THREE.TorusGeometry(3.22, 0.07, 6, 64);
const ribs = new THREE.InstancedMesh(ribGeo, new THREE.MeshStandardMaterial({ color: 0x3b4045, metalness: 0.8, roughness: 0.45 }), Math.floor(LEN / 6));
const m4 = new THREE.Matrix4();
for (let i = 0; i < ribs.count; i++) { m4.makeTranslation(0, 1.0, 8 - i * 6); ribs.setMatrixAt(i, m4); }
scene.add(ribs);

const lamps = [];
const lampMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.12, 0.9), new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 3.2, 2.0) }), Math.floor(LEN / 9));
for (let i = 0; i < lampMesh.count; i++) {
  const side = i % 2 ? 1 : -1, z = 4 - i * 9;
  m4.makeTranslation(side * 2.95, 2.55, z); lampMesh.setMatrixAt(i, m4); lamps.push(new THREE.Vector3(side * 2.75, 2.45, z));
}
scene.add(lampMesh);
for (const s of [-1, 1]) for (const y of [1.9, 2.05]) {
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, LEN, 6), new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.6 }));
  cab.rotation.x = Math.PI / 2; cab.position.set(s * 3.02, y, 10 - LEN / 2); scene.add(cab);
}

const mirror = new Reflector(new THREE.PlaneGeometry(6.2, LEN + 120), {
  textureWidth: Math.floor(innerWidth * (small ? 0.35 : 0.45)), textureHeight: Math.floor(innerHeight * (small ? 0.35 : 0.45)), color: 0x6a6f74, clipBias: 0.003 });
mirror.rotation.x = -Math.PI / 2; mirror.position.set(0, -0.01, 10 - (LEN + 120) / 2); scene.add(mirror);
const ballastTex = canvasTex(512, 512, (c, w, h) => {
  c.fillStyle = '#1b1d1f'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const g = 20 + Math.random() * 45; c.fillStyle = `rgba(${g},${g},${g + 2},${0.5 + Math.random() * 0.5})`; c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 2 + Math.random() * 3); }
  for (let i = 0; i < 26; i++) { const x = Math.random() * w, y = Math.random() * h, r = 20 + Math.random() * 60; c.save(); c.globalCompositeOperation = 'destination-out'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }
}, { repeat: [1.5, LEN / 3] });
const ballast = new THREE.Mesh(new THREE.PlaneGeometry(6.2, LEN + 120), new THREE.MeshStandardMaterial({ map: ballastTex, transparent: true, roughness: 0.95 }));
ballast.rotation.x = -Math.PI / 2; ballast.position.set(0, 0.0, 10 - (LEN + 120) / 2); scene.add(ballast);

const sleeperN = Math.floor((LEN + 100) / 0.7);
const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(2.5, 0.12, 0.26), new THREE.MeshStandardMaterial({ color: 0x2c2a28, roughness: 0.9 }), sleeperN);
for (let i = 0; i < sleeperN; i++) { m4.makeTranslation(0, 0.06, 6 - i * 0.7); sleepers.setMatrixAt(i, m4); }
scene.add(sleepers);
const steel = new THREE.MeshStandardMaterial({ color: 0x9aa2a8, metalness: 1, roughness: 0.22 });
for (const x of [-0.72, 0.72]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.16, LEN + 100), steel); r.position.set(x, 0.2, 6 - (LEN + 100) / 2); scene.add(r); }

const tileTex = canvasTex(512, 512, (c, w, h) => {
  c.fillStyle = '#dce3e1'; c.fillRect(0, 0, w, h);
  const n = 8, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 214 + Math.random() * 16; c.fillStyle = `rgb(${v},${v + 6},${v + 4})`; c.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); }
  c.fillStyle = 'rgba(150,160,158,.85)'; for (let i = 0; i <= n; i++) { c.fillRect(i * s - 2, 0, 4, h); c.fillRect(0, i * s - 2, w, 4); }
}, { repeat: [36, 2.6] });
const tileMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.22, metalness: 0 });
const HALL_Z0 = TUN_END, HALL_LEN = 100, HZ = HALL_Z0 - HALL_LEN / 2;
const wallR = new THREE.Mesh(new THREE.PlaneGeometry(HALL_LEN, 6), tileMat); wallR.rotation.y = -Math.PI / 2; wallR.position.set(8.2, 3, HZ); scene.add(wallR);
const wallL = new THREE.Mesh(new THREE.PlaneGeometry(HALL_LEN, 6), tileMat); wallL.rotation.y = Math.PI / 2; wallL.position.set(-3.6, 3, HZ); scene.add(wallL);
const head = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshStandardMaterial({ color: 0x2a2e31, roughness: 0.9 }));
head.position.set(2.3, 3, HALL_Z0 + 0.01); head.rotation.y = Math.PI; scene.add(head);
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(12, HALL_LEN), new THREE.MeshStandardMaterial({ color: 0x2b3034, roughness: 0.7, metalness: 0.3 }));
ceil.rotation.x = Math.PI / 2; ceil.position.set(2.3, 6, HZ); scene.add(ceil);
for (const x of [0, 3.2, 6.2]) { const strip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, HALL_LEN - 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.6, 1.7) })); strip.position.set(x, 5.95, HZ); scene.add(strip); }
const plat = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.05, HALL_LEN), new THREE.MeshStandardMaterial({ map: concreteTex, color: 0x9a9c9e, roughness: 0.8 }));
plat.position.set(4.9, 0.52, HZ); scene.add(plat);
const terrazzo = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#b9bdbb'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const v = 120 + Math.random() * 120; c.fillStyle = `rgb(${v},${v},${v - 4})`; c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3); } }, { repeat: [3, 40] });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(6.6, HALL_LEN), new THREE.MeshStandardMaterial({ map: terrazzo, roughness: 0.12, metalness: 0.05 }));
floor.rotation.x = -Math.PI / 2; floor.position.set(4.9, 1.051, HZ); scene.add(floor);
const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.32, HALL_LEN), new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.5 }));
edge.rotation.x = -Math.PI / 2; edge.position.set(1.85, 1.053, HZ); scene.add(edge);
for (let z = HALL_Z0 - 3; z > HALL_Z0 - HALL_LEN + 4; z -= 11) {
  const col = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5, 0.55), new THREE.MeshStandardMaterial({ color: 0xa7b0b6, metalness: 0.9, roughness: 0.32 }));
  col.position.set(4.3, 3.5, z); scene.add(col);
}

const SIGN_Z = STOP_Z - 9;
const signTex = canvasTex(2048, 300, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d4fb5'); g.addColorStop(1, '#0a3f93'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 10; c.strokeRect(22, 22, w - 44, h - 44);
  c.fillStyle = '#fff'; c.beginPath(); c.arc(150, h / 2, 82, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#0a3f93'; c.font = '900 120px Overpass'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('M', 150, h / 2 + 8);
  c.fillStyle = '#fff'; c.textAlign = 'left'; c.font = '900 150px Overpass'; c.fillText('Ioan Cristian CHELARU', 280, h / 2 + 10);
}, { srgb: true });
const sign = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.35, 0.12), [
  null, null, null, null, null, null].map((_, i) => i === 5 || i === 4
    ? new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.0, roughness: 0.25, metalness: 0.1 })
    : new THREE.MeshStandardMaterial({ color: 0x1d2a3a, metalness: 0.8, roughness: 0.4 })));
sign.rotation.y = -Math.PI / 2; sign.position.set(8.1, 3.4, SIGN_Z); scene.add(sign);
const signMat = sign.material[4];

export const pass = { k: 0, led: 0, target: null };   // target = dreptunghiul panoului din sala (px), pus de pass.js
const BW_ = COLS * (GEOM.CW + GEOM.GAP) + 0.6, BH_ = ROWS.length * (GEOM.CHh + GEOM.ROWG) + 0.6;   // dimensiunile panoului din sala (unitati)
const ledCanvas = document.createElement('canvas'); ledCanvas.width = 2048; ledCanvas.height = Math.round(2048 * BH_ / BW_);
const ledTex = new THREE.CanvasTexture(ledCanvas); ledTex.colorSpace = THREE.SRGBColorSpace; ledTex.anisotropy = 8;
const LP = latestPrize();
const LP_NAME = `${pretty(LP.code)} ${LP.date.slice(0, 4)}`;         // „AcadNet 2026”
const LP_RES = resTxt(LP.result).split(' · ');                        // [„Aur”, „Locul 1”]
const ledMsg = `${T('Stația anterioară', 'Previous station')}  ${LP_NAME} · ${LP_RES[0]}`;
let ledOff = 0;
const BTONE = { white: [255, 255, 255], dim: [154, 163, 168], led: [255, 178, 26], gold: [255, 201, 58], silver: [223, 230, 236], bronze: [227, 154, 92], plat: [217, 241, 255] };
function drawLED() {
  const c = ledCanvas.getContext('2d'), w = ledCanvas.width, h = ledCanvas.height, s = w / BW_;
  c.fillStyle = '#111314'; c.fillRect(0, 0, w, h);
  const { CW, CHh, GAP, ROWG } = GEOM;
  ROWS.forEach((row, r) => {
    for (let k = 0; k < COLS; k++) {
      const tn = BTONE[row.tail && k >= COLS - 8 ? row.tail : row.tone], ch = (row.text[k] || ' ');
      const x = (0.3 + k * (CW + GAP)) * s, y = (0.3 + r * (CHh + ROWG)) * s, cw = CW * s, chh = CHh * s;
      const g = c.createLinearGradient(0, y, 0, y + chh); g.addColorStop(0, '#202326'); g.addColorStop(0.5, '#16181a'); g.addColorStop(1, '#202326');
      c.fillStyle = g; c.fillRect(x, y, cw, chh);
      if (ch !== ' ') {
        c.fillStyle = 'rgb(' + tn.map(v => Math.round(v * 0.957)).join(',') + ')'; c.font = '800 ' + (chh * 0.78) + 'px Overpass'; c.textAlign = 'center'; c.textBaseline = 'middle';
        if (row.tone === 'led') { c.shadowColor = 'rgba(255,170,20,.55)'; c.shadowBlur = chh * 0.12; }
        c.fillText(ch, x + cw / 2, y + chh / 2 + chh * 0.06); c.shadowBlur = 0;
      }
      c.fillStyle = '#060707'; c.fillRect(x, y + chh / 2 - chh * 0.01, cw, Math.max(1, chh * 0.02));   // fanta balamalei
    }
  });
  c.strokeStyle = '#a7b0b6'; c.lineWidth = 0.1 * s; c.strokeRect(0.05 * s, 0.05 * s, w - 0.1 * s, h - 0.1 * s);   // rama
  ledTex.needsUpdate = true;
}
drawLED();
const led = new THREE.Group();
const LW = 3.6, LH = LW * BH_ / BW_;   // latimea panoului din statie; inaltimea dupa proportiile panoului din sala
const ledBox = new THREE.Mesh(new THREE.BoxGeometry(LW + 0.06, LH + 0.06, 0.1), new THREE.MeshStandardMaterial({ color: 0x111314, metalness: 0.5, roughness: 0.55 }));
const ledFace = new THREE.Mesh(new THREE.PlaneGeometry(LW, LH), new THREE.MeshBasicMaterial({ map: ledTex, color: new THREE.Color(1.15, 1.15, 1.15) }));
ledFace.position.z = 0.052; led.add(ledBox, ledFace);
for (const x of [-LW / 3, LW / 3]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.4), steel); rod.position.set(x, LH / 2 + 0.7, -0.02); led.add(rod); }
led.position.set(3.2, 4.3, STOP_Z - 13); led.rotation.y = -0.35; scene.add(led);

const TH = './thumbs/';
function lightbox({ w, h, px = 900, draw, img, glow = 0.55 }) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const paint = im => { draw(c.getContext('2d'), c.width, c.height, im); tex.needsUpdate = true; };
  paint(null);
  if (img) { const im = new Image(); im.onload = () => paint(im); im.src = TH + img + '.jpg'; }
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.12), new THREE.MeshStandardMaterial({ color: 0xa7b0b6, metalness: 0.95, roughness: 0.3 }));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: glow, roughness: 0.18 }));
  face.position.z = 0.062; g.add(frame, face); return g;
}
const say = (c, lines, x, y, size, color, weight = 900, lh = 1.02) => { c.fillStyle = color; c.font = `${weight} ${size}px Overpass`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; lines.forEach((l, i) => c.fillText(l, x, y + i * size * lh)); };
const sayFit = (c, text, x, y, size, maxW, color, weight = 900) => { let fs = size; c.font = `${weight} ${fs}px Overpass`; while (fs > 14 && c.measureText(text).width > maxW) { fs -= 2; c.font = `${weight} ${fs}px Overpass`; } say(c, [text], x, y, fs, color, weight); };
const sheet = (c, im, x, y, wMax, hMax, rot = -0.03) => {
  if (!im) { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x, y, wMax, hMax); return; }
  const s = Math.min(wMax / im.width, hMax / im.height), iw = im.width * s, ih = im.height * s;
  c.save(); c.translate(x + wMax / 2, y + hMax / 2); c.rotate(rot); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 30; c.shadowOffsetY = 12;
  c.fillStyle = '#fff'; c.fillRect(-iw / 2 - 10, -ih / 2 - 10, iw + 20, ih + 20); c.shadowColor = 'transparent'; c.drawImage(im, -iw / 2, -ih / 2, iw, ih); c.restore();
};
const disc = (c, x, y, r, a, b) => { const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, a); g.addColorStop(0.5, b); g.addColorStop(1, a); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };

const BILL = [
  { img: '2024-06-04_Infomatrix_Hackathon_Platina-Locul1', bg: ['#0d1b2e', '#1d3557'], k: T('Platină, peste aur.', 'Platinum, above gold.'), s: T('Infomatrix 2024, hackathon. Locul I.', 'Infomatrix 2024, hackathon. First place.'), m: ['#eef3f7', '#9fb4c4'] },
  { img: '2026-04-17_IATI_Informatica_Bronz', bg: ['#2b1608', '#5a2f12'], k: T('Bronz în Bulgaria.', 'Bronze in Bulgaria.'), s: T('IATI 2026, Bulgaria. Medalia care a deschis ICHB.', 'IATI 2026, Bulgaria. The medal that opened ICHB.'), m: ['#c07a3f', '#f0b07a'] },
  { map: true },
  { img: '2025-04-18_ONI_Informatica_Aur', bg: ['#2a2205', '#5c4a08'], k: T('Aur la națională.', 'National gold.'), s: T('Olimpiada Națională de Informatică, 2025.', 'National Informatics Olympiad, 2025.'), m: ['#e3ae1c', '#fff0a8'] },
  { last: true },
];
BILL.forEach((b, i) => {
  const W = 4.6, H = 2.6;
  const bb = lightbox({ w: W, h: H, px: 1400, img: b.img, draw: (c, w, h, im) => {
    if (b.map) { // harta liniilor lui, ca afis de retea
      c.fillStyle = '#f4f6f5'; c.fillRect(0, 0, w, h);
      const ny = lastYear() - firstYear() + 1, NW = T(['Opt', 'Nouă', 'Zece', 'Unsprezece', 'Doisprezece'], ['Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'])[ny - 8] || String(ny);   // anii din date
      say(c, T(['Patru linii.', `${NW} ani.`], ['Four lines.', `${NW} years.`]), 70, 150, 96, '#22272b');
      say(c, [T(`Informatică, matematică, științe, IA și robotică, din ${firstYear()}.`, `Informatics, maths, science, AI and robotics, since ${firstYear()}.`)], 72, 330, 34, '#4a5258', 600);
      const cols = ['#0b5fd9', '#e0312b', '#f0a400', '#00a36c'];
      cols.forEach((col, j) => { c.strokeStyle = col; c.lineWidth = 16; c.lineJoin = 'round'; c.beginPath(); const y0 = 470 + j * 70;
        c.moveTo(70, y0); c.lineTo(520, y0); c.lineTo(620, y0 - 90 + j * 20); c.lineTo(1330, y0 - 90 + j * 20); c.stroke();
        for (let s = 0; s < 7; s++) { const x = 110 + s * 180 + j * 20; const y = x < 520 ? y0 : x < 620 ? y0 - (x - 520) * 0.9 : y0 - 90 + j * 20; c.fillStyle = '#fff'; c.strokeStyle = '#22272b'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill(); c.stroke(); } });
      return;
    }
    if (b.last) { // panou LED: ultima statie (cel mai recent premiu, din date)
      c.fillStyle = '#0a0a0a'; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(242,169,0,.06)'; for (let x = 8; x < w; x += 16) for (let y = 8; y < h; y += 16) c.fillRect(x - 3, y - 3, 6, 6);
      c.fillStyle = '#ffb21a'; c.textAlign = 'left'; const lab = T('Stația anterioară', 'Previous station'); let lf = 120; c.font = '900 120px Doto'; while (lf > 60 && c.measureText(lab).width > w - 160) { lf -= 6; c.font = `900 ${lf}px Doto`; } c.fillText(lab, 80, 250);
      let fs = 190; c.font = `900 ${fs}px Doto`; while (fs > 90 && c.measureText(LP_NAME).width > w - 150) { fs -= 10; c.font = `900 ${fs}px Doto`; }
      c.fillText(LP_NAME, 70, 500);
      say(c, [`${LP_RES.join(' · ')}. ${fmtDate(LP.date)}.`], 80, 640, 34, 'rgba(255,178,26,.75)', 600);
      return;
    }
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, b.bg[0]); g.addColorStop(1, b.bg[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
    disc(c, 150, 150, 70, ...b.m);
    say(c, [b.k], 70, 340, 110, '#fff');
    say(c, [b.s], 74, 420, 36, 'rgba(255,255,255,.82)', 600);
    sheet(c, im, w * 0.58, 70, w * 0.38, h - 140, i % 2 ? 0.035 : -0.03);
  } });
  bb.rotation.y = Math.PI / 2; bb.position.set(-3.52, 2.75, HALL_Z0 - 9 - i * 12.5); scene.add(bb);
});

const RIGHT = [
  { z: SIGN_Z + 11, img: LP.thumb ? LP.id : null, draw: (c, w, h, im) => { c.fillStyle = '#0b5fd9'; c.fillRect(0, 0, w, h); sayFit(c, LP_RES[0] + '.', 50, 140, 84, w - 100, '#fff'); sayFit(c, LP_NAME + (LP_RES[1] ? ', ' + LP_RES[1].toLowerCase() : '') + '.', 52, 200, 30, w - 100, 'rgba(255,255,255,.85)', 600); sheet(c, im, 60, 260, w - 120, h - 320, 0.02); } },
  { z: SIGN_Z - 10, draw: (c, w, h) => { // cifrele medaliilor, numarate din date
    c.fillStyle = '#22272b'; c.fillRect(0, 0, w, h);
    const M = medalTally(), n = M.total;
    say(c, T([`${n}${n % 100 >= 20 || (n && n % 100 === 0) ? ' de' : ''} medalii`, `din ${firstYear()}.`], [`${n} medals`, `since ${firstYear()}.`]), 50, 170, T(80, 92), '#fff');
    [['#eef3f7', '#9fb4c4', M.plat, T('platină', 'platinum')], ['#e3ae1c', '#fff0a8', M.gold, T('aur', 'gold')], ['#b4bcc5', '#eef1f4', M.silver, T('argint', 'silver')], ['#c07a3f', '#f0b07a', M.bronze, T('bronz', 'bronze')]]
      .forEach(([a, b2, k, t], j) => { disc(c, 100, 420 + j * 150, 50, a, b2); say(c, [`${k} ${t}`], 180, 440 + j * 150, 48, '#fff', 700); }); } },
  { z: SIGN_Z - 21, img: '2025-05-26_Infomatrix_Hackathon_Argint', draw: (c, w, h, im) => { c.fillStyle = '#dce3e1'; c.fillRect(0, 0, w, h); say(c, T(['Argint,', 'un an mai târziu.'], ['Silver,', 'one year on.']), 50, 140, T(66, 76), '#22272b'); say(c, ['Infomatrix 2025, hackathon.'], 52, 280, 30, '#4a5258', 600); sheet(c, im, 60, 320, w - 120, h - 380, -0.02); } },
];
for (const r of RIGHT) { const p = lightbox({ w: 1.7, h: 2.5, px: 760, img: r.img, draw: r.draw }); p.rotation.y = -Math.PI / 2; p.position.set(8.13, 2.75, r.z); scene.add(p); }
const notice = canvasTex(620, 860, (c, w, h) => {
  c.fillStyle = '#f7f5ef'; c.fillRect(0, 0, w, h);
  say(c, [T('Ultimele curse', 'Latest rides')], 40, 90, T(48, 52), '#22272b');
  c.fillStyle = '#e0312b'; c.fillRect(40, 120, w - 80, 6);
  const last5 = displayed(competitions).filter(a => isPrize(a.result)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  last5.forEach((a, i) => { const y = 200 + i * 128;
    say(c, [fmtDate(a.date.slice(0, 7))], 40, y, 26, '#6a7278', 700);
    sayFit(c, `${pretty(a.code)} · ${resTxt(a.result).split(' · ')[0]}`, 40, y + 44, 34, w - 80, '#22272b', 600); });
  c.fillStyle = 'rgba(230,220,180,.7)'; c.save(); c.translate(w / 2, 16); c.rotate(-0.05); c.fillRect(-80, -18, 160, 36); c.restore();
}, { srgb: true });
const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.86), new THREE.MeshStandardMaterial({ map: notice, roughness: 0.9 }));
paper.rotation.y = -Math.PI / 2; paper.rotation.z = 0.025; paper.position.set(8.12, 2.2, SIGN_Z + 5.6); scene.add(paper);

const wood = new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 0.6 });
for (const z of [SIGN_Z + 3, SIGN_Z - 15]) {
  const bench = new THREE.Group();
  for (let s = 0; s < 3; s++) { const slat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 2.2), wood); slat.position.set(-0.2 + s * 0.15, 0.48, 0); bench.add(slat); }
  for (const dz of [-0.9, 0.9]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.46, 0.06), new THREE.MeshStandardMaterial({ color: 0x3b4045, metalness: 0.8, roughness: 0.4 })); leg.position.set(-0.05, 0.23, dz); bench.add(leg); }
  bench.position.set(7.4, 1.05, z); scene.add(bench);
}

const clockC = document.createElement('canvas'); clockC.width = clockC.height = 512;
const clockTex = new THREE.CanvasTexture(clockC); clockTex.colorSpace = THREE.SRGBColorSpace;
function drawClock() {
  const c = clockC.getContext('2d'), r = 256, d = new Date();
  c.fillStyle = '#f7f9f8'; c.beginPath(); c.arc(r, r, r - 4, 0, 7); c.fill();
  c.fillStyle = '#22272b'; for (let i = 0; i < 60; i++) { c.save(); c.translate(r, r); c.rotate(i * Math.PI / 30); c.fillRect(-(i % 5 ? 3 : 7), -r + 22, i % 5 ? 6 : 14, i % 5 ? 18 : 46); c.restore(); }
  const hand = (a, len, wd, col) => { c.save(); c.translate(r, r); c.rotate(a); c.fillStyle = col; c.fillRect(-wd / 2, -len, wd, len + 30); c.restore(); };
  const s = d.getSeconds(), m = d.getMinutes() + s / 60, hh = (d.getHours() % 12) + m / 60;
  hand(hh * Math.PI / 6, 130, 18, '#22272b'); hand(m * Math.PI / 30, 196, 12, '#22272b'); hand(s * Math.PI / 30, 200, 5, '#e0312b');
  c.fillStyle = '#e0312b'; c.beginPath(); c.arc(r, r, 12, 0, 7); c.fill(); clockTex.needsUpdate = true;
}
drawClock(); setInterval(drawClock, 1000);
const clock = new THREE.Group();
const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 48), new THREE.MeshStandardMaterial({ color: 0x22272b, metalness: 0.7, roughness: 0.35 }));
body.rotation.x = Math.PI / 2; clock.add(body);
for (const sgn of [1, -1]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.38, 48), new THREE.MeshStandardMaterial({ map: clockTex, emissive: 0xffffff, emissiveMap: clockTex, emissiveIntensity: 0.25 })); f.position.z = 0.072 * sgn; if (sgn < 0) f.rotation.y = Math.PI; clock.add(f); }
const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.4), steel); rod.position.y = 1.6; clock.add(rod);
clock.position.set(3.2, 3.6, STOP_Z - 2.5); clock.rotation.y = -0.4; scene.add(clock);

scene.add(new THREE.HemisphereLight(0x9fb3c4, 0x1a1712, 0.18));
const head1 = new THREE.SpotLight(0xfff1dc, 60, 70, 0.42, 0.65, 1.4); head1.position.set(0, -0.3, 0);
camera.add(head1); camera.add(head1.target); head1.target.position.set(0, -1.4, -12); scene.add(camera);
const pools = Array.from({ length: 4 }, () => { const l = new THREE.PointLight(0xffc98a, 7, 11, 1.6); scene.add(l); return l; });
for (let z = HALL_Z0 - 10; z > HALL_Z0 - HALL_LEN; z -= 18) { const l = new THREE.PointLight(0xe8f0ff, 4.5, 20, 1.6); l.position.set(3.4, 5.4, z); scene.add(l); }

const RAIL = 18;           // metri intre imbinarile sinei
const VMAX = 150;          // viteza de la intrarea in tunel (m/s in scena: 358 m in 7,2 s, cu franare power3)
const snd = (() => {
  let ac = null, out = null, rumG = null, rumLP = null, src = null, squealed = false, lastClack = 0, white = null;
  const noise = (sec, brown) => { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate), d = b.getChannelData(0); let v = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { v = (v + 0.02 * w) / 1.02; d[i] = v * 3.5; } else d[i] = w; } return b; };
  function start() {
    ac = sound.ctx; out = ac.createGain(); out.gain.value = 0.9; out.connect(ac.destination);
    white = noise(1);
    src = ac.createBufferSource(); src.buffer = noise(3, true); src.loop = true;
    rumLP = ac.createBiquadFilter(); rumLP.type = 'lowpass'; rumLP.frequency.value = 200;
    rumG = ac.createGain(); rumG.gain.value = 0;
    src.connect(rumLP).connect(rumG).connect(out); src.start();
  }
  const burst = (t, { dur, f, q = 1, type = 'bandpass', vol, a = 0.004 }) => {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = white;
    fl.type = type; fl.frequency.value = f; fl.Q.value = q; s.connect(fl).connect(g).connect(out);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.start(t); s.stop(t + dur + 0.05);
  };
  const tone = (f, t, dur, vol) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; o.connect(g).connect(out);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.start(t); o.stop(t + dur + 0.05); };
  return {
    tick(v, crossed, moving) {
      if (!sound.ready) { if (rumG) rumG.gain.setTargetAtTime(0, ac.currentTime, 0.1); return; }
      if (!src) { if (!moving) return; start(); }
      const k = Math.min(1, v / VMAX), t = ac.currentTime;
      rumG.gain.setTargetAtTime(moving ? 0.06 + 0.32 * k : 0, t, moving ? 0.08 : 0.5);
      rumLP.frequency.setTargetAtTime(110 + 520 * k, t, 0.1);
      if (crossed && moving && t - lastClack > 0.07) { lastClack = t; const gap = Math.min(0.16, 2.6 / Math.max(v, 1));
        burst(t, { dur: 0.07, f: 420 + 300 * k, q: 2, vol: 0.05 + 0.12 * k }); burst(t + gap, { dur: 0.07, f: 380 + 300 * k, q: 2, vol: 0.05 + 0.12 * k }); }
      if (!squealed && moving && v < 14 && v > 1) { squealed = true; const o = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain();
        o.type = 'sawtooth'; o.frequency.value = 2650; lfo.frequency.value = 7; lg.gain.value = 40; lfo.connect(lg).connect(o.frequency);
        const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2900; bp.Q.value = 6; o.connect(bp).connect(g).connect(out);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.035, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
        o.start(t); lfo.start(t); o.stop(t + 1.5); lfo.stop(t + 1.5); }
    },
    doors() {
      if (!sound.ready) return; if (!src) start(); const t = ac.currentTime;
      burst(t, { dur: 0.75, f: 2600, type: 'highpass', q: 0.7, vol: 0.09, a: 0.03 });
      tone(784, t + 0.55, 0.7, 0.14); tone(622, t + 0.95, 0.9, 0.14);
    },
    stop() { if (src) { rumG.gain.setTargetAtTime(0, ac.currentTime, 0.4); setTimeout(() => { try { src.stop(); } catch {} src = null; }, 2500); } },
  };
})();

const ride = { z: 2, look: 0, sway: 1 };
const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
tl.addLabel('ride', 0)
  .to(ride, { z: STOP_Z, duration: 7.2, ease: 'power3.out' }, 'ride')               // franare reala: viteza scade continuu
  .to(ride, { sway: 0, duration: 7.2, ease: 'power2.in' }, 'ride')
  .addLabel('arrive', 6.1)
  .to(ride, { look: 1, duration: 2.2, ease: 'power2.inOut' }, 'arrive')                  // privirea se intoarce spre peron
  .to(signMat, { emissiveIntensity: 0.35, duration: 0.5, ease: 'steps(4)' }, 'arrive+=0.6') // placuta se aprinde, cu o palpaire
  .to('.nav', { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.6 }, 'arrive+=1.2') // meniul se materializeaza (apple-design)
  .from('.arrive .h1line > span', { yPercent: 110, duration: 0.9, stagger: 0.12, ease: 'power3.out' }, 'arrive+=1.0')
  .from('.arrive .where', { opacity: 0, duration: 0.6 }, 'arrive+=1.6')
  .to('.arrive .hint', { opacity: 0, duration: 0.4 }, 'arrive+=1.2')
  .call(() => snd.doors(), null, 'arrive+=0.55');                                       // usile se deschid odata cu titlul
tl.eventCallback('onComplete', () => { snd.stop(); window.metroDone = true; dispatchEvent(new Event('metro-done')); }); // index.html construieste apoi sala
skippable(tl);

const ledN = new THREE.Vector3(Math.sin(led.rotation.y), 0, Math.cos(led.rotation.y));
const passPos = led.position.clone().addScaledVector(ledN, small ? 5.2 : 3.1);
const lv = new THREE.Vector3();
export function ledRect() {
  const P = (x, y) => { lv.set(x, y, 0.12); led.localToWorld(lv); lv.project(camera); return [(lv.x + 1) / 2 * innerWidth, (1 - lv.y) / 2 * innerHeight]; };
  const [ax, ay] = P(-1.6, 0), [bx, by] = P(1.6, 0), [, ty] = P(0, 0.22), [, uy] = P(0, -0.22);
  return { x0: ax, x1: bx, y: (ay + by) / 2, h: Math.abs(uy - ty) };
}
const p0 = new THREE.Vector3(), q0 = new THREE.Quaternion(), qf = new THREE.Quaternion(), rt = new THREE.Vector3(), up = new THREE.Vector3();
const lookFwd = new THREE.Vector3(), lookStop = new THREE.Vector3(7.6, 2.9, SIGN_Z + 1.5), tmp = new THREE.Vector3();
let prevZ = ride.z;
ticks.add((t, dt) => {
  const v = Math.abs(prevZ - ride.z) / Math.max(dt, 1e-3), crossed = Math.floor(prevZ / RAIL) !== Math.floor(ride.z / RAIL);
  snd.tick(v, crossed, tl.isActive() && ride.z > STOP_Z + 0.05); prevZ = ride.z;
  const s = ride.sway;
  camera.position.set(Math.sin(t * 7.1) * 0.025 * s, 1.75 + Math.sin(t * 11.3) * 0.02 * s + Math.sin(t * 2.3) * 0.012, ride.z);
  lookFwd.set(0, 1.45, ride.z - 20);
  tmp.lerpVectors(lookFwd, lookStop, ride.look);
  camera.lookAt(tmp);
  if (pass.k > 0) {
    if (pass.target) {
      const cv1 = document.getElementById('c1'), cvW = cv1.clientWidth, cvH = cv1.clientHeight, tg = pass.target, ppuOf = d => (cvH / 2) / (d * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      const d = LW * (cvH / 2) / (tg.w * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))), ppu = ppuOf(d);
      p0.copy(camera.position); q0.copy(camera.quaternion);
      camera.position.copy(led.position).addScaledVector(ledN, d); camera.lookAt(led.position); camera.updateMatrixWorld();
      rt.setFromMatrixColumn(camera.matrixWorld, 0); up.setFromMatrixColumn(camera.matrixWorld, 1);
      camera.position.addScaledVector(rt, -(tg.cx - cvW / 2) / ppu).addScaledVector(up, (tg.cy - cvH / 2) / ppu);
      camera.position.lerpVectors(p0, camera.position, pass.k); qf.copy(camera.quaternion); camera.quaternion.slerpQuaternions(q0, qf, pass.k);
    } else { camera.position.lerp(passPos, pass.k); tmp.lerp(led.position, pass.k); camera.lookAt(tmp); }
  }
  const ahead = lamps.filter(p => p.z < ride.z + 3 && p.z > ride.z - 40).slice(0, 4);
  pools.forEach((l, i) => { const p = ahead[i]; if (p) { l.position.copy(p); l.intensity = 7; } else l.intensity = 0; });
  ledOff += dt * 90;
});
