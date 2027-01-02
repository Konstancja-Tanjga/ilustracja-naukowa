/**
 * Pure helpers for the final project (module P): a schedule that shares the
 * weeks you have between the stages of a plate, and figure numbers for the
 * views on it. Tested.
 */

export type Etap = { id: string; nazwa: string; waga: number };

export const ETAPY: Etap[] = [
  { id: 'okaz', nazwa: 'wybór okazu i dokumentacja', waga: 1 },
  { id: 'szkice', nazwa: 'szkice i miniatury kompozycji', waga: 1.2 },
  { id: 'archetyp', nazwa: 'archetyp i rysunek przygotowawczy', waga: 1.5 },
  { id: 'wykonanie', nazwa: 'wykonanie w technice', waga: 3 },
  { id: 'podpisy', nazwa: 'podpisy, skan i opis', waga: 0.8 },
];

/**
 * Shares `tygodnie` whole weeks between the stages by weight: one week each,
 * then every next week to the stage with the most weight per week it already
 * has (ties to the heavier stage), so the parts always add up and the
 * heaviest stage, execution, stays the longest.
 */
export function harmonogram(tygodnie: number, etapy: Etap[] = ETAPY) {
  const t = Math.max(etapy.length, Math.round(tygodnie));
  const czesci = etapy.map(() => 1);
  for (let wolne = t - etapy.length; wolne > 0; wolne--) {
    let naj = 0;
    etapy.forEach((e, i) => {
      const q = e.waga / czesci[i];
      const qn = etapy[naj].waga / czesci[naj];
      if (q > qn + 1e-9 || (Math.abs(q - qn) < 1e-9 && e.waga > etapy[naj].waga)) naj = i;
    });
    czesci[naj]++;
  }
  let od = 0;
  return etapy.map((e, i) => {
    const w = { ...e, od, tygodnie: czesci[i] };
    od += czesci[i];
    return w;
  });
}

/** Figure numbers in reading order, the main view first: Fig. 1, Fig. 2… */
export function figury(widoki: string[]) {
  return widoki.map((w, i) => ({ widok: w, numer: `Fig. ${i + 1}` }));
}
