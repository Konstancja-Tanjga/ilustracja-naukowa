'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from './ds';

/**
 * An instructional drawing with its caption. "Cały ekran" lifts the very same
 * drawing over the whole window (the popover top layer) instead of showing a
 * copy: its sliders keep their values, and the ids its gradients and clips use
 * stay unique in the document.
 */
export function RamkaSchematu({ rysunek, podpis }: { rysunek: ReactNode; podpis: string }) {
  const [otwarty, setOtwarty] = useState(false);
  /** Keeps the drawing's place in the lesson while it is lifted out of it. */
  const [wysokosc, setWysokosc] = useState<number>();
  const plansza = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const p = plansza.current;
    if (!otwarty || !p) return;
    const wrocDo = document.activeElement;
    if (!p.matches(':popover-open')) p.showPopover();
    p.focus();
    const klawisz = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOtwarty(false);
    };
    // The lesson underneath is covered, so the focus stays in the window.
    const fokus = (e: FocusEvent) => {
      if (e.target instanceof Node && !p.contains(e.target)) p.focus();
    };
    document.addEventListener('keydown', klawisz);
    document.addEventListener('focusin', fokus);
    return () => {
      document.removeEventListener('keydown', klawisz);
      document.removeEventListener('focusin', fokus);
      if (wrocDo instanceof HTMLElement) wrocDo.focus({ preventScroll: true });
    };
  }, [otwarty]);

  return (
    <figure className="schemat" style={otwarty ? { minHeight: wysokosc } : undefined}>
      <div
        ref={plansza}
        className={otwarty ? 'schemat__plansza schemat__plansza--pelna' : 'schemat__plansza'}
        {...(otwarty ? { popover: 'manual' as const, role: 'dialog', 'aria-modal': true, 'aria-label': podpis, tabIndex: -1 } : {})}
      >
        {otwarty && (
          <div className="podglad__pasek">
            <p className="podglad__podpis">{podpis}</p>
            <Button size="sm" onClick={() => setOtwarty(false)}>
              Zamknij
            </Button>
          </div>
        )}
        {rysunek}
      </div>
      <figcaption className="schemat__podpis">
        <span>{podpis}</span>
        <Button
          variant="secondary"
          size="sm"
          onClick={(e) => {
            setWysokosc(e.currentTarget.closest('figure')?.offsetHeight);
            setOtwarty(true);
          }}
          aria-label={`Cały ekran: ${podpis}`}
        >
          Cały ekran
        </Button>
      </figcaption>
    </figure>
  );
}
