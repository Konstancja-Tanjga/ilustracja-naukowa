<a href="https://www.worldofsketches.com"><img src="docs/readme/karta.webp" width="100%" alt="World of Sketches: kurs ilustracji naukowej. Obok tytułu trzy rośliny z zielnika kursu, jedna jeszcze w szkicu, dwie w kolorze"></a>

# World of Sketches

Kurs online rysunku i malarstwa przyrody tak, jak robią to ilustratorzy naukowi: od uważnego patrzenia, przez grafit, tusz i akwarelę, do planszy, którą sprawdziłby botanik. Zrobiłam go do własnej nauki. Działa w przeglądarce, bez zakładania konta.

**Na żywo: [worldofsketches.com](https://www.worldofsketches.com)**

| 16 gotowych modułów | 80 lekcji | 128 rysunków instruktażowych | 65 ćwiczeń | 256 pytań w quizach | 59 dawnych rycin |
| :---: | :---: | :---: | :---: | :---: | :---: |

## Najpierw obraz, potem słowa

<table>
  <tr>
    <td width="50%"><img src="docs/readme/skrzydlo.webp" alt="Rozłożone skrzydło ptaka z suwakiem rozłożenia i wyborem grupy piór"></td>
    <td width="50%"><img src="docs/readme/grzyb.webp" alt="Muchomor w połowie z zewnątrz, w połowie w przekroju, obok blaszki widziane od spodu"></td>
  </tr>
  <tr>
    <td>Skrzydło rozkłada się suwakiem, a każdą grupę piór można wyróżnić osobno.</td>
    <td>Ten sam grzyb z boku, w przekroju i od spodu.</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/readme/kolor.webp" alt="Mieszalnik dwóch farb: żółć cytrynowa i błękit ftalowy dają zieleń"></td>
    <td width="50%"><img src="docs/readme/owad.webp" alt="Chrząszcz z wyborem gatunku i części ciała"></td>
  </tr>
  <tr>
    <td>Mieszalnik pokazuje, co wyjdzie z dwóch farb przy różnych proporcjach i ilości wody.</td>
    <td>Chrząszcz, pszczoła i mrówka mają ten sam plan budowy i inne proporcje.</td>
  </tr>
</table>

Lekcja to kilka rysunków, z których część reaguje na suwaki i przełączniki, a tekstu jest przy nich zdanie albo dwa. Rysunki nie są obrazkami: rysuje je kod, w jednym stylu botanicznego tuszu. Większość lekcji ma ćwiczenie z ołówkiem w ręku, a na końcu czeka quiz albo praca modułu.

## Program

| Ścieżka A: Warsztat (techniki) | Ścieżka B: Działy (grupy organizmów) |
| :--- | :--- |
| A1&nbsp;[Patrzeć i mierzyć](content/moduly/patrzec-i-mierzyc/README.md) | B1&nbsp;[Morfologia roślin](content/moduly/morfologia-roslin/README.md) |
| A2&nbsp;[Grafit i walor](content/moduly/grafit-i-walor/README.md) | B2&nbsp;[Plansza botaniczna](content/moduly/plansza-botaniczna/README.md) |
| A3&nbsp;[Tusz](content/moduly/tusz/README.md) | B3&nbsp;[Flora i fauna morza](content/moduly/flora-i-fauna-morza/README.md) |
| A4&nbsp;[Kolor](content/moduly/kolor/README.md) | B4&nbsp;[Ptaki](content/moduly/ptaki/README.md) |
| A5&nbsp;[Akwarela](content/moduly/akwarela/README.md) | B5&nbsp;[Owady](content/moduly/owady/README.md) |
| A6&nbsp;[Kredki](content/moduly/kredki/README.md) | B6&nbsp;[Grzyby](content/moduly/grzyby/README.md) |
| A7&nbsp;[Tekstury](content/moduly/tekstury/README.md) | B7&nbsp;[Gady i płazy](content/moduly/gady-i-plazy/README.md) |
| A8&nbsp;[Kompozycja i skan](content/moduly/kompozycja-i-skan/README.md) | B8&nbsp;[Szkicownik terenowy](content/moduly/szkicownik-terenowy/README.md) |

Na końcu będzie projekt końcowy (w przygotowaniu): jedna plansza naukowa z własnego okazu, od dokumentacji do skanu. Każdy moduł kończy się pracą, np. liściem w trzech laserunkach albo chrząszczem w puentylizmie.

### Mistrzowie

<img src="docs/readme/mistrzowie.webp" width="100%" alt="Strona Mistrzowie: Albrecht Dürer, Basilius Besler i Maria Sibylla Merian, każde z opisem, wskazówką, czego się uczyć, i planszą">

Czternaścioro ilustratorów, od Dürera, Beslera i Merian, i 59 dawnych plansz, które można powiększyć. Przy każdej osobie jest wskazówka, czego się od niej uczyć.

### Zielnik

<img src="docs/readme/zielnik.webp" width="100%" alt="Zielnik: rośliny zaliczonych modułów w kolorze, pozostałe jako blady szkic">

Każdy zaliczony moduł dodaje roślinę do zielnika. Odznakę techniki daje dopiero zdjęcie własnej pracy dodane do „Moich prac”: samo czytanie nie wystarczy. Liczą się też tygodnie z rzędu z pracą.

### Asystent

Asystent (Claude) ma oceniać zdjęcie pracy według listy kontrolnej lekcji i proponować jedno ćwiczenie na dalej. Kod jest gotowy, ale na stronie asystent nie jest jeszcze włączony.

## Jak to jest zrobione

- **Treść to dane.** Lekcje to pliki Markdown, a moduły, mistrzowie i ryciny to pliki JSON w [`content/`](content/). Aplikacja je wyświetla.
- **Rysunki z kodu.** Kształty liczą czyste funkcje w [`src/lib/`](src/lib/) (filotaksja, łuski, mieszanie farb, pióra), sprawdzane testami, a komponenty React rysują z nich SVG.
- **Dane zostają u Ciebie.** Postęp jest w `localStorage`, zdjęcia prac w IndexedDB, zmniejszone i bez EXIF i GPS. Prace można pobrać w jednym pliku. Konto (logowanie Google, Supabase) jest dodatkiem: przenosi postęp i prace między urządzeniami, inni użytkownicy ich nie widzą, a dostęp techniczny ma tylko osoba, która prowadzi kurs. Zdjęcie wysłane do asystenta trafi przez Vercel AI Gateway do modelu Claude tylko do oceny; kurs go nie zapisuje.
- **Design system.** Interfejs stoi na [Big Hat](https://konstancja-tanjga.github.io/bighat-design-system/), który zaprojektowałam. Kurs nadaje mu własne motywy: jasny „Zielnik” i ciemny „Pracownia nocą”. Tytuły są złożone Półtawskim Nowym, a tekst Brygadą 1918.
- **Stos.** Next.js 16 (App Router), React 19, TypeScript, AI SDK. Wdrożenie na Vercelu.

## Uruchamianie

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # testy rysunków, odznak, synchronizacji i bazy
npm run lint
npm run build
```

Testy wymagają Node 22.18 lub nowszego. Konta włączają zmienne z [`.env.example`](.env.example) i migracje z `supabase/migrations/`. Asystent odpowiada tylko zalogowanym (10 pytań dziennie na konto, 100 na cały kurs) i działa z włączonymi kontami, `ASYSTENT_WLACZONY=true` i dostępem do Vercel AI Gateway (na Vercelu przez OIDC, lokalnie przez `AI_GATEWAY_API_KEY` w `.env.local`).

```
content/         moduły i lekcje (Markdown), mistrzowie, ryciny (JSON)
src/app/         strony i style
src/components/  rama, lekcje, rysunki (Schematy*) i ich interaktywne wersje (Interaktywne*)
src/lib/         odczyt treści, geometria rysunków, zapis w przeglądarce, zasady odznak
```

Szczegóły techniczne: [CLAUDE.md](CLAUDE.md).

## Ryciny

Dawne plansze pochodzą z Wikimedia Commons, a kilka (Edith Holden) z książki zeskanowanej przez Internet Archive i są w domenie publicznej albo na licencji CC0. Pod każdą są autor, dzieło, rok i link do źródła.

Strony z własnych szkicowników autorki (`public/szkicowniki/`) są objęte prawem autorskim: © Konstancja Tanjga-Nawrot.

## Rodzina kursów

- [World of Raptors](https://www.worldofraptors.com) o ptakach drapieżnych i sowach ([repozytorium](https://github.com/Konstancja-Tanjga/world-of-raptors))
- **World of Sketches** o ilustracji naukowej
- [World of Turtles](https://world-of-turtles.vercel.app) o żółwiach ([repozytorium](https://github.com/Konstancja-Tanjga/world-of-turtles))

## Autorstwo

Pomysł, plan i treść: **Konstancja Tanjga-Nawrot**. Projekt i kod powstały razem z Claude, modelem AI firmy Anthropic. Układ programu wzoruje się na kursach Akademii Illustraciencia.
