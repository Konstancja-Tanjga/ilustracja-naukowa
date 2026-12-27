import type { CSSProperties } from 'react';
import { wierszeGalerii } from '@/lib/galeria';
import type { Rycina } from '@/lib/rycina';
import { RycinaView } from './RycinaView';

/** Several plates, all in view at once: rows that fill the page, one tap from full screen. On a phone, a strip to swipe. */
export function Galeria({ ryciny, tytul }: { ryciny: Rycina[]; tytul?: string }) {
  return (
    <section className="galeria" aria-label={tytul || 'Przykłady'}>
      {tytul && <p className="galeria__tytul">{tytul}</p>}
      <div className="galeria__plansze">
        {wierszeGalerii(ryciny, (r) => r.szer / r.wys).map((wiersz) => (
          <div key={wiersz[0].id} className="galeria__wiersz" style={{ '--suma': Math.max(2, wiersz.reduce((s, r) => s + r.szer / r.wys, 0)) } as CSSProperties}>
            {wiersz.map((r) => (
              <div key={r.id} className="galeria__plansza" style={{ '--proporcja': r.szer / r.wys } as CSSProperties}>
                <RycinaView r={r} lista={ryciny} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
