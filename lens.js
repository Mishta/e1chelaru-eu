import * as THREE from 'three';

export function initLens({ stations, camera, canvas, hero, after, small, openMedal, active, caption, hint, open }) {
  const R = small ? 78 : 112, Z = small ? 2.6 : 2.4;         // raza bulei (px) si marirea
  const SNAP = small ? 44 : 34;                              // cat de aproape de punct trebuie sa fie o medalie ca sa fie prinsa (px, pe ecran)
  const st = document.createElement('style');
  st.textContent = `
  .lens { position: fixed; z-index: 13; width: ${2 * R}px; height: ${2 * R}px; margin: -${R}px 0 0 -${R}px; border-radius: 50%; pointer-events: none; opacity: 0; transform: scale(.7);
    transition: opacity .15s, transform .18s cubic-bezier(.2,.9,.3,1.2); box-shadow: 0 0 0 2px rgba(255,255,255,.85), 0 0 0 6px rgba(242,169,0,.25), 0 18px 50px rgba(0,0,0,.6); background: #07090b; overflow: hidden; }
  .lens.on { opacity: 1; transform: scale(1); }
  .lens canvas { width: 100%; height: 100%; display: block; }
  .lens i { position: absolute; left: 50%; top: 50%; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%; border: 1.5px solid rgba(255,255,255,.7); }
  .lens.snap i { width: ${small ? 70 : 62}px; height: ${small ? 70 : 62}px; margin: -${small ? 35 : 31}px 0 0 -${small ? 35 : 31}px; border: 3px solid #f2a900; box-shadow: 0 0 18px #f2a900; }
  .lens-cap { position: fixed; z-index: 14; transform: translate(-50%, 0); padding: 8px 14px; border-radius: 12px; font-size: 14px; line-height: 1.35; text-align: center; white-space: nowrap; pointer-events: none;
    background: rgba(12,14,16,.92); border: 1px solid rgba(255,255,255,.2); color: #f7f9f8; opacity: 0; transition: opacity .15s; }
  .lens-cap b { display: block; font-weight: 800; }
  .lens-cap small { display: block; opacity: .75; font-size: 12px; }
  .lens-hint { position: fixed; z-index: 12; left: 50%; bottom: 22px; transform: translateX(-50%); padding: 8px 14px; border-radius: 999px; font-size: 13px; color: rgba(247,249,248,.9);
    background: rgba(12,14,16,.75); border: 1px solid rgba(255,255,255,.18); pointer-events: none; animation: lensPulse 2.4s ease-in-out infinite; }
  @keyframes lensPulse { 50% { box-shadow: 0 0 0 8px rgba(242,169,0,.18); } }
  .lens-hint.off { display: none; }
  body.lens-on .tip { display: none; }
  body.lens-on .scrolly .hero { cursor: none; }`;
  document.head.append(st);

  const el = document.createElement('div'); el.className = 'lens'; el.innerHTML = '<canvas></canvas><i></i>';
  const cap = document.createElement('div'); cap.className = 'lens-cap';
  const hintEl = document.createElement('div'); hintEl.className = 'lens-hint'; hintEl.textContent = small ? hint : '';
  document.body.append(el, cap, hintEl);
  const lc = el.querySelector('canvas'), ctx = lc.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  lc.width = lc.height = Math.round(2 * R * dpr);

  const touch = matchMedia('(pointer: coarse)').matches;
  let on = false, fx = 0, fy = 0, bx = 0, by = 0, snapped = null, touching = false, holdT = 0, sx = 0, sy = 0, hintGone = false;
  const v = new THREE.Vector3();

  function nearest() {                                        // medalia vizibila cea mai apropiata de punctul (fx, fy), in px ecran
    const r = canvas.getBoundingClientRect(); let best = null, bd = SNAP;
    for (const s of stations) {
      if (!s.medal || !s.shown || s.g.scale.x < 0.99) continue;
      s.g.getWorldPosition(v); v.project(camera);
      if (v.z > 1) continue;
      const x = r.left + (v.x + 1) / 2 * r.width, y = r.top + (1 - v.y) / 2 * r.height, d = Math.hypot(x - fx, y - fy);
      if (d < bd) { bd = d; best = { g: s.g, x, y }; }
    }
    return best;
  }
  function show(yes) {
    on = yes; el.classList.toggle('on', yes); document.body.classList.toggle('lens-on', yes);
    cap.style.opacity = yes && snapped ? 1 : 0;
    if (!yes) { snapped = null; el.classList.remove('snap'); }
  }
  function place() {
    bx = fx; by = touching ? (fy - R - 34 > R ? fy - R - 34 : fy + R + 34) : fy;
    bx = Math.min(innerWidth - R, Math.max(R, bx)); by = Math.min(innerHeight - R, Math.max(R, by));
    el.style.left = bx + 'px'; el.style.top = by + 'px';
    cap.style.left = bx + 'px'; cap.style.top = (by + R + 10 > innerHeight - 70 ? by - R - 62 : by + R + 10) + 'px';
  }
  function update(x, y) {
    fx = x; fy = y; if (!on) return;
    place();
    const n = nearest(), changed = (n && n.g) !== (snapped && snapped.g);
    snapped = n; el.classList.toggle('snap', !!n);
    if (changed) { cap.innerHTML = n ? caption(n.g) + (touch ? `<small>${open}</small>` : '') : ''; cap.style.opacity = n ? 1 : 0; if (n && navigator.vibrate) navigator.vibrate(8); }
  }

  hero.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const ok = active() && !e.target.closest('.corner, .nav, #continut, a, button');
    if (ok !== on) show(ok);
    update(e.clientX, e.clientY);
  });
  hero.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') show(false); });
  hero.addEventListener('click', e => { if (e.pointerType === 'touch' || !on || !snapped) return; e.stopImmediatePropagation(); openMedal(snapped.g); show(false); }, true);   // stop: ca raycast-ul vechi sa nu deschida a doua oara

  hero.addEventListener('touchstart', e => {
    if (!active() || e.touches.length !== 1 || e.target.closest('.corner, .nav, #continut, a, button')) return;
    const t = e.touches[0]; sx = t.clientX; sy = t.clientY; touching = true;
    clearTimeout(holdT);
    holdT = setTimeout(() => { show(true); update(sx, sy); hintEl.classList.add('off'); hintGone = true; if (navigator.vibrate) navigator.vibrate(15); }, 320);
  }, { passive: true });
  hero.addEventListener('touchmove', e => {
    const t = e.touches[0];
    if (!on) { if (Math.hypot(t.clientX - sx, t.clientY - sy) > 10) clearTimeout(holdT); return; }   // mutat inainte de 320 ms = derulare normala
    if (e.cancelable) e.preventDefault();                                                            // lupa activa: nu deruleaza pagina
    update(t.clientX, t.clientY);
  }, { passive: false });
  const end = e => {
    clearTimeout(holdT); touching = false;
    if (on && snapped && e.type === 'touchend') { const g = snapped.g; show(false); openMedal(g); } else show(false);
  };
  hero.addEventListener('touchend', end); hero.addEventListener('touchcancel', end);
  hero.addEventListener('contextmenu', e => { if (touch) e.preventDefault(); });   // apasarea lunga nu trebuie sa deschida meniul

  if (small) setInterval(() => hintEl.classList.toggle('off', hintGone || !active()), 400);

  after.add(() => {
    if (!on) return;
    const k = canvas.width / canvas.clientWidth, r = canvas.getBoundingClientRect();
    const half = R / Z, cx = (fx - r.left) * k, cy = (fy - r.top) * k, w = 2 * half * k;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas, cx - half * k, cy - half * k, w, w, 0, 0, lc.width, lc.height);
  });
}
