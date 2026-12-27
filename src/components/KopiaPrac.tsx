'use client';

import { useState, type ReactNode } from 'react';
import { odczytajKopie } from '@/lib/kopiaPrac';
import { dzisiaj } from '@/lib/magazyn';
import { kopiaPrac, wczytajKopie } from '@/lib/prace';
import { Button, Dialog, FileDropzone, useToast } from './ds';

/** One row under the gallery: where the works are kept (`children`), and all of them as one file, to keep or to move to another browser without an account. */
export function KopiaPrac({ ile, children }: { ile: number; children: ReactNode }) {
  const [otwarte, setOtwarte] = useState(false);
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
    <section className="kopia-prac" aria-label="Zapis i kopia prac">
      {children}
      <div className="kopia-prac__akcje">
        <Button variant="secondary" size="sm" onClick={pobierz} disabled={trwa || ile === 0}>
          Pobierz kopię
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setOtwarte(true)}>
          Wczytaj kopię
        </Button>
      </div>
      <Dialog open={otwarte} onClose={() => setOtwarte(false)} title="Wczytaj kopię" size="sm">
        <FileDropzone
          label="Plik kopii"
          prompt="Upuść plik tutaj albo wybierz z urządzenia"
          description="Prace z pliku dołączą do galerii. Nic z niej nie zniknie."
          accept="application/json,.json"
          onFiles={(f) => {
            // the result comes in a toast, which an open dialog would cover
            setOtwarte(false);
            void wczytaj(f[0]);
          }}
        />
      </Dialog>
    </section>
  );
}
