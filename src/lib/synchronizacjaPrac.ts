'use client';

import type { SupabaseClient } from '@supabase/supabase-js';
import { magazynUsunietych, odczytajPrace, usunZKonta, zapiszZKonta, type Praca } from './prace';
import { przepustkaPrac, type PortyPrac, type WierszPracy } from './scalaniePrac';

const KUBEL = 'prace';
const KOLUMNY = 'id, modul, tytul, notatka, data, ocena, updated_at, deleted_at';

/** One pass of "Moje prace" with the account `konto`: rows in `works`, photos in the private bucket `prace`. */
export function synchronizujPrace(sb: SupabaseClient, konto: string) {
  const plik = (id: string) => `${konto}/${id}.jpg`;
  const porty: PortyPrac<Praca, Blob> = {
    tu: odczytajPrace,
    usuniete: () => magazynUsunietych.odczytajAktualne(),
    zapomnijUsuniete(ids) {
      const nowe = { ...magazynUsunietych.odczytajAktualne() };
      for (const id of ids) delete nowe[id];
      magazynUsunietych.zapisz(nowe);
    },
    zapiszTu: zapiszZKonta,
    usunTu: usunZKonta,
    async wiersze() {
      const { data, error } = await sb.from('works').select(KOLUMNY);
      if (error) throw error;
      return data as WierszPracy[];
    },
    async zdjecia() {
      // An account holds at most 200 photos (the migration's policy), so one page is all of them.
      const { data, error } = await sb.storage.from(KUBEL).list(konto, { limit: 1000 });
      if (error) throw error;
      return new Set(data.map((f) => f.name.replace(/\.jpg$/, '')));
    },
    async zapiszWiersz(w) {
      const { data, error } = await sb
        .from('works')
        .upsert({ ...w, user_id: konto }, { onConflict: 'user_id,id' })
        .select(KOLUMNY)
        .single();
      if (error) throw error;
      return data as WierszPracy;
    },
    async wyslijZdjecie(id, obraz) {
      const { error } = await sb.storage.from(KUBEL).upload(plik(id), obraz, { contentType: 'image/jpeg' });
      // Already there: an earlier pass sent the photo and lost the connection before the row.
      if (error && !czyDuplikat(error)) throw error;
    },
    async pobierzZdjecie(id) {
      const { data, error } = await sb.storage.from(KUBEL).download(plik(id));
      if (error) throw error;
      return data;
    },
    async usunZdjecie(id) {
      const { error } = await sb.storage.from(KUBEL).remove([plik(id)]);
      if (error) throw error;
    },
  };
  return przepustkaPrac(porty, konto);
}

const czyDuplikat = (e: unknown) => {
  const { statusCode, message } = e as { statusCode?: string | number; message?: string };
  return String(statusCode) === '409' || /already exists/i.test(message ?? '');
};
