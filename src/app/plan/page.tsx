import type { Metadata } from 'next';
import Link from 'next/link';
import { Roslina } from '@/components/Roslina';
import { asystentWlaczony, moduly, sciezki } from '@/lib/content';

export const metadata: Metadata = { title: 'Plan kursu', description: 'Dwie ścieżki, szesnaście modułów i projekt końcowy.' };

export default function PlanPage() {
  return (
    <div className="page plan">
      <header className="naglowek-kursu">
        <p className="naglowek-kursu__eyebrow">Plan kursu</p>
        <h1 className="naglowek-kursu__tytul">Od patrzenia do planszy</h1>
        <p className="naglowek-kursu__lead">
          Ścieżka A uczy technik. Ścieżka B stosuje je do grup organizmów. Moduł to 4–6 lekcji, około dwóch tygodni po
          6–8 godzin, i kończy się pracą, którą wrzucasz do galerii i {asystentWlaczony ? 'dajesz do oceny asystentowi' : 'sprawdzasz według listy kontrolnej'}.
        </p>
      </header>
      {sciezki.map((s) => (
        <section key={s.id} className="sciezka" aria-labelledby={`sciezka-${s.id}`}>
          <h2 id={`sciezka-${s.id}`} className="sciezka__tytul">
            {s.id === 'P' ? s.nazwa : `Ścieżka ${s.id}: ${s.nazwa}`}
          </h2>
          <p className="sciezka__opis">{s.opis}</p>
          <ul className="karty-modulow">
            {moduly
              .filter((m) => m.sciezka === s.id)
              .map((m) => {
                const tresc = (
                  <>
                    <Roslina id={m.roslina} kwitnie={m.gotowy} klasa="karta-modulu__roslina" />
                    <span className="karta-modulu__id">{m.id}</span>
                    <span className="karta-modulu__tytul">{m.tytul}</span>
                    <span className="karta-modulu__krotko">{m.krotko}</span>
                    <span className="karta-modulu__praca">Praca: {m.praca}</span>
                    {!m.gotowy && <span className="karta-modulu__stan">W przygotowaniu</span>}
                  </>
                );
                return (
                  <li key={m.id} className="karta-modulu" data-gotowy={m.gotowy ? '' : undefined}>
                    {m.gotowy ? <Link href={`/moduly/${m.slug}`}>{tresc}</Link> : <div>{tresc}</div>}
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
