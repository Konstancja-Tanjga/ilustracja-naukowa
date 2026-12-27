/**
 * Colour helpers for module A4: the six-paint palette, a simple model of
 * how paints mix (subtractive, as a weighted geometric mean of reflectance
 * in linear RGB, which turns yellow and blue into green rather than grey),
 * thinning with water, and the value (tone 1–9) of any colour.
 */

export type Farba = { id: string; nazwa: string; pigment: string; hex: string; rodzina: 'zolty' | 'czerwony' | 'niebieski'; ciepla: boolean };

/** A split-primary palette: a warm and a cool version of each primary. */
export const PALETA: Farba[] = [
  { id: 'cytrynowa', nazwa: 'Żółć cytrynowa', pigment: 'PY3', hex: '#f3e21c', rodzina: 'zolty', ciepla: false },
  { id: 'gumiguta', nazwa: 'Gumiguta', pigment: 'PY150', hex: '#eda10c', rodzina: 'zolty', ciepla: true },
  { id: 'szkarlat', nazwa: 'Szkarłat pirolowy', pigment: 'PR255', hex: '#dd3320', rodzina: 'czerwony', ciepla: true },
  { id: 'roz', nazwa: 'Róż chinakrydonowy', pigment: 'PV19', hex: '#c41a68', rodzina: 'czerwony', ciepla: false },
  { id: 'ultramaryna', nazwa: 'Ultramaryna', pigment: 'PB29', hex: '#2b3aa8', rodzina: 'niebieski', ciepla: true },
  { id: 'ftalowy', nazwa: 'Błękit ftalowy', pigment: 'PB15:3', hex: '#0f63a8', rodzina: 'niebieski', ciepla: false },
];

export const farba = (id: string) => {
  const f = PALETA.find((p) => p.id === id);
  if (!f) throw new Error(`Nieznana farba: ${id}`);
  return f;
};

type Rgb = [number, number, number];

const doLin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const zLin = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

export function hexNaLin(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => doLin(v / 255)) as Rgb;
}

export function linNaHex(c: Rgb): string {
  return (
    '#' +
    c
      .map((v) => Math.round(Math.min(1, Math.max(0, zLin(v))) * 255))
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

const PODLOGA = 0.004;

/** Mix paints by weight: `[[hex, weight], …]`. */
export function mieszaj(skladniki: [string, number][]): string {
  const suma = skladniki.reduce((s, [, w]) => s + w, 0) || 1;
  const wynik: Rgb = [0, 0, 0];
  for (const [hex, w] of skladniki) {
    const c = hexNaLin(hex);
    for (let i = 0; i < 3; i++) wynik[i] += (w / suma) * Math.log(Math.max(PODLOGA, c[i]));
  }
  return linNaHex(wynik.map(Math.exp) as Rgb);
}

/** Thin a colour with water on white paper: 0 is full strength, 1 is bare paper. */
export const PAPIER = '#f7f3ea';
export function rozcienczaj(hex: string, woda: number): string {
  const a = hexNaLin(hex);
  const p = hexNaLin(PAPIER);
  return linNaHex(a.map((v, i) => v + (p[i] - v) * woda) as Rgb);
}

/** Relative luminance 0…1. */
export function jasnosc(hex: string) {
  const [r, g, b] = hexNaLin(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Tone 1 (paper) … 9 (darkest) of a colour, by perceived lightness (CIE L*). */
export function walor(hex: string) {
  const y = jasnosc(hex);
  const l = y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y;
  return Math.min(9, Math.max(1, 10 - Math.round(1 + (l / 100) * 8)));
}

/** Saturation 0…1 (HSL), to compare clean and muddy mixes. */
export function nasycenie(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
  const mx = Math.max(...c);
  const mn = Math.min(...c);
  const l = (mx + mn) / 2;
  if (mx === mn) return 0;
  return (mx - mn) / (1 - Math.abs(2 * l - 1));
}

/** HSL to hex, for the colour wheel and the tone–saturation–value sliders. */
export function hsl(h: number, s: number, l: number): string {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return '#' + [f(0), f(8), f(4)].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
}

/** The twelve hues of the colour wheel, with their Polish names, starting from yellow (painters' wheel, not RGB). */
export const KOLO: { nazwa: string; hex: string }[] = [
  { nazwa: 'żółty', hex: '#f3e21c' },
  { nazwa: 'żółtopomarańczowy', hex: '#f2b90f' },
  { nazwa: 'pomarańczowy', hex: '#ee8a12' },
  { nazwa: 'czerwonopomarańczowy', hex: '#e45a1c' },
  { nazwa: 'czerwony', hex: '#d42f24' },
  { nazwa: 'czerwonofioletowy', hex: '#b01f5c' },
  { nazwa: 'fioletowy', hex: '#6b2a8c' },
  { nazwa: 'niebieskofioletowy', hex: '#3c33a0' },
  { nazwa: 'niebieski', hex: '#1f5bb0' },
  { nazwa: 'niebieskozielony', hex: '#178a8a' },
  { nazwa: 'zielony', hex: '#2f9a45' },
  { nazwa: 'żółtozielony', hex: '#9cc22a' },
];
