'use client';

import { useState } from 'react';
import { odczytajKopie } from '@/lib/kopiaPrac';
import { dzisiaj } from '@/lib/magazyn';
import { kopiaPrac, wczytajKopie } from '@/lib/prace';
import { Button, FileDropzone, useToast } from './ds';

/** All works as one file, to keep or to move to another browser without an account. */
export function KopiaPrac({ ile }: { ile: number }) {
  const [trwa, setTrwa] = useState(false);
  const { notify } = useToast();

  async function pobierz() {
    setTrwa(true);
    try {
      const url = URL.createObjectURL(await kopiaPrac());
      const a = document.createElement('a');
      a.href = url;
      a.download = `moje-prace-${dzisiaj()}.json`;
      a.click();
      // The download reads the address after the click returns.
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (e) {
      console.error('[prace] the backup failed', e);
      notify({ tone: 'critical', title: 'Nie udało się przygotować kopii', description: 'Prace w galerii są bez zmian.', duration: null });
    } finally {
      setTrwa(false);
    }
  }

  async function wczytaj(plik: File | undefined) {
    if (!plik) return;
    setTrwa(true);
    try {
      const k = odczytajKopie(await plik.text());
      if (!k.ok) {
        notify({ tone: 'critical', title: 'Nie wczytano kopii', description: k.blad, duration: null });
        return;
      }
      const { dodane, pominiete } = await wczytajKopie(k.prace);
      notify({ tone: 'success', title: 'Kopia wczytana', description: `Prace wczytane: ${dodane}. Już były w galerii: ${pominiete}.` });
    } catch (e) {
      console.error('[prace] loading the backup failed', e);
      notify({ tone: 'critical', title: 'Nie wczytano kopii', description: 'Przeglądarka odmówiła zapisu. Galeria jest bez zmian.', duration: null });
    } finally {
      setTrwa(false);
    }
  }

  return (
    <section className="kopia-prac" aria-labelledby="kopia">
      <h2 id="kopia" className="sekcja__tytul">Kopia zapasowa</h2>
      <p>Wszystkie prace ze zdjęciami i notatkami w jednym pliku. Działa też bez konta.</p>
      <div>
        <Button variant="secondary" onClick={pobierz} disabled={trwa || ile === 0}>
          Pobierz kopię
        </Button>
      </div>
      <FileDropzone
        label="Wczytaj kopię"
        prompt="Upuść plik kopii albo wybierz z urządzenia"
        description="Prace z pliku dołączą do galerii. Nic z niej nie zniknie."
        accept="application/json,.json"
        onFiles={(f) => void wczytaj(f[0])}
      />
    </section>
  );
}
