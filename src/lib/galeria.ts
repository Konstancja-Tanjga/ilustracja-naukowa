/**
 * Splits plates into rows for a gallery without a scrollbar: every row fills
 * the width, its plates share one height and none is cropped. Pure, tested in
 * galeria.test.ts. A row's height is the width divided by the sum of its
 * plates' proportions (width / height), so the split aims at one sum per row.
 */
/** Sum that gives rows of about 26rem on the widest lesson page. */
const CEL = 2.7;

export function wierszeGalerii<T>(plansze: T[], proporcja: (p: T) => number): T[][] {
  // najlepsze[i]: the cheapest split of the first i plates.
  const najlepsze: { koszt: number; od: number }[] = [{ koszt: 0, od: 0 }];
  for (let i = 1; i <= plansze.length; i++) {
    let suma = 0;
    let wybor = { koszt: Infinity, od: 0 };
    for (let od = i - 1; od >= 0; od--) {
      suma += proporcja(plansze[od]);
      // As a ratio: a row twice too tall is as bad as one twice too low.
      const koszt = najlepsze[od].koszt + Math.log(suma / CEL) ** 2;
      if (koszt < wybor.koszt) wybor = { koszt, od };
    }
    najlepsze.push(wybor);
  }
  const wiersze: T[][] = [];
  for (let i = plansze.length; i > 0; i = najlepsze[i].od) wiersze.unshift(plansze.slice(najlepsze[i].od, i));
  return wiersze;
}
