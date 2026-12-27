/**
 * Scales of a pine cone (or seeds of a sunflower) seen end-on, in Vogel's
 * model: scale n sits at angle n × 137.5° (the golden angle) and radius
 * c·√n. Joining every k-th scale traces the spirals the eye sees; for
 * Fibonacci k (5, 8, 13, 21) they come out as clean spirals.
 */
export const KAT_ZLOTY = 180 * (3 - Math.sqrt(5));

/** Rounded so the server and the browser print the same numbers (their Math.sin can differ in the last digit). */
const z = (v: number) => Math.round(v * 100) / 100;

export type Luska = { n: number; x: number; y: number; rozmiar: number; kat: number };

export function spirale(ile: number, c: number, k: number) {
  const punkty: Luska[] = [];
  for (let n = 1; n <= ile; n++) {
    const kat = n * KAT_ZLOTY;
    const r = c * Math.sqrt(n);
    const a = (kat * Math.PI) / 180;
    punkty.push({ n, x: z(r * Math.cos(a)), y: z(r * Math.sin(a)), rozmiar: z(3 + 8.4 * Math.sqrt(n / ile)), kat: z(kat % 360) });
  }
  const linie: [number, number][][] = [];
  if (k > 0) {
    for (let s = 1; s <= k; s++) {
      const linia: [number, number][] = [];
      for (let n = s; n <= ile; n += k) linia.push([punkty[n - 1].x, punkty[n - 1].y]);
      if (linia.length > 1) linie.push(linia);
    }
  }
  return { punkty, linie };
}
