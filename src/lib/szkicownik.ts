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

/** What a block does on the page: header on top, footer at the bottom, one main block and the side column between. */
export type Rola = 'naglowek' | 'glowny' | 'boczny' | 'stopka';
export type Blok = { id: string; rola: Rola; h?: number };
export type Miejsce = { id: string; rola: Rola; x: number; y: number; w: number; h: number };

/**
 * Lays a page out on a fixed grid, so every page of a sketchbook looks the
 * same however many blocks it has: the header across the top, the footer
 * blocks side by side across the bottom, the main block on the left and the
 * side blocks stacked in a column on the right, all filling the page edge to
 * edge with the same gap. The first main block is the main one; any other
 * main block goes to the side column. With no main block, the first side
 * block takes its place. Four or more side blocks make two side columns.
 */
export function rozlozStrone(bloki: Blok[], szer: number, wys: number, margines = 14, odstep = 10): Miejsce[] {
  const W = szer - margines * 2;
  const out: Miejsce[] = [];
  let gora = margines;
  let dol = wys - margines;
  const naglowek = bloki.find((b) => b.rola === 'naglowek');
  if (naglowek) {
    const h = naglowek.h ?? 36;
    out.push({ id: naglowek.id, rola: 'naglowek', x: margines, y: gora, w: W, h });
    gora += h + odstep;
  }
  const stopki = bloki.filter((b) => b.rola === 'stopka');
  if (stopki.length) {
    const h = Math.max(...stopki.map((b) => b.h ?? 70));
    const w = (W - odstep * (stopki.length - 1)) / stopki.length;
    stopki.forEach((b, i) => out.push({ id: b.id, rola: 'stopka', x: z(margines + i * (w + odstep)), y: z(dol - h), w: z(w), h }));
    dol -= h + odstep;
  }
  const srodek = bloki.filter((b) => b.rola === 'glowny' || b.rola === 'boczny');
  const glowny = srodek.find((b) => b.rola === 'glowny') ?? srodek[0];
  if (!glowny) return out;
  const boczne = srodek.filter((b) => b !== glowny);
  const H = dol - gora;
  if (!boczne.length) {
    out.push({ id: glowny.id, rola: 'glowny', x: margines, y: gora, w: W, h: z(H) });
    return out;
  }
  const kolumny = boczne.length >= 4 ? 2 : 1;
  const wiersze = Math.ceil(boczne.length / kolumny);
  const szerBoku = z((W - odstep) * (kolumny === 2 ? 0.5 : 0.4));
  const wGlowny = z(W - odstep - szerBoku);
  out.push({ id: glowny.id, rola: 'glowny', x: margines, y: gora, w: wGlowny, h: z(H) });
  const wKom = (szerBoku - odstep * (kolumny - 1)) / kolumny;
  const hKom = (H - odstep * (wiersze - 1)) / wiersze;
  boczne.forEach((b, i) => {
    const k = i % kolumny;
    const r = Math.floor(i / kolumny);
    out.push({ id: b.id, rola: 'boczny', x: z(margines + wGlowny + odstep + k * (wKom + odstep)), y: z(gora + r * (hKom + odstep)), w: z(wKom), h: z(hKom) });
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
