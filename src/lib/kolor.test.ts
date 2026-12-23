import assert from 'node:assert/strict';
import { test } from 'node:test';
import { farba, mieszaj, nasycenie, rozcienczaj, walor, hexNaLin, PAPIER } from './kolor.ts';

const hex = (id: string) => farba(id).hex;

test('cool yellow and cool blue make a green', () => {
  const [r, g, b] = hexNaLin(mieszaj([[hex('cytrynowa'), 1], [hex('ftalowy'), 1]]));
  assert.ok(g > r && g > b);
});

test('the cool pair mixes a cleaner green than the warm pair', () => {
  const czysta = mieszaj([[hex('cytrynowa'), 1], [hex('ftalowy'), 1]]);
  const oliwkowa = mieszaj([[hex('gumiguta'), 1], [hex('ultramaryna'), 1]]);
  assert.ok(nasycenie(czysta) > nasycenie(oliwkowa));
});

test('complementary paints dull each other', () => {
  const blekit = hex('ultramaryna');
  const szary = mieszaj([[blekit, 1], [hex('gumiguta'), 1]]);
  assert.ok(nasycenie(szary) < nasycenie(blekit));
});

test('water lightens towards the paper', () => {
  const pelna = hex('ultramaryna');
  assert.ok(walor(rozcienczaj(pelna, 0.7)) < walor(pelna));
  assert.equal(rozcienczaj(pelna, 1), PAPIER);
  assert.equal(walor('#ffffff'), 1);
  assert.equal(walor('#000000'), 9);
});

test('mixing a paint with itself changes nothing', () => {
  assert.equal(mieszaj([[hex('roz'), 1], [hex('roz'), 3]]), hex('roz'));
});
