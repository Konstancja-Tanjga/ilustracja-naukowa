'use client';

import { useState } from 'react';
import type { Rycina } from '@/lib/rycina';
import { PodgladRycin } from './PodgladRycin';
import { ZrodloRyciny } from './ZrodloRyciny';

/**
 * A historic plate with its credit: what it shows, who made it, in which
 * work and year, and a link to its scan. A click opens it over the whole
 * window; `lista` is the gallery it can be leafed through there.
 */
export function RycinaView({ r, rozmiar = 'normalna', lista }: { r: Rycina; rozmiar?: 'normalna' | 'mala'; lista?: Rycina[] }) {
  const [otwarta, setOtwarta] = useState(false);
  const ryciny = lista ?? [r];
  return (
    <figure className={`rycina rycina--${rozmiar}`}>
      <button type="button" className="rycina__przycisk bh-focusable" onClick={() => setOtwarta(true)} aria-label={`Powiększ: ${r.podpis}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Commons thumbnails, sized by Commons; next/image would re-encode them */}
        <img src={r.miniatura} alt={r.alt} width={960} height={Math.round((960 * r.wys) / r.szer)} loading="lazy" decoding="async" />
      </button>
      <figcaption className="rycina__podpis">
        <span className="rycina__co">{r.podpis}</span>
        <ZrodloRyciny r={r} />
      </figcaption>
      {otwarta && <PodgladRycin ryciny={ryciny} start={ryciny.indexOf(r)} onClose={() => setOtwarta(false)} />}
    </figure>
  );
}
