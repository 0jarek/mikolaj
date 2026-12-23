'use strict';
/* JINGLE BELLS (J. Pierpont, 1857, domena publiczna), tradycyjnie: zwrotka, potem refren.
   Fortepian, kontrabas i dzwonki to nagrania FluidR3 GM (CC BY 3.0), patrz dzwieki/LICENCJA.txt.
   Zapis nut: nuta:długość w ćwierćnutach, takty oddzielone "|", małe litery = oktawa niżej. */
const Muzyka = (() => {
  const TON = { g: 67, a: 69, b: 71, C: 72, D: 74, E: 76, F: 77, G: 79, A: 81 };
  const zwrotka = 'g E D C|g:3 g:.5 g:.5|g E D C|a:3 a|a F E D|b:4|G G F D|E:4|g E D C|g:4|g E D C|a:3 a|a F E D|G G G G|A G F D|C:2 G:2';
  const refren = 'E E E:2|E E E:2|E G C:1.5 D:.5|E:4|F F F:1.5 F:.5|F E E E:.5 E:.5|E D D E|D:2 G:2|E E E:2|E E E:2|E G C:1.5 D:.5|E:4|F F F:1.5 F:.5|F E E E:.5 E:.5|G G F D|C:4';
  const FUNKCJE = 'CCCFFGGCCCCFFGGC' + 'CCCCFCDGCCCCFCGC';
  const AKORD = { C: [60, 64, 67], F: [60, 65, 69], G: [59, 62, 67], D: [60, 62, 66] };
  const BAS = { C: [36, 43], F: [41, 36], G: [43, 38], D: [38, 45] };
  const takty = (zwrotka + '|' + refren).split('|').map(t => t.split(' ').map(n => {
    const [x, dl] = n.split(':'); return [TON[x], +(dl || 1)];
  }));
  const Q = 60 / 188, TAKT = 4 * Q;
  const LIT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

  /* Nuty taktu k: [instrument, początek, wysokość, długość, siła] */
  function nuty(k) {
    const f = FUNKCJE[k], wy = [];
    let c = 0;
    takty[k].forEach(([m, dl]) => {
      wy.push(['fortepian', c, m, dl, c ? .88 : 1]);
      if (k >= 16) {
        let h = m - 3; while (!AKORD[f].some(x => (x - h) % 12 === 0)) h--; // drugi głos pod melodią
        wy.push(['fortepian', c, h, dl, .42], ['dzwonki', c, m + 12, dl, .3]);
      }
      c += dl;
    });
    [1, 3].forEach(b => AKORD[f].forEach(m => wy.push(['fortepian', b, m, .6, .24])));
    wy.push(['kontrabas', 0, BAS[f][0], 1.6, .75], ['kontrabas', 2, BAS[f][1], 1.6, .62]);
    return wy;
  }
  const pliki = [...new Set(takty.flatMap((_, k) => nuty(k).map(([i, , m]) => `${i}/${LIT[m % 12]}${Math.floor(m / 12) - 1}`)))];

  function zespol(ctx, wyjscie) {
    const sr = ctx.sampleRate, probki = {};
    const suma = ctx.createDynamicsCompressor(), glosnosc = ctx.createGain(), poglos = ctx.createConvolver(), mokre = ctx.createGain();
    suma.threshold.value = -14; suma.ratio.value = 3; glosnosc.gain.value = .8; mokre.gain.value = .3;
    suma.connect(glosnosc).connect(wyjscie);
    const ir = ctx.createBuffer(2, Math.floor(sr * 1.5), sr);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { l = .6 * l + .4 * (Math.random() * 2 - 1); d[i] = l * Math.exp(-6 * i / d.length); } }
    poglos.buffer = ir; poglos.connect(mokre).connect(suma);
    const sala = ctx.createGain(); sala.connect(suma); sala.connect(poglos);
    const szum = ctx.createBuffer(1, Math.floor(sr * .3), sr), sd = szum.getChannelData(0);
    for (let i = 0; i < sd.length; i++) sd[i] = Math.random() * 2 - 1;

    const wczytaj = () => Promise.all(pliki.map(async p => {
      const r = await fetch(`dzwieki/${p}.mp3`);
      if (!r.ok) throw new Error(p);
      const bufor = await ctx.decodeAudioData(await r.arrayBuffer()), d = bufor.getChannelData(0);
      let szczyt = 0, e = 0, od = 0;
      for (const v of d) szczyt = Math.max(szczyt, Math.abs(v));
      while (od < d.length && Math.abs(d[od]) < szczyt * .03) od++; // cisza na początku pliku
      od = Math.max(0, od - Math.floor(sr * .003));
      const ile = Math.min(d.length - od, Math.floor(sr * .4));
      for (let i = 0; i < ile; i++) e += d[od + i] ** 2;
      probki[p] = { bufor, od: od / sr, wzm: Math.min(.13 / Math.sqrt(e / ile), .6 / szczyt) };
    }));
    function janczary(t, sila) {
      const z = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      z.buffer = szum; f.type = 'highpass'; f.frequency.value = 6800;
      g.gain.setValueAtTime(sila, t); g.gain.exponentialRampToValueAtTime(.0001, t + .1);
      z.connect(f).connect(g).connect(sala); z.start(t); z.stop(t + .12);
    }
    function takt(k, t0) {
      nuty(k).forEach(([i, c, m, dl, sila]) => {
        const s = probki[`${i}/${LIT[m % 12]}${Math.floor(m / 12) - 1}`], z = ctx.createBufferSource(), g = ctx.createGain();
        const t = t0 + c * Q, koniec = t + dl * Q;
        z.buffer = s.bufor;
        g.gain.setValueAtTime(s.wzm * sila, t); g.gain.setValueAtTime(s.wzm * sila, koniec); g.gain.setTargetAtTime(0, koniec, i === 'dzwonki' ? .3 : .1);
        z.connect(g).connect(sala); z.start(t, s.od); z.stop(koniec + 1);
      });
      for (let c = 0; c < 4; c++) janczary(t0 + c * Q, c % 2 ? .04 : .07);
    }
    return { wczytaj, takt, glosnosc };
  }

  let ctx, kapela, zegar, proba = 0, nr, nastepny;
  const przycisk = document.getElementById('graj');
  const pokaz = gra => {
    przycisk.setAttribute('aria-pressed', gra);
    przycisk.setAttribute('aria-label', gra ? 'Wyłącz muzykę' : 'Włącz muzykę');
    przycisk.querySelector('span').textContent = gra ? 'Wyłącz' : 'Muzyka';
  };
  function stop() {
    if (!ctx) return;
    proba++; clearInterval(zegar);
    const stary = ctx;
    kapela.glosnosc.gain.setTargetAtTime(0, ctx.currentTime, .05);
    setTimeout(() => stary.close(), 500);
    ctx = null; pokaz(false);
  }
  async function start() {
    const moja = ++proba;
    ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
    kapela = zespol(ctx, ctx.destination);
    pokaz(true);
    try { await kapela.wczytaj(); } catch { if (moja === proba) stop(); return; }
    if (moja !== proba) return;
    nr = 0; nastepny = 0;
    zegar = setInterval(() => {
      if (ctx.state !== 'running') return;
      if (nastepny < ctx.currentTime) nastepny = ctx.currentTime + .1;
      while (nastepny < ctx.currentTime + .6) { kapela.takt(nr, nastepny); nr = (nr + 1) % takty.length; nastepny += TAKT; }
    }, 100);
  }
  przycisk.onclick = () => ctx ? stop() : start();
  document.addEventListener('visibilitychange', () => document.hidden && stop());
  document.addEventListener('click', e => e.target.closest('a[href^="tel:"]') && stop()); // cisza na czas rozmowy
  return { takty, pliki, TAKT, zespol, stan: () => ({ ctx, kapela }) };
})();
