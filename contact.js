const SITE_KEY = '0x4AAAAAAGj7ZsHXgVN6TFZZ'; // cheia PUBLICA Turnstile
const ENDPOINT = 'https://contact.e1chelaru.eu';
const TURNSTILE = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

const $ = (id) => document.getElementById(id);
const form = $('form'), status = $('status'), open = $('open');
let widget = null, token = '';

open.addEventListener('click', () => {
  open.hidden = true;
  form.hidden = false;
  const script = document.createElement('script');
  script.src = TURNSTILE;
  script.onload = () => { widget = window.turnstile.render('#captcha', { sitekey: SITE_KEY, callback: (t) => { token = t; }, 'expired-callback': () => { token = ''; } }); };
  script.onerror = () => { status.textContent = 'Verificarea anti-spam nu s-a încărcat. / The anti-spam check did not load.'; };
  document.head.append(script);
  form.elements.name.focus();
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!token) { status.textContent = 'Așteptați verificarea anti-spam. / Please wait for the anti-spam check.'; return; }
  const button = form.querySelector('button');
  button.disabled = true;
  status.textContent = 'Se trimite… / Sending…';
  let ok = false;
  try {
    const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), token }) });
    ok = r.ok;
  } catch { /* ok ramane false */ }
  button.disabled = false;
  token = '';
  if (widget !== null) window.turnstile.reset(widget);
  if (ok) form.reset();
  status.textContent = ok ? 'Mesajul a fost trimis. Mulțumim! / Message sent. Thank you!' : 'Nu s-a putut trimite. Încercați din nou. / Could not send. Please try again.';
});
