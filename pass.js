import { pass as metroPass, ledRect } from './metro.js';
import { T } from './lang.js';
import { sound } from './sound.js';
import { latestPrize, pretty } from './A-common.js';
import { reduce } from './H-common.js';

const cv = document.getElementById('c3'), wrap = document.querySelector('.pass');
if (!cv || !wrap || reduce) { if (wrap) wrap.classList.add('off'); }
else run();

function run() {
  const x = cv.getContext('2d');
  const N = 26;
  const LP = latestPrize();
  const center = s => { s = s.slice(0, N); const l = Math.floor((N - s.length) / 2); return (' '.repeat(l) + s).padEnd(N); };
  const ledText = (() => { const lab = T('URMĂTOAREA STAȚIE', 'NEXT STOP'), nm = pretty(LP.code).toUpperCase(), full = `${lab} ${nm} ${LP.date.slice(0, 4)}`; return full.length <= N ? full : `${lab} ${nm}`; })();
  const LED = center(ledText);
  let FINAL = null, hall = null;   // randul galben si modulul salii (vin cand sala e gata)
  const loadHall = () => hall || (hall = import('./hall.js').then(m => { FINAL = m.ROW_TEXT(1); return m; }));

  const ABC = 'ABCDEFGHIJKLMNOPRSTUVZ0123456789';
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const cells = Array.from({ length: N }, (_, i) => ({ t0: i / N * 0.62 + rnd() * 0.1, rand: Array.from({ length: 2 + Math.floor(rnd() * 3) }, () => ABC[Math.floor(rnd() * ABC.length)]) }));

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const ease = t => 1 - Math.pow(1 - clamp(t), 3);
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpR = (a, b, t) => ({ x0: lerp(a.x0, b.x0, t), x1: lerp(a.x1, b.x1, t), y: lerp(a.y, b.y, t), h: lerp(a.h, b.h, t) });

  let W = 0, H = 0;
  const size = () => { const d = Math.min(devicePixelRatio, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);

  function ledCell(cx, cy, w, h, ch, a) {
    if (a <= 0) return;
    x.globalAlpha = a; x.fillStyle = 'rgba(242,169,0,.07)';
    const step = Math.max(2, w / 6);
    for (let px = cx - w / 2 + step / 2; px < cx + w / 2; px += step) for (let py = cy - h / 2 + step / 2; py < cy + h / 2; py += step) x.fillRect(px - step * 0.2, py - step * 0.2, step * 0.4, step * 0.4);
    if (ch !== ' ') { x.fillStyle = '#ffb21a'; x.shadowColor = '#ff9a00'; x.shadowBlur = h * 0.25; x.font = `900 ${Math.min(h * 0.92, w * 1.45)}px Doto`; /* literele Doto sunt inguste: inaltimea dupa latime */ x.fillText(ch, cx, cy + h * 0.06); x.shadowBlur = 0; }
    x.globalAlpha = 1;
  }
  function flapCell(cx, cy, w, h, ch, k, a) {
    if (a <= 0) return;
    x.save(); x.globalAlpha = a; x.translate(cx, cy); x.scale(1, Math.max(0.02, k));
    x.fillStyle = '#3a2d1a'; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, w * 0.06); x.fill();
    if (ch !== ' ') { x.fillStyle = '#f2b23c'; x.font = `800 ${h * 0.7}px Overpass`; x.fillText(ch, 0, h * 0.06); }
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(-w / 2, -h * 0.012, w, h * 0.024);
    x.restore();
  }

  let lastClick = 0, noiseBuf = null;
  function click() {
    if (!sound.ready) return; const c = sound.ctx; if (c.currentTime - lastClick < 0.025) return; lastClick = c.currentTime;
    if (!noiseBuf || noiseBuf.sampleRate !== c.sampleRate) { noiseBuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.04), c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = 2200 + Math.random() * 1400; f.Q.value = 1.4; g.gain.value = 0.07;
    s.connect(f).connect(g).connect(c.destination); s.start();
  }

  const coarse = matchMedia('(pointer: coarse)').matches;
  const cue = document.createElement('div'); cue.className = 'swipe-cue'; cue.setAttribute('aria-hidden', 'true');
  cue.innerHTML = `<span class="t">${coarse ? T('Glisează în sus', 'Swipe up') : T('Derulează', 'Scroll')}</span><i></i><i></i><i></i>`;
  document.body.append(cue);
  const station = document.querySelector('.hero.arrive');
  const scrollEl = document.querySelector('.scrolly'), hallHero = scrollEl.querySelector('.hero');
  const TP = 0.9, K = 1.0 / TP;   // derularea reala a trecerii: 0,9 ecrane (era 1,6); timpii interni sunt in unitati p (1 = capat)
  const copy = document.querySelector('.arrive .copy'), hint = document.querySelector('.arrive .hint');
  let uS = 0, settled = new Array(N).fill(false), drawn = false, handed = false;
  function frame() {
    const u = scrollY / H;
    uS += (u - uS) * 0.18; if (Math.abs(u - uS) < 0.0005) uS = u;
    const p = uS * K;   // timpii de mai jos sunt in „unitati p” (1,6 = capat); derularea reala dureaza T ecrane
    { const top = scrollEl.getBoundingClientRect().top; hallHero.style.transform = top > 0 ? `translateY(${-top}px)` : ''; const ha = sm(0.55, 0.95, p); hallHero.style.opacity = ha < 1 ? String(ha) : ''; hallHero.style.pointerEvents = ha < 0.6 ? 'none' : ''; }
    metroPass.k = ease(p / 0.5);
    copy.style.opacity = hint.style.opacity = String(1 - sm(0, 0.15, p));
    cue.style.opacity = String((coarse ? 1 : sm(0.25, 0.5, p)) * (1 - sm(0.7, 0.95, p)));
    if (p > 0.05) loadHall();
    if (p > 0.3 && hall && !handed) { handed = true; hall.then(m => m.settleArrival()); }
    metroPass.target = hallMod ? hallMod.boardRect() : null;
    if (hallMod) hallMod.passCtl.lock = p < 1.05 && scrollEl.getBoundingClientRect().top > 0 ? 1 : 0;
    if (drawn) { x.clearRect(0, 0, W, H); drawn = false; }   // nu se mai deseneaza nimic peste scene (cascada veche a disparut)
  }
  let hallMod = null;
  const keepHall = () => { if (hall && !hallMod) hall.then(m => { hallMod = m; }); };
  const loop = () => { keepHall(); frame(); requestAnimationFrame(loop); };
  const hu = location.hash.match(/^#u=([\d.]+)/);
  if (hu) { const go = () => { scrollTo(0, +hu[1] * H); uS = +hu[1]; }; setTimeout(go, 300); setTimeout(go, 2500); }
  document.fonts.load('900 40px Doto').finally(loop);
}
