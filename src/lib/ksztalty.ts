/**
 * Botanical names for a leaf blade's outline, from where its widest point is
 * (0 base … 1 apex) and how many times longer than wide it is.
 */
export function nazwaKsztaltu(poz: number, proporcja: number): string {
  if (proporcja < 1.3) return poz < 0.42 ? 'szerokojajowaty' : poz > 0.58 ? 'szerokoodwrotniejajowaty' : 'okrągły';
  if (proporcja > 3.2) return poz < 0.42 ? 'lancetowaty' : poz > 0.58 ? 'odwrotnie lancetowaty' : 'wąskoeliptyczny';
  return poz < 0.42 ? 'jajowaty' : poz > 0.58 ? 'odwrotnie jajowaty' : 'eliptyczny';
}

const ULAMKI: [number, string][] = [
  [1 / 4, '1/4'],
  [1 / 3, '1/3'],
  [1 / 2, '1/2'],
  [2 / 3, '2/3'],
  [3 / 4, '3/4'],
];

/** "długi na 2,5 szerokości, najszerszy na 1/3 od nasady" */
export function opisProporcji(poz: number, proporcja: number): string {
  const [, ulamek] = ULAMKI.reduce((a, b) => (Math.abs(b[0] - poz) < Math.abs(a[0] - poz) ? b : a));
  const dl = (Math.round(proporcja * 2) / 2).toString().replace('.', ',');
  return `długi na ${dl} szerokości, najszerszy ok. ${ulamek} od nasady`;
}
