import { losowanie } from './tusz.ts';

/**
 * Geometry for module B6 (fungi): a gilled mushroom seen from the side as it
 * grows from an egg-like button into an open cap, the underside of three
 * kinds of cap (gills, pores, spines) and a spore print. Pure, so it is tested.
 */

const z = (v: number) => Math.round(v * 10) / 10;
type Pkt = { x: number; y: number };

/** Kinds of fruiting body; proportions are relative to the cap's open radius. */
export type Gatunek = {
  nazwa: string;
  lacina: string;
  /** cap height / radius when open */
  kapelusz: number;
  /** stem length and half-width */
  trzon: number;
  grubosc: number;
  pierscien: boolean;
  bulwa: boolean;
  /** what lines the underside */
  spod: 'blaszki' | 'rurki' | 'kolce';
  /** spore print colour */
  wysyp: string;
  barwa: string;
};

export const GRZYBY: Record<'muchomor' | 'borowik' | 'pieczarka' | 'kolczak', Gatunek> = {
  muchomor: { nazwa: 'muchomor czerwony', lacina: 'Amanita muscaria', kapelusz: 0.48, trzon: 1.35, grubosc: 0.16, pierscien: true, bulwa: true, spod: 'blaszki', wysyp: '#f4f0e6', barwa: '#c8321f' },
  borowik: { nazwa: 'borowik szlachetny', lacina: 'Boletus edulis', kapelusz: 0.5, trzon: 0.95, grubosc: 0.3, pierscien: false, bulwa: true, spod: 'rurki', wysyp: '#6b5a2a', barwa: '#8a5a2e' },
  pieczarka: { nazwa: 'pieczarka polna', lacina: 'Agaricus campestris', kapelusz: 0.4, trzon: 0.8, grubosc: 0.17, pierscien: true, bulwa: false, spod: 'blaszki', wysyp: '#3b2a22', barwa: '#efe6d6' },
  kolczak: { nazwa: 'kolczak obłączasty', lacina: 'Hydnum repandum', kapelusz: 0.35, trzon: 0.7, grubosc: 0.2, pierscien: false, bulwa: false, spod: 'kolce', wysyp: '#f1e6cf', barwa: '#e0b47a' },
};

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * A mushroom from the side standing on the ground at (x, ziemia), open cap
 * radius `R`. `wiek` 0 is the button still wrapped in its veil, 1 is fully
 * open. Returns paths for the cap's top, the gill zone under it, the stem,
 * the ring and the bulb, and the cap's rim level.
 */
export function owocnik(g: Gatunek, x: number, ziemia: number, R: number, wiek = 1) {
  const t = clamp(wiek);
  // the stem stretches most, the cap opens from a dome to a low convex lid
  const dl = R * g.trzon * lerp(0.25, 1, t);
  const w = R * g.grubosc;
  const W = R * lerp(0.55, 1, t);
  const H = R * lerp(0.75, g.kapelusz, t);
  const brzeg = ziemia - dl; // the rim's level
  const podwiniecie = lerp(0.32, 0.04, t) * H; // a young rim curls in toward the stem
  const L = { x: x - W, y: brzeg + podwiniecie };
  const P = { x: x + W, y: brzeg + podwiniecie };
  const szczyt = ziemia - dl - H;
  // tubes make a thick spongy layer; gills a thinner one
  const g1 = g.spod === 'rurki' ? 0.34 : 0.2;
  const g2 = g1 * 0.62;
  const p = (q: Pkt) => `${z(q.x)},${z(q.y)}`;
  const gora =
    `M${p(L)} C${p({ x: x - W * 1.08, y: brzeg - H * 0.55 })} ${p({ x: x - W * 0.6, y: szczyt })} ${p({ x, y: szczyt })} ` +
    `C${p({ x: x + W * 0.6, y: szczyt })} ${p({ x: x + W * 1.08, y: brzeg - H * 0.55 })} ${p(P)} ` +
    `Q${p({ x: x + W * 0.5, y: brzeg + H * g1 })} ${p({ x: x + w, y: brzeg + H * g2 })} L${p({ x: x - w, y: brzeg + H * g2 })} ` +
    `Q${p({ x: x - W * 0.5, y: brzeg + H * g1 })} ${p(L)}Z`;
  // the gill zone: the band between the rim and the top of the stem, seen edge-on
  const spod = `M${p(L)} Q${p({ x: x - W * 0.5, y: brzeg + H * g1 })} ${p({ x: x - w, y: brzeg + H * g2 })} L${p({ x: x + w, y: brzeg + H * g2 })} Q${p({ x: x + W * 0.5, y: brzeg + H * g1 })} ${p(P)} Q${p({ x, y: brzeg - H * 0.02 })} ${p(L)}Z`;
  const gTrzon = brzeg + H * (g2 - 0.02);
  const b = g.bulwa ? w * 1.7 : w * 1.1;
  const trzon =
    `M${p({ x: x - w, y: gTrzon })} C${p({ x: x - w * 1.05, y: lerp(gTrzon, ziemia, 0.5) })} ${p({ x: x - b, y: ziemia - b * 1.6 })} ${p({ x: x - b, y: ziemia - b * 0.6 })} ` +
    `Q${p({ x: x - b, y: ziemia })} ${p({ x, y: ziemia })} Q${p({ x: x + b, y: ziemia })} ${p({ x: x + b, y: ziemia - b * 0.6 })} ` +
    `C${p({ x: x + b, y: ziemia - b * 1.6 })} ${p({ x: x + w * 1.05, y: lerp(gTrzon, ziemia, 0.5) })} ${p({ x: x + w, y: gTrzon })}Z`;
  // the ring is what is left of the partial veil that covered the gills
  const yp = lerp(gTrzon, ziemia, 0.22);
  const pierscien = g.pierscien && t > 0.45 ? `M${p({ x: x - w * 1.02, y: yp - 2 })} Q${p({ x: x - w * 1.9, y: yp + w * 0.6 })} ${p({ x: x - w * 1.5, y: yp + w * 1.1 })} Q${p({ x, y: yp + w * 1.35 })} ${p({ x: x + w * 1.5, y: yp + w * 1.1 })} Q${p({ x: x + w * 1.9, y: yp + w * 0.6 })} ${p({ x: x + w * 1.02, y: yp - 2 })}Z` : '';
  return { gora, spod, trzon, pierscien, brzeg: z(brzeg), szczyt: z(szczyt), W: z(W), H: z(H), w: z(w), bulwa: z(b), gTrzon: z(gTrzon), g1, g2 };
}

/**
 * The cap's top at `u` (-1 left rim … 1 right rim), matching the curve of
 * `owocnik` closely enough to set warts on it.
 */
export function wierzch(szczyt: number, brzeg: number, W: number, u: number) {
  const H = brzeg - szczyt;
  return szczyt + H * (1 - Math.pow(Math.max(0, 1 - u * u), 0.55));
}

/**
 * Warts on a fly agaric's cap: scraps of the universal veil. Seeded, smaller
 * and flatter toward the rim where the cap turns away.
 */
export function luski(x: number, szczyt: number, brzeg: number, W: number, ile: number, ziarno = 7) {
  const los = losowanie(ziarno);
  const out: { cx: number; cy: number; rx: number; ry: number }[] = [];
  for (let i = 0; i < ile * 4 && out.length < ile; i++) {
    const u = los() * 1.8 - 0.9;
    const glebia = los() * 0.75; // 0 = on the outline, more = toward the viewer
    const y = wierzch(szczyt, brzeg, W, u) + (brzeg - szczyt) * glebia * 0.75;
    if (y > brzeg - 2) continue;
    const skrot = Math.sqrt(1 - u * u);
    const rx = W * 0.075 * (0.6 + 0.6 * los()) * skrot + 1;
    const c = { cx: z(x + u * W * (1 - glebia * 0.12)), cy: z(y), rx: z(rx), ry: z(rx * (0.45 + 0.4 * glebia)) };
    if (out.some((o) => Math.hypot(o.cx - c.cx, o.cy - c.cy) < (o.rx + c.rx) * 0.95)) continue;
    out.push(c);
  }
  return out;
}

/**
 * Gills seen from below, from the stem (radius `r0`) to the rim (`R`): full
 * gills with shorter ones between them in a 1, ¼, ½, ¼ rhythm.
 */
export function blaszki(cx: number, cy: number, r0: number, R: number, pelne: number) {
  const out: { d: string; dlugosc: number }[] = [];
  const rytm = [1, 0.25, 0.5, 0.25];
  const ile = pelne * rytm.length;
  for (let i = 0; i < ile; i++) {
    const a = (i / ile) * Math.PI * 2;
    const k = rytm[i % rytm.length];
    const od = R - (R - r0) * k;
    out.push({ d: `M${z(cx + Math.cos(a) * od)},${z(cy + Math.sin(a) * od)} L${z(cx + Math.cos(a) * R)},${z(cy + Math.sin(a) * R)}`, dlugosc: k });
  }
  return out;
}

/** Pores of a bolete from below: a jittered hexagonal grid in the ring between stem and rim. */
export function pory(cx: number, cy: number, r0: number, R: number, odstep: number, ziarno = 3) {
  const los = losowanie(ziarno);
  const out: { cx: number; cy: number; r: number }[] = [];
  const h = odstep * Math.sqrt(3) * 0.5;
  for (let j = -Math.ceil(R / h); j <= Math.ceil(R / h); j++) {
    for (let i = -Math.ceil(R / odstep) - 1; i <= Math.ceil(R / odstep) + 1; i++) {
      const x = cx + (i + (j % 2 ? 0.5 : 0)) * odstep + (los() - 0.5) * odstep * 0.25;
      const y = cy + j * h + (los() - 0.5) * odstep * 0.25;
      const d = Math.hypot(x - cx, y - cy);
      if (d < r0 + odstep * 0.4 || d > R - odstep * 0.5) continue;
      out.push({ cx: z(x), cy: z(y), r: z(odstep * (0.26 + 0.1 * los())) });
    }
  }
  return out;
}

/**
 * A spore print after `godziny` hours under a cap with `pelne` full gills:
 * radial streaks that darken and lengthen with time. Each streak carries the
 * opacity it has reached.
 */
export function wysyp(cx: number, cy: number, r0: number, R: number, pelne: number, godziny: number) {
  const t = clamp(godziny / 8);
  return blaszki(cx, cy, r0, R, pelne).map((b) => ({ d: b.d, krycie: z(t * (0.35 + 0.65 * b.dlugosc) * 100) / 100 }));
}
