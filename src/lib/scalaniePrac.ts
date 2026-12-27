/**
 * Merging "Moje prace" between this browser and the account. Pure, tested in
 * scalaniePrac.test.ts. The newer change wins, a deletion included, the same
 * rule the database trigger enforces. A photo never changes, so it travels
 * only when the other side does not have it.
 *
 * `konto` is the account a work was last synced with. Several people may use
 * one browser: a work synced with one account is never sent to another.
 */
export type OpisPracy = {
  id: string;
  /** Module slug, or '' for a work outside the course. */
  modul: string;
  tytul: string;
  notatka: string;
  /** Local date, YYYY-MM-DD. */
  data: string;
  ocena?: { tekst: string; data: string; lekcja?: string };
  /** When it last changed (ISO time); works from before accounts have none and count as oldest. */
  zmieniono?: string;
  konto?: string;
  /**
   * Loaded from a backup and not synced since. It beats a deletion the
   * account remembers, but not a newer version: `zmieniono` stays the backup's.
   */
  przywrocona?: true;
};

/** A row of `works` as the client reads and sends it. */
export type WierszPracy = {
  id: string;
  modul: string;
  tytul: string;
  notatka: string;
  data: string;
  ocena: OpisPracy['ocena'] | null;
  updated_at: string;
  deleted_at: string | null;
};

/** Works deleted here, until the account knows. */
export type Usuniete = Record<string, { zmieniono: string; konto?: string }>;

export type PlanPrac<P extends OpisPracy> = {
  wyslij: { praca: P; zmieniono: string; zeZdjeciem: boolean }[];
  pobierz: { wiersz: WierszPracy; tu: P | null }[];
  usunTu: P[];
  usunNaKoncie: { wiersz: WierszPracy; zmieniono: string }[];
  /** Works on the account whose photo is missing there and present here. */
  uzupelnijZdjecie: P[];
  /** Photos of deleted works still on the account. */
  usunZdjecie: string[];
  /** Deletions with nothing left to tell the account. */
  zapomnij: string[];
};

const POCZATEK = new Date(0).toISOString();
export const czas = (iso: string | undefined) => {
  const t = Date.parse(iso ?? '');
  return Number.isNaN(t) ? 0 : t;
};

/** The time to stamp a change with: now, but always after the version it changes, even on a clock running behind. */
export const pozniejNiz = (poprzednio: string | undefined, teraz = Date.now()) => new Date(Math.max(teraz, czas(poprzednio) + 1)).toISOString();

export const naWiersz = (p: OpisPracy): WierszPracy => ({
  id: p.id,
  modul: p.modul,
  tytul: p.tytul,
  notatka: p.notatka,
  data: p.data,
  ocena: p.ocena ?? null,
  updated_at: p.zmieniono ?? POCZATEK,
  deleted_at: null,
});

export const zWiersza = (w: WierszPracy, konto: string): OpisPracy => ({
  id: w.id,
  modul: w.modul,
  tytul: w.tytul,
  notatka: w.notatka,
  data: w.data,
  ...(w.ocena ? { ocena: w.ocena } : {}),
  zmieniono: w.updated_at,
  konto,
});

export function scalPrace<P extends OpisPracy>(tu: P[], usuniete: Usuniete, serwer: WierszPracy[], zdjecia: Set<string>, konto: string): PlanPrac<P> {
  const plan: PlanPrac<P> = { wyslij: [], pobierz: [], usunTu: [], usunNaKoncie: [], uzupelnijZdjecie: [], usunZdjecie: [], zapomnij: [] };
  const lokalne = new Map(tu.map((p) => [p.id, p]));
  const zdalne = new Map(serwer.map((w) => [w.id, w]));

  for (const id of new Set([...lokalne.keys(), ...Object.keys(usuniete), ...zdalne.keys()])) {
    const p = lokalne.get(id);
    const w = zdalne.get(id);
    const u = usuniete[id];
    const maZdjecie = zdjecia.has(id);

    if (p && !(p.konto && p.konto !== konto)) {
      const zmieniono = p.zmieniono ?? POCZATEK;
      if (!w || czas(zmieniono) > czas(w.updated_at)) plan.wyslij.push({ praca: p, zmieniono, zeZdjeciem: !maZdjecie });
      else if (w.deleted_at !== null) {
        if (p.przywrocona) plan.wyslij.push({ praca: p, zmieniono: pozniejNiz(w.updated_at), zeZdjeciem: !maZdjecie });
        else {
          plan.usunTu.push(p);
          if (maZdjecie) plan.usunZdjecie.push(id);
        }
      } else {
        if (czas(zmieniono) < czas(w.updated_at) || p.konto !== konto || p.przywrocona) plan.pobierz.push({ wiersz: w, tu: p });
        if (!maZdjecie) plan.uzupelnijZdjecie.push(p);
      }
    } else if (p) {
      continue;
    } else if (u && !(u.konto && u.konto !== konto)) {
      if (!w || w.deleted_at !== null) {
        plan.zapomnij.push(id);
        if (maZdjecie) plan.usunZdjecie.push(id);
      }
      else if (czas(u.zmieniono) >= czas(w.updated_at)) plan.usunNaKoncie.push({ wiersz: w, zmieniono: u.zmieniono });
      else plan.pobierz.push({ wiersz: w, tu: null });
    } else if (u) {
      continue;
    } else if (w && w.deleted_at === null) {
      plan.pobierz.push({ wiersz: w, tu: null });
    } else if (w && maZdjecie) {
      plan.usunZdjecie.push(id);
    }
  }
  return plan;
}

/** What a pass needs from the browser and the account; the real ones are in synchronizacjaPrac.ts. */
export type PortyPrac<P extends OpisPracy & { obraz: B }, B> = {
  tu(): Promise<P[]>;
  usuniete(): Usuniete;
  zapomnijUsuniete(ids: string[]): void;
  /** Saves the work here unless it changed or was deleted here meanwhile; `bylo` is what the plan was made from. */
  zapiszTu(p: OpisPracy & { obraz: B }, bylo: P | null): Promise<void>;
  usunTu(bylo: P): Promise<void>;
  wiersze(): Promise<WierszPracy[]>;
  /** Ids of the works whose photo is on the account. */
  zdjecia(): Promise<Set<string>>;
  /** Saves the row and returns it as it is on the account now. */
  zapiszWiersz(w: WierszPracy): Promise<WierszPracy>;
  wyslijZdjecie(id: string, obraz: B): Promise<void>;
  pobierzZdjecie(id: string): Promise<B>;
  usunZdjecie(id: string): Promise<void>;
};

export type WynikPrac = { wyslane: number; pobrane: number; usuniete: number; bledy: number };

const NARAZ = 3;

/**
 * One pass. A photo goes up before its row and comes down only after the row
 * is marked deleted. Two devices can still cross (one deletes, the other saves
 * a newer change), so every pass compares the photos too: a missing one is
 * sent by a device that has it, one left by a deleted work is removed. One
 * work's failure does not stop the others; failing to read the account's
 * lists does (it throws).
 */
export async function przepustkaPrac<P extends OpisPracy & { obraz: B }, B>(porty: PortyPrac<P, B>, konto: string): Promise<WynikPrac> {
  const usuniete = porty.usuniete();
  const [wiersze, zdjecia] = await Promise.all([porty.wiersze(), porty.zdjecia()]);
  const plan = scalPrace(await porty.tu(), usuniete, wiersze, zdjecia, konto);
  const wynik: WynikPrac = { wyslane: 0, pobrane: 0, usuniete: 0, bledy: 0 };

  const zadania: (() => Promise<void>)[] = [
    ...plan.usunNaKoncie.map(({ wiersz, zmieniono }) => async () => {
      const teraz = await porty.zapiszWiersz({ ...wiersz, tytul: '', notatka: '', ocena: null, updated_at: zmieniono, deleted_at: zmieniono });
      // A newer change got there first: the work lives, the next pass brings it here.
      if (teraz.deleted_at === null) return;
      await porty.usunZdjecie(wiersz.id);
      wynik.usuniete++;
    }),
    ...plan.wyslij.map(({ praca, zmieniono, zeZdjeciem }) => async () => {
      if (zeZdjeciem) await porty.wyslijZdjecie(praca.id, praca.obraz);
      const wyslany = naWiersz({ ...praca, zmieniono });
      const teraz = await porty.zapiszWiersz(wyslany);
      // A newer change got there first: the next pass brings it here.
      if (czas(teraz.updated_at) > czas(wyslany.updated_at)) return;
      await porty.zapiszTu({ ...zWiersza(teraz, konto), obraz: praca.obraz }, praca);
      wynik.wyslane++;
    }),
    ...plan.pobierz.map(({ wiersz, tu }) => async () => {
      const obraz = tu ? tu.obraz : await porty.pobierzZdjecie(wiersz.id);
      await porty.zapiszTu({ ...zWiersza(wiersz, konto), obraz }, tu);
      if (!tu && usuniete[wiersz.id]) porty.zapomnijUsuniete([wiersz.id]);
      if (!tu || czas(tu.zmieniono) !== czas(wiersz.updated_at)) wynik.pobrane++;
    }),
    ...plan.uzupelnijZdjecie.map((p) => () => porty.wyslijZdjecie(p.id, p.obraz)),
    ...plan.usunZdjecie.map((id) => () => porty.usunZdjecie(id)),
    ...plan.usunTu.map((p) => async () => {
      await porty.usunTu(p);
      wynik.usuniete++;
    }),
  ];
  if (plan.zapomnij.length > 0) porty.zapomnijUsuniete(plan.zapomnij);

  const kolejka = zadania.values();
  await Promise.all(
    Array.from({ length: NARAZ }, async () => {
      for (const zadanie of kolejka) {
        try {
          await zadanie();
        } catch (e) {
          console.error('[prace] syncing a work failed', e);
          wynik.bledy++;
        }
      }
    }),
  );
  return wynik;
}
