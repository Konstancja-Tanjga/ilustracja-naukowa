'use client';

import { useSyncExternalStore } from 'react';
import { supabase } from './konto';
import { magazynPostepu, magazynSladow } from './postep';
import { scal, type WierszPostepu } from './scalanie';

/*
 * Keeps finished lessons in step with the account: read the account's rows,
 * merge them with this browser's by the newer change (scalanie.ts), save the
 * result here and send the account what it lacks. Local-first: without a
 * connection nothing is lost, the next pass sends it.
 */

export type StanSynchronizacji =
  | { stan: 'czeka' }
  | { stan: 'trwa' }
  | { stan: 'gotowe'; kiedy: string; pobrane: number; wyslane: number }
  | { stan: 'offline' }
  | { stan: 'blad'; opis: string };

let biezacy: StanSynchronizacji = { stan: 'czeka' };
const sluchacze = new Set<() => void>();
function ustawStan(s: StanSynchronizacji) {
  biezacy = s;
  sluchacze.forEach((l) => l());
}

export function useStanSynchronizacji() {
  return useSyncExternalStore(
    (l) => {
      sluchacze.add(l);
      return () => sluchacze.delete(l);
    },
    () => biezacy,
    () => biezacy,
  );
}

let wToku: Promise<void> | null = null;

/** One pass. Passes never overlap: a call during a pass waits for it. */
export function synchronizuj(): Promise<void> {
  wToku ??= przepustka().finally(() => {
    wToku = null;
  });
  return wToku;
}

async function przepustka() {
  const sb = supabase();
  if (!sb) return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    ustawStan({ stan: 'offline' });
    return;
  }
  ustawStan({ stan: 'trwa' });
  const { data, error } = await sb.from('lesson_progress').select('klucz, ukonczona_dnia, updated_at');
  if (error) {
    console.error('[konto] reading progress failed', error);
    ustawStan({ stan: 'blad', opis: error.message });
    return;
  }

  const postep = magazynPostepu.odczytajAktualne();
  const slady = magazynSladow.odczytajAktualne();
  const wynik = scal(postep, slady, poprawneWiersze(data));

  let pobrane = 0;
  for (const k of new Set([...Object.keys(postep), ...Object.keys(wynik.postep)])) {
    if (postep[k] !== wynik.postep[k]) pobrane++;
  }
  if (pobrane > 0) magazynPostepu.zapisz(wynik.postep);
  if (JSON.stringify(slady) !== JSON.stringify(wynik.slady)) magazynSladow.zapisz(wynik.slady);

  if (wynik.doWyslania.length > 0) {
    const { error: bladZapisu } = await sb.from('lesson_progress').upsert(wynik.doWyslania, { onConflict: 'user_id,klucz' });
    if (bladZapisu) {
      console.error('[konto] saving progress failed', bladZapisu);
      ustawStan({ stan: 'blad', opis: bladZapisu.message });
      return;
    }
  }
  ustawStan({ stan: 'gotowe', kiedy: new Date().toISOString(), pobrane, wyslane: wynik.doWyslania.length });
}

/** Rows from the server, minus any that are not in the shape this code expects. */
function poprawneWiersze(data: unknown): WierszPostepu[] {
  if (!Array.isArray(data)) return [];
  return data.filter(
    (w): w is WierszPostepu =>
      typeof w === 'object' &&
      w !== null &&
      typeof w.klucz === 'string' &&
      typeof w.updated_at === 'string' &&
      (w.ukonczona_dnia === null || typeof w.ukonczona_dnia === 'string'),
  );
}

/** Clears the status shown on the account page after signing out. */
export function zapomnijStan() {
  ustawStan({ stan: 'czeka' });
}
