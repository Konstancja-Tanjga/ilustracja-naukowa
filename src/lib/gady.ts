/**
 * Geometry for module B7 (reptiles and amphibians), seen from above: a lizard
 * built on a curved spine, a sitting frog, and scales wrapped round a body
 * like a cylinder. Pure, so it is tested.
 */

const z = (v: number) => Math.round(v * 10) / 10;
export type Pkt = { x: number; y: number };

/** Half-width of the body along its length (s from 0 at the snout to 1 at the tip). */
type Profil = [number, number][];

export const PROFILE: Record<'jaszczurka' | 'zaba', Profil> = {
  // a lizard: narrow snout, head, slim neck, body, hips, a long tapering tail
  jaszczurka: [[0, 0.004], [0.03, 0.025], [0.08, 0.042], [0.12, 0.034], [0.17, 0.046], [0.27, 0.055], [0.36, 0.05], [0.42, 0.036], [0.6, 0.02], [0.85, 0.008], [1, 0.001]],
  // a frog: rounded snout, wide head, plump body, rounded rump
  zaba: [[0, 0.02], [0.04, 0.1], [0.12, 0.2], [0.2, 0.25], [0.3, 0.26], [0.55, 0.31], [0.8, 0.27], [0.93, 0.17], [1, 0.02]],
};

export function szerokosc(profil: Profil, s: number) {
  for (let i = 1; i < profil.length; i++) {
    const [s0, w0] = profil[i - 1];
    const [s1, w1] = profil[i];
    if (s <= s1) {
      const t = (s - s0) / (s1 - s0);
      // smoothstep between the stations so the outline has no corners
      const g = t * t * (3 - 2 * t);
      return w0 + (w1 - w0) * g;
    }
  }
  return profil[profil.length - 1][1];
}

/**
 * The spine from the snout at (x, y) running right for `L`, bent into an S by
 * `fala` (amplitude as a share of L); `faza` moves the wave as the animal walks.
 * The wave grows toward the tail, the head stays nearly still.
 */
export function kregoslup(x: number, y: number, L: number, fala = 0, faza = 0, n = 80) {
  const punkt = (s: number) => ({ x: x + s * L, y: y + L * fala * Math.sin(2 * Math.PI * s * 1.1 + faza) * (0.25 + 0.75 * s) });
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = i / n;
    const p = punkt(s);
    const a = punkt(Math.max(0, s - 0.005));
    const b = punkt(Math.min(1, s + 0.005));
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { s, x: p.x, y: p.y, tx: (b.x - a.x) / d, ty: (b.y - a.y) / d };
  });
}

type Kreg = ReturnType<typeof kregoslup>[number];
const bok = (k: Kreg, w: number): Pkt => ({ x: k.x - k.ty * w, y: k.y + k.tx * w });

/** The body outline round a spine: left side from snout to tip, right side back. */
export function obrys(kreg: Kreg[], profil: Profil, L: number) {
  const lewa = kreg.map((k) => bok(k, szerokosc(profil, k.s) * L));
  const prawa = kreg.map((k) => bok(k, -szerokosc(profil, k.s) * L)).reverse();
  return [...lewa, ...prawa].map((p) => ({ x: z(p.x), y: z(p.y) }));
}

const naSpine = (kreg: Kreg[], s: number) => kreg[Math.round(s * (kreg.length - 1))];

/**
 * A lizard from above. Legs swing in diagonal pairs with `faza`: front left
 * with hind right. Each leg is shoulder, elbow, wrist and five toes.
 */
export function jaszczurka(x: number, y: number, L: number, fala = 0.04, faza = 0) {
  const kreg = kregoslup(x, y, L, fala, faza);
  const profil = PROFILE.jaszczurka;
  const nogi: { strona: 1 | -1; przod: boolean; pkt: Pkt[]; palce: Pkt[][] }[] = [];
  for (const [s, przod] of [[0.18, true], [0.41, false]] as const) {
    const k = naSpine(kreg, s);
    for (const strona of [1, -1] as const) {
      const krok = Math.sin(faza + (przod ? 0 : Math.PI) + (strona === 1 ? 0 : Math.PI));
      const w = szerokosc(profil, s) * L;
      const bark = bok(k, strona * w * 0.8);
      // the upper limb sticks out sideways and swings fore and aft; the lower limb turns toward the ground ahead or behind
      const os = { x: -k.ty * strona, y: k.tx * strona };
      const wzdluz = { x: k.tx, y: k.ty };
      const lokiec = { x: bark.x + (os.x * 0.85 + wzdluz.x * (przod ? 0.25 : -0.3) + wzdluz.x * krok * 0.45) * L * 0.042, y: bark.y + (os.y * 0.85 + wzdluz.y * (przod ? 0.25 : -0.3) + wzdluz.y * krok * 0.45) * L * 0.042 };
      const dl2 = L * (przod ? 0.034 : 0.044);
      // the tangent points tailward: the forearm reaches forward, the shin back
      const nad = { x: lokiec.x + (wzdluz.x * (przod ? -0.75 : 0.8) + os.x * 0.45) * dl2, y: lokiec.y + (wzdluz.y * (przod ? -0.75 : 0.8) + os.y * 0.45) * dl2 };
      const palce = Array.from({ length: 5 }, (_, i) => {
        const a = (przod ? -0.9 : -1.4) + i * 0.5;
        const dir = { x: wzdluz.x * Math.cos(a) * (przod ? -1 : 1) + os.x * Math.sin(a), y: wzdluz.y * Math.cos(a) * (przod ? -1 : 1) + os.y * Math.sin(a) };
        const dl = L * (przod ? 0.013 : 0.017) * (i === 3 ? 1.5 : i === 0 ? 0.6 : 1);
        return [nad, { x: nad.x + dir.x * dl, y: nad.y + dir.y * dl }].map((p) => ({ x: z(p.x), y: z(p.y) }));
      });
      nogi.push({ strona, przod, pkt: [bark, lokiec, nad].map((p) => ({ x: z(p.x), y: z(p.y) })), palce });
    }
  }
  const glowa = naSpine(kreg, 0.07);
  const oczy = [1, -1].map((st) => {
    const p = bok(glowa, st * szerokosc(profil, 0.07) * L * 0.7);
    return { x: z(p.x), y: z(p.y) };
  });
  return { kreg, obrys: obrys(kreg, profil, L), nogi, oczy };
}

/**
 * A frog sitting, seen from above, snout at (x, y) facing left, body length L.
 * Hind legs fold in a Z beside the body: thigh forward, shin back, long foot forward.
 */
export function zaba(x: number, y: number, L: number) {
  const kreg = kregoslup(x, y, L, 0, 0, 60);
  const profil = PROFILE.zaba;
  const P = (s: number, w: number) => ({ x: z(x + s * L), y: z(y + w * L) });
  const nogi = [1, -1].map((st) => ({
    przednia: [P(0.36, 0.22 * st), P(0.3, 0.38 * st), P(0.16, 0.4 * st)],
    przedniePalce: [-0.5, -0.05, 0.4, 0.8].map((a) => [P(0.16, 0.4 * st), P(0.16 - Math.cos(a) * 0.08, (0.4 + Math.sin(a) * 0.08) * st)]),
    tylna: [P(0.86, 0.22 * st), P(0.56, 0.47 * st), P(0.98, 0.42 * st), P(0.66, 0.6 * st)],
    tylnePalce: [-0.6, -0.25, 0.1, 0.45, 0.8].map((a, i) => [P(0.66, 0.6 * st), P(0.66 - Math.cos(a) * (0.16 + (i === 3 ? 0.06 : 0)), (0.6 + Math.sin(a) * 0.16) * st)]),
  }));
  const oczy = [1, -1].map((st) => P(0.2, 0.18 * st));
  return { kreg, obrys: obrys(kreg, profil, L), nogi, oczy };
}

/**
 * Scales over a body seen from above, row by row along the spine and across
 * it as if round a cylinder: across the middle they show full width, toward
 * the flanks they turn away and narrow. Size follows the local width.
 */
export function luski(kreg: Kreg[], profil: Profil, L: number, od = 0.12, do_ = 0.97, wPoprzek = 9) {
  const out: { cx: number; cy: number; rx: number; ry: number; kat: number; v: number }[] = [];
  let s = od;
  let rzad = 0;
  while (s < do_) {
    const k = naSpine(kreg, s);
    const w = szerokosc(profil, s) * L;
    const krok = Math.max(0.004, ((Math.PI * w) / wPoprzek / L) * 0.9);
    for (let j = 0; j < wPoprzek; j++) {
      // angle round the body, staggered every other row
      const th = -Math.PI / 2 + (Math.PI * (j + 0.5 + (rzad % 2 ? 0.5 : 0))) / wPoprzek;
      if (th > Math.PI / 2) continue;
      const v = Math.sin(th);
      const p = bok(k, v * w);
      const skrot = Math.cos(th);
      out.push({ cx: z(p.x), cy: z(p.y), rx: z((krok * L) / 1.7), ry: z(Math.max(0.3, ((Math.PI * w) / wPoprzek / 2) * skrot * 0.9)), kat: z((Math.atan2(k.ty, k.tx) * 180) / Math.PI), v: z(v * 100) / 100 });
    }
    s += krok;
    rzad++;
  }
  return out;
}
