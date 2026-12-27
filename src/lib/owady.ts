/**
 * Helpers for module B5 (insects): the three-part body seen from above with
 * its six legs set in the museum convention, mirroring one drawn half, and
 * stippling a tone with dots. Output is rounded so server and browser agree.
 */
import { losowanie } from './tusz.ts';

const z = (v: number) => Math.round(v * 10) / 10;
const rad = (st: number) => (st * Math.PI) / 180;

type Czesc = { dl: number; szer: number };

/** Proportions of an order, as fractions of the body length (head to tip of abdomen). */
export type Rzad = { nazwa: string; glowa: Czesc; tulow: Czesc; odwlok: Czesc; czulki: number; nogi: number; przewezenie?: boolean };

export const RZEDY = {
  chrzaszcz: { nazwa: 'chrząszcz', glowa: { dl: 0.14, szer: 0.24 }, tulow: { dl: 0.2, szer: 0.4 }, odwlok: { dl: 0.66, szer: 0.5 }, czulki: 0.36, nogi: 0.62 },
  pszczola: { nazwa: 'pszczoła', glowa: { dl: 0.18, szer: 0.26 }, tulow: { dl: 0.3, szer: 0.32 }, odwlok: { dl: 0.52, szer: 0.34 }, czulki: 0.26, nogi: 0.56 },
  mrowka: { nazwa: 'mrówka', glowa: { dl: 0.24, szer: 0.24 }, tulow: { dl: 0.3, szer: 0.14 }, odwlok: { dl: 0.38, szer: 0.3 }, czulki: 0.4, nogi: 0.72, przewezenie: true },
} satisfies Record<string, Rzad>;

export type Elipsa = { nazwa: 'glowa' | 'tulow' | 'odwlok'; cx: number; cy: number; rx: number; ry: number };
type Punkt = { x: number; y: number };

/**
 * An insect from above, head up, centred on the axis x. `L` is the body
 * length from the front of the head at y. Legs come in three pairs, all
 * from the thorax: in the museum convention the front pair points forward,
 * the other two back, every joint bent the same way on both sides.
 */
export function owad(r: Rzad, x: number, y: number, L: number) {
  let gora = y;
  const czesci: Elipsa[] = (['glowa', 'tulow', 'odwlok'] as const).map((nazwa) => {
    const c = r[nazwa];
    // a narrow waist leaves a small gap between thorax and abdomen
    const odstep = nazwa === 'odwlok' && r.przewezenie ? L * 0.06 : 0;
    const e = { nazwa, cx: z(x), cy: z(gora + odstep + (c.dl * L) / 2), rx: z((c.szer * L) / 2), ry: z((c.dl * L) / 2) };
    gora += c.dl * L + odstep;
    return e;
  });
  const t = czesci[1];
  // joints: coxa on the thorax, then femur, tibia, tarsus; angles from the side, negative = forward
  const pary = [
    { y: t.cy - t.ry * 0.5, katy: [-35, -70, -85] },
    { y: t.cy + t.ry * 0.05, katy: [15, 45, 70] },
    { y: t.cy + t.ry * 0.6, katy: [40, 75, 95] },
  ];
  const dl = [0.28, 0.32, 0.22].map((k) => k * r.nogi * L);
  const nogi = pary.map((p) => {
    const pkt: Punkt[] = [{ x: z(x - t.rx * 0.8), y: z(p.y) }];
    p.katy.forEach((k, i) => {
      const o = pkt[pkt.length - 1];
      // pointing left (towards -x), rotated by the angle
      pkt.push({ x: z(o.x - Math.cos(rad(k)) * dl[i]), y: z(o.y + Math.sin(rad(k)) * dl[i]) });
    });
    return pkt;
  });
  const g = czesci[0];
  const czulek = [
    { x: z(x - g.rx * 0.5), y: z(g.cy - g.ry * 0.7) },
    { x: z(x - g.rx * 0.5 - r.czulki * L * 0.25), y: z(g.cy - g.ry - r.czulki * L * 0.45) },
    { x: z(x - g.rx * 0.5 - r.czulki * L * 0.55), y: z(g.cy - g.ry - r.czulki * L * 0.8) },
  ];
  return { czesci, nogi, czulek };
}

/** The mirror of a drawn half across the body axis. */
export function lustro(pkt: Punkt[], os: number): Punkt[] {
  return pkt.map((p) => ({ x: z(2 * os - p.x), y: p.y }));
}

/**
 * Stipple: dots inside an ellipse, as many as the tone asks for. `ton(u, v)`
 * gets the point in the ellipse's own coordinates (-1…1) and returns 0
 * (paper) to 1 (black). Dots keep at least `odstep` apart, like a pen that
 * never hits the same place twice.
 */
export function puentylizm(cx: number, cy: number, rx: number, ry: number, ton: (u: number, v: number) => number, proby: number, odstep: number, ziarno = 1) {
  const los = losowanie(ziarno);
  const siatka = new Map<string, Punkt[]>();
  const klucz = (x: number, y: number) => `${Math.floor(x / odstep)},${Math.floor(y / odstep)}`;
  const kropki: Punkt[] = [];
  for (let i = 0; i < proby; i++) {
    const u = los() * 2 - 1;
    const v = los() * 2 - 1;
    if (u * u + v * v > 1) continue;
    if (los() > ton(u, v)) continue;
    const x = cx + u * rx;
    const y = cy + v * ry;
    const [kx, ky] = klucz(x, y).split(',').map(Number);
    let blisko = false;
    for (let a = -1; a <= 1 && !blisko; a++)
      for (let b = -1; b <= 1 && !blisko; b++)
        for (const p of siatka.get(`${kx + a},${ky + b}`) ?? []) if (Math.hypot(p.x - x, p.y - y) < odstep) blisko = true;
    if (blisko) continue;
    const p = { x: z(x), y: z(y) };
    kropki.push(p);
    const k = klucz(x, y);
    siatka.set(k, [...(siatka.get(k) ?? []), p]);
  }
  return kropki;
}

/**
 * Light on a domed shell (an elytron, a pronotum): a sphere-like tone with
 * the highlight towards the light at `kat` degrees (0 = from the right,
 * 90 = from the top), a dark core opposite and some reflected light at the rim.
 */
export function tonKopuly(kat: number) {
  const lx = Math.cos(rad(kat));
  const ly = -Math.sin(rad(kat));
  return (u: number, v: number) => {
    const w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const swiatlo = (u * lx + v * ly) * 0.75 + w * 0.5;
    const blask = Math.hypot(u - lx * 0.45, v - ly * 0.45) < 0.22 ? 1 : 0;
    const odbite = u * u + v * v > 0.8 ? 0.25 : 0;
    return Math.max(0, Math.min(1, 0.85 - swiatlo - blask - odbite));
  };
}
