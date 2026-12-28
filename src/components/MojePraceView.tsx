'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useKonto } from '@/lib/konto';
import { usePrace, usunPrace, usunTylkoStad, zapiszNaTymKoncie, type Praca } from '@/lib/prace';
import { useStanSynchronizacji } from '@/lib/synchronizacja';
import { Badge, Button, Dialog, StateBlock, useToast } from './ds';
import { FormularzPracy } from './FormularzPracy';
import { KopiaPrac } from './KopiaPrac';
import { Markdown } from './Markdown';
import { NaglowekStrony } from './NaglowekStrony';
import { IKONY, PrzyciskIkona } from './PrzyciskIkona';
import { RysunekWyroznienia } from './RysunekWyroznienia';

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

function KartaPracy({ p, moduly, asystent, onEdytuj }: { p: Praca; moduly: Opcja[]; asystent: boolean; onEdytuj: () => void }) {
  const nazwaModulu = moduly.find((m) => m.value === p.modul)?.label ?? '';
  const tytul = p.tytul || 'Bez tytułu';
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
        <div className="praca__gora">
          <p className="praca__tytul">{tytul}</p>
          <div className="praca__ikony">
            <PrzyciskIkona ikona="edytuj" nazwa={`Edytuj: ${tytul}`} onClick={onEdytuj} />
            <PrzyciskIkona ikona="usun" nazwa={`Usuń: ${tytul}`} onClick={() => setPytaOUsuniecie(true)} />
          </div>
        </div>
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
        {(asystent || zInnegoKonta) && (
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
          </div>
        )}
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
  // The edited work is held here, not in its card: the form outlives a card that another tab or a sync removes, and can say so.
  const [okno, setOkno] = useState<{ praca?: Praca } | null>(parametry.has('modul') ? {} : null);
  const otwarloOkno = useRef<Element | null>(null);

  const otworz = (praca?: Praca) => {
    otwarloOkno.current = document.activeElement;
    setOkno({ praca });
  };
  // The form is unmounted, so the browser does not give the focus back by itself.
  const zamknij = () => {
    setOkno(null);
    requestAnimationFrame(() => {
      const skad = otwarloOkno.current;
      const cel = skad?.isConnected && skad !== document.body ? skad : document.getElementById('dodaj-prace');
      if (cel instanceof HTMLElement) cel.focus({ preventScroll: true });
    });
  };

  return (
    <>
      <NaglowekStrony tytul="Moje prace" />
      <section aria-labelledby="galeria">
        <h2 id="galeria" className="visually-hidden">
          Galeria
        </h2>
        {prace === null ? (
          <StateBlock state="loading" title="Wczytywanie prac" />
        ) : prace.length === 0 ? (
          <div className="moje-prace__pusto">
            <RysunekWyroznienia id="pierwsza-praca" zdobyte={false} />
            <StateBlock
              state="empty"
              title="Tu zawiśnie Twoja pierwsza praca"
              description="Na początek dobry będzie arkusz liści z modułu A1."
              action={<Button variant="secondary" onClick={() => otworz()}>Dodaj nową pracę</Button>}
            />
          </div>
        ) : (
          <ul className="galeria-prac">
            <li className="dodaj-prace">
              <button type="button" id="dodaj-prace" onClick={() => otworz()}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={IKONY.dodaj} />
                </svg>
                Dodaj nową pracę
              </button>
            </li>
            {prace.map((p) => (
              <KartaPracy key={p.id} p={p} moduly={moduly} asystent={asystent} onEdytuj={() => otworz(p)} />
            ))}
          </ul>
        )}
      </section>

      {okno && <FormularzPracy moduly={moduly} praca={okno.praca} modulNaStart={parametry.get('modul') ?? ''} onClose={zamknij} />}

      {prace !== null && (
        <KopiaPrac ile={prace.length}>
          <GdzieSaPrace prace={prace} />
        </KopiaPrac>
      )}
    </>
  );
}
