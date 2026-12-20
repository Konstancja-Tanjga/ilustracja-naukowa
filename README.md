# World of Sketches

Kurs online rysunku i malarstwa naukowego: jak rysować i malować przyrodę tak, jak robią to ilustratorzy naukowi, od uważnego patrzenia, przez grafit, tusz i akwarelę, do planszy, którą sprawdziłby botanik. Robię go do własnej nauki, na wzór [World of Raptors](https://www.worldofraptors.com): po polsku, na design systemie Big Hat, z tytułami w Półtawskim Nowym i tekstem w Brygadzie 1918.

> Nazwa siedzi w jednym miejscu: `src/lib/marka.ts`. Docelowa domena: worldofsketches.com (jeszcze niekupiona).

## Co jest w kursie

- **Ścieżka A: Warsztat.** Techniki: patrzenie i mierzenie, grafit i walor, tusz, kolor, akwarela, kredki, tekstury, kompozycja planszy.
- **Ścieżka B: Działy.** Techniki zastosowane do grup organizmów: morfologia roślin, plansza botaniczna, flora i fauna morza, ptaki, owady, gady i płazy, szkicownik terenowy.
- **Projekt końcowy.** Własna plansza od obserwacji do druku.

Każdy moduł to 4–6 lekcji (około dwóch tygodni po 6–8 godzin) i kończy się pracą. Gotowy jest moduł A1 „Patrzeć i mierzyć”, pozostałe są w planie.

## Jak to działa

1. **Lekcja**: krótki tekst, mistrz z przeszłości (Dürer, Merian, Bauer, Haeckel i inni) i ćwiczenie na 15–40 minut, na koniec quiz.
2. **Praca**: rysuję, robię zdjęcie i dodaję je do „Moich prac”.
3. **Korekta**: asystent (model językowy Claude) ocenia pracę według listy kontrolnej lekcji i daje jedno ćwiczenie na dalej.
4. **Zielnik**: każdy ukończony moduł dodaje roślinę, a praca z modułu daje odznakę techniki. Liczą się też tygodnie z rzędu z pracą.

Postęp i prace zostają w przeglądarce. Konta z logowaniem przez Google i synchronizacją są w planie.

## Uruchomienie

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # testy reguł odznak i asystenta
npm run build
```

Asystent działa tylko z `ASYSTENT_WLACZONY=true` i dostępem do Vercel AI Gateway (na Vercelu przez OIDC, lokalnie przez `AI_GATEWAY_API_KEY` w `.env.local`).

Szczegóły techniczne: [CLAUDE.md](CLAUDE.md).
