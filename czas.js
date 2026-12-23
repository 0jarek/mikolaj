'use strict';
/* SEZON: strona czynna 1-24 grudnia czasu polskiego, poza tym Mikołaj śpi.
   ?debug=12 -> udaje grudzień przed świętami, ?debug=13 -> udaje czas poza sezonem */
const Sezon = (() => {
  const G = 36e5; // w grudniu Polska = UTC+1
  const czynna = t => { const d = new Date(t + G); return d.getUTCMonth() === 11 && d.getUTCDate() <= 24; };
  const debug = new URLSearchParams(location.search).get('debug');
  const real = Date.now(), rok = new Date(real + G).getUTCFullYear();
  let przesun = 0;
  if (debug === '12' && !czynna(real)) przesun = Date.UTC(rok, 11, 20, 11) - real;
  if (debug === '13' && czynna(real)) przesun = Date.UTC(rok, 11, 27, 11) - real;
  const teraz = () => Date.now() + przesun;
  const aktywny = czynna(teraz());
  const powrot = () => { // najbliższy 1 grudnia 00:00
    const r = new Date(teraz() + G).getUTCFullYear(), p = Date.UTC(r, 11, 1) - G;
    return p > teraz() ? p : Date.UTC(r + 1, 11, 1) - G;
  };
  const wylot = () => powrot() + 23 * 24 * G + 5 * G; // 24 grudnia 05:00, start trasy
  return { teraz, aktywny, powrot, wylot, zmiana: () => czynna(teraz()) !== aktywny, debug };
})();
document.documentElement.classList.toggle('spi', !Sezon.aktywny);
