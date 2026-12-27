import assert from 'node:assert/strict';
import { test } from 'node:test';
import { czesciKopii, odczytajKopie } from './kopiaPrac.ts';

const JPEG = `data:image/jpeg;base64,${btoa('\xff\xd8\xff\xe0reszta')}`;
const praca = { id: '11111111-1111-4111-8111-111111111111', modul: 'tusz', tytul: 'Liść „klonu”', notatka: 'a\nb', data: '2026-12-01', obraz: JPEG, konto: 'tajne' };
const plik = (p: object) => JSON.stringify({ format: 'world-of-sketches/prace', wersja: 1, prace: [p] });

test('a backup reads back as it was written, without the account', () => {
  const tekst = czesciKopii([praca, { ...praca, id: praca.id.replace(/1$/, '2'), ocena: { tekst: 'ok', data: '2026-12-02' } }], 'x').join('');
  assert.ok(!tekst.includes('tajne'));
  const k = odczytajKopie(tekst);
  assert.ok(k.ok);
  assert.equal(k.prace.length, 2);
  assert.equal(k.prace[0].tytul, praca.tytul);
  assert.equal(k.prace[0].jpeg[1], 0xd8);
  assert.equal(k.prace[1].ocena?.tekst, 'ok');
  assert.ok(odczytajKopie(czesciKopii([], 'x').join('')).ok);
});

test('a file that is not a backup, or has one bad work, is refused whole', () => {
  for (const zly of ['', 'x', '{}', 'null', '[]', JSON.stringify({ format: 'world-of-sketches/prace', wersja: 2, prace: [] })]) {
    assert.equal(odczytajKopie(zly).ok, false, zly);
  }
  for (const zmiana of [{ id: '../x' }, { obraz: 'data:text/html;base64,PGI+' }, { obraz: 'data:image/jpeg;base64,PGI+' }, { data: 'wczoraj' }, { tytul: 5 }, { ocena: { tekst: 1 } }, { modul: 'A B' }]) {
    assert.equal(odczytajKopie(plik({ ...praca, ...zmiana })).ok, false, JSON.stringify(zmiana));
  }
});
