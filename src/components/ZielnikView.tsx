'use client';

import Link from 'next/link';
import { dzisiaj } from '@/lib/magazyn';
import { seria, stanModulow, wyroznienia, type ModulGry } from '@/lib/odznaki';
import { usePostep } from '@/lib/postep';
import { usePrace } from '@/lib/prace';
import { nazwaRosliny } from '@/lib/rosliny';
import { Badge, Progress, StateBlock } from './ds';
import { Pieczec } from './Pieczec';
import { Roslina } from './Roslina';
import { RysunekWyroznienia } from './RysunekWyroznienia';

export function ZielnikView({ moduly, asystent }: { moduly: (ModulGry & { gotowy: boolean })[]; asystent: boolean }) {
  const { postep } = usePostep();
  const prace = usePrace();
  if (!postep || !prace) return <StateBlock state="loading" title="Wczytywanie zielnika" />;

  const stan = stanModulow(moduly, postep, prace);
  const dzis = dzisiaj();
  const tygodnie = seria(prace.map((p) => p.data), dzis);
  const lista = wyroznienia({ moduly, postep, prace, dzis, asystent });
  const lekcje = Object.keys(postep).length;
  const wszystkie = moduly.reduce((s, m) => s + m.lekcje.length, 0);

  return (
    <>
      <section className="zielnik__liczby" aria-label="Postęp">
        <div>
          <p className="liczba">{lekcje}</p>
          <p>ukończonych lekcji z {wszystkie} gotowych</p>
          <Progress value={wszystkie ? (lekcje / wszystkie) * 100 : 0} label="Postęp kursu" />
        </div>
        <div>
          <p className="liczba">{prace.length}</p>
          <p>prac w galerii</p>
        </div>
        <div>
          <p className="liczba">{tygodnie}</p>
          <p>{tygodnie === 1 ? 'tydzień z rzędu z pracą' : 'tygodni z rzędu z pracą'}</p>
        </div>
      </section>

      <h2 className="sekcja__tytul">Rośliny</h2>
      <ul className="zielnik__arkusze">
        {moduly.map((m, i) => {
          const s = stan[i];
          return (
            <li key={m.slug} className="arkusz" data-kwitnie={s.roslina ? '' : undefined}>
              <Roslina id={m.roslina} kwitnie={s.roslina} klasa="arkusz__roslina" />
              <p className="arkusz__etykieta">
                <span className="arkusz__nazwa">{nazwaRosliny(m.roslina)}</span>
                <span className="arkusz__modul">
                  {m.gotowy ? <Link href={`/moduly/${m.slug}`}>{m.id} {m.tytul}</Link> : `${m.id} ${m.tytul} (w przygotowaniu)`}
                </span>
                {m.gotowy && !s.roslina && (
                  <span className="arkusz__stan">
                    {s.ukonczone} z {s.wszystkie} lekcji
                  </span>
                )}
              </p>
              {m.gotowy && (
                <div className="arkusz__odznaka">
                  <Pieczec znak={m.id} zdobyta={s.odznaka} />
                  <p>
                    <span>Odznaka: {m.odznaka}</span>
                    {s.odznaka ? <Badge tone="success">Zdobyta</Badge> : s.roslina && <Link href={`/moje-prace?modul=${m.slug}`}>Dodaj rysunek, żeby ją zdobyć</Link>}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <h2 className="sekcja__tytul">Wyróżnienia</h2>
      <p className="wyroznienia__licznik">
        Zdobyte: {lista.filter((w) => w.zdobyte).length} z {lista.length}
      </p>
      <ul className="wyroznienia">
        {lista.map((w) => (
          <li key={w.id} data-zdobyte={w.zdobyte ? '' : undefined}>
            <RysunekWyroznienia id={w.id} zdobyte={w.zdobyte} />
            <span className="wyroznienia__nazwa">{w.nazwa}</span>
            <span className="wyroznienia__opis">{w.opis}</span>
            <span className="wyroznienia__stan">{w.zdobyte ? 'Zdobyte' : w.cel > 1 ? `${w.ile} z ${w.cel}` : 'Jeszcze nie'}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
