'use client';

import Link from 'next/link';
import { dzisiaj } from '@/lib/magazyn';
import { seria, stanModulow, wyroznienia, type ModulGry } from '@/lib/odznaki';
import { usePostep } from '@/lib/postep';
import { usePrace } from '@/lib/prace';
import { nazwaRosliny } from '@/lib/rosliny';
import { Badge, Progress, StateBlock } from './ds';
import { Roslina } from './Roslina';

export function ZielnikView({ moduly, asystent }: { moduly: (ModulGry & { gotowy: boolean })[]; asystent: boolean }) {
  const { postep } = usePostep();
  const prace = usePrace();
  if (!postep || !prace) return <StateBlock state="loading" title="Wczytywanie zielnika" />;

  const stan = stanModulow(moduly, postep, prace);
  const dzis = dzisiaj();
  const tygodnie = seria(prace.map((p) => p.data), dzis);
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
              {s.roslina && (
                <Badge tone={s.odznaka ? 'success' : 'neutral'}>{s.odznaka ? `Odznaka: ${m.odznaka}` : 'Brakuje pracy modułu'}</Badge>
              )}
            </li>
          );
        })}
      </ul>

      <h2 className="sekcja__tytul">Wyróżnienia</h2>
      <ul className="wyroznienia">
        {wyroznienia(postep, prace, dzis, asystent).map((w) => (
          <li key={w.id} data-zdobyte={w.zdobyte ? '' : undefined}>
            <span className="wyroznienia__znak" aria-hidden="true">{w.zdobyte ? '★' : '☆'}</span>
            <span className="wyroznienia__nazwa">{w.nazwa}</span>
            <span className="wyroznienia__opis">
              {w.opis}
              <span className="visually-hidden">{w.zdobyte ? ' Zdobyte.' : ' Jeszcze nie.'}</span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
