import type { ReactNode } from 'react';

/** Small pieces shared by the course drawings (server and client). */

export function Tekst({ x, y, children, kotwica = 'middle', klasa = '' }: { x: number; y: number; children: ReactNode; kotwica?: 'start' | 'middle' | 'end'; klasa?: string }) {
  return (
    <text x={x} y={y} textAnchor={kotwica} className={`sch__tekst ${klasa}`}>
      {children}
    </text>
  );
}

/** Splits a label at spaces into lines of at most `maks` characters: SVG text does not wrap and would be cut at the edge. */
export function wiersze(tekst: string, maks: number): string[] {
  return tekst.split(' ').reduce<string[]>((w, slowo) => {
    const ostatni = w[w.length - 1];
    if (ostatni !== undefined && ostatni.length + slowo.length + 1 <= maks) w[w.length - 1] = `${ostatni} ${slowo}`;
    else w.push(slowo);
    return w;
  }, []);
}

/** A heading and its description beside a drawing, both wrapped, the description below however many lines the heading took. */
export function PodpisBoczny({ x, y, tytul, opis = [], maksTytul = 15, maksOpis = 30 }: { x: number; y: number; tytul: string; opis?: string[]; maksTytul?: number; maksOpis?: number }) {
  const t = wiersze(tytul, maksTytul);
  const o = opis.flatMap((l) => wiersze(l, maksOpis));
  return (
    <>
      {t.map((l, i) => (
        <Tekst key={l} x={x} y={y + i * 30} kotwica="start" klasa="sch__tekst--duzy">
          {l}
        </Tekst>
      ))}
      {o.map((l, i) => (
        <Tekst key={l} x={x} y={y + (t.length - 1) * 30 + 30 + i * 21} kotwica="start">
          {l}
        </Tekst>
      ))}
    </>
  );
}

export function Strzalka({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const g = 6;
  const p = (da: number): string => `${x2 - g * Math.cos(a + da)},${y2 - g * Math.sin(a + da)}`;
  return <path d={`M${x1},${y1} L${x2},${y2} M${p(0.45)} L${x2},${y2} L${p(-0.45)}`} className="sch__pomoc sch__pomoc--ciagla" />;
}
