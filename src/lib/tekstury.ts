/**
 * Texture helpers for module A7: where the light sits on a water drop, how
 * hairs stand along an edge, and how a leaf's veins branch in three orders.
 * All output is rounded so the server and the browser draw the same thing.
 */
import { losowanie } from './tusz.ts';

const z = (v: number) => Math.round(v * 10) / 10;

/**
 * A drop of radius r at (x, y), lit from angle `kat` (degrees, 0 = from the
 * right, -90 = from above). The highlight faces the light, the bright
 * crescent of refracted light sits on the far side inside the drop, and the
 * cast shadow falls away from the light, outside it.
 */
export function kropla(x: number, y: number, r: number, kat: number) {
  const a = (kat * Math.PI) / 180;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  return {
    blask: { x: z(x + dx * r * 0.45), y: z(y + dy * r * 0.45), r: z(r * 0.2) },
    swiatloOdbite: { x: z(x - dx * r * 0.5), y: z(y - dy * r * 0.5), r: z(r * 0.42) },
    /** The crescent is the drop minus this disc, shifted towards the light. */
    sierp: { x: z(x + dx * r * 0.28), y: z(y + dy * r * 0.28), r: z(r * 0.9) },
    cien: { x: z(x - dx * r * 0.55), y: z(y - dy * r * 0.35 + r * 0.2), rx: z(r * 1.05), ry: z(r * 0.8) },
  };
}

export type Wlosek = { x0: number; y0: number; x1: number; y1: number };

/**
 * Hairs along a polyline edge: `gestosc` hairs per 100 units, each about
 * `dlugosc` long, leaning `nachylenie` degrees from the outward normal,
 * with a little random spread so they don't look combed.
 */
export function wloski(krawedz: [number, number][], gestosc: number, dlugosc: number, nachylenie = 30, ziarno = 3): Wlosek[] {
  const los = losowanie(ziarno);
  const wynik: Wlosek[] = [];
  for (let i = 0; i < krawedz.length - 1; i++) {
    const [ax, ay] = krawedz[i];
    const [bx, by] = krawedz[i + 1];
    const dl = Math.hypot(bx - ax, by - ay);
    const ile = Math.max(0, Math.round((dl * gestosc) / 100));
    const nx = (by - ay) / dl;
    const ny = -(bx - ax) / dl;
    for (let k = 0; k < ile; k++) {
      const t = (k + los()) / ile;
      const x0 = ax + (bx - ax) * t;
      const y0 = ay + (by - ay) * t;
      const kat = ((nachylenie + (los() - 0.5) * 24) * Math.PI) / 180;
      // rotate the normal towards the direction of the edge
      const ux = nx * Math.cos(kat) + ((bx - ax) / dl) * Math.sin(kat);
      const uy = ny * Math.cos(kat) + ((by - ay) / dl) * Math.sin(kat);
      const d = dlugosc * (0.7 + los() * 0.6);
      wynik.push({ x0: z(x0), y0: z(y0), x1: z(x0 + ux * d), y1: z(y0 + uy * d) });
    }
  }
  return wynik;
}

/**
 * Veins of an elliptic leaf from (x, y) at the base up to length `dl`, half
 * width `szer`: order 1 is the midrib, order 2 the side veins, order 3 the
 * small veins that join neighbouring side veins into a net.
 */
export function nerwyRzedu(x: number, y: number, dl: number, szer: number, rzad: 1 | 2 | 3, pary = 7) {
  const glowny = `M${x},${y} Q${z(x + 6)},${z(y - dl * 0.5)} ${x},${z(y - dl)}`;
  const boczne: string[] = [];
  const drobne: string[] = [];
  const brzeg = (t: number) => szer * Math.sin(Math.PI * t) ** 0.8 * 0.88;
  const punkty: { k: number; t: number; xe: number; ye: number }[] = [];
  for (let i = 1; i <= pary; i++) {
    const t = i / (pary + 1);
    const y0 = y - dl * t;
    for (const k of [1, -1]) {
      const w = brzeg(Math.min(0.98, t + 0.08));
      const xe = x + k * w;
      const ye = y0 - dl * 0.09;
      boczne.push(`M${x},${z(y0)} Q${z(x + k * w * 0.5)},${z(y0 - dl * 0.02)} ${z(xe)},${z(ye)}`);
      punkty.push({ k, t, xe, ye });
    }
  }
  if (rzad >= 3) {
    for (let i = 0; i < punkty.length - 2; i++) {
      const a = punkty[i];
      const b = punkty[i + 2];
      if (a.k !== b.k) continue;
      for (const f of [0.45, 0.75]) {
        const ya = y - dl * a.t - dl * 0.04 * f;
        const yb = y - dl * b.t - dl * 0.04 * f;
        const xa = x + a.k * (Math.abs(a.xe - x) * f);
        const xb = x + b.k * (Math.abs(b.xe - x) * f * 0.92);
        drobne.push(`M${z(xa)},${z(ya)} Q${z((xa + xb) / 2 + a.k * 4)},${z((ya + yb) / 2)} ${z(xb)},${z(yb)}`);
      }
    }
  }
  return { glowny, boczne: rzad >= 2 ? boczne.join(' ') : '', drobne: drobne.join(' ') };
}
