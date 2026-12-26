/**
 * Helpers for module B2 (the botanical plate of one species): an archetype
 * built from several real specimens, and folding a stem that is taller
 * than the sheet. Output is rounded so server and browser agree.
 */
import { losowanie } from './tusz.ts';

const z = (v: number) => Math.round(v * 10) / 10;

/** The traits of one foxglove specimen that the drawings use. */
export type Okaz = {
  /** stem height in cm */
  wys: number;
  /** open flowers on the raceme */
  kwiatow: number;
  /** basal leaves */
  lisci: number;
  /** lean of the stem in degrees, negative to the left */
  pochylenie: number;
  /** a chewed leaf, a dropped flower: real, but not typical */
  uszkodzony: boolean;
};

/** Real foxgloves differ: a seeded set of specimens, each a little off. */
export function okazy(ile: number, ziarno = 7): Okaz[] {
  const los = losowanie(ziarno);
  return Array.from({ length: ile }, () => ({
    wys: Math.round(80 + los() * 70),
    kwiatow: Math.round(12 + los() * 16),
    lisci: Math.round(4 + los() * 4),
    pochylenie: Math.round((los() - 0.5) * 24),
    uszkodzony: los() < 0.45,
  }));
}

const mediana = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/**
 * The archetype: the typical plant, not any single one. Each trait is the
 * median of the specimens (one odd plant doesn't pull it), standing straight
 * and undamaged.
 */
export function archetyp(o: Okaz[]): Okaz {
  if (!o.length) throw new Error('archetyp needs at least one specimen');
  return {
    wys: Math.round(mediana(o.map((k) => k.wys))),
    kwiatow: Math.round(mediana(o.map((k) => k.kwiatow))),
    lisci: Math.round(mediana(o.map((k) => k.lisci))),
    pochylenie: 0,
    uszkodzony: false,
  };
}

/**
 * Folding a stem of length `dl` into a sheet field of height `wys`, as
 * herbarium sheets and plates like Fitch's did: the fewest equal pieces that
 * fit, laid in a zigzag (V for 2, N for 3, W for 4) at least `odstep` apart.
 * Points run from the base of the stem to its tip, y growing downwards.
 */
export function zlamanie(dl: number, wys: number, odstep = 14) {
  const czesci = Math.max(1, Math.ceil(dl / wys));
  const s = dl / czesci;
  const pion = czesci === 1 ? s : Math.min(s, Math.sqrt(Math.max(0, s * s - odstep * odstep)));
  const poziom = Math.sqrt(Math.max(0, s * s - pion * pion));
  const pkt = [{ x: 0, y: 0 }];
  for (let i = 1; i <= czesci; i++) pkt.push({ x: z(i * poziom), y: z(i % 2 ? -pion : 0) });
  return { czesci, odcinek: z(s), pkt, ksztalt: (['I', 'V', 'N', 'W'][czesci - 1] ?? 'W') as 'I' | 'V' | 'N' | 'W' };
}

/** The largest scale at which a plant `wysRosliny` cm tall fits `wysPola` cm, rounded down to a plate-friendly step. */
export function skalaDoPola(wysRosliny: number, wysPola: number) {
  const s = wysPola / wysRosliny;
  if (s >= 1) return 1;
  const kroki = [0.75, 2 / 3, 0.5, 0.4, 1 / 3, 0.25, 0.2];
  return kroki.find((k) => k <= s) ?? z(s);
}

/** The details a full foxglove plate shows, with the magnification each one needs. */
export const DETALE = [
  { nr: '1', co: 'kwiat z boku', skala: 1 },
  { nr: '2', co: 'kwiat rozcięty, pręciki dwusilne', skala: 1.5 },
  { nr: '3', co: 'słupek', skala: 3 },
  { nr: '4', co: 'torebka nasienna', skala: 2 },
  { nr: '5', co: 'nasiono', skala: 20 },
  { nr: '6', co: 'liść od spodu, owłosienie', skala: 5 },
] as const;
