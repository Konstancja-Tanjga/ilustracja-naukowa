# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

A personal online course in scientific illustration: drawing and painting nature (plants, the sea, birds, insects, reptiles) the way scientific illustrators do. Built like World of Raptors (same stack, same Big Hat design system, Półtawski Nowy for titles, Brygada 1918 for reading text). The owner writes and reads in Polish: all course content and UI copy are Polish; code, comments and commit messages are English; PR descriptions are Polish. The course name lives in one place, `src/lib/marka.ts` (`NAZWA`).

## Commands

```bash
npm run dev          # http://localhost:3000
npm run build        # production build; prerenders every module and lesson
npm run lint         # eslint
npm test             # node --test over src/lib/*.test.ts (badges, assistant input checks)
npx tsc --noEmit     # type-check (run after a build: Next generates the route types)
```

Verify changes with `tsc`, `lint`, `npm test` and `npm run build`, then check the page in a browser.

## Architecture

**Content is data, the app is a renderer.**
- `content/moduly.json`: paths A (Warsztat, techniques), B (Działy, groups of organisms) and P (final project), and each module's `slug`, `krotko`, `praca` (the module's piece of work), `roslina` (the plant it adds to the herbarium, ids in `src/lib/rosliny.ts`), `odznaka` and `patron` (a master from `content/mistrzowie.json`). A module has pages only with `gotowy: true` and a `lekcje` list; the others show on the plan as "W przygotowaniu".
- `content/moduly/<slug>/README.md` (overview: the first `> ` block is the hook) and `NN-*.md` lessons. `src/lib/content.ts` (server-only) is the single entry point.
- Lesson pages are Big Hat `Article`s (`przygotujStroneLekcji()`): the `#` title is dropped, the paragraph under it is the lead, `##` headings make the table of contents (keep them plain text).
- Custom tags in lessons (`src/components/Markdown.tsx`), each with its opening tag on its own line and blank lines around: `<margines>` (side note, written before its paragraph), `<zadanie data-czas="20 min">` (exercise), `<paleta data-kolory="#hex,…">`, `<mistrz data-id="durer">`.
- Layout: a lesson fills the page (`--in-width`): drawings, galleries, exercises and the quiz take the whole body, text keeps `--in-measure-lekcja`. The article's own margin column is folded and `<margines>` floats inside the body, beside the text that follows it, so put it before a paragraph or a list, never right before a drawing, a gallery or a heading. `<ryciny>` and `<karuzela>` are the same gallery (`Galeria.tsx`, rows by `src/lib/galeria.ts`; a strip to swipe on a phone); every plate opens over the whole window with zoom (`PodgladRycin.tsx`), every drawing too, controls included (`RamkaSchematu.tsx`).
- Plates: `<rycina data-id="besler-irysy">` (one, as a side figure) and `<ryciny data-id="id id id">` (a row). Entries live in `content/ryciny.json` (checked in `src/lib/ryciny.ts`): only public domain or CC0 scans from Wikimedia Commons, each with author, work, year and its Commons page, shown under every plate. Never copy plates from modern books. Where Commons has nothing (Edith Holden), a public-domain book scanned by the Internet Archive will do: `strona` is the book there and the picture is cropped to `public/ryciny/`. The masters page shows each master's first three plates in file order, the rest under "Pokaż więcej" (`RycinyMistrza.tsx`), so put the best three first.
- Show, don't tell: lessons are built from pictures first, words second. `<schemat data-id="olowek-miarka">` puts an instructional drawing from `src/components/Schematy.tsx` (one botanical ink style: ink outline, green wash, construction lines in `--in-zloto`; some animated with CSS, some interactive from `Interaktywne.tsx`; leaf geometry in `src/lib/geometria.ts`). An exercise needs a picture of its result or steps in its section; the `przyklad-*` drawings (`SchematyCwiczenia.tsx`, sketched leaves from `src/lib/szkice.ts`) are for exercises no other drawing shows. `<karuzela data-tytul="…" data-id="id id …">` is the same gallery as `<ryciny>`, with a title. Keep the text around them to a sentence or two.
- `## … Quiz (próg zaliczenia: N%)`: numbered questions with an indented `a) … b) … c) …` line, the correct option in **bold**; becomes `QuizKrokowy`. Passing marks the lesson finished.
- `## Lista kontrolna`: bullet list of what a good piece of work shows. It is taken out of the text and shown at the end of the lesson, and the assistant grades photos against it.

**State is local-first.** Progress is in localStorage (`src/lib/postep.ts`, key `in:postep:v1`), the works gallery ("Moje prace") in IndexedDB (`src/lib/prace.ts`; photos re-encoded to JPEG, max 1600 px, which drops EXIF/GPS). Accounts (behind `NEXT_PUBLIC_ACCOUNTS_ENABLED`): Google sign-in through Google's own button (`PrzyciskGoogle`, an ID token with a nonce handed to Supabase `signInWithIdToken`), session in localStorage, so pages stay static. Finished lessons sync to `lesson_progress` (Supabase project `nueseambjqqutandcsav`, migration in `supabase/migrations/`, RLS on own rows, newer change wins in a trigger). The merge rules are pure and tested in `src/lib/scalanie.ts`; each lesson's last change time is kept in `in:postep:slady:v1`. `Synchronizator` runs a pass after sign-in, a few seconds after a change, on reconnect or tab focus, and every 5 minutes. Works sync too (`src/lib/scalaniePrac.ts`, pure and tested, with `synchronizacjaPrac.ts` as its ports): rows in `works`, photos in the private bucket `prace` at `<user>/<work>.jpg` (a photo never changes; it goes up before its row and comes down after the row is marked deleted; every pass also compares the photos, sends a missing one and removes a deleted work's). The newer change wins, deletions included (`deleted_at`; here `in:prace:usuniete:v1` until the account knows). A work remembers the account it was synced with (`konto`) and goes to another only when its owner presses "Zapisz na tym koncie". A work loaded from a backup is `przywrocona` until synced: it beats a deletion, not a newer version. At most 200 works per account, 3 MB each. The page is the gallery first, and its first tile adds a work (the bar's "Kontynuuj" is a secondary button, so a view has one primary button, its own): `FormularzPracy` (a dialog) adds a work and edits its title, note and module (`zapiszOpis`); the icon buttons on a card are `PrzyciskIkona`, local because Big Hat has none, and its name is required. Change works only through `prace.ts`, which stamps `zmieniono` (always after the version it changes). "Pobierz kopię" (`kopiaPrac.ts`) is all works in one JSON file, checked whole before anything is saved. The migrations are tested on PGlite (`supabase/tests/`).

**Gamification** (`src/lib/odznaki.ts`, pure and tested): a finished module makes its plant bloom in the herbarium (`/zielnik`); its technique badge needs a work from that module in the gallery too; weekly streaks count weeks with at least one work; the twelve achievements (plus the assistant's while it is on) are in `wyroznienia()`, each with a drawing of its own in `RysunekWyroznienia.tsx`, a pencil outline until earned. Their ids are fixed.

**Assistant** (`/asystent`, `src/app/api/asystent/route.ts`): a photo of a work plus the lesson's checklist go to Claude through the Vercel AI Gateway (AI SDK `streamText`). Off unless `ASYSTENT_WLACZONY=true`; while off, the pages say it is in preparation and the menu and footer leave it out (`asystentWlaczony` in `src/lib/asystentWlaczony.ts`, false without accounts, read at build, so switching it takes a new deploy); model from `ASYSTENT_MODEL` (default `anthropic/claude-sonnet-5.5`). Input is checked in `src/lib/asystent.ts` (tested). Only people signed in may ask: the route passes their Supabase token to `zuzyj_pytanie()`, which takes one question from the day's allowance (10 per account, 100 for the course) and must say `ok`. The key stays on the server; the photo is not stored.

**Styling:** Big Hat components re-exported from `src/components/ds.ts`; theme in `src/app/motyw.css` (light "Zielnik" and dark "Pracownia nocą" palettes, AA-checked), product tokens `--in-*`, page styles in `src/app/globals.css`.
