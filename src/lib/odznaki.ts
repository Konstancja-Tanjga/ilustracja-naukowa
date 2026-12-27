/**
 * The course's game: pure rules, tested in odznaki.test.ts.
 *
 * - A module's plant blooms in the herbarium ("Zielnik") when every lesson of
 *   the module is finished.
 * - A module's technique badge needs the plant and a work of that module in
 *   "Moje prace": reading is not enough, the drawing counts.
 * - A streak is the number of weeks in a row, up to this week or the last,
 *   with at least one work added.
 */
export type ModulGry = { slug: string; id: string; tytul: string; roslina: string; odznaka: string; lekcje: string[] };
export type PracaGry = { modul: string; data: string; ocena?: unknown };

export type StanModulu = {
  slug: string;
  ukonczone: number;
  wszystkie: number;
  roslina: boolean;
  odznaka: boolean;
  prace: number;
};

export type Wyroznienie = { id: string; nazwa: string; opis: string; zdobyte: boolean };

/** Monday of the ISO week of a local date YYYY-MM-DD, as YYYY-MM-DD. */
export function poniedzialek(data: string) {
  const [r, m, d] = data.split('-').map(Number);
  const dt = new Date(Date.UTC(r, m - 1, d));
  const dzien = (dt.getUTCDay() + 6) % 7;
  dt.setUTCDate(dt.getUTCDate() - dzien);
  return dt.toISOString().slice(0, 10);
}

const tydzienWstecz = (pon: string) => {
  const dt = new Date(`${pon}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() - 7);
  return dt.toISOString().slice(0, 10);
};

/** Weeks in a row with a work, counted back from this week (or from last week, if this one has none yet). */
export function seria(daty: string[], dzis: string) {
  const tygodnie = new Set(daty.map(poniedzialek));
  let t = poniedzialek(dzis);
  if (!tygodnie.has(t)) t = tydzienWstecz(t);
  let n = 0;
  while (tygodnie.has(t)) {
    n++;
    t = tydzienWstecz(t);
  }
  return n;
}

export function stanModulow(moduly: ModulGry[], postep: Record<string, string>, prace: PracaGry[]): StanModulu[] {
  return moduly.map((m) => {
    const ukonczone = m.lekcje.filter((l) => postep[`${m.slug}/${l}`]).length;
    const ilePrac = prace.filter((p) => p.modul === m.slug).length;
    const roslina = m.lekcje.length > 0 && ukonczone === m.lekcje.length;
    return { slug: m.slug, ukonczone, wszystkie: m.lekcje.length, roslina, odznaka: roslina && ilePrac > 0, prace: ilePrac };
  });
}

/** `asystent`: whether the assistant is on; while it is off, its achievement shows only if already earned. */
export function wyroznienia(postep: Record<string, string>, prace: PracaGry[], dzis: string, asystent = true): Wyroznienie[] {
  const lekcje = Object.keys(postep).length;
  const s = seria(prace.map((p) => p.data), dzis);
  return [
    { id: 'pierwsza-lekcja', nazwa: 'Pierwsza lekcja', opis: 'Ukończ pierwszą lekcję.', zdobyte: lekcje >= 1 },
    { id: 'dziesiec-lekcji', nazwa: 'Dziesięć lekcji', opis: 'Ukończ dziesięć lekcji.', zdobyte: lekcje >= 10 },
    { id: 'pierwsza-praca', nazwa: 'Pierwsza praca', opis: 'Dodaj zdjęcie pierwszej pracy.', zdobyte: prace.length >= 1 },
    { id: 'pierwsza-korekta', nazwa: 'Pierwsza korekta', opis: 'Poproś asystenta o ocenę pracy.', zdobyte: prace.some((p) => p.ocena) },
    { id: 'seria-4', nazwa: 'Cztery tygodnie', opis: 'Dodawaj pracę co tydzień przez cztery tygodnie z rzędu.', zdobyte: s >= 4 },
    { id: 'seria-12', nazwa: 'Kwartał przy desce', opis: 'Dodawaj pracę co tydzień przez dwanaście tygodni z rzędu.', zdobyte: s >= 12 },
  ].filter((w) => asystent || w.id !== 'pierwsza-korekta' || w.zdobyte);
}
