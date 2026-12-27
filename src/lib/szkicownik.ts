/**
 * Pure helpers for module B8 (field sketchbook): a map scale bar of a round
 * length, guide lines for lettering, a page laid out from blocks, and what a
 * timed sketch has room for. Tested.
 */

const z = (v: number) => Math.round(v * 10) / 10;

/**
 * A scale bar no longer than `maxPx` for a map drawn at `pxNaMetr`, rounded to
 * 1, 2 or 5 times a power of ten, labelled in m or km.
 */
export function podzialka(pxNaMetr: number, maxPx: number) {
  const maxM = maxPx / pxNaMetr;
  const potega = Math.pow(10, Math.floor(Math.log10(maxM)));
  const metry = [5, 2, 1].map((k) => k * potega).find((m) => m <= maxM) ?? potega;
  const etykieta = metry >= 1000 ? `${metry / 1000} km` : `${metry} m`;
  return { metry, px: z(metry * pxNaMetr), etykieta };
}

/**
 * Guide lines for one line of lettering on the baseline `y`: the x-height
 * `wysX`, ascenders and capitals above it and descenders below.
 */
export function liniatura(y: number, wysX: number) {
  return { wydluzenia: z(y - wysX * 1.75), wersaliki: z(y - wysX * 1.45), x: z(y - wysX), bazowa: z(y), dolne: z(y + wysX * 0.7) };
}

export type Blok = { id: string; w: number; h: number };
export type Miejsce = Blok & { x: number; y: number };

/**
 * Lays blocks on a page in reading order: left to right in rows, a new row
 * when the next block does not fit. The first block is the header and takes
 * the full width. Blocks that do not fit at all are left out.
 */
export function rozlozStrone(bloki: Blok[], szer: number, wys: number, margines = 12, odstep = 10) {
  const out: Miejsce[] = [];
  let x = margines;
  let y = margines;
  let wiersz = 0;
  bloki.forEach((b, i) => {
    const w = i === 0 ? szer - margines * 2 : Math.min(b.w, szer - margines * 2);
    if (x + w > szer - margines + 0.01) {
      x = margines;
      y += wiersz + odstep;
      wiersz = 0;
    }
    if (y + b.h > wys - margines + 0.01) return;
    out.push({ ...b, w, x, y });
    x += w + odstep;
    wiersz = Math.max(wiersz, b.h);
    if (i === 0) {
      x = szer;
    }
  });
  return out;
}

export type Tempo = 30 | 120 | 600;

/** What a sketch has room for in a given time, in drawing order. */
export function etapySzkicu(sekundy: Tempo) {
  const wszystkie = ['gest', 'ksztalt', 'szczegol', 'kolor', 'notatka'] as const;
  const ile = sekundy <= 30 ? 1 : sekundy <= 120 ? 2 : 5;
  return wszystkie.slice(0, ile);
}
