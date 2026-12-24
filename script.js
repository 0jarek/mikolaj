'use strict';
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);

/* KONTAKT
   ?kod=123456789 -> numer telefonu
   ?kod=brak, ?kod=rozmowa, brak kodu lub błędny kod -> przycisk "Zamów rozmowę" */
const kod = (new URLSearchParams(location.search).get('kod') || '').replace(/[\s-]/g, '');
const numer = /^[0-9]{9}$/.test(kod) ? kod : null;
const ikona = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1z"/></svg>';
if (!Sezon.aktywny) {
  // poza sezonem nie ma kontaktu, Mikołaj śpi
} else if (numer) {
  const ladny = numer.replace(/(...)(?=.)/g, '$1 '), tel = 'tel:+48' + numer;
  $$('.kontakt').forEach(k => k.innerHTML = `<p class="podpis">Dzwoń w pilnych sprawach</p><a class="numer" href="${tel}">${ladny}</a><a class="btn" href="${tel}">${ikona}Zadzwoń do Mikołaja</a>`);
  $('#dol').innerHTML = `<a class="btn" href="${tel}">${ikona}${ladny}</a>`;
  $('#dol').classList.add('jest');
} else {
  $$('.kontakt').forEach(k => {
    k.setAttribute('aria-live', 'polite');
    k.innerHTML = `<button class="btn" type="button">${ikona}Zamów rozmowę</button>`;
  });
  $$('.kontakt button').forEach(b => b.onclick = () => $$('.kontakt').forEach(k =>
    k.innerHTML = '<div class="zam"><b>Mikołaj zadzwoni do Ciebie za chwilę!</b>Już wie, do kogo dzwonić. Miej telefon pod ręką.</div>'));
}

/* ZEGAR I TRASA: wszędzie 24 grudnia o 18:00 czasu lokalnego; Kiribati (UTC+14) = 04:00 UTC, Polska = 17:00 UTC */
const H = 36e5, stacje = [ // [kraj, stolica, ile godzin po starcie]
  ['Kiribati', 'Wyspa Bożego Narodzenia', 0], ['Nowa Zelandia', 'Wellington', 1], ['Australia', 'Canberra', 3], ['Japonia', 'Tokio', 5], ['Indie', 'Nowe Delhi', 8.5],
  ['Polska', '', 13], ['Wielka Brytania', 'Londyn', 14], ['USA', 'Waszyngton', 19], ['Hawaje', 'Honolulu', 24]];
const start = Date.UTC(new Date(Sezon.teraz()).getUTCFullYear(), 11, 24, 4);
const pl = new Intl.DateTimeFormat('pl-PL', { timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit' });
const dz = new Intl.DateTimeFormat('pl-PL', { timeZone: 'Europe/Warsaw', day: 'numeric', month: 'long' });
$('#stacje').innerHTML = stacje.map(([kraj, stolica, h]) => `<li><b>${pl.format(start + h * H)}</b>${kraj}${stolica && `<small>${stolica}</small>`}<small>${dz.format(start + h * H)}</small></li>`).join('');
function cyfry(ms) {
  const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400);
  const cz = [[Math.floor(s / 3600) % 24, 'godz.'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 'sek.']];
  if (d) cz.unshift([d, d === 1 ? 'dzień' : 'dni']);
  return cz.map(([v, o]) => `<div><b>${String(v).padStart(2, '0')}</b>${o}</div>`).join('');
}
function tik() {
  if (Sezon.zmiana() && !Sezon.debug) return location.reload();
  if (!Sezon.aktywny) {
    $('#czas-powrot').innerHTML = cyfry(Sezon.powrot() - Sezon.teraz());
    $('#czas-wylot').innerHTML = cyfry(Sezon.wylot() - Sezon.teraz());
    return;
  }
  const ms = start + 13 * H - Sezon.teraz(), odStartu = Sezon.teraz() - start, lot = ms <= 0;
  let i = -1;
  stacje.forEach(([, , h], k) => { if (odStartu >= h * H) i = k; });
  $$('#stacje li').forEach((li, k) => li.className = k < i ? 'byl' : k === i ? 'teraz' : '');
  if (lot) {
    $('#zt').textContent = i === 5 ? 'Mikołaj jest w Polsce!' : 'Sanie lecą dalej!';
    $('#zp').textContent = 'Ostatni meldunek z zaprzęgu:';
    $('#czas').innerHTML = $('#czas-faq').innerHTML = `<div><b>${stacje[i][0]}</b></div>`;
    $('#faq-t').textContent = 'Już nic! Sanie są w drodze, a ostatni meldunek przyszedł stąd:';
    return;
  }
  $('#czas').innerHTML = $('#czas-faq').innerHTML = cyfry(ms);
}
tik(); setInterval(tik, 1000);

/* ZGŁOSZENIA */
const dach = '<path d="M0 200V150L160 90 320 150v50z" fill="#8f3b2e"/><path d="M0 150L160 90 320 150v14L160 106 0 164z" fill="#fff"/>';
const sprawy = [
  ['Mikołaj utknął w kominie', 'Nie rozpalaj kominka. Podaj mu piernik i zawołaj kogoś dorosłego.', '#24508a', dach + '<path d="M120 60h80v56h-80z" fill="#b5523f"/><path d="M112 48h96v18h-96z" fill="#fff"/><path d="M144 50L132 14M176 50l14-34" stroke="#d3222f" stroke-width="22"/><path d="M128 16l-22-6M192 16l22-6" stroke="#26343c" stroke-width="18" stroke-linecap="round"/>'],
  ['Renifer na dachu', 'Mów spokojnie i pokaż marchewkę. Schodzi sam, gdy zgłodnieje.', '#3f7fa8', dach + '<use href="#deer" x="85" y="-8" width="150" height="122"/>'],
  ['Pies zjadł pierniki', 'Schowaj resztę i zadzwoń do weterynarza, bo pierniki psom szkodzą.', '#f2b632', '<ellipse cx="160" cy="165" rx="120" ry="22" fill="#fff"/><g fill="#a5623a"><circle cx="160" cy="56" r="30"/><path d="M142 78h36v60h-36zM100 92h110v24H100z"/><circle cx="102" cy="104" r="12"/><path d="M142 130l-14 32h24l8-22 8 22h24l-14-32z"/></g><circle cx="216" cy="92" r="17" fill="#f2b632"/><circle cx="222" cy="112" r="14" fill="#f2b632"/><g fill="#fff"><circle cx="150" cy="52" r="4"/><circle cx="170" cy="52" r="4"/><circle cx="160" cy="92" r="5"/><circle cx="160" cy="114" r="5"/></g><path d="M150 64q10 8 20 0" stroke="#fff" stroke-width="4" fill="none"/>'],
  ['Choinka się przewróciła', 'Wyłącz lampki, policz bombki, przesłuchaj kota.', '#f7d9a8', '<rect y="160" width="320" height="40" fill="#a5623a"/><g transform="rotate(76 160 110)"><use href="#tree" x="105" y="25" width="110" height="165"/><circle cx="140" cy="140" r="8" fill="#d3222f"/><circle cx="178" cy="118" r="8" fill="#f2b632"/><circle cx="158" cy="84" r="8" fill="#d3222f"/></g><circle cx="280" cy="164" r="11" fill="#d3222f"/><circle cx="36" cy="168" r="11" fill="#f2b632"/>'],
  ['List do Mikołaja zaginął', 'Elfy mają kopie zapasowe. Dla pewności powiedz życzenie na głos.', '#c81e2c', '<g transform="rotate(-8 160 100)"><rect x="60" y="42" width="200" height="124" rx="8" fill="#fff"/><path d="M62 46l98 70 98-70" fill="none" stroke="#c9d3d8" stroke-width="7"/><circle cx="160" cy="112" r="20" fill="#d3222f"/><path d="M160 98l4 10 11 1-8 7 2 11-9-6-9 6 2-11-8-7 11-1z" fill="#fff"/></g>'],
  ['Ktoś nie chce spać', 'Zgaś światło i licz renifery. Mikołaj omija pokoje z otwartymi oczami.', '#14275a', '<circle cx="262" cy="44" r="22" fill="#fff3cf"/><rect x="20" y="70" width="16" height="120" fill="#a5623a"/><rect x="50" y="90" width="110" height="60" rx="24" fill="#fff"/><circle cx="110" cy="104" r="34" fill="#f6c8a6"/><path d="M78 92q8-34 40-28 26 4 26 30-30-14-66-2z" fill="#6b3a22"/><circle cx="99" cy="104" r="10" fill="#fff"/><circle cx="123" cy="104" r="10" fill="#fff"/><circle cx="99" cy="104" r="5" fill="#26343c"/><circle cx="123" cy="104" r="5" fill="#26343c"/><path d="M36 132q130-24 284 0v68H36z" fill="#d3222f"/><path d="M36 132q130-24 284 0v18q-150-24-284 0z" fill="#fff"/>'],
  ['Prezent trafił pod zły adres', 'Nie rozpakowuj. Sprawdź karteczkę i poczekaj na elfa kuriera.', '#7fc0b0', '<path d="M90 74h140v106H90z" fill="#d3222f"/><path d="M190 74h40v106h-40z" fill="#a51724"/><path d="M80 58h160v30H80z" fill="#e0404c"/><path d="M148 58h24v122h-24z" fill="#f2b632"/><path d="M160 58q-56-8-46-36 26-14 46 36 20-50 46-36 10 28-46 36z" fill="#f2b632"/><path d="M226 100l54 10-6 40-54-10z" fill="#fff"/><text x="246" y="138" font-size="32" font-weight="800" fill="#17302a">?</text>'],
  ['Zabrakło barszczu', 'Kod czerwony jak burak. Dolej wody i ratuj uszka.', '#f3b9a0', '<rect y="166" width="320" height="34" fill="#fff"/><path d="M84 76h152v72q0 24-24 24H108q-24 0-24-24z" fill="#3f7fa8"/><path d="M196 76h40v72q0 24-24 24h-16z" fill="#2c5f80"/><path d="M84 98H60v24h24M236 98h24v24h-24" fill="none" stroke="#26343c" stroke-width="10"/><ellipse cx="160" cy="76" rx="76" ry="17" fill="#26343c"/><ellipse cx="160" cy="81" rx="46" ry="8" fill="#a3123f"/><path d="M186 78l44-66" stroke="#c98a4f" stroke-width="11" stroke-linecap="round"/>']
];
$('#sprawy').innerHTML = sprawy.map(([t, o, tlo, r]) => `<article><svg viewBox="0 0 320 200" aria-hidden="true"><rect width="320" height="200" fill="${tlo}"/>${r}</svg><h3>${t}</h3><p>${o}</p></article>`).join('');

$('#ren').innerHTML = ['Kometek', 'Amorek', 'Tancerz', 'Pyszałek', 'Błyskawiczny', 'Fircyk', 'Złośnik', 'Profesorek', 'Rudolf']
  .map(n => `<li><svg viewBox="0 0 150 130" aria-hidden="true"><use href="#deer"/>${n === 'Rudolf' ? '<circle class="blask" cx="143" cy="41" r="28" fill="url(#blask)"/><circle class="nochal" cx="143" cy="41" r="7.5" fill="#ff2a22"/>' : ''}</svg>${n}</li>`).join('');

/* ODPRAWA */
const zadania = ['Pokój posprzątany, przejście dla Mikołaja wolne', 'Skarpety powieszone', 'Mleko i piernik na stole', 'Marchewka dla reniferów', 'Jedno dobre słowo dla każdego w domu', 'Dodatkowy talerz dla niespodziewanego gościa', 'Budzik ustawiony, światło zgaszone'];
const pkt = [[100, 78], [82, 112], [120, 118], [68, 152], [104, 150], [136, 170], [78, 192]];
$('#lista').innerHTML = zadania.map((z, i) => `<label><input type="checkbox" id="z${i}" autocomplete="off"><span>${z}</span></label>`).join('');
function licz() {
  const v = [...$$('#lista input')].map(x => x.checked), n = v.filter(Boolean).length;
  $('#pasek').style.width = n / v.length * 100 + '%';
  $('#wynik').textContent = n === v.length ? 'Dom gotowy. Mikołaj może lądować!' : `Gotowe: ${n} z ${v.length}`;
  $('#bombki').innerHTML = pkt.map(([x, y], i) => v[i] ? `<circle cx="${x}" cy="${y}" r="9" fill="${i % 2 ? '#f2b632' : '#e02b2b'}"/>` : '').join('');
  $('#gw').setAttribute('fill', n === v.length ? '#f2b632' : '#b9c4c0');
}
$('#lista').onchange = licz; licz();

/* ŚNIEG I GWIAZDY */
$('.snieg').innerHTML = Array.from({ length: 28 }, (_, i) => `<circle cx="${105 + i * 97 % 430}" cy="${i * 61 % 460}" r="${2 + i % 4}" style="animation-delay:-${i * 1.7 % 9}s"/>`).join('');
let ziarno = 11;
const los = () => (ziarno = ziarno * 16807 % 2147483647) / 2147483647; // zawsze to samo niebo
$('.gwiazdy').innerHTML = Array.from({ length: 48 }, (_, i) => {
  const x = (i % 12 + .1 + los() * .8) * 100, y = -12 + (Math.floor(i / 12) + los() * .9) * 48, r = los();
  if (Math.hypot(x - 990, y - 74) < 66) return ''; // tu jest księżyc
  if ((i * 5 + Math.floor(i / 12)) % 4) return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.8 + r * .9).toFixed(1)}" opacity="${(.45 + r * .4).toFixed(2)}"/>`;
  const d = 6 + r * 6, k = d * .16;
  return `<path class="gwiazda" style="animation-delay:-${(r * 5).toFixed(1)}s" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="M0 ${-d}Q${k} ${-k} ${d} 0 ${k} ${k} 0 ${d} ${-k} ${k} ${-d} 0 ${-k} ${-k} 0 ${-d}z"/>`;
}).join('');

/* DLA RODZICÓW: tylko gdy w adresie nie ma numeru, "rozmowa" ani "brak" */
if (!numer && !['rozmowa', 'brak'].includes(kod.toLowerCase())) {
  $('#rodzice').hidden = false;
  const odswiez = () => {
    const rozmowa = $('#t-rozmowa').checked;
    let n = $('#nr').value.replace(/[^0-9]/g, '');
    if (n.length === 11 && n.startsWith('48')) n = n.slice(2);
    if (n.length === 13 && n.startsWith('0048')) n = n.slice(4);
    const dobry = rozmowa || n.length === 9;
    const url = location.origin + location.pathname + '?kod=' + (rozmowa ? 'rozmowa' : n);
    $('#pole').hidden = rozmowa;
    $('#akcje').hidden = !dobry;
    $('#link').textContent = dobry ? url : n ? `Numer musi mieć 9 cyfr, teraz ma ${n.length}.` : 'Wpisz numer, a link pojawi się tutaj.';
    if (dobry) $('#otworz').href = url;
    $('#kopiuj').textContent = 'Kopiuj link';
  };
  $('#rodzice').addEventListener('input', odswiez);
  $('#kopiuj').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('#link').textContent);
      $('#kopiuj').textContent = 'Skopiowano!';
    } catch {
      getSelection().selectAllChildren($('#link'));
      $('#kopiuj').textContent = 'Zaznaczono, skopiuj ręcznie';
    }
  };
  odswiez();
}

/* MRUGANIE: dotknięta postać puszcza oko, a śpiący Mikołaj na chwilę otwiera jedno */
const mrugnij = (el, klasa, ms) => {
  let t;
  el.classList.add('dotyk');
  el.addEventListener('click', () => {
    clearTimeout(t);
    el.classList.add(klasa);
    t = setTimeout(() => el.classList.remove(klasa), ms);
  });
};
$$('.logo svg, .ludzie svg, .final > svg, .scene > use[href="#santa"]').forEach(el => mrugnij(el, 'mruga', 450));
mrugnij($('.okno'), 'podglada', 1100);
