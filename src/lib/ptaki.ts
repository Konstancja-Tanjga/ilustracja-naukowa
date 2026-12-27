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

export type Pioro = {
  x: number; y: number; kat: number; dl: number; szer: number;
  grupa: 'lotki1' | 'lotki2' | 'pokrywy';
  /** coverts only: the row they belong to */
  rzad?: 'wieksze' | 'srednie' | 'skrzydelko';
  /** outer primaries only: how deep the notch in the outer vane is (0–1) */
  wciecie?: number;
};

type Pkt = { x: number; y: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const krok = (q: Pkt, kat: number, d: number): Pkt => ({ x: q.x + Math.cos(rad(kat)) * d, y: q.y + Math.sin(rad(kat)) * d });

/**
 * The bones of a wing seen from above, shoulder at (x, y), spreading to the
 * right with the leading edge on top. `otwarcie` 0 is folded (a Z: arm back,
 * forearm forward, hand back), 1 is fully spread.
 */
export function szkieletSkrzydla(x: number, y: number, dl: number, otwarcie: number) {
  const o = Math.max(0, Math.min(1, otwarcie));
  const katy = { ramie: lerp(62, 22, o), przedramie: lerp(-48, -6, o), dlon: lerp(58, 4, o) };
  const bark = { x, y };
  const lokiec = krok(bark, katy.ramie, dl * 0.17);
  const nadgarstek = krok(lokiec, katy.przedramie, dl * 0.25);
  const dlon = krok(nadgarstek, katy.dlon, dl * 0.17);
  // the leading edge: the skin fold from the shoulder runs straight to the wrist
  const przod = (q: Pkt, kat: number, d: number) => krok(q, kat - 90, d);
  const krawedz = [przod(bark, katy.przedramie, dl * 0.03), przod(nadgarstek, katy.przedramie, dl * 0.035), przod(dlon, katy.dlon, dl * 0.025), dlon];
  return { o, katy, bark, lokiec, nadgarstek, dlon, krawedz: krawedz.map((q) => ({ x: z(q.x), y: z(q.y) })) };
}

/**
 * Every feather of the upper side of a wing (see `szkieletSkrzydla`), in
 * drawing order within each group. Ten primaries fan from the hand (the
 * outermost lies along the leading edge, the 8th and 9th are longest and the
 * outer ones are notched), twelve secondaries and three tertials line the
 * forearm and pull back toward the body, and over their bases lie the greater
 * coverts, the median coverts and the alula at the wrist. Angles are in
 * degrees, 0 = pointing right, 90 = pointing down (back).
 */
export function skrzydlo(x: number, y: number, dl: number, otwarcie: number): Pioro[] {
  const s = szkieletSkrzydla(x, y, dl, otwarcie);
  const { o, katy } = s;
  const piora: Pioro[] = [];
  const dlugoscLotki = [0.3, 0.32, 0.34, 0.37, 0.4, 0.43, 0.46, 0.49, 0.5, 0.46];
  const lotki1: Pioro[] = [];
  for (let i = 0; i < 10; i++) {
    const t = i / 9;
    const baza = krok(s.nadgarstek, katy.dlon, dl * 0.17 * (0.08 + 0.92 * t));
    const kat = katy.dlon + lerp(lerp(30, 84, o), lerp(4, 6, o), Math.pow(t, 0.8));
    lotki1.push({ x: z(baza.x), y: z(baza.y), kat: z(kat), dl: z(dl * dlugoscLotki[i]), szer: z(dl * (0.072 - 0.01 * t)), grupa: 'lotki1', wciecie: i >= 7 ? 0.45 : 0 });
  }
  // outermost under, innermost on top, as seen from above
  piora.push(...[...lotki1].reverse());
  const lotki2: Pioro[] = [];
  for (let i = 0; i < 15; i++) {
    const t = i / 14;
    // 12 secondaries along the forearm, then 3 tertials near the elbow
    const baza = i < 12 ? krok(s.nadgarstek, katy.przedramie + 180, dl * 0.25 * (0.04 + 0.92 * (i / 11))) : krok(s.lokiec, katy.ramie + 180, dl * 0.17 * (0.15 + 0.22 * (i - 12)));
    const kat = katy.przedramie + lerp(lerp(150, 96, o), lerp(160, 112, o), t);
    const dlug = i < 12 ? 0.34 - 0.03 * t : 0.3 - 0.035 * (i - 12);
    lotki2.push({ x: z(baza.x), y: z(baza.y), kat: z(kat), dl: z(dl * dlug), szer: z(dl * (i < 12 ? 0.07 : 0.066)), grupa: 'lotki2' });
  }
  piora.push(...lotki2);
  // greater coverts: one over the base of each flight feather, about half as long
  const nad = (p: Pioro, o: number, k: number, szer: number, rzad: Pioro['rzad']): Pioro => {
    const b = krok(p, p.kat, -dl * o);
    return { x: z(b.x), y: z(b.y), kat: p.kat, dl: z(p.dl * k), szer: z(p.szer * szer), grupa: 'pokrywy', rzad };
  };
  piora.push(...[...lotki1].reverse().map((p) => nad(p, 0.01, 0.42, 0.95, 'wieksze')));
  piora.push(...lotki2.map((p) => nad(p, 0.015, 0.42, 1.05, 'wieksze')));
  // median coverts: a shorter row in front, wider apart
  for (const p of lotki2.filter((_, i) => i % 2 === 0)) piora.push(nad(p, 0.05, 0.3, 1.3, 'srednie'));
  // alula: three small feathers on the thumb, along the leading edge
  for (let i = 0; i < 3; i++) {
    const b = krok(s.nadgarstek, katy.dlon - 90, dl * 0.02);
    piora.push({ x: z(b.x), y: z(b.y), kat: z(katy.dlon + 6 + i * 7), dl: z(dl * (0.13 - 0.025 * i)), szer: z(dl * 0.04), grupa: 'pokrywy', rzad: 'skrzydelko' });
  }
  return piora;
}

/**
 * The outline of one feather from its base at (x, y) along `kat` degrees:
 * the narrow outer vane and the wider inner vane (`asym` 0 = even, as in a
 * covert; 0.5 = a flight feather), the shaft and the downy base.
 */
export function pioro(x: number, y: number, kat: number, dl: number, szer: number, asym = 0, wciecie = 0) {
  const a = rad(kat);
  const p = (wzdluz: number, wpoprzek: number) => `${z(x + Math.cos(a) * wzdluz - Math.sin(a) * wpoprzek)},${z(y + Math.sin(a) * wzdluz + Math.cos(a) * wpoprzek)}`;
  const zew = (szer / 2) * (1 - asym);
  const wew = (szer / 2) * (1 + asym * 0.6);
  // the outer vane narrows past the notch; the tip is round, not pointed
  const k = 1 - wciecie;
  return {
    d:
      `M${p(dl * 0.06, 0)} C${p(dl * 0.2, -zew)} ${p(dl * 0.4, -zew)} ${p(dl * 0.5, -zew)} ` +
      `C${p(dl * 0.56, -zew)} ${p(dl * 0.58, -zew * k)} ${p(dl * 0.66, -zew * k)} ` +
      `L${p(dl * 0.9, -zew * k * 0.9)} Q${p(dl, -zew * k * 0.7)} ${p(dl, 0)} ` +
      `Q${p(dl, wew * 0.75)} ${p(dl * 0.86, wew * 0.95)} C${p(dl * 0.6, wew)} ${p(dl * 0.2, wew)} ${p(dl * 0.06, 0)}Z`,
    stosina: `M${p(0, 0)} L${p(dl * 0.98, 0)}`,
  };
}
