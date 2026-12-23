'use strict';
/* JINGLE BELLS (J. Pierpont, 1857, domena publiczna), grane z nut przez Web Audio.
   Zapis: nuta:długość w ćwierćnutach, takty oddzielone "|". Małe litery = oktawa niżej. */
const Muzyka = (() => {
  const TON = { g: 67, a: 69, b: 71, C: 72, D: 74, E: 76, F: 77, G: 79, A: 81 };
  const zwrotka = 'g E D C|g:3 g:.5 g:.5|g E D C|a:3 a|a F E D|b:4|G G F D|E:4|g E D C|g:4|g E D C|a:3 a|a F E D|G G G G|A G F D|C:2 G:2';
  const refren = 'E E E:2|E E E:2|E G C:1.5 D:.5|E:4|F F F:1.5 F:.5|F E E E:.5 E:.5|E D D E|D:2 G:2|E E E:2|E E E:2|E G C:1.5 D:.5|E:4|F F F:1.5 F:.5|F E E E:.5 E:.5|G G F D|C:4';
  const basy = 'CCCCFCDGCCCCFCGC' + 'CCCFFGGCCCCFFGGC';
  const AKORD = { C: [48, 52, 55, 60, 64], F: [41, 48, 53, 57, 60, 65], G: [43, 47, 50, 55, 59, 67], D: [50, 57, 62, 66] };
  const takty = (refren + '|' + zwrotka).split('|').map(t => t.split(' ').map(n => {
    const [ton, dl] = n.split(':');
    return [TON[ton], +(dl || 1)];
  }));
  const Q = 60 / 184, TAKT = 4 * Q;
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  /* Szarpnięta struna (algorytm Karplusa-Stronga): krótki szum krąży w pętli i sam się wygładza */
  function struna(sr, midi) {
    const f = hz(midi), N = Math.round(sr / f - .5), dane = new Float32Array(Math.floor(sr * 2.2));
    let p = 0, sr0 = 0;
    for (let i = 0; i < N; i++) { p = .45 * p + .55 * (Math.random() * 2 - 1); dane[i] = p; sr0 += p / N; }
    const kostka = Math.max(1, Math.round(N * .18)), sur = dane.slice(0, N);
    for (let i = 0; i < N; i++) dane[i] = sur[i] - sr0 - .7 * (sur[(i + N - kostka) % N] - sr0);
    let e = 0;
    for (let i = 0; i < N; i++) e += dane[i] ** 2 / N;
    for (let i = 0; i < N; i++) dane[i] *= .3 / Math.sqrt(e);
    for (let i = N; i < dane.length; i++) dane[i] = .4990 * (dane[i - N] + (i > N ? dane[i - N - 1] : 0));
    return { dane, tempo: f * (N + .5) / sr }; // tempo dostraja strunę co do centa
  }

  function zespol(ctx, wyjscie) {
    const sr = ctx.sampleRate, struny = {};
    const suma = ctx.createDynamicsCompressor(), glosnosc = ctx.createGain();
    suma.threshold.value = -16; suma.ratio.value = 3; suma.attack.value = .005; suma.release.value = .15;
    glosnosc.gain.value = .9;
    suma.connect(glosnosc).connect(wyjscie);
    // pogłos małego pokoju
    const ir = ctx.createBuffer(2, sr * 1.1, sr), poglos = ctx.createConvolver(), ilePoglosu = ctx.createGain();
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-5.5 * i / d.length); }
    poglos.buffer = ir; ilePoglosu.gain.value = .22;
    poglos.connect(ilePoglosu).connect(suma);
    const szum = ctx.createBuffer(1, sr * .4, sr), sd = szum.getChannelData(0);
    for (let i = 0; i < sd.length; i++) sd[i] = Math.random() * 2 - 1;

    const kanal = (panorama, naPoglos) => {
      const g = ctx.createGain();
      if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = panorama; g.connect(p).connect(suma); } else g.connect(suma);
      if (naPoglos) g.connect(poglos);
      return g;
    };
    const tor = { solo: kanal(.08, true), akordy: kanal(-.3, true), bas: kanal(0), perkusja: kanal(0), dzwonki: kanal(.35, true) };
    tor.solo.gain.value = 1.25; tor.dzwonki.gain.value = 2;

    function szarpnij(out, t, midi, sila, dlugo, jasnosc) {
      if (!struny[midi]) {
        const s = struna(sr, midi), b = ctx.createBuffer(1, s.dane.length, sr);
        b.getChannelData(0).set(s.dane);
        struny[midi] = { b, tempo: s.tempo };
      }
      const z = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      z.buffer = struny[midi].b; z.playbackRate.value = struny[midi].tempo;
      f.type = 'lowpass'; f.frequency.value = jasnosc;
      g.gain.setValueAtTime(sila, t);
      g.gain.setValueAtTime(sila, t + dlugo * .8);
      g.gain.linearRampToValueAtTime(0, t + dlugo + .06);
      z.connect(f).connect(g).connect(out);
      z.start(t); z.stop(t + dlugo + .08);
    }
    function ton(out, t, typ, f0, f1, sila, dlugo) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = typ;
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dlugo * .35);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(sila, t + .006);
      g.gain.exponentialRampToValueAtTime(.0001, t + dlugo);
      o.connect(g).connect(out); o.start(t); o.stop(t + dlugo + .02);
    }
    function szmer(out, t, typ, czest, sila, dlugo) {
      const z = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      z.buffer = szum; f.type = typ; f.frequency.value = czest;
      g.gain.setValueAtTime(sila, t); g.gain.exponentialRampToValueAtTime(.0001, t + dlugo);
      z.connect(f).connect(g).connect(out); z.start(t, Math.random() * .1); z.stop(t + dlugo + .02);
    }

    const BICIE = [[0, 1, 1], [1, .5, 1], [1.5, .55, 0], [2, .9, 1], [2.5, .4, 0], [3, .5, 1], [3.5, .6, 0]]; // [miara, siła, w dół?]
    return { glosnosc, tor, takt(nr, t0) {
      const k = nr % takty.length, wZwrotce = k >= 16, spokojnie = k >= 16 && k < 24;
      const kiedy = c => t0 + Q * (Math.floor(c) + (c % 1 ? .56 : 0)); // lekki swing
      const nazwa = basy[k], akord = AKORD[nazwa], koniec = k % 8 === 7;
      let c = 0;
      takty[k].forEach(([m, dl]) => {
        szarpnij(tor.solo, kiedy(c), m, .85, dl * Q * 1.1 + .12, 5200);
        szarpnij(tor.solo, kiedy(c) + .012, m - 12, .3, dl * Q + .1, 3000);
        if (!wZwrotce) ton(tor.dzwonki, kiedy(c), 'sine', hz(m + 12), hz(m + 12), .09, .7);
        c += dl;
      });
      (spokojnie ? BICIE.filter(b => b[0] % 2 === 0) : BICIE).forEach(([m, sila, wDol]) => {
        const s = wDol ? akord : akord.slice(-3).reverse();
        s.forEach((n, i) => szarpnij(tor.akordy, kiedy(m) + i * .011, n, .2 * sila, Q * (spokojnie ? 2 : 1), wDol ? 2600 : 3400));
      });
      const b = AKORD[nazwa][0] - (nazwa === 'F' ? 0 : 12) + (nazwa === 'G' ? 12 : 0);
      [[0, b, 1.3], [1.5, b, .5], [2, b + 7, 1.2], [3.5, b, .5]].forEach(([m, n, dl]) => {
        ton(tor.bas, kiedy(m), 'triangle', hz(n), hz(n), .42, dl * Q + .12);
        ton(tor.bas, kiedy(m), 'sine', hz(n + 12), hz(n + 12), .12, dl * Q + .05);
      });
      const p = tor.perkusja;
      if (!spokojnie) {
        [0, 1.5].concat(k % 2 ? [3.5] : []).forEach(m => ton(p, kiedy(m), 'sine', 135, 48, m ? .55 : .8, .28));
        szmer(p, kiedy(2), 'bandpass', 1900, .75, .17); ton(p, kiedy(2), 'triangle', 210, 160, .28, .12);
        if (koniec) [3, 3.5].forEach(m => szmer(p, kiedy(m), 'bandpass', 1500, .4, .12));
      }
      for (let i = 0; i < 8; i++) szmer(p, kiedy(i / 2), 'highpass', 7500, (i % 4 === 2 ? .15 : i % 2 ? .05 : .09), i % 4 === 2 ? .12 : .05);
      if (nr % 8 === 0) szmer(p, t0, 'highpass', 5000, .16, .38);
    } };
  }

  let ctx, kapela, zegar, nr, nastepny;
  const przycisk = () => document.getElementById('graj');
  const pokaz = gra => {
    przycisk().setAttribute('aria-pressed', gra);
    przycisk().setAttribute('aria-label', gra ? 'Wyłącz muzykę' : 'Włącz muzykę');
    przycisk().querySelector('span').textContent = gra ? 'Wyłącz' : 'Muzyka';
  };
  function stop() {
    if (!zegar) return;
    clearInterval(zegar); zegar = null;
    kapela.glosnosc.gain.setTargetAtTime(0, ctx.currentTime, .05);
    const stara = kapela.glosnosc; setTimeout(() => stara.disconnect(), 600);
    pokaz(false);
  }
  function start() {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    kapela = zespol(ctx, ctx.destination);
    nr = 0; nastepny = 0;
    const planuj = () => {
      if (ctx.state !== 'running') return;
      if (nastepny < ctx.currentTime) nastepny = ctx.currentTime + .08;
      while (nastepny < ctx.currentTime + .6) { kapela.takt(nr++, nastepny); nastepny += TAKT; }
    };
    zegar = setInterval(planuj, 100);
    planuj();
    pokaz(true);
  }
  przycisk().onclick = () => zegar ? stop() : start();
  document.addEventListener('visibilitychange', () => document.hidden && stop());
  document.addEventListener('click', e => e.target.closest('a[href^="tel:"]') && stop()); // cisza na czas rozmowy
  return { takty, basy, TAKT, zespol, struna, hz };
})();
