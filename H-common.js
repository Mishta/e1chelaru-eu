import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export { THREE };
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const jumpToEnd = reduce || location.hash === '#end' || /^#u=/.test(location.hash);   // #u=1.2: cadru din trecere (pass.js)
export const small = innerWidth < 768;

export function stage(canvas, { bloom = [0.9, 0.6, 0.82], exposure = 1, fov = 60, env = true } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.05, 2000);
  if (env) { // reflexii PBR credibile pe metal, fara fisiere HDR
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  }
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), ...bloom);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); composer.setSize(w, h);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.intersectionRatio > 0; canvas.style.visibility = visible ? '' : 'hidden'; }, { threshold: [0, 0.001] }).observe(canvas);
  const ticks = new Set();
  const after = new Set();   // apelate imediat dupa randare (singurul moment in care canvasul WebGL se poate copia: lupa)
  const clock = new THREE.Clock();
  let skip = false, acc = 0;
  renderer.setAnimationLoop(() => {
    let dt = Math.min(clock.getDelta(), 0.05); const t = clock.elapsedTime;
    if (!visible) return;
    if (canvas.dataset.dim) { skip = !skip; if (skip) { acc += dt; return; } }
    dt = Math.min(dt + acc, 0.1); acc = 0;
    for (const f of ticks) f(t, dt);
    composer.render();
    for (const f of after) f();
    if (!canvas.dataset.ready) { canvas.dataset.ready = '1'; document.documentElement.dataset.heroReady = '1'; }
  });
  return { renderer, scene, camera, composer, bloomPass, ticks, after, resize };
}

export function canvasTex(w, h, draw, { repeat = [1, 1], srgb = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c);
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(...repeat);
  tx.anisotropy = 8; if (srgb) tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}
export function concrete(ctx, w, h, base = [92, 94, 96]) {
  const img = ctx.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const n = (Math.random() - 0.5) * 26;
    img.data[i * 4] = base[0] + n; img.data[i * 4 + 1] = base[1] + n; img.data[i * 4 + 2] = base[2] + n; img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  for (let i = 0; i < 70; i++) { // pete de umezeala
    const x = Math.random() * w, y = Math.random() * h, r = 10 + Math.random() * 60;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(30,32,34,${0.08 + Math.random() * 0.15})`); g.addColorStop(1, 'rgba(30,32,34,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

export function skippable(tl) {
  document.documentElement.classList.add('hero-go'); // timeline-ul a ascuns deja ce intra animat
  const m = location.hash.match(/^#t=([\d.]+)/); // #t=3 = cadrul de la secunda 3 (pentru capturi)
  if (m) { tl.pause(parseFloat(m[1])); return; }
  if (jumpToEnd) { tl.progress(1); return; }
  const go = () => { if (tl.progress() < 1) tl.timeScale(6); off(); };
  const evs = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
  const off = () => evs.forEach(e => removeEventListener(e, go));
  evs.forEach(e => addEventListener(e, go, { passive: true }));
}

export const fontsReady = () => Promise.all([
  document.fonts.load('900 64px Overpass'), document.fonts.load('800 64px Overpass'),
  document.fonts.load('700 64px Doto'),
]).catch(() => {});
