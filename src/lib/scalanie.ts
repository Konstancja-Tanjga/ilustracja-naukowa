/**
 * Merging finished lessons between this browser and the account. Pure, so it
 * is tested without a browser or a database (scalanie.test.ts).
 *
 * The browser keeps `Postep` (finished lessons with the day) and, beside it,
 * `Slady`: when each lesson last changed on this device and to what. A lesson
 * ticked before traces existed has no trace and counts as changed at time 0,
 * so any change on the account wins over it, and it is uploaded if the
 * account does not know it. The newer change wins, the same rule the database
 * trigger enforces.
 */

/** Finished lessons, keyed "modul/lekcja", valued with the local date (YYYY-MM-DD). */
export type Postep = Record<string, string>;

/** Per lesson: when it last changed on this device (ISO time) and the day it was finished, or null if un-ticked. */
export type Slady = Record<string, { zmieniono: string; ukonczona_dnia: string | null }>;

/** A row of `lesson_progress` as the client sends and reads it. */
export type WierszPostepu = { klucz: string; ukonczona_dnia: string | null; updated_at: string };

const POCZATEK = new Date(0).toISOString();

export function scal(postep: Postep, slady: Slady, serwer: WierszPostepu[]) {
  const nowyPostep: Postep = { ...postep };
  const noweSlady: Slady = { ...slady };
  const doWyslania: WierszPostepu[] = [];
  const naSerwerze = new Map(serwer.map((w) => [w.klucz, w]));

  const lokalne = new Set([...Object.keys(postep), ...Object.keys(slady)]);
  for (const klucz of new Set([...lokalne, ...naSerwerze.keys()])) {
    const slad = slady[klucz];
    const tutaj: WierszPostepu | undefined = slad
      ? { klucz, ukonczona_dnia: slad.ukonczona_dnia, updated_at: slad.zmieniono }
      : postep[klucz]
        ? { klucz, ukonczona_dnia: postep[klucz], updated_at: POCZATEK }
        : undefined;
    const tam = naSerwerze.get(klucz);

    if (tutaj && (!tam || czas(tutaj.updated_at) > czas(tam.updated_at))) {
      doWyslania.push(tutaj);
      continue;
    }
    if (tam && (!tutaj || czas(tam.updated_at) > czas(tutaj.updated_at))) {
      if (tam.ukonczona_dnia) nowyPostep[klucz] = tam.ukonczona_dnia;
      else delete nowyPostep[klucz];
      noweSlady[klucz] = { zmieniono: tam.updated_at, ukonczona_dnia: tam.ukonczona_dnia };
    }
  }
  return { postep: nowyPostep, slady: noweSlady, doWyslania };
}

function czas(iso: string) {
  const t = Date.parse(iso);
  return Number.isNaN(t) ? 0 : t;
}
