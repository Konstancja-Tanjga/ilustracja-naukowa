import type { ReactNode } from 'react';

/** Small pieces shared by the course drawings (server and client). */

export function Tekst({ x, y, children, kotwica = 'middle', klasa = '' }: { x: number; y: number; children: ReactNode; kotwica?: 'start' | 'middle' | 'end'; klasa?: string }) {
  return (
    <text x={x} y={y} textAnchor={kotwica} className={`sch__tekst ${klasa}`}>
      {children}
    </text>
  );
}

export function Strzalka({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const g = 6;
  const p = (da: number): string => `${x2 - g * Math.cos(a + da)},${y2 - g * Math.sin(a + da)}`;
  return <path d={`M${x1},${y1} L${x2},${y2} M${p(0.45)} L${x2},${y2} L${p(-0.45)}`} className="sch__pomoc sch__pomoc--ciagla" />;
}
