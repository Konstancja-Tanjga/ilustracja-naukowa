'use client';

import { useSyncExternalStore } from 'react';

/**
 * "Moje prace": photos of my drawings and paintings, kept in this browser's
 * IndexedDB (they are too big for localStorage). Each photo is re-encoded to
 * a JPEG of at most 1600 px on its longer side, which also strips EXIF and
 * GPS. The assistant's feedback is saved with the work it was about.
 */
export type Praca = {
  id: string;
  /** Module slug, or '' for a work outside the course. */
  modul: string;
  tytul: string;
  notatka: string;
  /** Local date, YYYY-MM-DD. */
  data: string;
  obraz: Blob;
  ocena?: { tekst: string; data: string; lekcja?: string };
};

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
  });
}

let pamiec: Praca[] | null = null;
const sluchacze = new Set<() => void>();
const oglos = () => sluchacze.forEach((s) => s());

async function wczytaj() {
  const wszystkie = await transakcja<Praca[]>('readonly', (s) => s.getAll() as IDBRequest<Praca[]>);
  pamiec = wszystkie.sort((a, b) => b.data.localeCompare(a.data) || b.id.localeCompare(a.id));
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

export async function zapiszPrace(p: Praca) {
  await transakcja('readwrite', (s) => s.put(p));
  await wczytaj();
}

export async function usunPrace(id: string) {
  await transakcja('readwrite', (s) => s.delete(id));
  await wczytaj();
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
