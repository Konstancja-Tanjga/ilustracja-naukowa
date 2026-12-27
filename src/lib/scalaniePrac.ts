/**
 * Merging "Moje prace" between this browser and the account. Pure, tested in
 * scalaniePrac.test.ts. The newer change wins, a deletion included, the same
 * rule the database trigger enforces. A photo never changes, so it travels
 * only when the other side does not have the work.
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
  wyslij: { praca: P; zeZdjeciem: boolean }[];
  pobierz: { wiersz: WierszPracy; tu: P | null }[];
  usunTu: P[];
  usunNaKoncie: { wiersz: WierszPracy; zmieniono: string }[];
  /** Deletions with nothing left to tell the account. */
  zapomnij: string[];
};

const POCZATEK = new Date(0).toISOString();
export const czas = (iso: string | undefined) => {
  const t = Date.parse(iso ?? '');
  return Number.isNaN(t) ? 0 : t;
};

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

export function scalPrace<P extends OpisPracy>(tu: P[], usuniete: Usuniete, serwer: WierszPracy[], konto: string): PlanPrac<P> {
  const plan: PlanPrac<P> = { wyslij: [], pobierz: [], usunTu: [], usunNaKoncie: [], zapomnij: [] };
  const lokalne = new Map(tu.map((p) => [p.id, p]));
  const zdalne = new Map(serwer.map((w) => [w.id, w]));

  for (const id of new Set([...lokalne.keys(), ...Object.keys(usuniete), ...zdalne.keys()])) {
    const p = lokalne.get(id);
    const w = zdalne.get(id);
    const u = usuniete[id];

    if (p) {
      if (p.konto && p.konto !== konto) continue;
      if (!w) plan.wyslij.push({ praca: p, zeZdjeciem: true });
      else if (czas(p.zmieniono) > czas(w.updated_at)) plan.wyslij.push({ praca: p, zeZdjeciem: w.deleted_at !== null });
      else if (w.deleted_at !== null) plan.usunTu.push(p);
      else if (czas(p.zmieniono) < czas(w.updated_at) || p.konto !== konto) plan.pobierz.push({ wiersz: w, tu: p });
    } else if (u) {
      if (u.konto && u.konto !== konto) continue;
      if (!w || w.deleted_at !== null) plan.zapomnij.push(id);
      else if (czas(u.zmieniono) >= czas(w.updated_at)) plan.usunNaKoncie.push({ wiersz: w, zmieniono: u.zmieniono });
      else plan.pobierz.push({ wiersz: w, tu: null });
    } else if (w && w.deleted_at === null) {
      plan.pobierz.push({ wiersz: w, tu: null });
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
  /** Saves the row and returns it as it is on the account now. */
  zapiszWiersz(w: WierszPracy): Promise<WierszPracy>;
  wyslijZdjecie(id: string, obraz: B): Promise<void>;
  pobierzZdjecie(id: string): Promise<B>;
  usunZdjecie(id: string): Promise<void>;
};

export type WynikPrac = { wyslane: number; pobrane: number; usuniete: number; bledy: number };

const NARAZ = 3;

/**
 * One pass. A photo goes before its row, so a row on the account always has
 * its photo; a deleted work's photo goes before the row is marked, so a
 * failure in between is tried again. One work's failure does not stop the
 * others; failing to read the account's list does (it throws).
 */
export async function przepustkaPrac<P extends OpisPracy & { obraz: B }, B>(porty: PortyPrac<P, B>, konto: string): Promise<WynikPrac> {
  const usuniete = porty.usuniete();
  const plan = scalPrace(await porty.tu(), usuniete, await porty.wiersze(), konto);
  const wynik: WynikPrac = { wyslane: 0, pobrane: 0, usuniete: 0, bledy: 0 };

  const zadania: (() => Promise<void>)[] = [
    ...plan.usunNaKoncie.map(({ wiersz, zmieniono }) => async () => {
      await porty.usunZdjecie(wiersz.id);
      await porty.zapiszWiersz({ ...wiersz, tytul: '', notatka: '', ocena: null, updated_at: zmieniono, deleted_at: zmieniono });
      wynik.usuniete++;
    }),
    ...plan.wyslij.map(({ praca, zeZdjeciem }) => async () => {
      if (zeZdjeciem) await porty.wyslijZdjecie(praca.id, praca.obraz);
      const wyslany = naWiersz(praca);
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
