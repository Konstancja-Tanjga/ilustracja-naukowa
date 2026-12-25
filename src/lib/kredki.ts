/**
 * Coloured pencil helpers for module A6. Wax pencil only touches the peaks
 * of the paper's tooth, so a layer covers part of the paper and leaves the
 * rest white. Pressure and burnishing push the wax into the valleys.
 * Layers lie over one another like semi-opaque glazes over part of the area.
 */
import { hexNaLin, linNaHex, mieszaj, PAPIER } from './kolor.ts';

export type Papier = 'gladki' | 'ziarnisty';

/** How much of the paper one layer covers (0…1) for pressure 0…1. */
export function pokrycieKredki(nacisk: number, papier: Papier = 'gladki') {
  const n = Math.min(1, Math.max(0, nacisk));
  const ziarno = papier === 'ziarnisty' ? 0.55 : 0.8;
  return Math.round(Math.min(1, 0.22 + n * ziarno) * 1000) / 1000;
}

export type Warstwa = { kolor: string; nacisk: number };

/**
 * The colour of several pencil layers seen from a distance: each layer
 * covers a share of the area and tints what is under it.
 * With `polerowanie` (burnishing) the last layer is the burnishing pencil,
 * which pushes all the wax into the tooth.
 */
export function warstwyKredek(warstwy: Warstwa[], papier: Papier = 'gladki', polerowanie = false): string {
  if (polerowanie && warstwy.length > 1) {
    // Burnishing pushes the wax of all layers into the valleys: no paper is
    // left, and the colour is the layers' wax mixed by how much each laid down.
    // The burnishing pencil itself adds only a little of its own colour.
    const sklad: [string, number][] = warstwy.map((w, i) => [w.kolor, i === warstwy.length - 1 ? 0.15 : pokrycieKredki(w.nacisk, papier)]);
    return mieszaj(sklad);
  }
  const p = hexNaLin(PAPIER);
  const wynik = [...p] as [number, number, number];
  for (const w of warstwy) {
    const c = hexNaLin(w.kolor);
    const pokrycie = polerowanie ? 1 : pokrycieKredki(w.nacisk, papier);
    for (let k = 0; k < 3; k++) wynik[k] *= 1 - pokrycie + pokrycie * Math.min(1, c[k] / p[k]);
  }
  return linNaHex(wynik);
}

/** The combined coverage of several layers: how much white paper still shows through. */
export function zostajePapieru(warstwy: Warstwa[], papier: Papier = 'gladki', polerowanie = false) {
  let reszta = 1;
  warstwy.forEach((w, i) => {
    const pokrycie = polerowanie && i === warstwy.length - 1 ? 1 : pokrycieKredki(w.nacisk, papier);
    reszta *= 1 - pokrycie;
  });
  return Math.round(reszta * 1000) / 1000;
}

/** Four pressures with their Polish names, from a feather touch to burnishing. */
export const NACISKI = [
  { nazwa: 'piórko', nacisk: 0.1 },
  { nazwa: 'lekki', nacisk: 0.35 },
  { nazwa: 'średni', nacisk: 0.6 },
  { nazwa: 'mocny', nacisk: 0.9 },
];
