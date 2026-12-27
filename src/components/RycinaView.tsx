'use client';

import { useState } from 'react';
import { wSzerokosci, type Rycina } from '@/lib/rycina';
import { Dialog } from './ds';

/**
 * A historic plate with its credit: what it shows, who made it, in which
 * work and year, and a link to its source page, with the licence. A click
 * opens it large in a dialog.
 */
export function RycinaView({ r, rozmiar = 'normalna' }: { r: Rycina; rozmiar?: 'normalna' | 'mala' }) {
  const [otwarta, setOtwarta] = useState(false);
  return (
    <figure className={`rycina rycina--${rozmiar}`}>
      <button type="button" className="rycina__przycisk bh-focusable" onClick={() => setOtwarta(true)} aria-label={`Powiększ: ${r.podpis}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Commons thumbnails, sized by Commons; next/image would re-encode them */}
        <img src={r.miniatura} alt={r.alt} width={960} height={Math.round((960 * r.wys) / r.szer)} loading="lazy" decoding="async" />
      </button>
      <figcaption className="rycina__podpis">
        <span className="rycina__co">{r.podpis}</span>
        <Zrodlo r={r} />
      </figcaption>
      <Dialog open={otwarta} onClose={() => setOtwarta(false)} title={r.podpis} size="lg">
        <figure className="rycina-duza">
          {/* eslint-disable-next-line @next/next/no-img-element -- see above */}
          <img src={wSzerokosci(r, 1920)} alt={r.alt} />
          <figcaption>
            <Zrodlo r={r} />
          </figcaption>
        </figure>
      </Dialog>
    </figure>
  );
}

function Zrodlo({ r }: { r: Rycina }) {
  return (
    <span className="rycina__zrodlo">
      {r.autor}, <cite>{r.dzielo}</cite>, {r.rok}.{' '}
      <a href={r.strona} target="_blank" rel="noreferrer">
        {r.strona.startsWith('https://archive.org/') ? 'Internet Archive' : 'Wikimedia Commons'}
      </a>
      , {r.licencja === 'Public domain' ? 'domena publiczna' : r.licencja}.
    </span>
  );
}
