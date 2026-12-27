'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { dzisiaj } from '@/lib/magazyn';
import { przygotujZdjecie, usePrace, usunPrace, zapiszPrace, type Praca } from '@/lib/prace';
import { Button, FileDropzone, Input, Select, StateBlock, Textarea, useToast } from './ds';
import { Markdown } from './Markdown';

type Opcja = { value: string; label: string };

function useAdresObrazu(b: Blob) {
  const url = useMemo(() => URL.createObjectURL(b), [b]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return url;
}

function KartaPracy({ p, nazwaModulu, asystent }: { p: Praca; nazwaModulu: string; asystent: boolean }) {
  const url = useAdresObrazu(p.obraz);
  const { notify } = useToast();
  return (
    <li className="praca">
      <a href={url} target="_blank" rel="noreferrer" className="praca__obraz">
        {/* eslint-disable-next-line @next/next/no-img-element -- a local blob, nothing to optimise */}
        <img src={url} alt={p.tytul || 'Moja praca'} />
      </a>
      <div className="praca__opis">
        <p className="praca__tytul">{p.tytul || 'Bez tytułu'}</p>
        <p className="praca__meta">
          {p.data}
          {nazwaModulu && ` · ${nazwaModulu}`}
        </p>
        {p.notatka && <p className="praca__notatka">{p.notatka}</p>}
        {p.ocena && (
          <details className="praca__ocena">
            <summary>Ocena asystenta ({p.ocena.data})</summary>
            <Markdown source={p.ocena.tekst} baseDir="" />
          </details>
        )}
        <div className="praca__akcje">
          {asystent && (
            <Link className="bh-button bh-button--secondary bh-button--sm bh-focusable button-link" href={`/asystent?praca=${p.id}${p.modul ? `&modul=${p.modul}` : ''}`}>
              {p.ocena ? 'Oceń jeszcze raz' : 'Oceń z asystentem'}
            </Link>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              await usunPrace(p.id);
              notify({ tone: 'info', title: 'Praca usunięta' });
            }}
          >
            Usuń
          </Button>
        </div>
      </div>
    </li>
  );
}

export function MojePraceView({ moduly, asystent }: { moduly: Opcja[]; asystent: boolean }) {
  const prace = usePrace();
  const parametry = useSearchParams();
  const [modul, setModul] = useState(parametry.get('modul') ?? '');
  const [tytul, setTytul] = useState('');
  const [notatka, setNotatka] = useState('');
  const [plik, setPlik] = useState<File | null>(null);
  const [zapisuje, setZapisuje] = useState(false);
  const { notify } = useToast();
  const nazwa = (slug: string) => moduly.find((m) => m.value === slug)?.label ?? '';

  async function dodaj() {
    if (!plik) return;
    setZapisuje(true);
    try {
      const obraz = await przygotujZdjecie(plik);
      await zapiszPrace({ id: crypto.randomUUID(), modul, tytul: tytul.trim(), notatka: notatka.trim(), data: dzisiaj(), obraz });
      setPlik(null);
      setTytul('');
      setNotatka('');
      notify({ tone: 'success', title: 'Praca dodana', description: 'Jest w galerii poniżej.' });
    } catch (e) {
      console.error('[prace] zapis się nie udał', e);
      notify({ tone: 'critical', title: 'Nie udało się zapisać pracy', description: 'Przeglądarka odmówiła zapisu. Spróbuj mniejszego zdjęcia.', duration: null });
    } finally {
      setZapisuje(false);
    }
  }

  return (
    <>
      <section className="dodaj-prace" aria-labelledby="dodaj">
        <h2 id="dodaj" className="sekcja__tytul">Dodaj pracę</h2>
        <FileDropzone
          prompt="Upuść zdjęcie tutaj albo wybierz z urządzenia"
          label="Zdjęcie pracy"
          description="JPEG albo PNG. Zdjęcie z góry, w dziennym świetle. Zmniejszamy je do 1600 px i usuwamy dane GPS."
          accept="image/*"
          onFiles={(f) => setPlik(f[0] ?? null)}
        />
        {plik && <p className="dodaj-prace__plik">Wybrane: {plik.name}</p>}
        <Select label="Moduł" options={[{ value: '', label: 'Poza kursem' }, ...moduly]} value={modul} onChange={(e) => setModul(e.target.value)} />
        <Input label="Tytuł" value={tytul} onChange={(e) => setTytul(e.target.value)} placeholder="np. Liść klonu, grafit" />
        <Textarea label="Notatka" rows={3} value={notatka} onChange={(e) => setNotatka(e.target.value)} description="Okaz, materiały, czas, co było trudne." />
        <Button onClick={dodaj} disabled={!plik || zapisuje}>
          {zapisuje ? 'Zapisuję…' : 'Dodaj do galerii'}
        </Button>
      </section>

      <section aria-labelledby="galeria">
        <h2 id="galeria" className="sekcja__tytul">Galeria</h2>
        {prace === null ? (
          <StateBlock state="loading" title="Wczytywanie prac" />
        ) : prace.length === 0 ? (
          <StateBlock state="empty" title="Jeszcze nie ma prac" description="Pierwsza praca to arkusz liści z modułu A1." />
        ) : (
          <ul className="galeria-prac">
            {prace.map((p) => (
              <KartaPracy key={p.id} p={p} nazwaModulu={nazwa(p.modul)} asystent={asystent} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
