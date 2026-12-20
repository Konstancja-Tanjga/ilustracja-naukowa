'use client';

import { useRef } from 'react';
import type { Rycina } from '@/lib/rycina';
import { Button } from './ds';
import { RycinaView } from './RycinaView';

/**
 * Many examples in one horizontal strip: swipe on a phone, scroll or use the
 * arrows on a laptop. Each item is a plate with its credit and zoom.
 */
export function Karuzela({ ryciny, tytul }: { ryciny: Rycina[]; tytul?: string }) {
  const tasma = useRef<HTMLDivElement>(null);
  const przewin = (kierunek: 1 | -1) => {
    const el = tasma.current;
    if (!el) return;
    const ruch = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    el.scrollBy({ left: kierunek * el.clientWidth * 0.8, behavior: ruch });
  };
  return (
    <section className="karuzela" aria-label={tytul || 'Przykłady'}>
      <div className="karuzela__naglowek">
        <p className="karuzela__tytul">
          {tytul ? `${tytul} · ` : ''}
          {ryciny.length} {plansze(ryciny.length)}
        </p>
        <div className="karuzela__strzalki">
          <Button variant="secondary" size="sm" onClick={() => przewin(-1)} aria-label="Poprzednie">
            ←
          </Button>
          <Button variant="secondary" size="sm" onClick={() => przewin(1)} aria-label="Następne">
            →
          </Button>
        </div>
      </div>
      <div className="karuzela__tasma" ref={tasma} tabIndex={0} role="region" aria-label="Przewiń w poziomie">
        {ryciny.map((r) => (
          <RycinaView key={r.id} r={r} rozmiar="mala" />
        ))}
      </div>
    </section>
  );
}

/** Polish plural of "plansza" for a count. */
function plansze(n: number) {
  const d = n % 10;
  const s = n % 100;
  if (n === 1) return 'plansza';
  return d >= 2 && d <= 4 && (s < 12 || s > 14) ? 'plansze' : 'plansz';
}
