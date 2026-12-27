'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from './ds';

/** An instructional drawing with its caption, and the same drawing, controls included, over the whole window. */
export function RamkaSchematu({ rysunek, podpis }: { rysunek: ReactNode; podpis: string }) {
  const [otwarty, setOtwarty] = useState(false);
  return (
    <figure className="schemat">
      {rysunek}
      <figcaption className="schemat__podpis">
        <span>{podpis}</span>
        <Button variant="secondary" size="sm" onClick={() => setOtwarty(true)} aria-label={`Cały ekran: ${podpis}`}>
          Cały ekran
        </Button>
      </figcaption>
      {otwarty && <Okno rysunek={rysunek} podpis={podpis} onClose={() => setOtwarty(false)} />}
    </figure>
  );
}

function Okno({ rysunek, podpis, onClose }: { rysunek: ReactNode; podpis: string; onClose: () => void }) {
  const okno = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = okno.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog ref={okno} className="podglad" aria-label={podpis} onClose={onClose}>
      <div className="podglad__calosc">
        <div className="podglad__pasek">
          <p className="podglad__podpis">{podpis}</p>
          <Button size="sm" onClick={() => okno.current?.close()}>
            Zamknij
          </Button>
        </div>
        <div className="schemat schemat--pelny">{rysunek}</div>
      </div>
    </dialog>
  );
}
