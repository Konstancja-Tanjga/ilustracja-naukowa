/**
 * Flower morphology helpers for module B1: floral formulas, floral
 * diagrams and a simple 3D flower seen from a chosen angle. Output is
 * rounded so the server and the browser draw the same thing.
 */

const z = (v: number) => Math.round(v * 10) / 10;

/** One whorl of a flower: how many members, and whether they are fused. */
export type Okolek = { ile: number; zrosle?: boolean };

export type Kwiat = {
  nazwa: string;
  lacina: string;
  /** perigon (tepals all alike) or calyx + corolla */
  okwiat?: Okolek[];
  kielich?: Okolek;
  korona?: Okolek;
  preciki: Okolek[];
  slupek: Okolek & { zalazniaGorna: boolean };
};

const czlon = (litera: string, o: Okolek[]) => {
  const liczby = o.map((x) => (x.ile > 12 ? '∞' : String(x.ile))).join('+');
  return o.some((x) => x.zrosle) ? `${litera}(${liczby})` : `${litera}${liczby}`;
};

/**
 * The floral formula, Polish style: P perigon, K calyx, C corolla, A
 * stamens, G pistil. Brackets mean fused members. A superior ovary is
 * marked with a bar under G, written here as G̲ (G with a combining low line).
 */
export function wzorKwiatowy(k: Kwiat) {
  const czesci: string[] = [];
  if (k.okwiat) czesci.push(czlon('P', k.okwiat));
  if (k.kielich) czesci.push(czlon('K', [k.kielich]));
  if (k.korona) czesci.push(czlon('C', [k.korona]));
  czesci.push(czlon('A', k.preciki));
  czesci.push(czlon(k.slupek.zalazniaGorna ? 'G\u0332' : 'Ḡ', [k.slupek]));
  return czesci.join(' ');
}

export const KWIATY: Record<'tulipan' | 'kapusta' | 'jablon', Kwiat> = {
  tulipan: { nazwa: 'tulipan', lacina: 'Tulipa', okwiat: [{ ile: 3 }, { ile: 3 }], preciki: [{ ile: 3 }, { ile: 3 }], slupek: { ile: 3, zrosle: true, zalazniaGorna: true } },
  kapusta: { nazwa: 'kapusta', lacina: 'Brassica', kielich: { ile: 4 }, korona: { ile: 4 }, preciki: [{ ile: 2 }, { ile: 4 }], slupek: { ile: 2, zrosle: true, zalazniaGorna: true } },
  jablon: { nazwa: 'jabłoń', lacina: 'Malus', kielich: { ile: 5, zrosle: true }, korona: { ile: 5 }, preciki: [{ ile: 20 }], slupek: { ile: 5, zrosle: true, zalazniaGorna: false } },
};

export type Element = { x: number; y: number; kat: number; okolek: number; rodzaj: 'okwiat' | 'kielich' | 'korona' | 'precik' | 'slupek' };

/**
 * Positions of every member on a floral diagram: whorls are rings from the
 * outside in, and each whorl is turned by half a step against the one
 * outside it (members alternate), as on a real flower.
 */
export function diagramKwiatowy(k: Kwiat, cx: number, cy: number, r: number): Element[] {
  const okolki: { o: Okolek; rodzaj: Element['rodzaj'] }[] = [];
  for (const o of k.okwiat ?? []) okolki.push({ o, rodzaj: 'okwiat' });
  if (k.kielich) okolki.push({ o: k.kielich, rodzaj: 'kielich' });
  if (k.korona) okolki.push({ o: k.korona, rodzaj: 'korona' });
  for (const o of k.preciki) okolki.push({ o: { ile: Math.min(o.ile, 20) }, rodzaj: 'precik' });
  const wynik: Element[] = [];
  const n = okolki.length;
  okolki.forEach(({ o, rodzaj }, i) => {
    const promien = r * (1 - (i / (n + 1)) * 0.85);
    const krok = 360 / o.ile;
    const przesuniecie = i % 2 === 0 ? -90 : -90 + krok / 2;
    for (let j = 0; j < o.ile; j++) {
      const kat = przesuniecie + j * krok;
      const a = (kat * Math.PI) / 180;
      wynik.push({ x: z(cx + Math.cos(a) * promien), y: z(cy + Math.sin(a) * promien), kat: z(kat), okolek: i, rodzaj });
    }
  });
  const krokS = 360 / k.slupek.ile;
  for (let j = 0; j < k.slupek.ile; j++) {
    const kat = -90 + j * krokS;
    const a = (kat * Math.PI) / 180;
    wynik.push({ x: z(cx + Math.cos(a) * r * 0.1), y: z(cy + Math.sin(a) * r * 0.1), kat: z(kat), okolek: n, rodzaj: 'slupek' });
  }
  return wynik;
}

/**
 * A cup-shaped flower of `ile` tepals, `wys` tall, seen from `pochylenie`
 * degrees (0 = from the side, 90 = from above). Each tepal is a curved
 * blade around the vertical axis; returns its outline projected to 2D and
 * a depth, so the drawing can paint the back tepals first.
 */
/** Projects a point of the flower (y up the axis, z towards the viewer) after tilting it by `pochylenie` degrees. */
export function rzut(cx: number, cy: number, pochylenie: number, x: number, y: number, zz: number) {
  const t = (pochylenie * Math.PI) / 180;
  const yy = y * Math.cos(t) - zz * Math.sin(t);
  const glebia = y * Math.sin(t) + zz * Math.cos(t);
  return { x: z(cx + x), y: z(cy - yy), glebia: z(glebia) };
}

/**
 * A cup-shaped flower of `ile` tepals in two alternating whorls, tilted
 * towards the viewer (0 = side view, 90 = top view) and turned by `obrot`.
 * Each tepal is an outline plus its midrib, sorted back to front; `wnetrze`
 * marks the tepals whose inner face we see.
 */
export function kwiat3d(cx: number, cy: number, wys: number, szer: number, ile: number, pochylenie: number, obrot = 0) {
  const listki = [];
  for (let i = 0; i < ile; i++) {
    const zewn = i % 2 === 0;
    const a = ((obrot + (i * 360) / ile) * Math.PI) / 180;
    const h = wys * (zewn ? 1 : 0.94);
    // radius of the cup at height v, and half the angle a tepal spans there
    const promien = (v: number) => (szer / 2) * (0.12 + 0.88 * Math.sin((Math.PI / 2) * v) ** 0.8) * (1 - 0.12 * v ** 3) * (zewn ? 1 : 0.92);
    const pol = (v: number) => (Math.PI / ile) * (zewn ? 1.25 : 1.1) * Math.sin(Math.PI * Math.min(v, 0.97)) ** 0.55;
    const punkt = (v: number, kat: number) => {
      const r = promien(v);
      return rzut(cx, cy, pochylenie, Math.sin(kat) * r, h * v, Math.cos(kat) * r);
    };
    const pkt = [];
    for (let s = 0; s <= 10; s++) pkt.push(punkt(s / 10, a - pol(s / 10)));
    for (let s = 10; s >= 0; s--) pkt.push(punkt(s / 10, a + pol(s / 10)));
    const nerw = [0.08, 0.4, 0.75, 0.97].map((v) => punkt(v, a));
    const srodek = punkt(0.6, a);
    // the tepal faces outwards along (sin a, cos a); after the tilt its z decides the face we see
    const normalna = Math.cos(a) * Math.cos((pochylenie * Math.PI) / 180);
    listki.push({
      d: 'M' + pkt.map((p) => `${p.x},${p.y}`).join(' L') + 'Z',
      nerw: 'M' + nerw.map((p) => `${p.x},${p.y}`).join(' L'),
      glebia: srodek.glebia,
      wnetrze: normalna < 0,
      zewn,
      i,
    });
  }
  return listki.sort((a, b) => a.glebia - b.glebia);
}
