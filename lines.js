const W = 5200, H = 900;
const NS = 'http://www.w3.org/2000/svg';
const LAYERS = [
  { speed: 0.12, opacity: 0.2, lines: [
    ['--math', `M0 150H900l60 60H2300l60-60H${W}`, [[420, 150], [1300, 210], [1900, 210], [3000, 150], [4100, 150]]],
    ['--astron', `M0 780H1500l90-90H2900l90 90H${W}`, [[700, 780], [2100, 690], [2600, 690], [3700, 780]]],
  ] },
  { speed: 0.3, opacity: 0.34, lines: [
    ['--info', `M0 300H1200l50 50H3400l50-50H${W}`, [[300, 300], [860, 300], [1700, 350], [2450, 350], [3150, 350], [3900, 300], [4600, 300]]],
    ['--ai', `M0 470H600l80 80H2000l80-80H${W}`, [[250, 470], [1100, 550], [1600, 550], [2700, 470], [3500, 470], [4400, 470]]],
    ['--astro', `M0 620H${W}`, [[520, 620], [1400, 620], [2250, 620], [3200, 620], [4200, 620]]],
  ] },
];
const el = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); parent.append(n); return n; };

const box = document.createElement('div');
box.className = 'lines';
box.setAttribute('aria-hidden', 'true');
const layers = LAYERS.map((l) => {
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMinYMid slice' }, box);
  svg.style.opacity = l.opacity;
  for (const [color, d, stops] of l.lines) {
    el('path', { d, fill: 'none', 'stroke-width': 9, 'stroke-linejoin': 'round' }, svg).style.stroke = `var(${color})`;
    for (const [cx, cy] of stops) el('circle', { cx, cy, r: 13, 'stroke-width': 6, fill: '#0b0d0f' }, svg).style.stroke = `var(${color})`;
  }
  return { svg, speed: l.speed };
});
document.body.prepend(box);

const trains = [...document.querySelectorAll('.stations')].map((s) => {
  const t = document.createElement('i');
  t.className = 'strain';
  t.setAttribute('aria-hidden', 'true');
  s.append(t);
  return { s, t };
});

const still = matchMedia('(prefers-reduced-motion: reduce)');
let queued = false;
const move = () => {
  queued = false;
  for (const l of layers) {
    const max = Math.max(0, l.svg.clientHeight * (W / H) - innerWidth);
    l.svg.style.transform = `translateX(${still.matches ? 0 : -Math.min(max, scrollY * l.speed)}px)`;
  }
  for (const { s, t } of trains) {
    const r = s.getBoundingClientRect();
    t.style.transform = `translateY(${Math.max(0, Math.min(r.height - 46, innerHeight * 0.45 - r.top))}px)`;
  }
};
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(move); } };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
move();
