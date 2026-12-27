'use client';

import { useState } from 'react';
import type { Rycina } from '@/lib/rycina';
import { Button } from './ds';
import { RycinaView } from './RycinaView';

/** Plates a card shows before "Pokaż więcej". */
const NA_POCZATEK = 3;

/** A master's plates: the first three, the rest under "Pokaż więcej". */
export function RycinyMistrza({ id, ryciny }: { id: string; ryciny: Rycina[] }) {
  const [otwarta, setOtwarta] = useState(false);
  const ukryte = ryciny.length - NA_POCZATEK;

  function przelacz() {
    setOtwarta(!otwarta);
    requestAnimationFrame(() => {
      const karta = document.getElementById(id);
      // Opened: the keyboard goes on from the first new plate, not from below the last one.
      if (!otwarta) karta?.querySelectorAll<HTMLElement>('.rycina__przycisk')[NA_POCZATEK]?.focus({ preventScroll: true });
      else karta?.querySelector('.mistrz__wiecej')?.scrollIntoView({ block: 'center' });
    });
  }

  return (
    <>
      <div className="ryciny" id={`${id}-ryciny`}>
        {ryciny.map((r, n) => (
          <div key={r.id} className="mistrz__rycina" hidden={!otwarta && n >= NA_POCZATEK}>
            <RycinaView r={r} lista={ryciny} />
          </div>
        ))}
      </div>
      {ukryte > 0 && (
        <div className="mistrz__wiecej">
          <Button variant="secondary" size="sm" aria-expanded={otwarta} aria-controls={`${id}-ryciny`} onClick={przelacz}>
            {otwarta ? 'Pokaż mniej' : `Pokaż więcej (${ukryte})`}
          </Button>
        </div>
      )}
    </>
  );
}
