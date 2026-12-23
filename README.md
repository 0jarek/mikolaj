# 🎅 Centrum Zarządzania Kryzysowego Świętego Mikołaja

Świąteczna strona dla dzieci: dyżurka, do której można zadzwonić, gdy zaginie list, renifer utknie na dachu albo pies zje pierniki.

**Strona: https://mikolaj.0n0.pl**

![Dyżurka Mikołaja](og.png)

## Informacje dla rodziców

To zabawa, w której rolę Mikołaja gra ktoś z rodziny albo znajomych. Ty przygotowujesz link, a dziecko go otwiera.

### Jak przygotować link

1. Wejdź na https://mikolaj.0n0.pl i na samym dole kliknij **„Informacje dla rodziców”**.
2. Wybierz, co ma zobaczyć dziecko: numer telefonu czy zamawianie rozmowy.
3. Skopiuj gotowy link i wyślij go albo otwórz na telefonie dziecka.

Link można też napisać ręcznie:

| Link | Co widzi dziecko |
|---|---|
| `https://mikolaj.0n0.pl/?kod=123456789` | Numer telefonu i przycisk „Zadzwoń do Mikołaja” |
| `https://mikolaj.0n0.pl/?kod=rozmowa` | Przycisk „Zamów rozmowę” |
| `https://mikolaj.0n0.pl/?kod=brak` | To samo co `rozmowa` |
| `https://mikolaj.0n0.pl/` | Przycisk „Zamów rozmowę”, a na dole informacje dla rodziców |

### Numer telefonu

- Wpisz numer osoby, która gra Mikołaja, i uprzedź ją, że ktoś zadzwoni.
- Numer musi mieć 9 cyfr. Strona sama dodaje polski kierunkowy +48.
- To zwykłe połączenie telefoniczne, płatne według taryfy dzwoniącego.

### Zamów rozmowę

Po kliknięciu dziecko czyta: „Mikołaj zadzwoni do Ciebie za chwilę!”.

**Strona nikogo o tym nie powiadamia.** Umów się wcześniej z osobą, która gra Mikołaja, i daj jej znać, kiedy ma zadzwonić.

### Muzyka

Przycisk z dzwonkiem na górze strony gra „Jingle Bells”. Muzyka nie włącza się sama i milknie, gdy dziecko dzwoni do Mikołaja. Gdy Mikołaj śpi, przycisku nie ma.

### Kiedy strona działa

- **Od 1 do 24 grudnia:** dyżurka jest czynna.
- **Od 25 grudnia do końca listopada:** Mikołaj śpi, a strona odlicza czas do powrotu dyżurki i wylotu sań. Numer i zamawianie rozmowy są wtedy ukryte, nawet gdy w linku jest kod.

Liczy się czas polski.

![Mikołaj odpoczywa](docs/mikolaj-spi.png)

### Prywatność

- Strona nie zapamiętuje żadnych danych: nie ma formularzy wysyłanych na serwer, ciasteczek ani statystyk.
- Numer jest tylko w linku. Zobaczy go każdy, kto ten link dostanie, więc nie publikuj go w sieci.
- Link zostaje w historii przeglądarki. Strona stoi na GitHub Pages, a czcionki pochodzą z Google Fonts, więc te serwisy mogą prowadzić własne logi odwiedzin.

### Bezpieczeństwo

W razie zagrożenia życia lub zdrowia dzwoń najpierw na **112**. Warto przypomnieć dziecku, że Mikołaj to zabawa, a 112 to numer na prawdziwe kłopoty.

## Tryby testowe

Parametr `debug` pozwala zobaczyć stronę z innej pory roku:

| Link | Co robi |
|---|---|
| [`?debug=12`](https://mikolaj.0n0.pl/?debug=12) | Zachowuje się jak w grudniu przed świętami. Poza sezonem udaje 20 grudnia. |
| [`?debug=13`](https://mikolaj.0n0.pl/?debug=13) | Zachowuje się jak poza sezonem, Mikołaj śpi. W sezonie udaje 27 grudnia. |

Można go łączyć z kodem, np. `?kod=123456789&debug=12` pokaże numer także w lipcu.

## Dla ciekawskich

Zwykły HTML, CSS i JavaScript, bez bibliotek i bez budowania. Wszystkie ilustracje to SVG w kodzie strony.

| Plik | Zawartość |
|---|---|
| `index.html` | Treść i ilustracje |
| `style.css` | Wygląd |
| `czas.js` | Sezon, daty i tryby `debug` |
| `script.js` | Kod z linku, zegary, zgłoszenia, generator linku |
| `muzyka.js` | „Jingle Bells” zapisane nutami i odtwarzane w przeglądarce |
| `demomidi.html`, `demomidi.js`, `silnik.js` | Edytor muzyki: https://mikolaj.0n0.pl/demomidi |

Edytor pozwala wybrać instrumenty dla każdej części „Jingle Bells” i skopiować ustawienia. Korzysta z nagranych instrumentów FluidR3 GM (licencja CC BY 3.0) z projektu [midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts).

Uruchomienie u siebie:

```
python3 -m http.server
```

i wejście na http://localhost:8000.
