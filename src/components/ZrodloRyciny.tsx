import type { Rycina } from '@/lib/rycina';

/** A plate's credit: author, work, year, where the scan is and its licence. */
export function ZrodloRyciny({ r }: { r: Rycina }) {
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
