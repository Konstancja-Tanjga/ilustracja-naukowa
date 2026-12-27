import type { Metadata } from 'next';
import Link from 'next/link';
import { NaglowekStrony } from '@/components/NaglowekStrony';
import { RycinaView } from '@/components/RycinaView';
import { mistrzowie, moduly } from '@/lib/content';
import { rycinyMistrza } from '@/lib/ryciny';

export const metadata: Metadata = { title: 'Mistrzowie', description: 'Dawni ilustratorzy naukowi: czego się od nich uczyć.' };

const commons = (q: string) => `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(q)}&title=Special:MediaSearch&type=image`;

export default function MistrzowiePage() {
  return (
    <div className="page mistrzowie">
      <NaglowekStrony
        tytul="Mistrzowie"
        lead="Każdy moduł otwiera ktoś, kto robił to przed nami. Ich plansze są w domenie publicznej: kliknij, żeby obejrzeć je powiększone, zanim zaczniesz ćwiczyć. Pod każdą jest autor, dzieło i źródło skanu."
      />
      <ul className="mistrzowie__lista">
        {mistrzowie.map((m) => {
          const wModulach = moduly.filter((mod) => mod.patron === m.id);
          return (
            <li key={m.id} id={m.id} className="mistrz">
              <h2 className="mistrz__imie">{m.imie}</h2>
              <p className="mistrz__fakty">
                {m.lata} · {m.kraj} · {m.technika}
              </p>
              <p>{m.opis}</p>
              <p className="mistrz__nauka">
                <strong>Czego się uczyć:</strong> {m.czego_sie_uczyc}
              </p>
              {rycinyMistrza(m.id).length > 0 && (
                <div className="ryciny">
                  {rycinyMistrza(m.id).map((r) => (
                    <RycinaView key={r.id} r={r} />
                  ))}
                </div>
              )}
              <p className="mistrz__linki">
                <a href={commons(m.szukaj)} target="_blank" rel="noreferrer">
                  Więcej plansz w Wikimedia Commons
                </a>
                {wModulach.map((mod) =>
                  mod.gotowy ? (
                    <Link key={mod.id} href={`/moduly/${mod.slug}`}>
                      {mod.id} {mod.tytul}
                    </Link>
                  ) : (
                    <span key={mod.id}>
                      {mod.id} {mod.tytul}
                    </span>
                  ),
                )}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
