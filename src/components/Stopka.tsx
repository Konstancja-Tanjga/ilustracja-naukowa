import Link from 'next/link';
import { NAZWA } from '@/lib/marka';

/** The footer: where things are, and the colophon. */
export function Stopka({ asystent }: { asystent: boolean }) {
  return (
    <footer className="stopka">
      <div className="stopka__wnetrze">
        <div className="stopka__marka">
          <p className="stopka__nazwa">{NAZWA}</p>
          <p className="stopka__opis">
            Kurs ilustracji naukowej: rysunek i malarstwo roślin, ptaków, owadów i życia morza, od pierwszego
            szkicu do planszy gotowej do druku.
          </p>
          <p className="stopka__autorzy">
            Pomysł, plan i treść: <strong>Konstancja Tanjga-Nawrot</strong>. Projekt i kod: razem z Claude (Anthropic).{' '}
            <Link href="/o-projekcie">O projekcie</Link>
          </p>
        </div>
        <nav aria-label="Stopka" className="stopka__kolumna">
          <p className="stopka__naglowek">Kurs</p>
          <ul>
            <li><Link href="/plan">Plan kursu</Link></li>
            <li><Link href="/mistrzowie">Mistrzowie</Link></li>
            <li><Link href="/moje-prace">Moje prace</Link></li>
            {asystent && <li><Link href="/asystent">Asystent</Link></li>}
            <li><Link href="/zielnik">Zielnik</Link></li>
            <li><Link href="/o-projekcie">O projekcie</Link></li>
          </ul>
        </nav>
        <div className="stopka__kolumna">
          <p className="stopka__naglowek">Kolofon</p>
          <p>
            Tytuły: Półtawski Nowy, współczesna wersja Antykwy Półtawskiego, kroju zaprojektowanego dla polszczyzny.
            Tekst: Brygada 1918, odtworzony polski krój z 1918 roku. Interfejs: Big Hat.
          </p>
          <p>Program wzorowany na kursach ilustracji naukowej Illustraciencia i na dawnych mistrzach z domeny publicznej.</p>
        </div>
      </div>
    </footer>
  );
}
