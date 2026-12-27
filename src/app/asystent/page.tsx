import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AsystentView } from '@/components/AsystentView';
import { StateBlock } from '@/components/ds';
import { NaglowekStrony } from '@/components/NaglowekStrony';
import { asystentWlaczony, listyKontrolne } from '@/lib/content';

export const metadata: Metadata = { title: 'Asystent', description: 'Ocena pracy według listy kontrolnej lekcji i odpowiedzi na pytania o technikę.' };

export default async function AsystentPage() {
  if (!asystentWlaczony) {
    return (
      <div className="page asystent">
        <NaglowekStrony tytul="Asystent" lead="Oceni zdjęcie pracy według listy kontrolnej lekcji i da jedno ćwiczenie na dalej." />
        <StateBlock
          state="empty"
          title="Asystent jest w przygotowaniu"
          description="Na razie sprawdź pracę według listy kontrolnej na końcu modułu i dodaj jej zdjęcie do Moich prac."
        />
      </div>
    );
  }
  return (
    <div className="page asystent">
      <NaglowekStrony
        tytul="Asystent"
        lead="Pokaż pracę, a asystent oceni ją według listy kontrolnej lekcji i da jedno ćwiczenie na dalej. Możesz też zapytać o technikę."
      />
      <Suspense>
        <AsystentView listy={await listyKontrolne()} />
      </Suspense>
      <p className="asystent__uwaga">
        Asystent to model językowy Claude. Myli się, zwłaszcza przy słabym zdjęciu. Traktuj ocenę jak uwagi kolegi z
        pracowni, nie wyrok. Zdjęcie idzie na serwer tylko na czas oceny i nie jest tam zapisywane.
      </p>
    </div>
  );
}
