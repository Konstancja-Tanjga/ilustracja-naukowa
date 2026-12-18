import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MojePraceView } from '@/components/MojePraceView';
import { NaglowekStrony } from '@/components/NaglowekStrony';
import { moduly } from '@/lib/content';

export const metadata: Metadata = { title: 'Moje prace', description: 'Zdjęcia moich rysunków i obrazów z kursu, z oceną asystenta.' };

export default function MojePracePage() {
  return (
    <div className="page moje-prace">
      <NaglowekStrony
        tytul="Moje prace"
        lead="Zdjęcia Twoich prac, od pierwszego szkicu. Zostają w tej przeglądarce. Po zalogowaniu będą też na koncie."
      />
      <Suspense>
        <MojePraceView moduly={moduly.map((m) => ({ value: m.slug, label: `${m.id} ${m.tytul}` }))} />
      </Suspense>
    </div>
  );
}
