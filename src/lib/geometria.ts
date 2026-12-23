/**
 * Leaf geometry for the course's drawings: pure functions that return SVG
 * path data. Coordinates are SVG units with y growing downwards.
 */

export type Punkt = [number, number];

/** A leaf blade standing on its base: base at (x, y), apex `dl` above, widest at `poz` (0 base … 1 apex). */
export function blaszka(x: number, y: number, dl: number, szer: number, poz: number, asym = 0) {
  const yw = y - dl * poz;
  const ya = y - dl;
  const strona = (k: 1 | -1, w: number) => {
    const p1: Punkt = [x + k * w * 0.62, y - (y - yw) * 0.08];
    const p2: Punkt = [x + k * w, yw + (y - yw) * 0.5];
    const p3: Punkt = [x + k * w, yw - (yw - ya) * 0.45];
    const p4: Punkt = [x + k * w * 0.32, ya + (yw - ya) * 0.12];
    return { p1, p2, sz: [x + k * w, yw] as Punkt, p3, p4 };
  };
  const p = strona(1, szer * (1 + asym));
  const l = strona(-1, szer * (1 - asym));
  return [
    `M${x},${y}`,
    `C${p.p1} ${p.p2} ${p.sz}`,
    `C${p.p3} ${p.p4} ${x},${ya}`,
    `C${l.p4} ${l.p3} ${l.sz}`,
    `C${l.p2} ${l.p1} ${x},${y}Z`,
  ].join(' ');
}

/** Side veins of a blade made by `blaszka`, as one path. */
export function nerwy(x: number, y: number, dl: number, szer: number, poz: number, ile = 5, wygiecie = 0) {
  const d: string[] = [];
  for (let i = 1; i <= ile; i++) {
    const t = i / (ile + 1);
    const y0 = y - dl * t * 0.92;
    const zasieg = szer * Math.sin(Math.PI * Math.min(1, t / (poz * 2 > 1 ? 1 : 1)) ** 0.8) * (1 - Math.abs(t - poz) * 0.9) * 0.78;
    const x0 = x + wygiecie * Math.sin(Math.PI * t);
    for (const k of [1, -1]) {
      d.push(`M${x0},${y0} Q${x0 + k * zasieg * 0.55},${y0 - dl * 0.03} ${x0 + k * zasieg},${y0 - dl * 0.1}`);
    }
  }
  return d.join(' ');
}

/** A blade with a toothed margin, made by sampling the smooth outline. */
export function zabkowany(x: number, y: number, dl: number, szer: number, poz: number, asym: number, zeby = 15) {
  const pol = (k: 1 | -1) => {
    const w = szer * (1 + k * asym);
    const pkt: Punkt[] = [];
    const n = zeby * 2;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const yy = y - dl * t;
      const f = t < poz ? Math.sin((Math.PI / 2) * (t / poz)) ** 0.7 : Math.cos((Math.PI / 2) * ((t - poz) / (1 - poz))) ** 0.9;
      const zab = i % 2 === 1 && t > 0.08 && t < 0.95 ? 1.08 : 1;
      pkt.push([x + k * w * f * zab, i % 2 === 1 ? yy + 3 : yy]);
    }
    return pkt;
  };
  const p = pol(1);
  const l = pol(-1).reverse();
  return `M${x},${y} ` + [...p, ...l].map(([a, b]) => `L${a.toFixed(1)},${b.toFixed(1)}`).join(' ') + 'Z';
}

/** One side of a `blaszka` outline, as an open path from base to apex. */
export function polowa(x: number, y: number, dl: number, w: number, poz: number, k: 1 | -1) {
  const yw = y - dl * poz;
  const ya = y - dl;
  return `M${x},${y} C${x + k * w * 0.62},${y - (y - yw) * 0.08} ${x + k * w},${yw + (y - yw) * 0.5} ${x + k * w},${yw} C${x + k * w},${yw - (yw - ya) * 0.45} ${x + k * w * 0.32},${ya + (yw - ya) * 0.12} ${x},${ya}`;
}


/**
 * An oak-like lobed blade: the smooth envelope around the whole leaf, the
 * lobed outline, and the gaps between them (the negative spaces), one per side.
 */
export function dab(x: number, y: number, dl: number, szer: number, klapy = 4) {
  const n = 120;
  const obw: Punkt[][] = [[], []];
  const obr: Punkt[][] = [[], []];
  [1, -1].forEach((k, s) => {
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const yy = y - dl * t;
      const e = szer * Math.sin(Math.PI * t ** 0.85) ** 0.8;
      const fala = 0.5 - 0.5 * Math.cos(2 * Math.PI * (klapy * t + (k === 1 ? 0.1 : 0.35)));
      const m = t < 0.08 || t > 0.93 ? 1 : 1 - 0.5 * fala ** 1.6;
      obw[s].push([x + k * e, yy]);
      obr[s].push([x + k * e * m, yy]);
    }
  });
  const linia = (p: Punkt[]) => p.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' L');
  const obrys = `M${linia(obr[0])} L${linia([...obr[1]].reverse())}Z`;
  const obwiednia = `M${linia(obw[0])} L${linia([...obw[1]].reverse())}Z`;
  const luki = [0, 1].map((s) => `M${linia(obw[s])} L${linia([...obr[s]].reverse())}Z`);
  return { obrys, obwiednia, luki };
}

export type Listek = { cx: number; cy: number; rx: number; ry: number; kat: number };
export type Odcinek = { x0: number; y0: number; x1: number; y1: number; kat: number; dl: number; listki: Listek[] };

const zaokr = (v: number) => Math.round(v * 10) / 10;

/**
 * A once-pinnate fern frond standing on its base: a gently curved rachis,
 * pinnae alternating left and right (longest a third of the way up), and on
 * each pinna its pinnules as small ovals. Numbers are rounded so the server
 * and the browser print the same paths.
 */
export function paproc(x: number, y: number, dl: number, szer: number, pary = 9, wygiecie = 14) {
  const os = (t: number): Punkt => [x + wygiecie * Math.sin(Math.PI * t * 0.9), y - dl * t];
  const rachis = Array.from({ length: 21 }, (_, i) => os(i / 20));
  const odcinki: Odcinek[] = [];
  const ile = pary * 2;
  for (let i = 0; i < ile; i++) {
    const t = 0.12 + (0.8 * i) / ile;
    const strona = i % 2 === 0 ? 1 : -1;
    const [x0, y0] = os(t);
    // Longest a third of the way up, shorter towards the base and much shorter towards the tip.
    const ksztalt = t < 0.3 ? 0.72 + 0.28 * (t / 0.3) : Math.max(0.16, 1 - ((t - 0.3) / 0.72) ** 2);
    const dlug = szer * ksztalt;
    const kat = strona === 1 ? -32 : 212;
    const a = (kat * Math.PI) / 180;
    const x1 = x0 + Math.cos(a) * dlug;
    const y1 = y0 + Math.sin(a) * dlug;
    const listki: Listek[] = [];
    const n = Math.max(2, Math.round(dlug / 10));
    const krok = dlug / (n + 0.5);
    for (let j = 0; j < n; j++) {
      const s = (j + 0.5) / (n + 0.5);
      const px = x0 + (x1 - x0) * s;
      const py = y0 + (y1 - y0) * s;
      const rozmiar = krok * 0.62 * (1 - s * 0.45);
      for (const bok of [1, -1]) {
        const katL = kat + bok * 58;
        const b = (katL * Math.PI) / 180;
        listki.push({
          cx: zaokr(px + Math.cos(b) * rozmiar * 1.05),
          cy: zaokr(py + Math.sin(b) * rozmiar * 1.05),
          rx: zaokr(rozmiar * 1.15),
          ry: zaokr(rozmiar * 0.62),
          kat: zaokr(katL),
        });
      }
    }
    odcinki.push({ x0: zaokr(x0), y0: zaokr(y0), x1: zaokr(x1), y1: zaokr(y1), kat, dl: zaokr(dlug), listki });
  }
  const sciezkaOsi = 'M' + rachis.map(([a, b]) => `${zaokr(a)},${zaokr(b)}`).join(' L');
  return { sciezkaOsi, odcinki, punktOsi: os };
}

/**
 * A line of varying width along a path of points, like a dip pen pressed
 * harder in the middle: `szer(t)` gives the width at 0…1 along the line.
 */
export function liniaZmienna(pkt: Punkt[], szer: (t: number) => number) {
  const lewa: Punkt[] = [];
  const prawa: Punkt[] = [];
  pkt.forEach(([px, py], i) => {
    const [ax, ay] = pkt[Math.max(0, i - 1)];
    const [bx, by] = pkt[Math.min(pkt.length - 1, i + 1)];
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / d;
    const ny = (bx - ax) / d;
    const w = szer(i / (pkt.length - 1)) / 2;
    lewa.push([zaokr(px + nx * w), zaokr(py + ny * w)]);
    prawa.push([zaokr(px - nx * w), zaokr(py - ny * w)]);
  });
  return 'M' + [...lewa, ...prawa.reverse()].map(([a, b]) => `${a},${b}`).join(' L') + 'Z';
}
