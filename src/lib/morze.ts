/**
 * Helpers for module B3 (sea flora and fauna): the forked thallus of
 * bladder wrack, radial symmetry for jellyfish and diatoms, and jellyfish
 * shapes. Output is rounded so server and browser agree.
 */
import { losowanie } from './tusz.ts';

const z = (v: number) => Math.round(v * 10) / 10;
const rad = (st: number) => (st * Math.PI) / 180;

export type Odcinek = { x1: number; y1: number; x2: number; y2: number; w1: number; w2: number; pokolenie: number };

/**
 * A dichotomously forked thallus, like bladder wrack: every tip splits in
 * two equal branches `rozwarcie` degrees apart. Starts at (x, y) going up
 * (`kat` 0 = up), each generation a little shorter and narrower.
 */
export function dychotomia(x: number, y: number, dl: number, szer: number, pokolenia: number, rozwarcie: number, kat = 0) {
  const odcinki: Odcinek[] = [];
  const krok = (px: number, py: number, k: number, d: number, w: number, p: number) => {
    const x2 = px + Math.sin(rad(k)) * d;
    const y2 = py - Math.cos(rad(k)) * d;
    const w2 = w * 0.82;
    odcinki.push({ x1: z(px), y1: z(py), x2: z(x2), y2: z(y2), w1: z(w), w2: z(w2), pokolenie: p });
    if (p + 1 < pokolenia) {
      krok(x2, y2, k - rozwarcie / 2, d * 0.84, w2, p + 1);
      krok(x2, y2, k + rozwarcie / 2, d * 0.84, w2, p + 1);
    }
  };
  krok(x, y, kat, dl, szer, 0);
  return odcinki;
}

/** A flat strap with a midrib for one segment: the outline and the rib line. */
export function tasma(o: Odcinek) {
  const dx = o.x2 - o.x1;
  const dy = o.y2 - o.y1;
  const d = Math.hypot(dx, dy) || 1;
  const nx = -dy / d;
  const ny = dx / d;
  const p = (x: number, y: number, w: number, s: number) => `${z(x + nx * w * s)},${z(y + ny * w * s)}`;
  // a little bulge in the middle, as a wrack frond has
  const mx = (o.x1 + o.x2) / 2;
  const my = (o.y1 + o.y2) / 2;
  const wm = ((o.w1 + o.w2) / 2) * 1.12;
  return {
    d: `M${p(o.x1, o.y1, o.w1 / 2, 1)} Q${p(mx, my, wm / 2, 1)} ${p(o.x2, o.y2, o.w2 / 2, 1)} L${p(o.x2, o.y2, o.w2 / 2, -1)} Q${p(mx, my, wm / 2, -1)} ${p(o.x1, o.y1, o.w1 / 2, -1)}Z`,
    zeberko: `M${z(o.x1)},${z(o.y1)} L${z(o.x2)},${z(o.y2)}`,
  };
}

/** Bladders of bladder wrack: a pair either side of the midrib, a third of the way along each segment past the first. */
export function pecherzyki(odcinki: Odcinek[]) {
  return odcinki
    .filter((o) => o.pokolenie > 0 && o.pokolenie < Math.max(...odcinki.map((k) => k.pokolenie)))
    .flatMap((o) => {
      const t = 0.4;
      const x = o.x1 + (o.x2 - o.x1) * t;
      const y = o.y1 + (o.y2 - o.y1) * t;
      const d = Math.hypot(o.x2 - o.x1, o.y2 - o.y1) || 1;
      const nx = -(o.y2 - o.y1) / d;
      const ny = (o.x2 - o.x1) / d;
      const r = z(o.w1 * 0.3);
      const k = (Math.atan2(o.y2 - o.y1, o.x2 - o.x1) * 180) / Math.PI;
      return [1, -1].map((s) => ({ x: z(x + nx * o.w1 * 0.24 * s), y: z(y + ny * o.w1 * 0.24 * s), rx: z(r * 1.4), ry: r, kat: Math.round(k) }));
    });
}

/** Radial symmetry: the angle of each of `n` sectors, starting at the top, and the angle of one sector. */
export function promienie(n: number) {
  const wycinek = 360 / n;
  return { wycinek: z(wycinek), katy: Array.from({ length: n }, (_, i) => z(i * wycinek)) };
}

/** A jellyfish bell seen from the side, rim at y, dome rising `wys` above it. */
export function dzwon(cx: number, y: number, szer: number, wys: number) {
  const h = szer / 2;
  return `M${z(cx - h)},${z(y)} C${z(cx - h)},${z(y - wys * 0.9)} ${z(cx - h * 0.45)},${z(y - wys)} ${z(cx)},${z(y - wys)} C${z(cx + h * 0.45)},${z(y - wys)} ${z(cx + h)},${z(y - wys * 0.9)} ${z(cx + h)},${z(y)} C${z(cx + h * 0.6)},${z(y - wys * 0.12)} ${z(cx - h * 0.6)},${z(y - wys * 0.12)} ${z(cx - h)},${z(y)}Z`;
}

/** Tentacles hanging from the rim: thin waving lines, seeded so they repeat. */
export function macki(cx: number, y: number, szer: number, ile: number, dl: number, ziarno = 3) {
  const los = losowanie(ziarno);
  return Array.from({ length: ile }, (_, i) => {
    const x0 = cx - szer / 2 + (szer * (i + 0.5)) / ile;
    const faza = los() * Math.PI * 2;
    const amp = 4 + los() * 6;
    const d = dl * (0.7 + los() * 0.3);
    const pkt = Array.from({ length: 9 }, (_, k) => {
      const t = k / 8;
      return `${z(x0 + Math.sin(faza + t * 5) * amp * t)},${z(y + t * d)}`;
    });
    return 'M' + pkt.join(' L');
  });
}
