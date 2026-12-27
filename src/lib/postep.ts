'use client';

import { useCallback } from 'react';
import { dzisiaj, utworzMagazyn } from './magazyn';
import type { Postep, Slady } from './scalanie';

export type { Postep };

export function isPostep(value: unknown): value is Postep {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((v) => typeof v === 'string')
  );
}

function isSlady(value: unknown): value is Slady {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every(
      (v) =>
        typeof v === 'object' &&
        v !== null &&
        typeof (v as { zmieniono?: unknown }).zmieniono === 'string' &&
        ((v as { ukonczona_dnia?: unknown }).ukonczona_dnia === null ||
          typeof (v as { ukonczona_dnia?: unknown }).ukonczona_dnia === 'string'),
    )
  );
}

export const magazynPostepu = utworzMagazyn<Postep>('in:postep:v1', isPostep);
/** When each lesson last changed on this device, so the account can tell the newer change (scalanie.ts). */
export const magazynSladow = utworzMagazyn<Slady>('in:postep:slady:v1', isSlady);

export const kluczLekcji = (modul: string, lekcja: string) => `${modul}/${lekcja}`;

/**
 * Course progress in localStorage. `postep` is `null` until the browser copy
 * has been read. `ustaw` returns whether the change was actually saved.
 */
export function usePostep() {
  const postep = magazynPostepu.useMagazyn();

  const ustaw = useCallback((klucz: string, ukonczona: boolean) => {
    const next = { ...magazynPostepu.odczytajAktualne() };
    if (ukonczona) next[klucz] = next[klucz] ?? dzisiaj();
    else delete next[klucz];
    const zapisane = magazynPostepu.zapisz(next);
    if (zapisane) {
      magazynSladow.zapisz({
        ...magazynSladow.odczytajAktualne(),
        [klucz]: { zmieniono: new Date().toISOString(), ukonczona_dnia: next[klucz] ?? null },
      });
    }
    return zapisane;
  }, []);

  return { postep, ustaw };
}
