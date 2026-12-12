// Pick a worry, he shouts it, it doesn't happen, he's demoted. Ready-made worries only.
const $ = id => document.getElementById(id), say = $('say'), bird = $('bird'), ask = $('ask');
const WORRIES = [
  ['My text sounded weird', 'I saw it in a puddle!', 'The puddle was blurry.'],
  ['I’ll trip on stage', 'The breadcrumbs have spoken!', 'I was holding the napkin upside down.'],
  ['They’re all mad at me', 'A very serious squirrel confirmed it!', 'The squirrel has been let go.'],
  ['I left the stove on', 'It’s in the bagel!', 'I was reading yesterday’s bagel.'],
];
const TITLES = ['Chief Prophet of Doom', 'Regional Prophet of Doom', 'Assistant Prophet', 'Unpaid Intern', 'Retired'];
const ALTS = ['A worried pigeon in a tinfoil hat, holding a sign that says DOOM', 'The pigeon, with a crumpled hat', 'The pigeon, whose sign now says DOOM with a question mark', 'The pigeon, whose sign now says DOOM, probably not', 'The pigeon, retired in a Hawaiian shirt'];
let wrong = 0, used = new Set();
for (let i = 1; i < 5; i++) new Image().src = `img/bird-0-${i}.webp`;
const move = how => { bird.className = bird.className.replace(/ ?(shout|drop)/, ''); void bird.offsetWidth; bird.classList.add(how); };
const still = bird.querySelector('img');
let hero = null; const mood = 0;                                  // hero: Gerald's animation, once it has loaded. Mood 0 is his calm look-around; the others flap
const feel = () => look(); // his career changes his hat and sign, never his calm mood
const look = () => { still.src = `img/bird-0-${wrong}.webp`; still.alt = ALTS[wrong]; hero?.({ career: wrong, mood }); };
function button(text, press, main) {
  const b = document.createElement('button'); b.className = main ? 'btn main' : 'btn'; b.type = 'button'; b.textContent = text; b.onclick = press; return b;
}
function store() { // Apple's badge, as supplied
  const a = document.createElement('a'); a.className = 'store'; a.href = 'https://apps.apple.com/app/id6844433764';
  const i = new Image(179, 60); i.src = 'img/app-store-badge.svg'; i.alt = 'Download on the App Store'; a.append(i); return a;
}
function show(text, ...kids) {
  const p = document.createElement('p'); p.textContent = text;
  const had = ask.contains(document.activeElement);
  ask.replaceChildren(p, ...kids); ask.hidden = false;
  if (had) ask.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
}
function pick(text = 'Give him a worry:') {
  const box = document.createElement('div'); box.className = 'chips';
  WORRIES.forEach((w, i) => { const b = button(w[0], () => shout(i)); b.disabled = used.has(i); box.append(b); });
  show(text, box);
}
function shout(i) {
  used.add(i); say.textContent = `${WORRIES[i][1]} “${WORRIES[i][0].toUpperCase()}!”`; move('shout'); feel();
  show('Later, you open the envelope.', button('Did it happen?', () => nope(i), true));
}
function nope(i) {
  wrong++; feel(); move('drop');
  if (wrong < 4) { say.textContent = WORRIES[i][2]; return pick(`It didn’t happen. He’s now ${TITLES[wrong]}.`); }
  feel(); say.textContent = 'I quit. I bought a shirt.';
  // The payoff, so the way to the real thing goes right here.
  const row = document.createElement('div'); row.className = 'chips end';
  row.append(store(), button('Hire him back', () => { wrong = 0; used.clear(); feel(); move('drop'); say.textContent = 'I’m Gerald. I have NEVER been wrong.'; pick(); }));
  show('He’s retired. In the app, it takes 30 wrong guesses. Give him your real worries.', row);
}
pick();

const POKES = ['Don’t poke the prophet.', 'That’s assault. On a pigeon.', 'I felt that coming.', 'My feathers!', 'The hat is not a button.'];
let pokes = 0;
$('pet').onclick = () => { say.textContent = wrong === 4 ? 'I’m on vacation.' : POKES[pokes++ % POKES.length]; move('shout'); };

// The same animated Gerald as the app. Until it loads, or if it can't, the pictures stay.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!calm) addEventListener('load', async () => {
  try {
    await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'rive/rive.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
    const R = window.rive; R.RuntimeLoader.setWasmUrl('rive/rive.wasm');
    const buffer = await fetch(`rive/pigeon.riv?v=${window.RIV_V || ''}`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status));
    const seen = new IntersectionObserver(es => es.forEach(e => e.target.run?.(e.isIntersecting)), { rootMargin: '60px' });
    const wake = (box, start) => new Promise(done => {
      const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); box.append(canvas);
      const set = vals => { for (const k in vals) { const p = r.viewModelInstance?.number(k); if (p) p.value = vals[k]; } };
      const r = new R.Rive({ buffer, canvas, stateMachine: 'Main', autoplay: true, autoBind: true, layout: new R.Layout({ fit: R.Fit.Contain }), onLoad() {
        r.resizeDrawingSurfaceToCanvas(); set({ bird: 0, lookY: 0, envelope: 0, ...start() });
        new ResizeObserver(() => r.resizeDrawingSurfaceToCanvas()).observe(canvas);
        box.run = on => on ? r.startRendering() : r.stopRendering(); seen.observe(box);
        setTimeout(() => { box.classList.add('live'); done(set); }, 150);
      }, onLoadError: () => canvas.remove() });
    });
    wake(bird, () => ({ career: wrong, mood })).then(set => { hero = set; look(); });
    document.querySelectorAll('[data-stage]').forEach(b => wake(b, () => ({ career: +b.dataset.stage, mood })));
  } catch (e) { console.warn('Animation', e); }
});

// The phones play only while you can see them.
const films = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => on ? v.play().catch(() => {}) : v.pause()), { threshold: .25 });
document.querySelectorAll('.phone video').forEach(v => calm ? v.controls = true : films.observe(v));

// The bar at the top turns solid once you scroll past the headline.
new IntersectionObserver(([e]) => $('bar').classList.toggle('solid', !e.isIntersecting), { rootMargin: '-72px 0px 0px' }).observe(document.querySelector('.pitch h1'));

// Sections ease in as you reach them. Without this script, or with reduced motion, everything just shows.
if (!calm && 'IntersectionObserver' in window) {
  const rise = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('main section .wrap > *, .panel, .stairs li').forEach(el => { el.classList.add('rise'); rise.observe(el); });
}

// Today's doom: one of the app's everyday dooms, the same for everybody that day.
{ const l = window.DOOMS, el = $('doom'); if (l?.length && el) { const n = Math.round(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) / 864e5); el.textContent = l[n * 31 % l.length]; } }
