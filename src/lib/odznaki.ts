/**
 * The course's game: pure rules, tested in odznaki.test.ts.
 *
 * - A module's plant blooms in the herbarium ("Zielnik") when every lesson of
 *   the module is finished.
 * - A module's technique badge needs the plant and a work of that module in
 *   "Moje prace": reading is not enough, the drawing counts.
 * - A streak is the number of weeks in a row, up to this week or the last,
 *   with at least one work added.
 * - Twelve achievements, each a count (`ile` of `cel`) and a picture of its own
 *   (RysunekWyroznienia.tsx). The assistant's makes a thirteenth while it is on.
 */
export type ModulGry = { slug: string; id: string; sciezka: string; tytul: string; roslina: string; odznaka: string; lekcje: string[] };
export type PracaGry = { modul: string; data: string; ocena?: unknown };

export type StanModulu = {
  slug: string;
  ukonczone: number;
  wszystkie: number;
  roslina: boolean;
  odznaka: boolean;
  prace: number;
};

export type IdWyroznienia =
  | 'pierwsza-lekcja'
  | 'dziesiec-lekcji'
  | 'piecdziesiat-lekcji'
  | 'pierwszy-modul'
  | 'sciezka-a'
  | 'sciezka-b'
  | 'pierwsza-praca'
  | 'dziesiec-prac'
  | 'piec-technik'
  | 'piec-odznak'
  | 'seria-4'
  | 'seria-12'
  | 'pierwsza-korekta';

/** `ile` never exceeds `cel`; the achievement is earned when they meet. */
export type Wyroznienie = { id: IdWyroznienia; nazwa: string; opis: string; ile: number; cel: number; zdobyte: boolean };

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
export function wyroznienia({
  moduly,
  postep,
  prace,
  dzis,
  asystent,
}: {
  moduly: ModulGry[];
  postep: Record<string, string>;
  prace: PracaGry[];
  dzis: string;
  asystent: boolean;
}): Wyroznienie[] {
  const lekcje = Object.keys(postep).length;
  const s = seria(prace.map((p) => p.data), dzis);
  const stan = stanModulow(moduly, postep, prace);
  const rosliny = stan.filter((m) => m.roslina).length;
  // a path counts the modules that have lessons
  const sciezka = (id: string): [number, number] => {
    const jej = stan.filter((m, i) => moduly[i].sciezka === id && m.wszystkie > 0);
    return [jej.filter((m) => m.roslina).length, jej.length];
  };
  const w = (id: IdWyroznienia, nazwa: string, opis: string, ile: number, cel: number): Wyroznienie => ({
    id,
    nazwa,
    opis,
    ile: Math.min(ile, cel),
    cel,
    zdobyte: cel > 0 && ile >= cel,
  });
  return [
    w('pierwsza-lekcja', 'Pierwsza lekcja', 'Ukończ pierwszą lekcję.', lekcje, 1),
    w('dziesiec-lekcji', 'Dziesięć lekcji', 'Ukończ dziesięć lekcji.', lekcje, 10),
    w('piecdziesiat-lekcji', 'Pięćdziesiąt lekcji', 'Ukończ pięćdziesiąt lekcji.', lekcje, 50),
    w('pierwszy-modul', 'Pierwszy okaz', 'Ukończ cały moduł, a w zielniku zakwitnie jego roślina.', rosliny, 1),
    w('sciezka-a', 'Pełny warsztat', 'Ukończ wszystkie moduły ścieżki A.', ...sciezka('A')),
    w('sciezka-b', 'Oko przyrodniczki', 'Ukończ wszystkie moduły ścieżki B.', ...sciezka('B')),
    w('pierwsza-praca', 'Pierwsza praca', 'Dodaj zdjęcie pierwszej pracy.', prace.length, 1),
    w('dziesiec-prac', 'Pełna teczka', 'Dodaj dziesięć prac.', prace.length, 10),
    w('piec-technik', 'Bogata paleta', 'Dodaj prace z pięciu różnych modułów.', stan.filter((m) => m.prace > 0).length, 5),
    w('piec-odznak', 'Kolekcja odznak', 'Zdobądź odznaki pięciu modułów.', stan.filter((m) => m.odznaka).length, 5),
    w('seria-4', 'Cztery tygodnie', 'Dodawaj pracę co tydzień przez cztery tygodnie z rzędu.', s, 4),
    w('seria-12', 'Kwartał przy desce', 'Dodawaj pracę co tydzień przez dwanaście tygodni z rzędu.', s, 12),
    w('pierwsza-korekta', 'Pierwsza korekta', 'Poproś asystenta o ocenę pracy.', prace.filter((p) => p.ocena).length, 1),
  ].filter((x) => asystent || x.id !== 'pierwsza-korekta' || x.zdobyte);
}
