# Centrum Sytuacji Kryzysowych Świętego Mikołaja

https://0jarek.github.io/mikolaj_help/

- `?kod=123456789`: strona pokazuje numer telefonu (9 cyfr)
- `?kod=brak` lub `?kod=rozmowa`: przycisk „Zamów rozmowę”
- bez `?kod=`: na dole strony pojawia się sekcja „Informacje dla rodziców” z generatorem linku

Strona działa 1-24 grudnia czasu polskiego. W pozostałe dni pokazuje śpiącego Mikołaja i odliczanie.

Do testów: `?debug=12` udaje grudzień przed świętami, `?debug=13` udaje czas poza sezonem. Można łączyć: `?kod=123456789&debug=13`.
