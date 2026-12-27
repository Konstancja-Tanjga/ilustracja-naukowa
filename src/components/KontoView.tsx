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
      return <p className="konto__stan">Synchronizuję…</p>;
    case 'gotowe':
      return (
        <p className="konto__stan">
          Zsynchronizowane o {godzina(s.kiedy)}.
          {s.wyslane > 0 && ` Lekcje wysłane na konto: ${s.wyslane}.`}
          {s.pobrane > 0 && ` Lekcje pobrane z konta: ${s.pobrane}.`}
          {s.prace.wyslane > 0 && ` Prace wysłane na konto: ${s.prace.wyslane}.`}
          {s.prace.pobrane > 0 && ` Prace pobrane z konta: ${s.prace.pobrane}.`}
          {s.prace.bledy > 0 && ` Prace, które się nie zapisały: ${s.prace.bledy}. Spróbuję ponownie za kilka minut.`}
        </p>
      );
    case 'offline':
      return <p className="konto__stan">Brak internetu. Zmiany zapiszą się na koncie, gdy wróci połączenie.</p>;
    case 'blad':
      return (
        <StateBlock
          state="error"
          title="Nie udało się zsynchronizować"
          description={`Serwer kont odpowiedział: „${s.opis}”. Postęp i prace w tej przeglądarce są bez zmian.`}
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
          Zaloguj się kontem Google, a ukończone lekcje i Moje prace będą te same na telefonie i komputerze. To, co jest w
          tej przeglądarce, dołączy do konta.
        </p>
        <p className="konto__drobne">
          Na koncie zapisują się dane z konta Google (imię, adres e-mail i zdjęcie profilowe), ukończone lekcje oraz prace:
          zdjęcia, tytuły, notatki i oceny. Inni użytkownicy ich nie widzą, dostęp techniczny ma
          tylko osoba, która prowadzi kurs.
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
      <p className="konto__drobne">
        Na koncie są ukończone lekcje i Moje prace, najwyżej 200. Po wylogowaniu zostają też w tej przeglądarce, więc na
        cudzym komputerze lepiej się nie loguj.
      </p>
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
