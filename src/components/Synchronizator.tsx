'use client';

import { useEffect } from 'react';
import { useKonto } from '@/lib/konto';
import { magazynPostepu } from '@/lib/postep';
import { naZmianePrac } from '@/lib/prace';
import { synchronizuj, zapomnijStan } from '@/lib/synchronizacja';

const PO_ZMIANIE_MS = 3000;
const CO_ILE_MS = 5 * 60 * 1000;

/**
 * Runs the sync while someone is signed in: right after signing in, a few
 * seconds after each change, when the connection or the tab comes back, and
 * every five minutes. Renders nothing.
 */
export function Synchronizator() {
  const konto = useKonto();
  const zalogowana = konto.stan === 'zalogowana';

  useEffect(() => {
    if (!zalogowana) {
      zapomnijStan();
      return;
    }
    void synchronizuj();
    let opoznienie: ReturnType<typeof setTimeout> | undefined;
    const poZmianie = () => {
      clearTimeout(opoznienie);
      opoznienie = setTimeout(() => void synchronizuj(), PO_ZMIANIE_MS);
    };
    const przestan = magazynPostepu.subskrybuj(poZmianie);
    const przestanPrace = naZmianePrac(poZmianie);
    const naWidoku = () => {
      if (document.visibilityState === 'visible') void synchronizuj();
    };
    const online = () => void synchronizuj();
    window.addEventListener('online', online);
    document.addEventListener('visibilitychange', naWidoku);
    const zegar = setInterval(() => void synchronizuj(), CO_ILE_MS);
    return () => {
      clearTimeout(opoznienie);
      przestan();
      przestanPrace();
      window.removeEventListener('online', online);
      document.removeEventListener('visibilitychange', naWidoku);
      clearInterval(zegar);
    };
  }, [zalogowana]);

  return null;
}
