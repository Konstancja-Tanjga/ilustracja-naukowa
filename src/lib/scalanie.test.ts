import assert from 'node:assert/strict';
import { test } from 'node:test';
import { scal } from './scalanie.ts';

const T1 = '2026-12-20T10:00:00.000Z';
const T2 = '2026-12-20T11:00:00.000Z';

test('first sign-in uploads what this browser has, traced or not', () => {
  const w = scal({ 'a/1': '2026-12-01', 'a/2': '2026-12-02' }, { 'a/2': { zmieniono: T1, ukonczona_dnia: '2026-12-02' } }, []);
  assert.deepEqual(
    w.doWyslania.map((r) => [r.klucz, r.ukonczona_dnia]),
    [
      ['a/1', '2026-12-01'],
      ['a/2', '2026-12-02'],
    ],
  );
  assert.deepEqual(w.postep, { 'a/1': '2026-12-01', 'a/2': '2026-12-02' });
});

test('a new device takes the account and uploads nothing', () => {
  const w = scal({}, {}, [{ klucz: 'a/1', ukonczona_dnia: '2026-12-01', updated_at: T1 }]);
  assert.deepEqual(w.postep, { 'a/1': '2026-12-01' });
  assert.deepEqual(w.doWyslania, []);
  assert.equal(w.slady['a/1'].zmieniono, T1);
});

test('the newer change wins in both directions, an un-tick included', () => {
  // un-ticked here later than the account's tick: upload the un-tick
  const tu = scal({}, { 'a/1': { zmieniono: T2, ukonczona_dnia: null } }, [{ klucz: 'a/1', ukonczona_dnia: '2026-12-01', updated_at: T1 }]);
  assert.deepEqual(tu.doWyslania, [{ klucz: 'a/1', ukonczona_dnia: null, updated_at: T2 }]);
  assert.deepEqual(tu.postep, {});
  // un-ticked on another device later: take it
  const tam = scal({ 'a/1': '2026-12-01' }, { 'a/1': { zmieniono: T1, ukonczona_dnia: '2026-12-01' } }, [{ klucz: 'a/1', ukonczona_dnia: null, updated_at: T2 }]);
  assert.deepEqual(tam.postep, {});
  assert.deepEqual(tam.doWyslania, []);
});

test('an untraced lesson loses to any change on the account', () => {
  const w = scal({ 'a/1': '2026-12-01' }, {}, [{ klucz: 'a/1', ukonczona_dnia: null, updated_at: T1 }]);
  assert.deepEqual(w.postep, {});
  assert.deepEqual(w.doWyslania, []);
});

test('the same state on both sides changes nothing', () => {
  const w = scal({ 'a/1': '2026-12-01' }, { 'a/1': { zmieniono: T1, ukonczona_dnia: '2026-12-01' } }, [{ klucz: 'a/1', ukonczona_dnia: '2026-12-01', updated_at: T1 }]);
  assert.deepEqual(w.doWyslania, []);
  assert.deepEqual(w.postep, { 'a/1': '2026-12-01' });
});
