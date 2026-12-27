import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MojePraceView } from '@/components/MojePraceView';
import { NaglowekStrony } from '@/components/NaglowekStrony';
import { asystentWlaczony, moduly } from '@/lib/content';

export const metadata: Metadata = { title: 'Moje prace', description: 'Zdjęcia moich rysunków i obrazów z kursu.' };

export default function MojePracePage() {
  return (
    <div className="page moje-prace">
      <Suspense fallback={<NaglowekStrony tytul="Moje prace" />}>
        <MojePraceView asystent={asystentWlaczony} moduly={moduly.map((m) => ({ value: m.slug, label: `${m.id} ${m.tytul}` }))} />
      </Suspense>
    </div>
  );
}
