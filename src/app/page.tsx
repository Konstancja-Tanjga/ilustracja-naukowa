import type { Metadata } from 'next';
import Link from 'next/link';
import { ButtonLink } from '@/components/ButtonLink';
import { Roslina } from '@/components/Roslina';
import { StartKursu } from '@/components/StartKursu';
import { asystentWlaczony, gotoweModuly, moduly } from '@/lib/content';
import { AUTORKA, NAZWA } from '@/lib/marka';

export const metadata: Metadata = {
  title: { absolute: `${NAZWA}, ${AUTORKA}` },
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'pl_PL', siteName: NAZWA, url: '/' },
};

export default function Home() {
  const pierwszy = gotoweModuly[0];
  return (
    <div className="start">
      <section className="start__hero">
        <div className="start__tekst">
          <p className="start__eyebrow">Kurs ilustracji naukowej</p>
          <h1 className="start__tytul">{NAZWA}</h1>
          <p className="start__lead">
            Rysunek i malarstwo przyrody tak, jak robią to ilustratorzy naukowi: od uważnego patrzenia, przez grafit, tusz
            i akwarelę, do planszy, którą sprawdziłby botanik.
          </p>
          <div className="start__akcje">
            <StartKursu moduly={gotoweModuly.map((m) => ({ slug: m.slug, id: m.id, lekcje: m.lekcje }))} />
            <ButtonLink href="/plan" variant="secondary">
              Plan kursu
            </ButtonLink>
          </div>
        </div>
        <div className="start__zielnik" aria-hidden="true">
          {moduly.slice(0, 5).map((m, i) => (
            <Roslina key={m.id} id={m.roslina} kwitnie={i < 2} klasa="start__roslina" />
          ))}
        </div>
      </section>

      <section className="start__jak" aria-labelledby="jak">
        <h2 id="jak" className="sekcja__tytul">Jak to działa</h2>
        <ol className="kroki">
          <li>
            <span className="kroki__nr">1</span>
            <span className="kroki__tytul">Lekcja</span>
            <span className="kroki__opis">Krótki tekst, mistrz z przeszłości i ćwiczenie na 15–40 minut.</span>
          </li>
          <li>
            <span className="kroki__nr">2</span>
            <span className="kroki__tytul">Praca</span>
            <span className="kroki__opis">Rysujesz, robisz zdjęcie i dodajesz je do Moich prac.</span>
          </li>
          <li>
            <span className="kroki__nr">3</span>
            <span className="kroki__tytul">Korekta</span>
            <span className="kroki__opis">
              {asystentWlaczony
                ? 'Asystent ocenia pracę według listy kontrolnej lekcji i daje jedno ćwiczenie na dalej.'
                : 'Sprawdzasz pracę według listy kontrolnej lekcji. Asystent, który ją oceni, jest w przygotowaniu.'}
            </span>
          </li>
          <li>
            <span className="kroki__nr">4</span>
            <span className="kroki__tytul">Zielnik</span>
            <span className="kroki__opis">Każdy zaliczony moduł dodaje roślinę do zielnika, a technika daje odznakę.</span>
          </li>
        </ol>
      </section>

      {pierwszy && (
        <section className="start__modul" aria-labelledby="pierwszy">
          <h2 id="pierwszy" className="sekcja__tytul">Zacznij od modułu {pierwszy.id}</h2>
          <Link href={`/moduly/${pierwszy.slug}`} className="karta-start">
            <span className="karta-start__tytul">{pierwszy.tytul}</span>
            <span className="karta-start__opis">{pierwszy.krotko}</span>
            <span className="karta-start__praca">Praca modułu: {pierwszy.praca}</span>
          </Link>
        </section>
      )}
    </div>
  );
}
