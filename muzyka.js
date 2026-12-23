'use strict';
/* MUZYKA: przycisk z dzwonkiem odtwarza w pętli nagranie muzyka/jingle-bells.mp3.
   Inna muzyka = podmiana tego jednego pliku. */
{
  const przycisk = document.getElementById('graj');
  const utwor = new Audio();
  utwor.preload = 'none'; utwor.loop = true; utwor.src = 'muzyka/jingle-bells.mp3';
  const pokaz = gra => {
    przycisk.setAttribute('aria-pressed', gra);
    przycisk.setAttribute('aria-label', gra ? 'Wyłącz muzykę' : 'Włącz muzykę');
    przycisk.querySelector('span').textContent = gra ? 'Wyłącz' : 'Muzyka';
  };
  const stop = () => { if (!utwor.paused) { utwor.pause(); utwor.currentTime = 0; } };
  utwor.onplay = () => pokaz(true);
  utwor.onpause = utwor.onerror = () => pokaz(false);
  przycisk.onclick = () => utwor.paused ? utwor.play().catch(() => pokaz(false)) : stop();
  document.addEventListener('visibilitychange', () => document.hidden && stop());
  document.addEventListener('click', e => e.target.closest('a[href^="tel:"]') && stop()); // cisza na czas rozmowy
}
