'use strict';
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const { CZESCI, INSTRUMENTY, PARTIE } = Silnik;
const KL = CZESCI.map(c => c[0]);

/* GOTOWCE: wartość = jeden instrument wszędzie albo lista dla 4 części */
const part = (co, inne) => {
  const l = Array.isArray(co) ? co : [co, co, co, co];
  return Object.assign({ gra: true, glosnosc: 100 }, inne, Object.fromEntries(KL.map((k, i) => [k, l[i] || ''])));
};
const uloz = (ogolne, m, d, a, b, p, j) => ({ tempo: 180, swing: 0, poglos: 25, tonacja: 0, ...ogolne, partie: {
  melodia: part(m[0], { oktawa: m[1] || 0 }), druga: part(d[0], { oktawa: 0, styl: d[1] || 'harmonia' }),
  akordy: part(a[0], { oktawa: a[2] || 0, styl: a[1] || 'umpa' }), bas: part(b[0], { oktawa: 0, styl: b[1] || 'prosty' }),
  perkusja: part(p), janczary: part(j) } });
const GOTOWCE = {
  'Pozytywka': uloz({ tempo: 170, poglos: 40 }, ['music_box'], [''], ['celesta', 'rozlozone'], [''], '', 'delikatne'),
  'Fortepian': uloz({ tempo: 180 }, ['acoustic_grand_piano'], ['acoustic_grand_piano', 'harmonia'], ['acoustic_grand_piano', 'umpa'], ['acoustic_grand_piano'], '', ''),
  'Ognisko z gitarą': uloz({ tempo: 176, swing: 20 }, ['acoustic_guitar_steel'], [['', 'whistle', '', 'whistle'], 'unisono'], ['acoustic_guitar_steel', 'bicie'], ['acoustic_bass'], ['', 'klaskanie', '', 'klaskanie'], 'delikatne'),
  'Jazz': uloz({ tempo: 168, swing: 90 }, [['vibraphone', 'vibraphone', 'electric_guitar_jazz', 'tenor_sax']], [['', 'electric_guitar_jazz', '', '']], ['acoustic_grand_piano', 'umpa'], ['acoustic_bass', 'kroczacy'], 'swing', ''),
  'Orkiestra': uloz({ tempo: 184, poglos: 45 }, [['string_ensemble_1', 'trumpet', 'flute', 'string_ensemble_1']], [['glockenspiel', 'glockenspiel', 'clarinet', 'french_horn'], 'unisono'], ['pizzicato_strings', 'umpa'], ['contrabass'], ['', 'werbel', '', 'werbel'], 'rowne'),
  'Pop': uloz({ tempo: 188 }, [['electric_piano_1', 'electric_guitar_clean', 'electric_piano_1', 'electric_guitar_clean']], [['glockenspiel', 'glockenspiel', '', 'glockenspiel'], 'wyzej'], ['electric_guitar_clean', 'rozlozone'], ['electric_bass_finger', 'skaczacy'], ['pop', 'pop', '', 'pop'], 'delikatne'),
  'Country': uloz({ tempo: 208 }, [['fiddle', 'fiddle', 'banjo', 'harmonica']], [['', 'banjo', '', 'fiddle']], ['acoustic_guitar_steel', 'umpa'], ['acoustic_bass'], 'polka', 'geste'),
  'Rock': uloz({ tempo: 200, poglos: 15 }, [['overdriven_guitar', 'overdriven_guitar', 'electric_guitar_clean', 'overdriven_guitar']], [['', 'overdriven_guitar', '', '']], ['electric_guitar_muted', 'rowne'], ['electric_bass_pick', 'skaczacy'], 'rock', ''),
  'Kapela dęta': uloz({ tempo: 192 }, [['trumpet', 'trumpet', 'clarinet', 'trumpet']], [['clarinet', 'trombone', '', 'trombone']], ['accordion', 'umpa'], ['tuba'], 'polka', ''),
  'Chór i dzwony': uloz({ tempo: 150, poglos: 70 }, ['choir_aahs'], [['', 'tubular_bells', '', 'tubular_bells'], 'nizej'], ['string_ensemble_1', 'dlugie'], ['church_organ', 'dlugi'], '', 'delikatne'),
  'Gra komputerowa': uloz({ tempo: 210, poglos: 5 }, ['lead_1_square'], [['', 'lead_1_square', '', 'lead_1_square']], ['lead_1_square', 'rozlozone'], ['synth_bass_1', 'skaczacy'], 'taneczny', '')
};
const klon = x => JSON.parse(JSON.stringify(x));
let u = klon(GOTOWCE['Pozytywka']), petla = 'calosc';

/* BUDOWA STRONY */
const el = (typ, wl = {}, ...dzieci) => { const e = Object.assign(document.createElement(typ), wl); e.append(...dzieci); return e; };
const opcje = (sel, slownik) => Object.entries(slownik).forEach(([v, t]) => sel.append(el('option', { value: v, textContent: t })));
Object.keys(GOTOWCE).forEach(n => $('#gotowce').append(el('button', { className: 'maly', type: 'button', textContent: n, onclick: () => { u = klon(GOTOWCE[n]); pokaz(); zmiana(); } })));
[['calosc', 'Cały utwór'], ...CZESCI].forEach(([k, n]) => {
  const b = el('button', { className: 'maly jasny2', type: 'button', textContent: n, onclick: () => { petla = k; zaznaczPetle(); if (gra) { nr = pierwszy(); } } });
  b.dataset.k = k; $('#petla').append(b);
});
const zaznaczPetle = () => $$('#petla button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.k === petla); b.classList.toggle('jasny2', b.dataset.k !== petla); });

Object.entries(PARTIE).forEach(([id, p]) => {
  const pole = klucz => `${id}-${klucz}`;
  const graCb = el('input', { type: 'checkbox', id: pole('gra'), onchange: e => { u.partie[id].gra = e.target.checked; pokaz(); zmiana(); } });
  const glos = el('input', { type: 'range', id: pole('glosnosc'), min: 0, max: 200, step: 5, oninput: e => { u.partie[id].glosnosc = +e.target.value; zmiana(); } });
  const glowa = el('div', { className: 'glowa' }, el('h3', { textContent: p.nazwa }), el('label', {}, graCb, 'Gra'), el('label', {}, 'Głośność', glos));
  if (p.oktawa) {
    const s = el('select', { id: pole('oktawa'), onchange: e => { u.partie[id].oktawa = +e.target.value; zmiana(id); } });
    [[-2, '2 oktawy niżej'], [-1, 'Oktawę niżej'], [0, 'Normalnie'], [1, 'Oktawę wyżej'], [2, '2 oktawy wyżej']].forEach(([v, t]) => s.append(el('option', { value: v, textContent: t })));
    glowa.append(el('label', {}, 'Wysokość', s));
  }
  if (p.style) {
    const s = el('select', { id: pole('styl'), onchange: e => { u.partie[id].styl = e.target.value; zmiana(id); } });
    opcje(s, p.style); glowa.append(el('label', {}, 'Sposób gry', s));
  }
  const pola = el('div', { className: 'pola' });
  CZESCI.forEach(([k, n], i) => {
    const s = el('select', { id: pole(k), onchange: e => { u.partie[id][k] = e.target.value; zmiana(id, i); } });
    s.append(el('option', { value: '', textContent: 'Cisza' }));
    if (p.oktawa) Object.entries(INSTRUMENTY).forEach(([g, l]) => { const o = el('optgroup', { label: g }); opcje(o, l); s.append(o); });
    else opcje(s, p.wartosci);
    const l = el('label', { htmlFor: s.id }, n, s); l.dataset.czesc = i; pola.append(l);
  });
  glowa.append(el('button', { className: 'maly jasny2', type: 'button', textContent: 'Pierwszy wybór wszędzie', onclick: () => { KL.forEach(k => { u.partie[id][k] = u.partie[id][KL[0]]; }); pokaz(); zmiana(id); } }));
  $('#partie').append(el('section', { className: 'partia', id: 'p-' + id }, glowa, pola));
});
['tempo', 'swing', 'poglos', 'tonacja'].forEach(k => { $('#' + k).oninput = e => { u[k] = +e.target.value; opisy(); zmiana(); }; });

function opisy() {
  $('#v-tempo').textContent = u.tempo; $('#v-swing').textContent = u.swing + '%'; $('#v-poglos').textContent = u.poglos + '%';
  $('#v-tonacja').textContent = (u.tonacja > 0 ? '+' : '') + u.tonacja;
}
function tekst() {
  const { partie, ...o } = u;
  return '{\n  ' + Object.entries(o).map(([k, v]) => `"${k}": ${v}`).join(', ') + ',\n  "partie": {\n' +
    Object.entries(partie).map(([k, v]) => `    "${k}": ${JSON.stringify(v)}`).join(',\n') + '\n  }\n}';
}
function pokaz() {
  ['tempo', 'swing', 'poglos', 'tonacja'].forEach(k => { $('#' + k).value = u[k]; });
  Object.entries(u.partie).forEach(([id, p]) => {
    Object.entries(p).forEach(([k, v]) => { const e = $(`#${id}-${k}`); if (e.type === 'checkbox') e.checked = v; else e.value = v; });
    $('#p-' + id).classList.toggle('cicho', !p.gra);
  });
  opisy(); $('#wynik-tekst').value = tekst();
}

/* ODTWARZANIE */
let ctx, kapela, gra = false, zegar, nr = 0, nastepny = 0, grane = klon(u), proba = 0;
const kolejka = [];
const pierwszy = () => petla === 'calosc' ? 0 : KL.indexOf(petla) * 8;
const kolejny = k => petla === 'calosc' ? (k + 1) % 32 : pierwszy() + ((k + 1) % 8);
function audio() {
  if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); kapela = Silnik.zespol(ctx, ctx.destination); }
  ctx.resume();
}
async function przygotuj() {
  const moja = ++proba, kopia = klon(u);
  const bledy = await kapela.wczytaj(kopia, (a, b) => { if (moja === proba && b) $('#stan').textContent = `Wczytuję instrumenty: ${a} z ${b}`; });
  if (moja !== proba) return null;
  $('#stan').textContent = bledy.length ? 'Nie udało się wczytać: ' + bledy.map(b => PARTIE.melodia.wartosci[b]).join(', ') : gra ? 'Gra' : 'Gotowe';
  return kopia;
}
function planuj() {
  while (nastepny < ctx.currentTime + .4) {
    if (nastepny < ctx.currentTime) nastepny = ctx.currentTime + .1;
    kolejka.push([nastepny, nr]);
    nastepny += kapela.takt(grane, nr, nastepny); nr = kolejny(nr);
  }
  while (kolejka.length && kolejka[0][0] <= ctx.currentTime) {
    const k = kolejka.shift()[1];
    $$('.pola label').forEach(l => l.classList.toggle('gra', +l.dataset.czesc === k >> 3));
    if (!$('#stan').textContent.startsWith('Wcz') && !$('#stan').textContent.startsWith('Nie')) $('#stan').textContent = `${CZESCI[k >> 3][1]}, takt ${k % 8 + 1} z 8`;
  }
}
function stop() {
  gra = false; proba++; clearInterval(zegar); zegar = null; kolejka.length = 0;
  const stary = ctx;
  kapela.glosnosc.gain.setTargetAtTime(0, ctx.currentTime, .04);
  setTimeout(() => stary.close(), 400);
  ctx = null; kapela = null; // nowy silnik przy następnym starcie, pliki dźwięków są w pamięci przeglądarki
  $('#play').textContent = 'Graj'; $('#stan').textContent = 'Zatrzymane';
  $$('.pola label').forEach(l => l.classList.remove('gra'));
}
async function graj() {
  const g = await przygotuj();
  if (!g || !gra) return; // w międzyczasie była nowsza zmiana albo stop
  grane = g;
  if (!zegar) { nr = pierwszy(); nastepny = 0; zegar = setInterval(planuj, 60); }
}
$('#play').onclick = () => {
  if (gra) return stop();
  audio(); gra = true; $('#play').textContent = 'Stop';
  graj();
};
async function zmiana(id, czesc) {
  $('#wynik-tekst').value = tekst(); $('#info').textContent = '';
  if (gra) return graj();
  if (!id) return;
  audio(); // podsłuch: dwa takty samej zmienionej partii
  const g = await przygotuj();
  if (!g || gra) return;
  const k = (czesc || 0) * 8, t = ctx.currentTime + .05;
  kapela.takt(g, k + 1, t + kapela.takt(g, k, t, id), id);
}
document.addEventListener('visibilitychange', () => document.hidden && gra && stop());

/* WYNIK */
$('#kopia').onclick = async () => {
  try { await navigator.clipboard.writeText(tekst()); $('#info').textContent = 'Skopiowano. Teraz wklej to w rozmowie.'; }
  catch { $('#wynik-tekst').value = tekst(); $('#wynik-tekst').select(); $('#info').textContent = 'Zaznaczyłem tekst, skopiuj go ręcznie.'; }
};
$('#wczytaj').onclick = () => {
  let d;
  try { d = JSON.parse($('#wynik-tekst').value); } catch { $('#info').textContent = 'To nie jest poprawny wynik z edytora.'; return; }
  const n = klon(u), licz = (v, a, b, x) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : x;
  n.tempo = licz(d.tempo, 110, 240, n.tempo); n.swing = licz(d.swing, 0, 100, n.swing); n.poglos = licz(d.poglos, 0, 100, n.poglos); n.tonacja = Math.round(licz(d.tonacja, -7, 7, n.tonacja));
  Object.entries(PARTIE).forEach(([id, p]) => {
    const z = d.partie?.[id], c = n.partie[id]; if (!z) return;
    if (typeof z.gra === 'boolean') c.gra = z.gra;
    c.glosnosc = licz(z.glosnosc, 0, 200, c.glosnosc);
    if (p.oktawa) c.oktawa = Math.round(licz(z.oktawa, -2, 2, c.oktawa));
    if (p.style && Object.hasOwn(p.style, z.styl)) c.styl = z.styl;
    KL.forEach(k => { if (z[k] === '' || Object.hasOwn(p.wartosci, z[k])) c[k] = z[k]; });
  });
  u = n; pokaz(); zmiana(); $('#info').textContent = 'Wczytano.';
};
zaznaczPetle(); pokaz();
