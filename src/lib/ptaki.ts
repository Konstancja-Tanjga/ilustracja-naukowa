/**
 * Helpers for module B4 (birds): a bird built from ovals with each species'
 * proportions, the feathers of a wing folding and spreading, and the outline
 * of a single feather. Output is rounded so server and browser agree.
 */

const z = (v: number) => Math.round(v * 10) / 10;
const rad = (st: number) => (st * Math.PI) / 180;

/** Proportions of a species, all as fractions of the body oval's length. */
export type Gatunek = {
  nazwa: string;
  lacina: string;
  /** head diameter */
  glowa: number;
  /** tail length */
  ogon: number;
  /** how far down the tail the folded wing tip reaches: 1 = the tail tip, more = past it */
  skrzydlo: number;
  /** visible leg length when perched */
  nogi: number;
  /** beak length */
  dziob: number;
  /** a flat facial disc, as owls have */
  szlara?: boolean;
};

export const GATUNKI = {
  pustulka: { nazwa: 'pustułka', lacina: 'Falco tinnunculus', glowa: 0.42, ogon: 0.9, skrzydlo: 0.7, nogi: 0.3, dziob: 0.12 },
  sokol: { nazwa: 'sokół wędrowny', lacina: 'Falco peregrinus', glowa: 0.4, ogon: 0.6, skrzydlo: 1, nogi: 0.28, dziob: 0.13 },
  myszolow: { nazwa: 'myszołów', lacina: 'Buteo buteo', glowa: 0.42, ogon: 0.62, skrzydlo: 0.92, nogi: 0.3, dziob: 0.14 },
  plomykowka: { nazwa: 'płomykówka', lacina: 'Tyto alba', glowa: 0.62, ogon: 0.36, skrzydlo: 1.15, nogi: 0.48, dziob: 0.08, szlara: true },
} satisfies Record<string, Gatunek>;

export type Owal = { cx: number; cy: number; rx: number; ry: number; kat: number };
type Punkt = { x: number; y: number };

/**
 * The construction of a perched or flying bird: body oval centred on (x, y)
 * with length `L`, its axis tilted `postawa` degrees up from horizontal
 * (0 = flying level, 60–70 = a falcon on a perch), head to the right.
 */
export function uklad(g: Gatunek, x: number, y: number, L: number, postawa: number) {
  const u = { x: Math.cos(rad(postawa)), y: -Math.sin(rad(postawa)) };
  // perpendicular on the back side of the bird
  const n = { x: -u.y, y: u.x };
  const p = (o: Punkt, k: Punkt, d: number): Punkt => ({ x: o.x + k.x * d, y: o.y + k.y * d });
  const c = { x, y };
  const przod = p(c, u, L / 2);
  const tyl = p(c, u, -L * 0.44);
  const r = (g.glowa * L) / 2;
  const glowa = { cx: z(przod.x + r * 0.15), cy: z(przod.y - r * 0.55), r: z(r) };
  const ogonKoniec = p(tyl, u, -g.ogon * L);
  const ogon = [p(tyl, n, -L * 0.11), p(ogonKoniec, n, -L * 0.08), p(ogonKoniec, n, L * 0.08), p(tyl, n, L * 0.11)].map((q) => ({ x: z(q.x), y: z(q.y) }));
  const bark = p(p(c, u, L * 0.22), n, -L * 0.18);
  const czubek = p(p(tyl, u, -g.skrzydlo * g.ogon * L), n, -L * 0.04);
  const kierunek = glowa.cx >= x ? 1 : -1;
  const dziob = { x: z(glowa.cx + kierunek * (r + g.dziob * L * 0.6)), y: z(glowa.cy + r * 0.25) };
  const stopy = postawa > 25 ? p(c, { x: 0, y: 1 }, L * 0.3 + g.nogi * L) : null;
  return {
    tulow: { cx: z(x), cy: z(y), rx: z(L / 2), ry: z(L * 0.3), kat: -postawa } as Owal,
    glowa,
    ogon,
    ogonKoniec: { x: z(ogonKoniec.x), y: z(ogonKoniec.y) },
    skrzydlo: { bark: { x: z(bark.x), y: z(bark.y) }, czubek: { x: z(czubek.x), y: z(czubek.y) } },
    dziob,
    stopy: stopy && { x: z(stopy.x), y: z(stopy.y) },
  };
}

export type Pioro = { x: number; y: number; kat: number; dl: number; szer: number; grupa: 'lotki1' | 'lotki2' | 'pokrywy' };

/**
 * An open or folding wing from the shoulder at (x, y), spreading to the right.
 * `otwarcie` 0 is folded, 1 is fully spread: ten primaries fan from the hand,
 * the secondaries line the forearm, coverts lie over both. Angles are in
 * degrees, 0 = pointing right, 90 = pointing down.
 */
export function skrzydlo(x: number, y: number, dl: number, otwarcie: number): Pioro[] {
  const o = Math.max(0, Math.min(1, otwarcie));
  const lokiec = { x: x + dl * (0.12 + 0.12 * o), y: y + dl * (0.08 - 0.06 * o) };
  const nadgarstek = { x: x + dl * (0.22 + 0.24 * o), y: y + dl * (0.02 - 0.04 * o) };
  const piora: Pioro[] = [];
  // primaries: the outermost is the longest and, spread, points along the leading edge
  for (let i = 0; i < 10; i++) {
    const t = i / 9;
    const kat = 5 + 95 * (1 - o) + t * (12 + 58 * o);
    piora.push({
      x: z(nadgarstek.x + dl * 0.16 * (1 - t) * (0.4 + 0.6 * o)), y: z(nadgarstek.y + dl * 0.01 * t),
      kat: z(kat), dl: z(dl * (0.52 - 0.14 * t)), szer: z(dl * 0.075), grupa: 'lotki1',
    });
  }
  // secondaries: along the forearm, pointing back
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    piora.push({
      x: z(nadgarstek.x + (lokiec.x - nadgarstek.x) * t), y: z(nadgarstek.y + (lokiec.y - nadgarstek.y) * t),
      kat: z(78 + 22 * (1 - o) + t * 14), dl: z(dl * 0.36), szer: z(dl * 0.085), grupa: 'lotki2',
    });
  }
  // coverts: two shorter rows lying over the bases of the flight feathers
  for (const [rzad, dlug, ile] of [
    [0.05, 0.17, 14],
    [0.0, 0.1, 12],
  ] as const) {
    for (let i = 0; i < ile; i++) {
      const t = i / (ile - 1);
      const od = { x: nadgarstek.x + dl * 0.1 * o, y: nadgarstek.y + dl * rzad };
      const do_ = { x: x + dl * 0.02, y: y + dl * rzad };
      // the leading edge arches over the forearm; coverts are longest mid-wing
      const luk = Math.sin(Math.PI * t);
      piora.push({
        x: z(od.x + (do_.x - od.x) * t), y: z(od.y + (do_.y - od.y) * t - dl * 0.06 * luk),
        kat: z(62 + 25 * (1 - o) + t * 34), dl: z(dl * dlug * (0.7 + 0.45 * luk)), szer: z(dl * 0.07), grupa: 'pokrywy',
      });
    }
  }
  return piora;
}

/**
 * The outline of one feather from its base at (x, y) along `kat` degrees:
 * the narrow outer vane and the wider inner vane (`asym` 0 = even, as in a
 * covert; 0.5 = a flight feather), the shaft and the downy base.
 */
export function pioro(x: number, y: number, kat: number, dl: number, szer: number, asym = 0) {
  const a = rad(kat);
  const p = (wzdluz: number, wpoprzek: number) => `${z(x + Math.cos(a) * wzdluz - Math.sin(a) * wpoprzek)},${z(y + Math.sin(a) * wzdluz + Math.cos(a) * wpoprzek)}`;
  const zew = (szer / 2) * (1 - asym);
  const wew = (szer / 2) * (1 + asym * 0.6);
  return {
    d: `M${p(dl * 0.08, 0)} C${p(dl * 0.3, -zew)} ${p(dl * 0.8, -zew)} ${p(dl, 0)} C${p(dl * 0.85, wew)} ${p(dl * 0.3, wew)} ${p(dl * 0.08, 0)}Z`,
    stosina: `M${p(0, 0)} L${p(dl * 0.98, 0)}`,
  };
}
