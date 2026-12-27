'use client';

import { useSyncExternalStore } from 'react';
import { supabase } from './konto';
import { magazynPostepu, magazynSladow } from './postep';
import { scal, type WierszPostepu } from './scalanie';
import type { WynikPrac } from './scalaniePrac';
import { synchronizujPrace } from './synchronizacjaPrac';

/*
 * Keeps finished lessons and "Moje prace" (synchronizacjaPrac.ts) in step with
 * the account. For lessons: read the account's rows,
 * merge them with this browser's by the newer change (scalanie.ts), save the
 * result here and send the account what it lacks. Local-first: without a
 * connection nothing is lost, the next pass sends it.
 */

export type StanSynchronizacji =
  | { stan: 'czeka' }
  | { stan: 'trwa' }
  | { stan: 'gotowe'; kiedy: string; pobrane: number; wyslane: number; prace: WynikPrac }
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
let jeszczeRaz = false;

/**
 * One pass. Passes never overlap: a call during a pass, whose plan is already
 * made, runs another one right after it and waits for both.
 */
export function synchronizuj(): Promise<void> {
  if (wToku) {
    jeszczeRaz = true;
    return wToku;
  }
  wToku = (async () => {
    do {
      jeszczeRaz = false;
      await przepustka();
    } while (jeszczeRaz);
  })().finally(() => {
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
  const { data: sesja } = await sb.auth.getSession();
  const konto = sesja.session?.user.id;
  if (!konto) {
    zapomnijStan();
    return;
  }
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
  let prace: WynikPrac;
  try {
    prace = await synchronizujPrace(sb, konto);
  } catch (e) {
    console.error('[konto] syncing works failed', e);
    ustawStan({ stan: 'blad', opis: (e as { message?: string }).message ?? 'nieznany błąd' });
    return;
  }
  ustawStan({ stan: 'gotowe', kiedy: new Date().toISOString(), pobrane, wyslane: wynik.doWyslania.length, prace });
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
