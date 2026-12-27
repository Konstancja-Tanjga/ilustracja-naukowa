'use client';

import { useSyncExternalStore } from 'react';
import { czesciKopii, type PracaZKopii } from './kopiaPrac';
import { utworzMagazyn } from './magazyn';
import { czas, pozniejNiz, type OpisPracy, type Usuniete } from './scalaniePrac';

/**
 * "Moje prace": photos of my drawings and paintings, kept in this browser's
 * IndexedDB (they are too big for localStorage). Each photo is re-encoded to
 * a JPEG of at most 1600 px on its longer side, which also strips EXIF and
 * GPS. The assistant's feedback is saved with the work it was about. Signed
 * in, the works also go to the account (synchronizacjaPrac.ts).
 */
export type Praca = OpisPracy & { obraz: Blob };

const czyUsuniete = (v: unknown): v is Usuniete =>
  typeof v === 'object' &&
  v !== null &&
  !Array.isArray(v) &&
  Object.values(v).every((u) => typeof u === 'object' && u !== null && typeof (u as { zmieniono?: unknown }).zmieniono === 'string');

/** Works deleted here, kept until the account hears of it. */
export const magazynUsunietych = utworzMagazyn<Usuniete>('in:prace:usuniete:v1', czyUsuniete);

const BAZA = 'in-prace';
const MAGAZYN = 'prace';

function otworz(): Promise<IDBDatabase> {
  return new Promise((ok, blad) => {
    const r = indexedDB.open(BAZA, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(MAGAZYN, { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => blad(r.error);
  });
}

async function transakcja<T>(tryb: IDBTransactionMode, cb: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await otworz();
  return new Promise((ok, blad) => {
    const t = db.transaction(MAGAZYN, tryb);
    const r = cb(t.objectStore(MAGAZYN));
    t.oncomplete = () => ok(r.result);
    t.onerror = () => blad(t.error);
    t.onabort = () => blad(t.error);
  }).finally(() => db.close()) as Promise<T>;
}

/** Changes the works in one transaction: `cb` gets the store and must only use its requests. */
async function zmien(cb: (s: IDBObjectStore) => void): Promise<void> {
  const db = await otworz();
  return new Promise<void>((ok, blad) => {
    const t = db.transaction(MAGAZYN, 'readwrite');
    t.oncomplete = () => ok();
    t.onerror = () => blad(t.error);
    t.onabort = () => blad(t.error);
    cb(t.objectStore(MAGAZYN));
  }).finally(() => db.close());
}

let pamiec: Praca[] | null = null;
const sluchacze = new Set<() => void>();
const oglos = () => sluchacze.forEach((s) => s());

/** The works as they are stored now. */
export const odczytajPrace = () => transakcja<Praca[]>('readonly', (s) => s.getAll() as IDBRequest<Praca[]>);

const poZmianie = new Set<() => void>();
/** Calls `cb` after a change made here by hand (not one the account brought). Returns the unsubscribe. */
export function naZmianePrac(cb: () => void) {
  poZmianie.add(cb);
  return () => {
    poZmianie.delete(cb);
  };
}

async function wczytaj() {
  const wszystkie = await odczytajPrace();
  pamiec = wszystkie.sort((a, b) => b.data.localeCompare(a.data) || (b.zmieniono ?? '').localeCompare(a.zmieniono ?? '') || b.id.localeCompare(a.id));
  oglos();
}

function subskrybuj(cb: () => void) {
  sluchacze.add(cb);
  if (pamiec === null)
    wczytaj().catch((e) => {
      // No IndexedDB (private mode, blocked storage): show an empty gallery instead of a spinner forever.
      console.error('[prace] nie udało się wczytać prac', e);
      pamiec = [];
      oglos();
    });
  return () => sluchacze.delete(cb);
}

/** My works, newest first; `null` until IndexedDB has been read. */
export function usePrace() {
  return useSyncExternalStore(
    subskrybuj,
    () => pamiec,
    () => null,
  );
}

/** Adds a new work. */
export async function dodajPrace(p: Praca) {
  await transakcja('readwrite', (s) => s.put({ ...p, zmieniono: new Date().toISOString() }));
  await wczytaj();
  poZmianie.forEach((cb) => cb());
}

/** Changes a stored work as it is now, in one transaction. `false` when it is gone: a change never brings it back. */
async function zmienPrace(id: string, zmiana: (p: Praca) => Praca): Promise<boolean> {
  let jest = false;
  await zmien((s) => {
    const r = s.get(id) as IDBRequest<Praca | undefined>;
    r.onsuccess = () => {
      if (!r.result) return;
      jest = true;
      s.put(zmiana(r.result));
    };
  });
  await wczytaj();
  if (jest) poZmianie.forEach((cb) => cb());
  return jest;
}

/** Saves the assistant's feedback with its work. */
export const zapiszOcene = (id: string, ocena: NonNullable<Praca['ocena']>) =>
  zmienPrace(id, (p) => ({ ...p, ocena, zmieniono: pozniejNiz(p.zmieniono) }));

/** Changes a work's title, note and module; the photo and the date it was added stay. */
export const zapiszOpis = (id: string, opis: Pick<Praca, 'tytul' | 'notatka' | 'modul'>) =>
  zmienPrace(id, (p) => ({ ...p, ...opis, zmieniono: pozniejNiz(p.zmieniono) }));

/** Lets a work synced with another account go to the one signed in now, with the next pass. The other account keeps its own. */
export const zapiszNaTymKoncie = (id: string) =>
  zmienPrace(id, (p) => {
    const bezKonta = { ...p };
    delete bezKonta.konto;
    return bezKonta;
  });

/** Deletes a work from this browser only; the account it was synced with keeps it. */
export async function usunTylkoStad(id: string) {
  await transakcja('readwrite', (s) => s.delete(id));
  await wczytaj();
}

/** Deletes a work here and, for a signed-in person, on the account with the next pass. */
export async function usunPrace(p: Praca) {
  // The note comes first: were it missing, the next pass would bring the work back from the account.
  const zmieniono = pozniejNiz(p.zmieniono);
  if (!magazynUsunietych.zapisz({ ...magazynUsunietych.odczytajAktualne(), [p.id]: { zmieniono, ...(p.konto ? { konto: p.konto } : {}) } })) {
    throw new Error('the browser refused to note the deletion');
  }
  await transakcja('readwrite', (s) => s.delete(p.id));
  await wczytaj();
  poZmianie.forEach((cb) => cb());
}

/** Saves what the account says, unless the work changed or was deleted here since `bylo` was read. */
export async function zapiszZKonta(p: Praca, bylo: Praca | null) {
  await zmien((s) => {
    const r = s.get(p.id) as IDBRequest<Praca | undefined>;
    r.onsuccess = () => {
      const teraz = r.result;
      if (bylo ? teraz && teraz.zmieniono === bylo.zmieniono : !teraz) s.put(p);
    };
  });
  await wczytaj();
}

/** Deletes a work deleted on another device, unless it changed here since `bylo` was read. */
export async function usunZKonta(bylo: Praca) {
  await zmien((s) => {
    const r = s.get(bylo.id) as IDBRequest<Praca | undefined>;
    r.onsuccess = () => {
      if (r.result && r.result.zmieniono === bylo.zmieniono) s.delete(bylo.id);
    };
  });
  await wczytaj();
}

/** All works as one file to keep. */
export async function kopiaPrac(): Promise<Blob> {
  const prace = await odczytajPrace();
  const zObrazami = [];
  for (const p of prace) zObrazami.push({ ...p, obraz: await blobNaDataUrl(p.obraz) });
  return new Blob(czesciKopii(zObrazami, new Date().toISOString()), { type: 'application/json' });
}

/**
 * Adds a backup's works to the gallery, all or none. One already here stays
 * unless the backup's is newer. A work brought back keeps the time it was
 * changed and is marked `przywrocona`, so it returns from a deletion the
 * account remembers but does not replace a newer version there.
 */
export async function wczytajKopie(zKopii: PracaZKopii[]) {
  const dodane: string[] = [];
  await zmien((s) => {
    for (const { jpeg, ...opis } of zKopii) {
      const r = s.get(opis.id) as IDBRequest<Praca | undefined>;
      r.onsuccess = () => {
        const tu = r.result;
        if (tu && czas(tu.zmieniono) >= czas(opis.zmieniono)) return;
        s.put({ ...opis, przywrocona: true, obraz: new Blob([jpeg], { type: 'image/jpeg' }), ...(tu?.konto ? { konto: tu.konto } : {}) });
        dodane.push(opis.id);
      };
    }
  });
  const usuniete = { ...magazynUsunietych.odczytajAktualne() };
  for (const id of dodane) delete usuniete[id];
  magazynUsunietych.zapisz(usuniete);
  await wczytaj();
  poZmianie.forEach((cb) => cb());
  return { dodane: dodane.length, pominiete: zKopii.length - dodane.length };
}

/** Re-encodes a photo to a JPEG of at most `bok` px on its longer side (drops EXIF/GPS). */
export async function przygotujZdjecie(plik: File, bok = 1600): Promise<Blob> {
  const bitmapa = await createImageBitmap(plik);
  const skala = Math.min(1, bok / Math.max(bitmapa.width, bitmapa.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmapa.width * skala);
  canvas.height = Math.round(bitmapa.height * skala);
  canvas.getContext('2d')!.drawImage(bitmapa, 0, 0, canvas.width, canvas.height);
  bitmapa.close();
  return new Promise((ok, blad) => canvas.toBlob((b) => (b ? ok(b) : blad(new Error('toBlob'))), 'image/jpeg', 0.86));
}

export function blobNaDataUrl(b: Blob): Promise<string> {
  return new Promise((ok, blad) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => blad(r.error);
    r.readAsDataURL(b);
  });
}
