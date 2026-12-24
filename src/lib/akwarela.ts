/**
 * Watercolour helpers for module A5. A glaze is a transparent layer: each
 * layer filters the light that the layers below and the paper let through,
 * so layers multiply in linear RGB. Paper wetness decides how far a drop of
 * paint spreads and how soft its edge is.
 */
import { hexNaLin, linNaHex, PAPIER } from './kolor.ts';

export type Warstwa = { kolor: string; woda: number };

/** The colour of several transparent layers laid one over another on paper. */
export function laserunek(warstwy: Warstwa[]): string {
  const papier = hexNaLin(PAPIER);
  const wynik = [...papier] as [number, number, number];
  for (const w of warstwy) {
    // Beer–Lambert: a thinner layer holds less pigment and lets more light through.
    const c = hexNaLin(w.kolor);
    const grubosc = 1 - Math.min(1, Math.max(0, w.woda));
    for (let i = 0; i < 3; i++) wynik[i] *= Math.min(1, Math.max(0.004, c[i]) / papier[i]) ** grubosc;
  }
  return linNaHex(wynik);
}

export type Wilgotnosc = 'sucho' | 'wilgotno' | 'mokro' | 'kaluza';

/**
 * How a drop behaves on paper of a given wetness (0 dry … 1 soaked):
 * spread is how many times wider the stain gets, blur the softness of
 * its edge in drawing units, and `twarda` whether the edge stays hard.
 */
export function rozlanie(wilgotnosc: number) {
  const w = Math.min(1, Math.max(0, wilgotnosc));
  const zasieg = Math.round((1 + w * w * 1.6) * 100) / 100;
  const rozmycie = Math.round(w * 14 * 10) / 10;
  const blask = w > 0.85;
  const etap: Wilgotnosc = w < 0.15 ? 'sucho' : w < 0.5 ? 'wilgotno' : w < 0.85 ? 'mokro' : 'kaluza';
  return { zasieg, rozmycie, twarda: w < 0.15, blask, etap };
}

/** Polish names of the stages, for the slider and the drawing. */
export const ETAPY: Record<Wilgotnosc, { nazwa: string; opis: string }> = {
  sucho: { nazwa: 'suchy papier', opis: 'twarda, ostra krawędź' },
  wilgotno: { nazwa: 'papier wilgotny, matowy', opis: 'miękka krawędź, farba zostaje na miejscu' },
  mokro: { nazwa: 'papier mokry, błyszczący', opis: 'farba rozlewa się i blednie' },
  kaluza: { nazwa: 'kałuża wody', opis: 'farba ucieka, schnie z obwódką' },
};

/** Water to paint, from thin tea to butter: the four consistencies painters name. */
export const KONSYSTENCJE = [
  { nazwa: 'herbata', woda: 0.82, opis: 'pierwszy laserunek' },
  { nazwa: 'mleko', woda: 0.6, opis: 'średnie tony' },
  { nazwa: 'śmietana', woda: 0.32, opis: 'cienie' },
  { nazwa: 'masło', woda: 0.08, opis: 'najciemniejsze akcenty' },
];
