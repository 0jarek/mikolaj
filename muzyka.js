'use strict';
/* JINGLE BELLS (J. Pierpont, 1857, domena publiczna), grane z nut przez Web Audio.
   Zapis: nuta:długość w ćwierćnutach, takty oddzielone "|". Małe litery = oktawa niżej. */
const Muzyka = (() => {
  const TON = { g: 67, a: 69, b: 71, C: 72, D: 74, E: 76, F: 77, G: 79, A: 81 };
  const zwrotka = 'g E D C|g:3 g:.5 g:.5|g E D C|a:3 a|a F E D|b:4|G G F D|E:4|g E D C|g:4|g E D C|a:3 a|a F E D|G G G G|A G F D|C:2 G:2';
  const refren = 'E E E:2|E E E:2|E G C:1.5 D:.5|E:4|F F F:1.5 F:.5|F E E E:.5 E:.5|E D D E|D:2 G:2|E E E:2|E E E:2|E G C:1.5 D:.5|E:4|F F F:1.5 F:.5|F E E E:.5 E:.5|G G F D|C:4';
  const basy = 'CCCCFCDGCCCCFCGC' + 'CCCFFGGCCCCFFGGC';
  const AKORD = { C: [48, 60, 64], F: [53, 60, 65], G: [43, 59, 65], D: [50, 60, 66] };
  const takty = (refren + '|' + zwrotka).split('|').map(t => t.split(' ').map(n => {
    const [ton, dl] = n.split(':');
    return [TON[ton], +(dl || 1)];
  }));
  const Q = 60 / 190, TAKT = 4 * Q;
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  function dzwiek(ctx, out, t, midi, sila, dlugo) {
    [[1, 1], [2, .35], [4, .12]].forEach(([wielokr, udzial]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = hz(midi) * wielokr;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(sila * udzial, t + .008);
      g.gain.exponentialRampToValueAtTime(.0001, t + dlugo / Math.sqrt(wielokr));
      o.connect(g).connect(out);
      o.start(t); o.stop(t + dlugo + .02);
    });
  }
  function janczary(ctx, out, t, szum, sila) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = szum; f.type = 'highpass'; f.frequency.value = 7000;
    g.gain.setValueAtTime(sila, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + .09);
    s.connect(f).connect(g).connect(out);
    s.start(t); s.stop(t + .1);
  }
  function szumBufor(ctx) {
    const b = ctx.createBuffer(1, ctx.sampleRate * .1, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function zagrajTakt(ctx, out, szum, nr, t0) {
    const k = nr % takty.length;
    let t = t0;
    takty[k].forEach(([m, dl]) => { dzwiek(ctx, out, t, m, .3, .5 + dl * Q); t += dl * Q; });
    const [bas, x, y] = AKORD[basy[k]];
    [0, 2].forEach(c => dzwiek(ctx, out, t0 + c * Q, bas, .22, .5));
    [1, 3].forEach(c => [x, y].forEach(m => dzwiek(ctx, out, t0 + c * Q, m, .07, .3)));
    for (let c = 0; c < 8; c++) janczary(ctx, out, t0 + c * Q / 2, szum, c % 2 ? .05 : .12);
  }

  let ctx, szum, glos, zegar, nr, nastepny;
  const przycisk = () => document.getElementById('graj');
  const pokaz = gra => {
    przycisk().setAttribute('aria-pressed', gra);
    przycisk().setAttribute('aria-label', gra ? 'Wyłącz muzykę' : 'Włącz muzykę');
    przycisk().querySelector('span').textContent = gra ? 'Wyłącz' : 'Muzyka';
  };
  function stop() {
    if (!zegar) return;
    clearInterval(zegar); zegar = null;
    glos.gain.setTargetAtTime(0, ctx.currentTime, .05);
    pokaz(false);
  }
  function start() {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    szum = szum || szumBufor(ctx);
    glos = ctx.createGain(); glos.gain.value = 1; glos.connect(ctx.destination);
    nr = 0; nastepny = 0;
    const planuj = () => {
      if (ctx.state !== 'running') return;
      if (nastepny < ctx.currentTime) nastepny = ctx.currentTime + .08;
      while (nastepny < ctx.currentTime + .6) { zagrajTakt(ctx, glos, szum, nr++, nastepny); nastepny += TAKT; }
    };
    zegar = setInterval(planuj, 100);
    planuj();
    pokaz(true);
  }
  przycisk().onclick = () => zegar ? stop() : start();
  document.addEventListener('visibilitychange', () => document.hidden && stop());
  document.addEventListener('click', e => e.target.closest('a[href^="tel:"]') && stop()); // cisza na czas rozmowy
  return { takty, basy, TAKT, zagrajTakt, szumBufor };
})();
