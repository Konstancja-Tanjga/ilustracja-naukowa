import Link from 'next/link';
import { asystentWlaczony } from '@/lib/content';

/** The lesson's checklist under the text, with the way to have the work judged against it. */
export function ListaKontrolna({ modul, lekcja, tytul, lista }: { modul: string; lekcja: string; tytul: string; lista: string[] }) {
  return (
    <section className="lista-kontrolna" aria-labelledby={`lista-${lekcja}`}>
      <h2 id={`lista-${lekcja}`} className="lista-kontrolna__tytul">
        Gotowe? Sprawdź pracę
      </h2>
      <p>
        Zrób zdjęcie pracy w dziennym świetle, z góry, bez cienia telefonu. Dodaj je do <Link href={`/moje-prace?modul=${modul}`}>Moich prac</Link>,
        {asystentWlaczony ? ' a asystent oceni je' : ' a potem sprawdź pracę'} według tej listy ({tytul}):
      </p>
      <ul className="lista-kontrolna__punkty">
        {lista.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      {asystentWlaczony ? (
        <Link className="bh-button bh-button--secondary bh-button--md bh-focusable button-link" href={`/asystent?modul=${modul}&lekcja=${lekcja}`}>
          Oceń pracę z asystentem
        </Link>
      ) : (
        <p>Ocena asystenta jest jeszcze w przygotowaniu.</p>
      )}
    </section>
  );
}
