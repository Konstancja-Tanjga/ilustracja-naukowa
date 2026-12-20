'use client';

import { useState } from 'react';
import { useKonto, wyloguj } from '@/lib/konto';
import { synchronizuj, useStanSynchronizacji, type StanSynchronizacji } from '@/lib/synchronizacja';
import { Button, StateBlock } from './ds';
import { PrzyciskGoogle } from './PrzyciskGoogle';

const godzina = (iso: string) => new Date(iso).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
const dzien = (iso: string) => new Date(iso).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });

function OpisSynchronizacji({ s }: { s: StanSynchronizacji }) {
  switch (s.stan) {
    case 'czeka':
    case 'trwa':
      return <p className="konto__stan">Synchronizuję postęp…</p>;
    case 'gotowe':
      return (
        <p className="konto__stan">
          Postęp zsynchronizowany o {godzina(s.kiedy)}.
          {s.wyslane > 0 && ` Wysłane na konto: ${s.wyslane}.`}
          {s.pobrane > 0 && ` Pobrane z konta: ${s.pobrane}.`}
        </p>
      );
    case 'offline':
      return <p className="konto__stan">Brak internetu. Zmiany zapiszą się na koncie, gdy wróci połączenie.</p>;
    case 'blad':
      return (
        <StateBlock
          state="error"
          title="Nie udało się zsynchronizować"
          description={`Serwer kont odpowiedział: „${s.opis}”. Postęp w tej przeglądarce jest bez zmian.`}
          scope="section"
          action={
            <Button variant="secondary" onClick={() => void synchronizuj()}>
              Spróbuj ponownie
            </Button>
          }
        />
      );
  }
}

export function KontoView() {
  const konto = useKonto();
  const synchro = useStanSynchronizacji();
  const [blad, setBlad] = useState<string>();

  if (konto.stan === 'wylaczone') return null;
  if (konto.stan === 'wczytywanie') return <StateBlock state="loading" title="Wczytywanie konta" />;

  if (konto.stan === 'gosc') {
    return (
      <section className="konto">
        <p>
          Zaloguj się kontem Google, a ukończone lekcje będą te same na telefonie i komputerze. Postęp z tej przeglądarki
          dołączy do konta.
        </p>
        <p className="konto__drobne">
          Na koncie zapisuje się tylko adres e-mail i ukończone lekcje. Zdjęcia z Moich prac zostają w tej przeglądarce.
        </p>
        <PrzyciskGoogle />
      </section>
    );
  }

  const u = konto.uzytkownik;
  return (
    <section className="konto">
      <dl className="konto__dane">
        <div>
          <dt>Konto Google</dt>
          <dd>{u.email}</dd>
        </div>
        <div>
          <dt>Założone</dt>
          <dd>{dzien(u.created_at)}</dd>
        </div>
      </dl>
      <OpisSynchronizacji s={synchro} />
      <p className="konto__drobne">Zdjęcia z Moich prac zostają w tej przeglądarce i nie trafiają na konto.</p>
      {blad && <StateBlock state="error" title="Nie udało się wylogować" description={blad} scope="section" />}
      <div>
        <Button
          variant="secondary"
          onClick={async () => {
            const w = await wyloguj();
            setBlad(w.blad);
          }}
        >
          Wyloguj
        </Button>
      </div>
    </section>
  );
}
