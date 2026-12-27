import type { Metadata } from 'next';
import { asystentWlaczony } from '@/lib/content';
import { KONTA_WLACZONE } from '@/lib/flagi';
import { AUTORKA, NAZWA } from '@/lib/marka';

export const metadata: Metadata = { title: 'O projekcie' };

export default function OProjekciePage() {
  return (
    <div className="page o-projekcie prose">
      <h1>O projekcie</h1>
      <p>
        {NAZWA} to kurs ilustracji naukowej po polsku, siostra kursu World of Raptors. Pomysł, plan i treść:{' '}
        <strong>{AUTORKA}</strong>. Projekt i kod: razem z Claude (Anthropic).
      </p>
      <h2>Skąd program</h2>
      <p>
        Układ modułów wzoruje się na kursach Akademii Illustraciencia: pięć kroków od obserwacji do planszy, praca na
        koniec każdego modułu i indywidualna korekta.{' '}
        {asystentWlaczony
          ? 'Korektę robi tu asystent, który ocenia zdjęcie pracy według listy kontrolnej lekcji.'
          : 'Tu sprawdzasz pracę według listy kontrolnej lekcji, a asystent, który oceni jej zdjęcie, jest w przygotowaniu.'}
      </p>
      <h2>Twoje dane</h2>
      <p>
        Postęp i zdjęcia prac zostają w tej przeglądarce.
        {KONTA_WLACZONE && ' Po zalogowaniu zapisują się też na Twoim koncie (Supabase, serwer w Londynie). Inni użytkownicy ich nie widzą, dostęp techniczny ma tylko osoba, która prowadzi kurs.'}
        {asystentWlaczony &&
          ' Zdjęcie wysłane do asystenta idzie na serwer tylko po to, żeby model mógł je ocenić, i nie jest tam zapisywane.'}
      </p>
    </div>
  );
}
