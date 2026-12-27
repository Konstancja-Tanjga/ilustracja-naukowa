'use client';

import { useState } from 'react';
import { dzisiaj } from '@/lib/magazyn';
import { dodajPrace, przygotujZdjecie, zapiszOpis, type Praca } from '@/lib/prace';
import { Button, Dialog, FileDropzone, Input, Select, Textarea, useToast } from './ds';

type Opcja = { value: string; label: string };

/**
 * The dialog that adds a work or, given `praca`, changes its description. It
 * is mounted for one use, so it always starts from what is stored.
 */
export function FormularzPracy({ moduly, praca, modulNaStart = '', onClose }: { moduly: Opcja[]; praca?: Praca; modulNaStart?: string; onClose: () => void }) {
  const [modul, setModul] = useState(praca?.modul ?? modulNaStart);
  const [tytul, setTytul] = useState(praca?.tytul ?? '');
  const [notatka, setNotatka] = useState(praca?.notatka ?? '');
  const [plik, setPlik] = useState<File | null>(null);
  const [zapisuje, setZapisuje] = useState(false);
  const [blad, setBlad] = useState('');
  const { notify } = useToast();

  async function zapisz() {
    const opis = { modul, tytul: tytul.trim(), notatka: notatka.trim() };
    setBlad('');
    setZapisuje(true);
    try {
      if (praca) {
        if (!(await zapiszOpis(praca.id, opis))) {
          setBlad('Tej pracy już nie ma w galerii: usunięto ją w innej karcie albo na innym urządzeniu.');
          return;
        }
      } else if (plik) {
        const obraz = await przygotujZdjecie(plik);
        // Asks the browser not to clear the gallery when it runs short of space; it may refuse.
        void navigator.storage?.persist?.().catch(() => false);
        await dodajPrace({ id: crypto.randomUUID(), ...opis, data: dzisiaj(), obraz });
      }
      onClose();
      notify({ tone: 'success', title: praca ? 'Zmiany zapisane' : 'Praca dodana do galerii' });
    } catch (e) {
      console.error('[prace] saving a work failed', e);
      setBlad(praca ? 'Nie udało się zapisać zmian: przeglądarka odmówiła zapisu.' : 'Nie udało się zapisać pracy: przeglądarka odmówiła zapisu. Spróbuj mniejszego zdjęcia.');
    } finally {
      setZapisuje(false);
    }
  }

  return (
    <Dialog
      open
      // closing would not stop a save already on its way, and would hide its failure
      onClose={() => !zapisuje && onClose()}
      title={praca ? 'Edytuj pracę' : 'Dodaj nową pracę'}
      footer={
        <>
          <Button variant="secondary" disabled={zapisuje} onClick={onClose}>
            Anuluj
          </Button>
          <Button onClick={zapisz} disabled={(!praca && !plik) || zapisuje}>
            {zapisuje ? 'Zapisuję…' : praca ? 'Zapisz zmiany' : 'Dodaj do galerii'}
          </Button>
        </>
      }
    >
      <div className="formularz-pracy">
        {!praca && (
          <FileDropzone
            prompt={plik ? 'Zmień zdjęcie' : 'Upuść zdjęcie tutaj albo wybierz z urządzenia'}
            label="Zdjęcie pracy"
            description="JPEG albo PNG. Zdjęcie z góry, w dziennym świetle. Zmniejszamy je do 1600 px i usuwamy dane GPS."
            accept="image/*"
            onFiles={(f) => setPlik(f[0] ?? null)}
          />
        )}
        {plik && (
          <p className="formularz-pracy__plik" role="status">
            Wybrane: {plik.name}
          </p>
        )}
        <Select label="Moduł" options={[{ value: '', label: 'Poza kursem' }, ...moduly]} value={modul} onChange={(e) => setModul(e.target.value)} />
        <Input label="Tytuł" maxLength={300} value={tytul} onChange={(e) => setTytul(e.target.value)} placeholder="np. Liść klonu, grafit" />
        <Textarea label="Notatka" maxLength={10000} rows={praca ? 5 : 2} value={notatka} onChange={(e) => setNotatka(e.target.value)} description="Okaz, materiały, czas, co było trudne." />
        {blad && (
          <p className="formularz-pracy__blad" role="alert">
            {blad}
          </p>
        )}
      </div>
    </Dialog>
  );
}
