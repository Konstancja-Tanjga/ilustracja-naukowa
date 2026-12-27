'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useKonto } from '@/lib/konto';
import { dzisiaj } from '@/lib/magazyn';
import { dodajPrace, przygotujZdjecie, usePrace, usunPrace, usunTylkoStad, zapiszNaTymKoncie, type Praca } from '@/lib/prace';
import { useStanSynchronizacji } from '@/lib/synchronizacja';
import { Badge, Button, Dialog, FileDropzone, Input, Select, StateBlock, Textarea, useToast } from './ds';
import { KopiaPrac } from './KopiaPrac';
import { Markdown } from './Markdown';

type Opcja = { value: string; label: string };

function useAdresObrazu(b: Blob) {
  const url = useMemo(() => URL.createObjectURL(b), [b]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return url;
}

/** Where the works are kept, in one or two sentences: here only, or on the account too. */
function GdzieSaPrace({ prace }: { prace: Praca[] }) {
  const konto = useKonto();
  const synchro = useStanSynchronizacji();
  if (konto.stan === 'wczytywanie') return null;
  if (konto.stan === 'wylaczone') return <p className="gdzie-prace">Prace są tylko w tej przeglądarce. Co jakiś czas pobierz kopię, żeby ich nie stracić.</p>;
  if (konto.stan === 'gosc') {
    return (
      <p className="gdzie-prace">
        Prace są tylko w tej przeglądarce. <Link href="/konto">Zaloguj się</Link>, a zapiszą się na Twoim koncie i zobaczysz je na każdym urządzeniu.
      </p>
    );
  }
  const inne = prace.filter((p) => p.konto && p.konto !== konto.uzytkownik.id).length;
  const klopot = synchro.stan === 'blad' || synchro.stan === 'offline' || (synchro.stan === 'gotowe' && synchro.prace.bledy > 0);
  return (
    <p className="gdzie-prace" role="status">
      {klopot
        ? 'Część zmian nie jest jeszcze na koncie. Są bezpieczne w tej przeglądarce, spróbuję ponownie za kilka minut.'
        : 'Prace zapisują się na Twoim koncie. Inni użytkownicy ich nie widzą.'}
      {inne > 0 && ` Prace z innego konta: ${inne}. Na tym koncie ich nie ma.`}
    </p>
  );
}

function KartaPracy({ p, nazwaModulu, asystent }: { p: Praca; nazwaModulu: string; asystent: boolean }) {
  const [pytaOUsuniecie, setPytaOUsuniecie] = useState(false);
  const konto = useKonto();
  const zInnegoKonta = konto.stan === 'zalogowana' && !!p.konto && p.konto !== konto.uzytkownik.id;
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
        {konto.stan === 'zalogowana' && !p.konto && (
          <div>
            <Badge tone="neutral">Jeszcze nie na koncie</Badge>
          </div>
        )}
        {zInnegoKonta && (
          <div>
            <Badge tone="neutral">Na innym koncie</Badge>
          </div>
        )}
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
          {zInnegoKonta && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                zapiszNaTymKoncie(p.id).catch((e) => {
                  console.error('[prace] moving a work to this account failed', e);
                  notify({ tone: 'critical', title: 'Nie udało się zapisać pracy na tym koncie', description: 'Przeglądarka odmówiła zapisu.', duration: null });
                })
              }
            >
              Zapisz na tym koncie
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => setPytaOUsuniecie(true)}>
            Usuń
          </Button>
        </div>
        <Dialog
          open={pytaOUsuniecie}
          onClose={() => setPytaOUsuniecie(false)}
          title="Usunąć tę pracę?"
          size="sm"
          footer={
            <>
              <Button variant="secondary" onClick={() => setPytaOUsuniecie(false)}>
                Zostaw
              </Button>
              <Button
                tone="critical"
                onClick={async () => {
                  try {
                    await (zInnegoKonta ? usunTylkoStad(p.id) : usunPrace(p));
                    notify({ tone: 'info', title: 'Praca usunięta' });
                  } catch (e) {
                    console.error('[prace] usunięcie się nie udało', e);
                    setPytaOUsuniecie(false);
                    notify({ tone: 'critical', title: 'Nie udało się usunąć pracy', description: 'Przeglądarka odmówiła zapisu.', duration: null });
                  }
                }}
              >
                Usuń
              </Button>
            </>
          }
        >
          <p>
            „{p.tytul || 'Bez tytułu'}” zniknie z tej przeglądarki
            {zInnegoKonta
              ? '. Na koncie, na którym jest zapisana, zostanie.'
              : `${p.konto ? ', z konta i z innych urządzeń' : ''}. Tego nie da się cofnąć.`}
          </p>
        </Dialog>
      </div>
    </li>
  );
}

export function MojePraceView({ moduly, asystent }: { moduly: Opcja[]; asystent: boolean }) {
  const prace = usePrace();
  const parametry = useSearchParams();
  // A link from a lesson or the herbarium names the module: it comes to add a work.
  const [modul, setModul] = useState(parametry.get('modul') ?? '');
  const [dodaje, setDodaje] = useState(parametry.has('modul'));
  const [blad, setBlad] = useState('');
  const [tytul, setTytul] = useState('');
  const [notatka, setNotatka] = useState('');
  const [plik, setPlik] = useState<File | null>(null);
  const [zapisuje, setZapisuje] = useState(false);
  const { notify } = useToast();
  const nazwa = (slug: string) => moduly.find((m) => m.value === slug)?.label ?? '';

  async function dodaj() {
    if (!plik) return;
    setBlad('');
    setZapisuje(true);
    try {
      const obraz = await przygotujZdjecie(plik);
      // Asks the browser not to clear the gallery when it runs short of space; it may refuse.
      void navigator.storage?.persist?.().catch(() => false);
      await dodajPrace({ id: crypto.randomUUID(), modul, tytul: tytul.trim(), notatka: notatka.trim(), data: dzisiaj(), obraz });
      setPlik(null);
      setTytul('');
      setNotatka('');
      setDodaje(false);
      notify({ tone: 'success', title: 'Praca dodana do galerii' });
    } catch (e) {
      console.error('[prace] zapis się nie udał', e);
      setBlad('Nie udało się zapisać pracy: przeglądarka odmówiła zapisu. Spróbuj mniejszego zdjęcia.');
    } finally {
      setZapisuje(false);
    }
  }

  return (
    <>
      <section aria-labelledby="galeria">
        <h2 id="galeria" className="visually-hidden">
          Galeria
        </h2>
        <div className="moje-prace__pasek">
          <GdzieSaPrace prace={prace ?? []} />
          <Button onClick={() => setDodaje(true)}>Dodaj pracę</Button>
        </div>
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

      <Dialog
        open={dodaje}
        // closing would not stop a save already on its way, and would hide its failure
        onClose={() => !zapisuje && setDodaje(false)}
        title="Dodaj pracę"
        size="lg"
        footer={
          <>
            <Button variant="secondary" disabled={zapisuje} onClick={() => setDodaje(false)}>
              Anuluj
            </Button>
            <Button onClick={dodaj} disabled={!plik || zapisuje}>
              {zapisuje ? 'Zapisuję…' : 'Dodaj do galerii'}
            </Button>
          </>
        }
      >
        <div className="dodaj-prace">
          <div className="dodaj-prace__zdjecie">
            <FileDropzone
              prompt={plik ? 'Zmień zdjęcie' : 'Upuść zdjęcie tutaj albo wybierz z urządzenia'}
              label="Zdjęcie pracy"
              description="Z góry, w dziennym świetle. Zmniejszamy je do 1600 px i usuwamy dane GPS."
              accept="image/*"
              onFiles={(f) => {
                setBlad('');
                setPlik(f[0] ?? null);
              }}
            />
            {plik && (
              <p className="dodaj-prace__plik" role="status">
                Wybrane: {plik.name}
              </p>
            )}
          </div>
          <div className="dodaj-prace__pola">
            <Select label="Moduł" options={[{ value: '', label: 'Poza kursem' }, ...moduly]} value={modul} onChange={(e) => setModul(e.target.value)} />
            <Input label="Tytuł" maxLength={300} value={tytul} onChange={(e) => setTytul(e.target.value)} placeholder="np. Liść klonu, grafit" />
            <Textarea label="Notatka" maxLength={10000} rows={2} value={notatka} onChange={(e) => setNotatka(e.target.value)} description="Okaz, materiały, czas, co było trudne." />
          </div>
          {blad && (
            <p className="dodaj-prace__blad" role="alert">
              {blad}
            </p>
          )}
        </div>
      </Dialog>

      {prace !== null && <KopiaPrac ile={prace.length} />}
    </>
  );
}
