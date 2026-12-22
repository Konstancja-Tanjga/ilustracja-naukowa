/**
 * Pure helpers for the ink drawings of module A3: how much paper a layer of
 * hatching covers, which tone of the 9-step scale that reads as, and a
 * stippled sphere whose dots follow the light.
 */

/** Share of paper covered by `warstwy` crossing layers of lines `grubosc` wide every `odstep`. */
export function pokrycie(grubosc: number, odstep: number, warstwy: number) {
  const jedna = Math.min(1, grubosc / odstep);
  return 1 - (1 - jedna) ** warstwy;
}

/** Tone 1 (paper) … 9 (black) that a coverage reads as. */
export function tonZPokrycia(p: number) {
  return 1 + Math.round(Math.min(1, Math.max(0, p)) * 8);
}

/** A small seeded random generator (mulberry32), so the server and the browser draw the same dots. */
export function losowanie(ziarno: number) {
  let a = ziarno >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Light from the upper left, towards the viewer. */
const SWIATLO = (() => {
  const v = [-0.55, -0.6, 0.58];
  const d = Math.hypot(...v);
  return v.map((x) => x / d);
})();

/** Darkness 0…1 of a point on a unit sphere seen from the front (x, y in −1…1). */
export function ciemnoscKuli(x: number, y: number) {
  const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
  const jasnosc = Math.max(0, x * SWIATLO[0] + y * SWIATLO[1] + z * SWIATLO[2]);
  const refleks = Math.max(0, x * 0.6 + y * 0.5) * 0.25;
  return Math.min(1, Math.max(0, 1 - jasnosc - refleks));
}

/** Dots of a stippled sphere of radius 1: `proby` tries, kept where the sphere is dark. */
export function kropkiKuli(proby: number, ziarno = 7) {
  const los = losowanie(ziarno);
  const kropki: [number, number][] = [];
  for (let i = 0; i < proby; i++) {
    const x = los() * 2 - 1;
    const y = los() * 2 - 1;
    if (x * x + y * y > 1) continue;
    if (los() < ciemnoscKuli(x, y) ** 1.3) kropki.push([Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]);
  }
  return kropki;
}
