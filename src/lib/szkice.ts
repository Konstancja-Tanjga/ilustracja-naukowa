/**
 * Leaves as a beginner sketches them, for the examples beside the exercises:
 * pure functions returning points and SVG path data. A leaf stands on its base
 * at (0, 0) with the apex at (0, -dl); `zarysLiscia` runs up its right side
 * and down its left.
 */
import type { Punkt } from './geometria';

export type LiscSzkicu = {
  nazwa: string;
  /** Half of the blade's width as a share of its length. */
  szer: number;
  /** Where it is widest: 0 the base, 1 the apex. */
  poz: number;
  /** How bluntly the base and the apex close: below 1 round, above 1 drawn out. */
  nasada: number;
  wierzcholek: number;
  brzeg: 'gladki' | 'pilkowany' | 'falisty' | 'klapowany';
  /** A heart-shaped base. */
  serce?: boolean;
  ogonek: number;
  /** Sideways bend of the axis, as a share of the length. */
  wygiecie: number;
};

export const LISCIE_SZKICU: LiscSzkicu[] = [
  { nazwa: 'buk', szer: 0.33, poz: 0.48, nasada: 0.8, wierzcholek: 1, brzeg: 'gladki', ogonek: 0.14, wygiecie: 0.05 },
  { nazwa: 'dąb', szer: 0.3, poz: 0.64, nasada: 1.1, wierzcholek: 0.7, brzeg: 'klapowany', ogonek: 0.05, wygiecie: -0.05 },
  { nazwa: 'lipa', szer: 0.46, poz: 0.32, nasada: 0.5, wierzcholek: 1.1, brzeg: 'pilkowany', serce: true, ogonek: 0.4, wygiecie: 0.04 },
  { nazwa: 'brzoza', szer: 0.38, poz: 0.27, nasada: 0.8, wierzcholek: 1.15, brzeg: 'pilkowany', ogonek: 0.34, wygiecie: -0.06 },
  { nazwa: 'wierzba', szer: 0.11, poz: 0.42, nasada: 1, wierzcholek: 1.2, brzeg: 'gladki', ogonek: 0.08, wygiecie: 0.1 },
  { nazwa: 'grab', szer: 0.29, poz: 0.44, nasada: 0.6, wierzcholek: 1.05, brzeg: 'pilkowany', ogonek: 0.13, wygiecie: -0.04 },
  { nazwa: 'olcha', szer: 0.42, poz: 0.6, nasada: 0.95, wierzcholek: 0.45, brzeg: 'falisty', ogonek: 0.24, wygiecie: 0.03 },
  { nazwa: 'osika', szer: 0.47, poz: 0.45, nasada: 0.6, wierzcholek: 0.75, brzeg: 'falisty', ogonek: 0.6, wygiecie: 0.05 },
  { nazwa: 'wiąz', szer: 0.33, poz: 0.55, nasada: 0.7, wierzcholek: 1.15, brzeg: 'pilkowany', ogonek: 0.07, wygiecie: 0.07 },
  { nazwa: 'grusza', szer: 0.36, poz: 0.42, nasada: 0.6, wierzcholek: 0.95, brzeg: 'gladki', ogonek: 0.42, wygiecie: -0.05 },
];

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Half-width (0…1 of the widest) at height `t`. */
export function profil(l: Pick<LiscSzkicu, 'poz' | 'nasada' | 'wierzcholek'>, t: number) {
  if (t <= 0 || t >= 1) return 0;
  return t < l.poz ? Math.sin((Math.PI / 2) * (t / l.poz) ** l.nasada) : Math.cos((Math.PI / 2) * ((t - l.poz) / (1 - l.poz)) ** (1 / l.wierzcholek)) ** l.wierzcholek;
}

/** The point of the midrib at height `t`. */
export const os = (l: LiscSzkicu, dl: number, t: number): Punkt => [l.wygiecie * dl * Math.sin(Math.PI * Math.min(1, Math.max(0, t))), -dl * t];

/**
 * The outline. `szczegol` is the part of the edge drawn with its teeth: a
 * two-minute sketch notes them in one place, `[0, 1]` draws them all. The left
 * half is a little narrower, because no real leaf is symmetrical.
 */
export function zarysLiscia(l: LiscSzkicu, dl: number, szczegol: [number, number] = [0, 1], obieStrony = true): Punkt[] {
  const N = 48;
  const strona = (k: 1 | -1) =>
    Array.from({ length: N + 1 }, (_, i): Punkt => {
      const t = i / N;
      const [x0, y0] = os(l, dl, t);
      let w = profil(l, t) * l.szer * dl * (k === 1 ? 1 : 0.9);
      const wCzesci = t >= szczegol[0] && t <= szczegol[1] && (k === 1 || obieStrony);
      let dy = 0;
      if (l.brzeg === 'klapowany') w *= 1 - 0.36 * (0.5 - 0.5 * Math.cos(t * Math.PI * 2 * 4.5 + 1.2)) * Math.min(1, 6 * (1 - t));
      else if (wCzesci && i > 2 && i < N - 1) {
        if (l.brzeg === 'pilkowany' && i % 2) {
          w += dl * 0.022;
          dy = -dl * 0.016;
        }
        if (l.brzeg === 'falisty') w += dl * 0.014 * Math.sin(i * 1.55);
      }
      if (l.serce && t < 0.12) dy += dl * 0.07 * Math.sin((Math.PI * t) / 0.12) + (i > 0 ? dl * 0.02 : 0);
      return [r1(x0 + k * w), r1(y0 + dy)];
    });
  return [...strona(1), ...strona(-1).reverse().slice(1)];
}

/** A light, unsteady hand: the same for the same `ziarno`, so a page renders alike on the server and in the browser. */
export function reka(p: Punkt[], ile: number, ziarno: number): Punkt[] {
  return p.map(([x, y], i) => [r1(x + ile * (Math.sin(i * 0.37 + ziarno) + 0.5 * Math.sin(i * 0.91 + ziarno * 2.3))), r1(y + ile * (Math.cos(i * 0.31 + ziarno * 1.7) + 0.5 * Math.sin(i * 0.77 + ziarno)))]);
}

/**
 * A blind contour: every turn of the edge is there, but the eye was on the
 * leaf and not on the paper, so the line drifts and does not come back to
 * where it began.
 */
export function bezPatrzenia(p: Punkt[], dl: number): Punkt[] {
  const n = p.length - 1;
  return p.map(([x, y], i) => {
    const s = i / n;
    return [r1(x * (1.12 - 0.42 * s) + dl * (0.1 * Math.sin(s * 5.2) + 0.2 * s)), r1(y * (0.84 + 0.2 * s) + dl * (0.05 * Math.sin(s * 8) - 0.13 * s))];
  });
}

export const linia = (p: Punkt[]) => 'M' + p.map((q) => q.join(',')).join(' L');
