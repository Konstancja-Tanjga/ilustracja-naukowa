/**
 * Plate layout helpers for module A8: paper formats and margins, scale
 * ratios and scale bars, and what a scan resolution means for print.
 */

export type Format = 'A5' | 'A4' | 'A3';

/** Portrait sizes in millimetres. */
export const FORMATY: Record<Format, { szer: number; wys: number }> = {
  A5: { szer: 148, wys: 210 },
  A4: { szer: 210, wys: 297 },
  A3: { szer: 297, wys: 420 },
};

/**
 * Classical margins in the ratio 2 : 3 : 4 : 6 (inner, top, outer, bottom
 * in a book; on a single plate: top, sides, bottom), scaled to the sheet.
 * The bottom margin is the widest, so the plate does not seem to slide down.
 */
export function marginesy(format: Format) {
  const { szer, wys } = FORMATY[format];
  const j = szer / 18;
  const m = { gora: Math.round(j * 2), bok: Math.round(j * 2), dol: Math.round(j * 3.2) };
  return { ...m, pole: { x: m.bok, y: m.gora, szer: szer - 2 * m.bok, wys: wys - m.gora - m.dol } };
}

/** Lines of thirds inside a field. */
export function trojpodzial(x: number, y: number, szer: number, wys: number) {
  return { pion: [x + szer / 3, x + (2 * szer) / 3], poziom: [y + wys / 3, y + (2 * wys) / 3] };
}

/**
 * The scale of a drawing as botanists write it: 2:1 is twice life size,
 * 1:2 half, 1:1 natural size. Rounded to the usual steps.
 */
export function zapisSkali(powiekszenie: number) {
  if (powiekszenie <= 0) throw new Error('Powiększenie musi być dodatnie');
  if (Math.abs(powiekszenie - 1) < 0.05) return '1:1';
  if (powiekszenie > 1) return `${Math.round(powiekszenie * 10) / 10}:1`.replace('.', ',');
  return `1:${Math.round((1 / powiekszenie) * 10) / 10}`.replace('.', ',');
}

/**
 * A scale bar for a drawing at a given magnification: the longest round
 * real length (1, 2, 5, 10, 20, 50 mm…) whose bar fits within `maks` mm
 * on paper. Returns the real length and the bar's length on paper.
 */
export function podzialka(powiekszenie: number, maks = 40) {
  const kroki = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500];
  let wybor = kroki[0];
  for (const k of kroki) if (k * powiekszenie <= maks) wybor = k;
  return { prawdziwa: wybor, naPapierze: Math.round(wybor * powiekszenie * 10) / 10, opis: wybor >= 10 ? `${wybor / 10} cm` : `${String(wybor).replace('.', ',')} mm` };
}

/** Pixels of a scan of a sheet `mm` wide at `dpi`. */
export const pikseli = (mm: number, dpi: number) => Math.round((mm / 25.4) * dpi);

/** The largest print, in millimetres, that `px` pixels give at `dpi`. */
export const druk = (px: number, dpi: number) => Math.round((px / dpi) * 25.4);

/** Recommended scan resolution: line work needs more than colour. */
export function zalecaneDpi(rodzaj: 'kreska' | 'kolor', powiekszenieDruku = 1) {
  return Math.round((rodzaj === 'kreska' ? 600 : 300) * powiekszenieDruku);
}

/**
 * Cells of a pixel grid that a thick curve covers, to show what a low
 * resolution does to a fine line. The curve is a quarter circle of radius
 * `r` around the origin, `grubosc` wide, in a square `bok` wide, sampled
 * with `ile` cells per side.
 */
export function piksele(ile: number, bok = 100, r = 70, grubosc = 3) {
  const k = bok / ile;
  const wynik: { x: number; y: number; pokrycie: number }[] = [];
  for (let i = 0; i < ile; i++) {
    for (let j = 0; j < ile; j++) {
      // coverage by 4x4 supersampling
      let traf = 0;
      for (let a = 0; a < 4; a++) {
        for (let b = 0; b < 4; b++) {
          const x = (i + (a + 0.5) / 4) * k;
          const y = (j + (b + 0.5) / 4) * k;
          if (Math.abs(Math.hypot(x, y) - r) <= grubosc / 2) traf++;
        }
      }
      if (traf) wynik.push({ x: Math.round(i * k * 100) / 100, y: Math.round(j * k * 100) / 100, pokrycie: traf / 16 });
    }
  }
  return { k: Math.round(k * 100) / 100, komorki: wynik };
}
