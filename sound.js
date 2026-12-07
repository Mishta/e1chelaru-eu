import { T } from './lang.js';

let ctx = null, on = true, unlockedAt = -1e9;
try { on = localStorage.getItem('ioan-sound') !== 'off'; } catch {}
const subs = new Set();
const notify = () => subs.forEach(f => { try { f(); } catch {} });

function unlock() {
  if (!ctx || ctx.state !== 'running') unlockedAt = performance.now();
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    ctx.onstatechange = notify;
    try { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(); } catch {}
  }
  if (ctx.state !== 'running') ctx.resume().then(notify, () => {});
  notify();
}
for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, unlock, { capture: true, passive: true });

export const sound = {
  get ctx() { return ctx; },
  get on() { return on; },
  set on(v) { on = v; try { localStorage.setItem('ioan-sound', v ? 'on' : 'off'); } catch {} notify(); },
  get ready() { return on && !!ctx && ctx.state === 'running'; },   // se poate canta acum
  onChange(f) { subs.add(f); },
};

const btn = document.querySelector('.snd');
if (btn) {
  const label = () => {
    const blocked = on && (!ctx || ctx.state !== 'running');
    btn.textContent = !on ? T('Sunet oprit', 'Sound off') : blocked ? T('Atinge pentru sunet', 'Tap for sound') : T('Sunet pornit', 'Sound on');
    btn.setAttribute('aria-pressed', on);
  };
  btn.addEventListener('click', () => { if (on && (!ctx || ctx.state !== 'running' || performance.now() - unlockedAt < 600)) return; sound.on = !on; });
  subs.add(label); label();
}

(() => {
  let asked = false; try { asked = localStorage.getItem('ioan-sound-asked') === '1'; } catch {}
  if (asked || !on || (ctx && ctx.state === 'running')) return;
  const box = document.createElement('div'); box.className = 'sgate'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', T('Sunet', 'Sound'));
  box.innerHTML = `<div class="sg-card"><p class="sg-t">${T('Site-ul are sunet', 'This site has sound')}</p><p class="sg-d">${T('Peron, tren, panou cu clapete. Pornește-l pentru drumul complet.', 'Station, train, flip board. Turn it on for the full ride.')}</p>
    <div class="sg-b"><button type="button" class="sg-go">${T('Pornește cu sunet', 'Start with sound')}</button><button type="button" class="sg-no">${T('Fără sunet', 'No sound')}</button></div></div>`;
  const done = () => { try { localStorage.setItem('ioan-sound-asked', '1'); } catch {} box.remove(); removeEventListener('keydown', esc, true); };
  const esc = e => { if (e.key === 'Escape') { sound.on = false; done(); } };
  box.querySelector('.sg-go').addEventListener('click', () => { sound.on = true; unlock(); done(); });   // clicul e si gestul care deblocheaza sunetul
  box.querySelector('.sg-no').addEventListener('click', () => { sound.on = false; done(); });
  addEventListener('keydown', esc, true);
  const show = () => { document.body.append(box); box.querySelector('.sg-go').focus({ preventScroll: true }); };
  document.body ? show() : addEventListener('DOMContentLoaded', show);
  subs.add(() => { if (box.isConnected && ctx && ctx.state === 'running') done(); });   // sunetul a pornit din alt gest: panoul nu mai trebuie
})();
