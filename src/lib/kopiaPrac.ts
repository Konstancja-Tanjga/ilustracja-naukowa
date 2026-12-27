import type { OpisPracy } from './scalaniePrac.ts';

/**
 * A backup of "Moje prace" as one JSON file, photos included as data URLs.
 * Pure (tested in kopiaPrac.test.ts): a file is checked and decoded whole
 * before anything is saved.
 */
export const FORMAT = 'world-of-sketches/prace';
export const WERSJA = 1;

export type PracaZKopii = Omit<OpisPracy, 'konto'> & { jpeg: Uint8Array<ArrayBuffer> };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const PRZEDROSTEK = 'data:image/jpeg;base64,';
export const MAKS_ZDJECIE = 3 * 1024 * 1024;

const tekst = (v: unknown, maks: number): v is string => typeof v === 'string' && v.length <= maks;

function dekoduj(v: unknown): Uint8Array<ArrayBuffer> | null {
  if (typeof v !== 'string' || !v.startsWith(PRZEDROSTEK)) return null;
  try {
    const bajty = Uint8Array.from(atob(v.slice(PRZEDROSTEK.length)), (z) => z.charCodeAt(0));
    // Every JPEG starts with these three bytes.
    return bajty[0] === 0xff && bajty[1] === 0xd8 && bajty[2] === 0xff && bajty.length <= MAKS_ZDJECIE ? bajty : null;
  } catch {
    return null;
  }
}

function praca(v: unknown): PracaZKopii | null {
  if (typeof v !== 'object' || v === null) return null;
  const p = v as Record<string, unknown>;
  if (typeof p.id !== 'string' || !UUID.test(p.id)) return null;
  if (typeof p.modul !== 'string' || !/^[a-z0-9-]{0,80}$/.test(p.modul)) return null;
  if (!tekst(p.tytul, 300) || !tekst(p.notatka, 10_000)) return null;
  if (typeof p.data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(p.data) || Number.isNaN(Date.parse(p.data))) return null;
  if (p.zmieniono !== undefined && (typeof p.zmieniono !== 'string' || Number.isNaN(Date.parse(p.zmieniono)))) return null;
  let ocena: OpisPracy['ocena'];
  if (p.ocena !== undefined) {
    const o = p.ocena as Record<string, unknown> | null;
    if (typeof o !== 'object' || o === null || !tekst(o.tekst, 20_000) || !tekst(o.data, 10)) return null;
    if (o.lekcja !== undefined && !tekst(o.lekcja, 300)) return null;
    ocena = { tekst: o.tekst, data: o.data, ...(o.lekcja === undefined ? {} : { lekcja: o.lekcja as string }) };
  }
  const jpeg = dekoduj(p.obraz);
  if (!jpeg) return null;
  return {
    id: p.id, modul: p.modul, tytul: p.tytul, notatka: p.notatka, data: p.data, jpeg,
    ...(ocena ? { ocena } : {}),
    ...(p.zmieniono === undefined ? {} : { zmieniono: p.zmieniono as string }),
  };
}

export function odczytajKopie(surowy: string): { ok: true; prace: PracaZKopii[] } | { ok: false; blad: string } {
  let v: unknown;
  try {
    v = JSON.parse(surowy);
  } catch {
    return { ok: false, blad: 'To nie jest plik kopii prac.' };
  }
  const k = v as { format?: unknown; wersja?: unknown; prace?: unknown } | null;
  if (typeof k !== 'object' || k === null || k.format !== FORMAT || !Array.isArray(k.prace)) {
    return { ok: false, blad: 'To nie jest plik kopii prac.' };
  }
  if (k.wersja !== WERSJA) return { ok: false, blad: `Kopia ma nowszy format (${String(k.wersja)}). Odśwież stronę i spróbuj ponownie.` };
  const prace: PracaZKopii[] = [];
  for (const [i, x] of k.prace.entries()) {
    const p = praca(x);
    if (!p) return { ok: false, blad: `Praca nr ${i + 1} w pliku jest uszkodzona. Nic nie zostało wczytane.` };
    prace.push(p);
  }
  return { ok: true, prace };
}

/** The file's text in pieces, one work at a time, so a large gallery never becomes one huge string. */
export function czesciKopii(prace: (Omit<OpisPracy, 'konto'> & { obraz: string })[], utworzono: string): string[] {
  return [
    `{"format":${JSON.stringify(FORMAT)},"wersja":${WERSJA},"utworzono":${JSON.stringify(utworzono)},"prace":[`,
    ...prace.map(({ id, modul, tytul, notatka, data, ocena, zmieniono, obraz }, i) =>
      (i > 0 ? ',\n' : '\n') + JSON.stringify({ id, modul, tytul, notatka, data, ocena, zmieniono, obraz })),
    '\n]}\n',
  ];
}
