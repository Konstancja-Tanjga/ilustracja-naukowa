'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase, useKonto } from '@/lib/konto';
import { dzisiaj } from '@/lib/magazyn';
import { blobNaDataUrl, przygotujZdjecie, usePrace, zapiszOcene } from '@/lib/prace';
import { Button, FileDropzone, Select, StateBlock, Textarea, useToast } from './ds';
import { Markdown } from './Markdown';
import { PrzyciskGoogle } from './PrzyciskGoogle';

type Lista = { modul: string; modulTytul: string; lekcja: string; tytul: string; lista: string[] };

/** The assistant is for people signed in: every answer costs, so it is counted per account. */
export function AsystentView({ listy }: { listy: Lista[] }) {
  const konto = useKonto();
  if (konto.stan === 'wczytywanie') return <StateBlock state="loading" title="Wczytywanie konta" />;
  if (konto.stan !== 'zalogowana') {
    return (
      <section className="konto">
        <p>Zaloguj się, żeby zapytać asystenta. Masz 10 pytań dziennie.</p>
        <PrzyciskGoogle />
      </section>
    );
  }
  return <Pytanie listy={listy} />;
}

function Pytanie({ listy }: { listy: Lista[] }) {
  const p = useSearchParams();
  const prace = usePrace();
  const { notify } = useToast();
  const [klucz, setKlucz] = useState(() => {
    const l = listy.find((x) => x.modul === p.get('modul') && (!p.get('lekcja') || x.lekcja === p.get('lekcja')));
    return l ? `${l.modul}/${l.lekcja}` : '';
  });
  const [idPracy, setIdPracy] = useState(p.get('praca') ?? '');
  const [plik, setPlik] = useState<File | null>(null);
  const [pytanie, setPytanie] = useState('');
  const [odpowiedz, setOdpowiedz] = useState('');
  const [stan, setStan] = useState<'gotowy' | 'mysli' | 'blad'>('gotowy');
  const [blad, setBlad] = useState('');
  const przerwij = useRef<AbortController | null>(null);
  useEffect(() => () => przerwij.current?.abort(), []);

  const lista = listy.find((l) => `${l.modul}/${l.lekcja}` === klucz);
  const praca = prace?.find((x) => x.id === idPracy);
  const podglad = useMemo(() => (plik ? URL.createObjectURL(plik) : praca ? URL.createObjectURL(praca.obraz) : null), [plik, praca]);
  useEffect(() => () => {
    if (podglad) URL.revokeObjectURL(podglad);
  }, [podglad]);

  async function zapytaj() {
    setStan('mysli');
    setOdpowiedz('');
    setBlad('');
    przerwij.current?.abort();
    const ac = new AbortController();
    przerwij.current = ac;
    try {
      const blob = plik ? await przygotujZdjecie(plik, 1280) : praca ? praca.obraz : null;
      const obraz = blob ? await blobNaDataUrl(blob) : undefined;
      const sesja = await supabase()?.auth.getSession();
      const r = await fetch('/api/asystent', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${sesja?.data.session?.access_token ?? ''}` },
        body: JSON.stringify({ obraz, pytanie, lekcja: lista ? `${lista.modulTytul}, ${lista.tytul}` : undefined, lista: lista?.lista }),
        signal: ac.signal,
      });
      if (!r.ok || !r.body) {
        const j = (await r.json().catch(() => null)) as { blad?: string } | null;
        throw new Error(j?.blad ?? 'Asystent nie odpowiedział.');
      }
      const czytnik = r.body.getReader();
      const dekoder = new TextDecoder();
      let tekst = '';
      for (;;) {
        const { done, value } = await czytnik.read();
        if (done) break;
        tekst += dekoder.decode(value, { stream: true });
        setOdpowiedz(tekst);
      }
      // The model failed after the answer had started: the stream just ends.
      if (!tekst.trim()) throw new Error('Asystent nie odpowiedział. Spróbuj za chwilę.');
      setStan('gotowy');
      if (praca) {
        const zapisana = await zapiszOcene(praca.id, { tekst, data: dzisiaj(), lekcja: lista?.tytul }).catch((e) => {
          console.error('[prace] saving the feedback failed', e);
          return false;
        });
        if (!zapisana) notify({ tone: 'critical', title: 'Ocena nie zapisała się przy pracy', description: 'Skopiuj ją z tej strony, jeśli chcesz ją zachować.', duration: null });
      }
    } catch (e) {
      if (ac.signal.aborted) return;
      setBlad(e instanceof Error ? e.message : 'Coś poszło nie tak.');
      setStan('blad');
    }
  }

  const opcjePrac = (prace ?? []).map((x) => ({ value: x.id, label: `${x.data} · ${x.tytul || 'Bez tytułu'}` }));

  return (
    <div className="asystent__uklad">
      <section className="asystent__pytanie" aria-label="Pytanie do asystenta">
        <Select
          label="Lekcja"
          description="Asystent oceni pracę według listy kontrolnej tej lekcji."
          options={[{ value: '', label: 'Bez lekcji, pytanie ogólne' }, ...listy.map((l) => ({ value: `${l.modul}/${l.lekcja}`, label: `${l.modulTytul}: ${l.tytul}` }))]}
          value={klucz}
          onChange={(e) => setKlucz(e.target.value)}
        />
        {lista && (
          <ul className="asystent__lista">
            {lista.lista.map((pkt) => (
              <li key={pkt}>{pkt}</li>
            ))}
          </ul>
        )}
        {opcjePrac.length > 0 && (
          <Select
            label="Praca z galerii"
            options={[{ value: '', label: 'Żadna' }, ...opcjePrac]}
            value={idPracy}
            onChange={(e) => {
              setIdPracy(e.target.value);
              setPlik(null);
            }}
            description="Ocena zapisze się przy tej pracy."
          />
        )}
        <FileDropzone
          prompt="Upuść zdjęcie tutaj albo wybierz z urządzenia"
          label="Albo nowe zdjęcie"
          description="Nie trafi do galerii. Żeby zachować ocenę, dodaj pracę najpierw w Moich pracach."
          accept="image/*"
          onFiles={(f) => {
            setPlik(f[0] ?? null);
            setIdPracy('');
          }}
        />
        <Textarea label="Pytanie (opcjonalnie)" rows={3} value={pytanie} onChange={(e) => setPytanie(e.target.value)} placeholder="np. Dlaczego mój liść wygląda płasko?" />
        <Button onClick={zapytaj} disabled={stan === 'mysli' || (!plik && !praca && !pytanie.trim())}>
          {stan === 'mysli' ? 'Asystent patrzy…' : plik || praca ? 'Oceń pracę' : 'Zapytaj'}
        </Button>
      </section>
      <section className="asystent__odpowiedz" aria-live="polite" aria-label="Odpowiedź asystenta">
        {podglad && (
          // eslint-disable-next-line @next/next/no-img-element -- a local blob
          <img className="asystent__podglad" src={podglad} alt="Praca do oceny" />
        )}
        {stan === 'blad' && <StateBlock state="error" title="Asystent nie odpowiedział" description={blad} />}
        {odpowiedz ? <Markdown source={odpowiedz} baseDir="" /> : stan === 'mysli' ? <StateBlock state="loading" title="Asystent patrzy na pracę" /> : null}
      </section>
    </div>
  );
}
