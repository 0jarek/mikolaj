'use strict';
/* MUZYKA: przycisk z dzwonkiem odtwarza nagranie w pętli bez przerwy.
   Plik zawiera jeden obieg z małym zapasem po bokach. Obieg trwa OBIEG sekund i jest okresowy,
   więc skok z POCZATEK + OBIEG na POCZATEK jest niesłyszalny. */
{
  const PLIK = 'muzyka/jingle-bells.mp3?v=2', OBIEG = 32 * 4 * 60 / 188, POCZATEK = .3, PIERWSZA_NUTA = .47;
  const przycisk = document.getElementById('graj');
  let ctx = null, proba = 0, pobrane = null;
  const pokaz = gra => {
    przycisk.setAttribute('aria-pressed', gra);
    przycisk.setAttribute('aria-label', gra ? 'Wyłącz muzykę' : 'Włącz muzykę');
    przycisk.querySelector('span').textContent = gra ? 'Wyłącz' : 'Muzyka';
  };
  function stop() {
    if (!ctx) return;
    proba++; ctx.close(); ctx = null; pokaz(false);
  }
  async function start() {
    const moja = ++proba;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume(); pokaz(true);
    try {
      pobrane = pobrane || await fetch(PLIK).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
      if (moja !== proba) return;
      const bufor = await ctx.decodeAudioData(pobrane.slice(0));
      if (moja !== proba) return;
      const gra = ctx.createBufferSource();
      gra.buffer = bufor; gra.loop = true; gra.loopStart = POCZATEK; gra.loopEnd = POCZATEK + OBIEG;
      gra.connect(ctx.destination); gra.start(0, PIERWSZA_NUTA);
    } catch { if (moja === proba) stop(); }
  }
  przycisk.onclick = () => ctx ? stop() : start();
  document.addEventListener('visibilitychange', () => document.hidden && stop());
  document.addEventListener('click', e => e.target.closest('a[href^="tel:"]') && stop()); // cisza na czas rozmowy
}
