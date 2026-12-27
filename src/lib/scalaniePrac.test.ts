import assert from 'node:assert/strict';
import { test } from 'node:test';
import { czas, pozniejNiz, przepustkaPrac, type OpisPracy, type PortyPrac, type Usuniete, type WierszPracy } from './scalaniePrac.ts';

const JA = 'konto-a';
const T = (h: number) => `2026-12-20T${String(h).padStart(2, '0')}:00:00.000Z`;
type P = OpisPracy & { obraz: string };
const praca = (id: string, z?: string, reszta: Partial<P> = {}): P => ({ id, modul: '', tytul: id, notatka: '', data: '2026-12-01', obraz: `foto-${id}`, ...(z ? { zmieniono: z } : {}), ...reszta });

/** An account with the database's rule (the newer change wins). */
function noweKonto() {
  const wiersze = new Map<string, WierszPracy>();
  const zdjecia = new Map<string, string>();
  return { wiersze, zdjecia, psuj: new Set<string>(), psujUsuwanie: false };
}
type Konto = ReturnType<typeof noweKonto>;

/** A browser: its works and the deletions it remembers. */
function urzadzenie(prace: P[] = []) {
  const u = { prace: new Map(prace.map((p) => [p.id, p])), usuniete: {} as Usuniete };
  return {
    ...u,
    usun(id: string, kiedy: string) {
      u.usuniete[id] = { zmieniono: kiedy, konto: u.prace.get(id)?.konto };
      u.prace.delete(id);
    },
    synchronizuj(k: Konto, kto = JA, wTrakcie?: () => void) {
      const porty: PortyPrac<P, string> = {
        tu: async () => [...u.prace.values()],
        usuniete: () => ({ ...u.usuniete }),
        zapomnijUsuniete: (ids) => ids.forEach((id) => delete u.usuniete[id]),
        zapiszTu: async (p, bylo) => {
          const teraz = u.prace.get(p.id);
          if (bylo ? teraz && teraz.zmieniono === bylo.zmieniono : !teraz) u.prace.set(p.id, p as P);
        },
        usunTu: async (p) => void u.prace.delete(p.id),
        wiersze: async () => [...k.wiersze.values()],
        zdjecia: async () => new Set(k.zdjecia.keys()),
        zapiszWiersz: async (w) => {
          if (k.psuj.has(w.id)) throw new Error('brak sieci');
          const stary = k.wiersze.get(w.id);
          if (!stary || czas(w.updated_at) >= czas(stary.updated_at)) k.wiersze.set(w.id, w);
          return k.wiersze.get(w.id)!;
        },
        wyslijZdjecie: async (id, o) => {
          wTrakcie?.();
          k.zdjecia.set(id, o);
        },
        pobierzZdjecie: async (id) => {
          const o = k.zdjecia.get(id);
          if (!o) throw new Error('nie ma zdjęcia');
          return o;
        },
        usunZdjecie: async (id) => {
          if (k.psujUsuwanie) throw new Error('brak sieci');
          k.zdjecia.delete(id);
        },
      };
      return przepustkaPrac(porty, kto);
    },
  };
}

test('works made before accounts go up at the first sign-in and come down on another device', async () => {
  const k = noweKonto();
  const a = urzadzenie([praca('1'), praca('2', T(1))]);
  assert.deepEqual(await a.synchronizuj(k), { wyslane: 2, pobrane: 0, usuniete: 0, bledy: 0 });
  assert.equal(a.prace.get('1')?.konto, JA);
  const b = urzadzenie();
  assert.equal((await b.synchronizuj(k)).pobrane, 2);
  assert.equal(b.prace.get('1')?.obraz, 'foto-1');
  // Nothing left to do on either side.
  for (const u of [a, b]) assert.deepEqual(await u.synchronizuj(k), { wyslane: 0, pobrane: 0, usuniete: 0, bledy: 0 });
});

test('a deletion reaches the other device and takes the photo off the account', async () => {
  const k = noweKonto();
  const a = urzadzenie([praca('1', T(1))]);
  const b = urzadzenie();
  await a.synchronizuj(k);
  await b.synchronizuj(k);
  a.usun('1', T(2));
  await a.synchronizuj(k);
  assert.equal(k.zdjecia.size, 0);
  assert.equal(k.wiersze.get('1')?.tytul, '');
  await b.synchronizuj(k);
  assert.equal(b.prace.size, 0);
  await a.synchronizuj(k);
  assert.deepEqual(a.usuniete, {});
  assert.equal(a.prace.size, 0);
});

test('the newer change wins: a feedback added later survives an earlier deletion', async () => {
  const k = noweKonto();
  const a = urzadzenie([praca('1', T(1))]);
  const b = urzadzenie();
  await a.synchronizuj(k);
  await b.synchronizuj(k);
  a.usun('1', T(2));
  await a.synchronizuj(k);
  b.prace.set('1', { ...b.prace.get('1')!, zmieniono: T(3), ocena: { tekst: 'dobrze', data: '2026-12-20' } });
  await b.synchronizuj(k);
  assert.equal(k.zdjecia.get('1'), 'foto-1');
  await a.synchronizuj(k);
  assert.equal(a.prace.get('1')?.ocena?.tekst, 'dobrze');
});

test('a work deleted while its photo is going up does not come back', async () => {
  const k = noweKonto();
  const a = urzadzenie([praca('1', T(1))]);
  await a.synchronizuj(k, JA, () => a.usun('1', T(2)));
  assert.equal(a.prace.size, 0);
  await a.synchronizuj(k);
  assert.notEqual(k.wiersze.get('1')?.deleted_at, null);
  assert.equal(a.prace.size, 0);
});

test('works synced with one account are not sent to another person signing in here', async () => {
  const a = urzadzenie([praca('1', T(1))]);
  await a.synchronizuj(noweKonto());
  const cudze = noweKonto();
  await a.synchronizuj(cudze, 'konto-b');
  assert.equal(cudze.wiersze.size + cudze.zdjecia.size, 0);
  assert.equal(a.prace.size, 1);
});

test('one failure does not stop the others and is tried again', async () => {
  const k = noweKonto();
  k.psuj.add('1');
  const a = urzadzenie([praca('1', T(1)), praca('2', T(1))]);
  assert.deepEqual(await a.synchronizuj(k), { wyslane: 1, pobrane: 0, usuniete: 0, bledy: 1 });
  k.psuj.clear();
  assert.equal((await a.synchronizuj(k)).wyslane, 1);
});

test('a backup brings back a deleted work, but does not replace a newer version', async () => {
  const k = noweKonto();
  const a = urzadzenie([praca('1', T(1)), praca('2', T(1))]);
  await a.synchronizuj(k);
  a.usun('1', T(2));
  a.prace.set('2', { ...a.prace.get('2')!, zmieniono: T(3), ocena: { tekst: 'nowa ocena', data: '2026-12-20' } });
  await a.synchronizuj(k);
  const b = urzadzenie([praca('1', T(1), { przywrocona: true }), praca('2', T(1), { przywrocona: true })]);
  await b.synchronizuj(k);
  assert.equal(k.wiersze.get('1')?.deleted_at, null);
  assert.equal(k.zdjecia.get('1'), 'foto-1');
  assert.equal(b.prace.get('2')?.ocena?.tekst, 'nowa ocena');
  assert.ok(![...b.prace.values()].some((p) => p.przywrocona));
});

test('a restored work the account already has can be deleted elsewhere afterwards', async () => {
  const k = noweKonto();
  const a = urzadzenie([praca('1', T(1))]);
  await a.synchronizuj(k);
  const b = urzadzenie([praca('1', T(1), { przywrocona: true, konto: JA })]);
  await b.synchronizuj(k);
  a.usun('1', T(2));
  await a.synchronizuj(k);
  await b.synchronizuj(k);
  assert.equal(b.prace.size, 0);
});

test('a photo missing on the account comes back from a device that has it', async () => {
  const k = noweKonto();
  const a = urzadzenie([praca('1', T(1))]);
  await a.synchronizuj(k);
  k.zdjecia.clear();
  await a.synchronizuj(k);
  assert.equal(k.zdjecia.get('1'), 'foto-1');
});

test('a photo whose removal failed is removed by a later pass', async () => {
  const k = noweKonto();
  const a = urzadzenie([praca('1', T(1))]);
  await a.synchronizuj(k);
  a.usun('1', T(2));
  k.psujUsuwanie = true;
  assert.equal((await a.synchronizuj(k)).bledy, 1);
  assert.notEqual(k.wiersze.get('1')?.deleted_at, null);
  k.psujUsuwanie = false;
  await a.synchronizuj(k);
  assert.equal(k.zdjecia.size, 0);
});

test('a deletion that loses to a newer change leaves the photo alone', async () => {
  const k = noweKonto();
  const a = urzadzenie([praca('1', T(1))]);
  await a.synchronizuj(k);
  a.usun('1', T(2));
  // The other device's change lands after this pass has read the account.
  const czytaj = k.wiersze.values.bind(k.wiersze);
  k.wiersze.values = () => {
    const stare = [...czytaj()];
    k.wiersze.set('1', { ...stare[0], updated_at: T(3) });
    return stare.values() as ReturnType<typeof czytaj>;
  };
  await a.synchronizuj(k);
  assert.equal(k.zdjecia.get('1'), 'foto-1');
  assert.equal(k.wiersze.get('1')?.deleted_at, null);
});

test('a change is always stamped after the version it changes', () => {
  assert.equal(pozniejNiz(T(5), Date.parse(T(4))), '2026-12-20T05:00:00.001Z');
  assert.equal(pozniejNiz(T(5), Date.parse(T(6))), T(6));
  assert.equal(pozniejNiz(undefined, Date.parse(T(6))), T(6));
});
