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
const move = how => { bird.className = ''; void bird.offsetWidth; bird.className = how; };
const look = () => { bird.src = `img/bird-0-${wrong}.webp`; bird.alt = ALTS[wrong]; };
function button(text, press, main) {
  const b = document.createElement('button'); b.className = main ? 'btn main' : 'btn'; b.type = 'button'; b.textContent = text; b.onclick = press; return b;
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
  used.add(i); say.textContent = `${WORRIES[i][1]} “${WORRIES[i][0].toUpperCase()}!”`; move('shout');
  show('Later, you open the envelope.', button('Did it happen?', () => nope(i), true));
}
function nope(i) {
  wrong++; look(); move('drop');
  if (wrong < 4) { say.textContent = WORRIES[i][2]; return pick(`It didn’t happen. He’s now ${TITLES[wrong]}.`); }
  say.textContent = 'I quit. I bought a shirt.';
  show('He’s retired. In the app, it takes 30 wrong guesses.', button('Hire him back', () => { wrong = 0; used.clear(); look(); move('drop'); say.textContent = 'I’m Gerald. I have NEVER been wrong.'; pick(); }, true));
}
pick();
