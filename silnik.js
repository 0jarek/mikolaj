'use strict';
/* SILNIK MUZYCZNY: gra "Jingle Bells" (J. Pierpont, 1857, domena publiczna) według ustawień z edytora /demomidi.
   Instrumenty: FluidR3 GM, licencja CC BY 3.0, https://github.com/gleitz/midi-js-soundfonts */
const Silnik = (() => {
  const TON = { g: 67, a: 69, b: 71, C: 72, D: 74, E: 76, F: 77, G: 79, A: 81 };
  const refren = 'E E E:2|E E E:2|E G C:1.5 D:.5|E:4|F F F:1.5 F:.5|F E E E:.5 E:.5|E D D E|D:2 G:2|E E E:2|E E E:2|E G C:1.5 D:.5|E:4|F F F:1.5 F:.5|F E E E:.5 E:.5|G G F D|C:4';
  const zwrotka = 'g E D C|g:3 g:.5 g:.5|g E D C|a:3 a|a F E D|b:4|G G F D|E:4|g E D C|g:4|g E D C|a:3 a|a F E D|G G G G|A G F D|C:2 G:2';
  const FUNKCJE = 'CCCCFCDGCCCCFCGC' + 'CCCFFGGCCCCFFGGC';
  const takty = (refren + '|' + zwrotka).split('|').map(t => t.split(' ').map(n => {
    const [x, dl] = n.split(':'); return [TON[x], +(dl || 1)];
  }));
  const ZWARTE = { C: [60, 64, 67], F: [60, 65, 69], G: [59, 62, 67], D: [60, 62, 66] };
  const GITAROWE = { C: [48, 52, 55, 60, 64], F: [41, 48, 53, 57, 60, 65], G: [43, 47, 50, 55, 59, 67], D: [50, 57, 60, 66] };
  const BAS = { C: 36, F: 41, G: 43, D: 38 };
  const TERCJA = { C: 4, F: 4, G: 4, D: 4 };

  const CZESCI = [['refren1', 'Refren, część 1'], ['refren2', 'Refren, część 2'], ['zwrotka1', 'Zwrotka, część 1'], ['zwrotka2', 'Zwrotka, część 2']];
  const INSTRUMENTY = {
    'Dzwonki i pozytywki': { music_box: 'Pozytywka', glockenspiel: 'Dzwonki', celesta: 'Czelesta', tubular_bells: 'Dzwony rurowe', tinkle_bell: 'Małe dzwoneczki', vibraphone: 'Wibrafon', marimba: 'Marimba', xylophone: 'Ksylofon', kalimba: 'Kalimba', steel_drums: 'Stalowe bębny' },
    'Fortepiany i klawisze': { acoustic_grand_piano: 'Fortepian', bright_acoustic_piano: 'Jasny fortepian', honkytonk_piano: 'Pianino z saloonu', electric_piano_1: 'Pianino elektryczne', electric_piano_2: 'Pianino elektryczne FM', harpsichord: 'Klawesyn', accordion: 'Akordeon', church_organ: 'Organy kościelne', drawbar_organ: 'Organy Hammonda', reed_organ: 'Fisharmonia' },
    'Gitary i szarpane': { acoustic_guitar_nylon: 'Gitara klasyczna', acoustic_guitar_steel: 'Gitara akustyczna', electric_guitar_clean: 'Gitara elektryczna czysta', electric_guitar_jazz: 'Gitara jazzowa', electric_guitar_muted: 'Gitara tłumiona', overdriven_guitar: 'Gitara rockowa', distortion_guitar: 'Gitara z przesterem', banjo: 'Banjo', orchestral_harp: 'Harfa', dulcimer: 'Cymbały', sitar: 'Sitar', koto: 'Koto' },
    'Smyczki i chóry': { violin: 'Skrzypce', fiddle: 'Skrzypce ludowe', cello: 'Wiolonczela', pizzicato_strings: 'Smyczki szarpane', string_ensemble_1: 'Orkiestra smyczkowa', tremolo_strings: 'Smyczki tremolo', choir_aahs: 'Chór „aaa”', voice_oohs: 'Chór „ooo”' },
    'Dęte': { trumpet: 'Trąbka', muted_trumpet: 'Trąbka z tłumikiem', trombone: 'Puzon', tuba: 'Tuba', french_horn: 'Waltornia', brass_section: 'Sekcja dęta', soprano_sax: 'Saksofon sopranowy', alto_sax: 'Saksofon altowy', tenor_sax: 'Saksofon tenorowy', clarinet: 'Klarnet', oboe: 'Obój', bassoon: 'Fagot', flute: 'Flet', piccolo: 'Pikolo', recorder: 'Flet prosty', pan_flute: 'Fletnia Pana', whistle: 'Gwizdanie', ocarina: 'Okaryna', harmonica: 'Harmonijka', bagpipe: 'Dudy' },
    'Basy': { acoustic_bass: 'Kontrabas szarpany', electric_bass_finger: 'Gitara basowa', electric_bass_pick: 'Gitara basowa kostką', fretless_bass: 'Bas bezprogowy', slap_bass_1: 'Bas slap', synth_bass_1: 'Bas syntezatorowy', contrabass: 'Kontrabas smyczkiem' },
    'Elektronika': { lead_1_square: 'Gra komputerowa 8-bit', lead_2_sawtooth: 'Syntezator ostry', synth_strings_1: 'Smyczki syntezatorowe', pad_1_new_age: 'Tło kosmiczne', pad_2_warm: 'Tło ciepłe', pad_4_choir: 'Tło chóralne', fx_3_crystal: 'Kryształki' }
  };
  const NAZWY = Object.assign({}, ...Object.values(INSTRUMENTY));
  const RYTMY = { delikatny: 'Delikatny, na miotełkach', pop: 'Pop, spokojny', taneczny: 'Taneczny, stopa co ćwierć', rock: 'Rock', polka: 'Polka, um-pa', swing: 'Swing', klaskanie: 'Klaskanie', werbel: 'Werbel marszowy' };
  const JANCZARY = { delikatne: 'Delikatne', rowne: 'Równe, jak kopyta', geste: 'Gęste, pędzące sanie' };
  const PARTIE = {
    melodia: { nazwa: 'Melodia', wartosci: NAZWY, oktawa: true },
    druga: { nazwa: 'Drugi głos', wartosci: NAZWY, oktawa: true, style: { harmonia: 'Harmonia pod melodią', unisono: 'To samo co melodia', wyzej: 'Oktawę wyżej', nizej: 'Oktawę niżej' } },
    akordy: { nazwa: 'Akompaniament', wartosci: NAZWY, oktawa: true, style: { umpa: 'Um-pa, na „raz-dwa”', dlugie: 'Długie akordy', rowne: 'Równe uderzenia', rozlozone: 'Rozłożone, po jednej nucie', bicie: 'Bicie gitarowe' } },
    bas: { nazwa: 'Bas', wartosci: NAZWY, oktawa: true, style: { prosty: 'Prosty', dlugi: 'Długie nuty', kroczacy: 'Kroczący, jazzowy', skaczacy: 'Skaczący, pop' } },
    perkusja: { nazwa: 'Perkusja', wartosci: RYTMY },
    janczary: { nazwa: 'Janczary przy saniach', wartosci: JANCZARY }
  };

  /* Zdarzenia jednej partii w takcie k: [początek, nuta, długość, siła] */
  function nuty(u, id, k) {
    const p = u.partie[id], f = FUNKCJE[k], o = 12 * (p.oktawa || 0) + (u.tonacja || 0), wy = [];
    if (id === 'melodia' || id === 'druga') {
      let c = 0;
      takty[k].forEach(([m, dl]) => {
        let n = m;
        if (id === 'druga') {
          if (p.styl === 'wyzej') n += 12;
          else if (p.styl === 'nizej') n -= 12;
          else if (p.styl === 'harmonia') { const kl = ZWARTE[f].map(x => x % 12); n = m - 3; while (!kl.includes(n % 12)) n--; }
        }
        wy.push([c, n + o, dl, c === 0 ? 1 : .88]); c += dl;
      });
    } else if (id === 'akordy') {
      const z = ZWARTE[f], g = GITAROWE[f], ak = (c, lista, dl, s) => lista.forEach(n => wy.push([c, n + o, dl, s]));
      if (p.styl === 'dlugie') ak(0, z, 4, .8);
      else if (p.styl === 'rowne') [0, 1, 2, 3].forEach(c => ak(c, z, .8, c % 2 ? .6 : .85));
      else if (p.styl === 'rozlozone') { const s = [...z, z[0] + 12]; [0, 1, 2, 3, 2, 1, 2, 1].forEach((i, c) => wy.push([c / 2, s[i] + o, 1, c ? .75 : 1])); }
      else if (p.styl === 'bicie') [[0, 1, 1], [1, .6, 1], [1.5, .5, 0], [2.5, .5, 0], [3, .7, 1], [3.5, .5, 0]].forEach(([c, s, dol]) => (dol ? g : g.slice(-3).reverse()).forEach((n, i) => wy.push([c + i * .03, n + o, 1, s * .8])));
      else [1, 3].forEach(c => ak(c, z, .5, .8));
    } else if (id === 'bas') {
      const b = BAS[f] + o, kw = b + 7;
      if (p.styl === 'dlugi') wy.push([0, b, 4, 1]);
      else if (p.styl === 'kroczacy') [b, b + TERCJA[f], kw, b + (k % 2 ? 9 : TERCJA[f])].forEach((n, c) => wy.push([c, n, .95, c ? .85 : 1]));
      else if (p.styl === 'skaczacy') [[0, b, 1.3], [1.5, b, .5], [2, kw, 1.2], [3.5, b, .5]].forEach(([c, n, d]) => wy.push([c, n, d, 1]));
      else wy.push([0, b, 1.6, 1], [2, kw - (kw > 48 ? 12 : 0), 1.6, .85]);
    }
    return wy.map(([c, n, d, s]) => [c, Math.min(105, Math.max(24, n)), d, s]);
  }

  const POZIOM = { melodia: 1, druga: .5, akordy: .3, bas: .75, perkusja: 1, janczary: 1 };
  const PAN = { melodia: 0, druga: .25, akordy: -.25, bas: 0, perkusja: .05, janczary: .35 };
  const LIT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const nazwaNuty = m => LIT[m % 12] + (Math.floor(m / 12) - 1);

  function zespol(ctx, wyjscie, zrodlo = 'https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/') {
    const sr = ctx.sampleRate, bank = new Map(), gotowe = new Map();
    const glosnosc = ctx.createGain(), suma = ctx.createDynamicsCompressor(), poglos = ctx.createConvolver(), mokre = ctx.createGain();
    suma.threshold.value = -14; suma.ratio.value = 3; suma.attack.value = .006; suma.release.value = .2;
    glosnosc.gain.value = .75;
    suma.connect(glosnosc).connect(wyjscie);
    const ir = ctx.createBuffer(2, Math.floor(sr * 1.8), sr);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { l = .6 * l + .4 * (Math.random() * 2 - 1); d[i] = l * Math.exp(-6 * i / d.length); } }
    poglos.buffer = ir; poglos.connect(mokre).connect(suma);
    const szum = ctx.createBuffer(1, Math.floor(sr * .6), sr), sd = szum.getChannelData(0);
    for (let i = 0; i < sd.length; i++) sd[i] = Math.random() * 2 - 1;
    const tor = {};
    Object.keys(PARTIE).forEach(id => {
      const g = ctx.createGain(); tor[id] = g;
      if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = PAN[id]; g.connect(p).connect(suma); } else g.connect(suma);
      if (id !== 'bas') g.connect(poglos);
    });

    function pobierz(instr, m) {
      const klucz = instr + '/' + m;
      if (!bank.has(klucz)) bank.set(klucz, (async () => {
        const r = await fetch(`${zrodlo}${instr}-mp3/${nazwaNuty(m)}.mp3`);
        if (!r.ok) throw new Error(klucz);
        const bufor = await ctx.decodeAudioData(await r.arrayBuffer()), d = bufor.getChannelData(0);
        let szczyt = 0; for (const v of d) szczyt = Math.max(szczyt, Math.abs(v));
        let p = 0; while (p < d.length && Math.abs(d[p]) < szczyt * .03) p++; // cisza na początku pliku MP3
        p = Math.max(0, p - Math.floor(.003 * bufor.sampleRate));
        let e = 0; const ile = Math.min(d.length - p, Math.floor(.4 * bufor.sampleRate));
        for (let i = 0; i < ile; i++) e += d[p + i] ** 2;
        const rms = Math.sqrt(e / Math.max(1, ile)) || 1;
        gotowe.set(klucz, { bufor, od: p / bufor.sampleRate, wzm: Math.min(.13 / rms, .6 / (szczyt || 1)) }); // wyrównanie głośności instrumentów
      })().catch(blad => { bank.delete(klucz); throw blad; }));
      return bank.get(klucz);
    }
    async function wczytaj(u, postep = () => {}) {
      const potrzebne = new Map();
      ['melodia', 'druga', 'akordy', 'bas'].forEach(id => takty.forEach((_, k) => {
        const i = u.partie[id][CZESCI[k >> 3][0]];
        if (i) nuty(u, id, k).forEach(([, m]) => potrzebne.set(i + '/' + m, [i, m]));
      }));
      const lista = [...potrzebne.values()].filter(([i, m]) => !gotowe.has(i + '/' + m));
      let n = 0; const bledy = new Set();
      postep(0, lista.length);
      await Promise.all(lista.map(([i, m]) => pobierz(i, m).catch(() => bledy.add(i)).then(() => postep(++n, lista.length))));
      return [...bledy];
    }

    function nuta(out, t, instr, m, dlugo, sila) {
      const s = gotowe.get(instr + '/' + m);
      if (!s) return;
      const z = ctx.createBufferSource(), g = ctx.createGain(), v = s.wzm * sila;
      z.buffer = s.bufor;
      g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + dlugo); g.gain.setTargetAtTime(0, t + dlugo, .09);
      z.connect(g).connect(out); z.start(t, s.od); z.stop(t + dlugo + .6);
    }
    function ton(t, typ, f0, f1, sila, dlugo) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = typ; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dlugo * .4);
      g.gain.setValueAtTime(sila, t); g.gain.exponentialRampToValueAtTime(.0001, t + dlugo);
      o.connect(g).connect(tor.perkusja); o.start(t); o.stop(t + dlugo + .02);
    }
    function szmer(out, t, typ, czest, sila, dlugo, atak = .001) {
      const z = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      z.buffer = szum; f.type = typ; f.frequency.value = czest;
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(sila, t + atak); g.gain.exponentialRampToValueAtTime(.0001, t + atak + dlugo);
      z.connect(f).connect(g).connect(out); z.start(t, Math.random() * .1); z.stop(t + atak + dlugo + .02);
    }
    const P = {
      stopa: (t, s) => ton(t, 'sine', 120, 46, .75 * s, .25),
      werbel: (t, s) => { szmer(tor.perkusja, t, 'bandpass', 2200, .5 * s, .15); ton(t, 'triangle', 200, 165, .22 * s, .1); },
      miotelka: (t, s) => szmer(tor.perkusja, t, 'bandpass', 3800, .16 * s, .14, .02),
      talerz: (t, s) => szmer(tor.perkusja, t, 'highpass', 8000, .13 * s, .05),
      klask: (t, s) => [0, .011, .023].forEach((d, i) => szmer(tor.perkusja, t + d, 'bandpass', 1300, (i === 2 ? .5 : .3) * s, i === 2 ? .13 : .012))
    };
    const WZORY = {
      delikatny: [['stopa', 0, .45], ['miotelka', 1, 1], ['miotelka', 2, .6], ['miotelka', 3, 1]],
      pop: [['stopa', 0, 1], ['stopa', 1.5, .6], ['werbel', 2, .8], ...[0, 1, 2, 3].map(c => ['talerz', c, .8])],
      taneczny: [...[0, 1, 2, 3].map(c => ['stopa', c, .9]), ['klask', 1, .7], ['klask', 3, .7], ...[.5, 1.5, 2.5, 3.5].map(c => ['talerz', c, 1.1])],
      rock: [['stopa', 0, 1], ['werbel', 1, 1], ['stopa', 2, 1], ['stopa', 2.5, .7], ['werbel', 3, 1], ...[0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(c => ['talerz', c, c % 1 ? .6 : 1])],
      polka: [['stopa', 0, .9], ['werbel', 1, .5], ['stopa', 2, .8], ['werbel', 3, .5]],
      swing: [['stopa', 0, .4], ['stopa', 2, .4], ...[0, 1, 1.5, 2, 3, 3.5].map(c => ['talerz', c, c % 1 ? .7 : 1]), ['miotelka', 1, 1], ['miotelka', 3, 1]],
      klaskanie: [['klask', 1, .9], ['klask', 3, .9]],
      werbel: [[0, 1], [1, .6], [1.5, .5], [2, .9], [3, .6], [3.25, .4], [3.5, .5], [3.75, .4]].map(([c, s]) => ['werbel', c, s * .7])
    };

    /* Zaplanuj takt k od chwili t0. tylko = id jednej partii (podsłuch) */
    function takt(u, k, t0, tylko) {
      const Q = 60 / u.tempo, cz = CZESCI[k >> 3][0], sw = .5 + u.swing / 600;
      const kiedy = c => { const r = c % 1; return t0 + Q * (Math.floor(c) + (r < .5 ? r * 2 * sw : sw + (r - .5) * 2 * (1 - sw))); };
      mokre.gain.setTargetAtTime(u.poglos / 100 * 1.6, t0, .02);
      Object.keys(PARTIE).forEach(id => {
        const p = u.partie[id], co = p[cz];
        if (!co || (tylko ? id !== tylko : !p.gra)) return;
        tor[id].gain.setValueAtTime(POZIOM[id] * p.glosnosc / 100, Math.max(t0, ctx.currentTime));
        if (id === 'perkusja') WZORY[co].forEach(([b, c, s]) => P[b](kiedy(c), s));
        else if (id === 'janczary') {
          const w = co === 'delikatne' ? [0, 2] : co === 'rowne' ? [0, 1, 2, 3] : [0, .5, 1, 1.5, 2, 2.5, 3, 3.5];
          w.forEach(c => [0, .018].forEach(d => szmer(tor.janczary, kiedy(c) + d, 'highpass', 6800, (c % 1 ? .06 : c % 2 ? .1 : .14) * (co === 'delikatne' ? .7 : 1), .1)));
        } else nuty(u, id, k).forEach(([c, m, dl, s]) => nuta(tor[id], kiedy(c), co, m, dl * Q * .96, s));
      });
      return 4 * Q;
    }
    return { takt, wczytaj, glosnosc };
  }
  return { zespol, takty, nuty, CZESCI, INSTRUMENTY, PARTIE };
})();
