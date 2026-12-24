import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pokrycieKredki, warstwyKredek, zostajePapieru } from './kredki.ts';
import { PAPIER, walor } from './kolor.ts';

const fiolet = '#5b2a86';

test('more pressure covers more paper, rough paper less than smooth', () => {
  assert.ok(pokrycieKredki(0.9) > pokrycieKredki(0.2));
  assert.ok(pokrycieKredki(0.5, 'ziarnisty') < pokrycieKredki(0.5, 'gladki'));
  assert.ok(pokrycieKredki(1) <= 1);
});

test('no layers is paper; layers darken and close the white specks', () => {
  assert.equal(warstwyKredek([]), PAPIER);
  const jedna = [{ kolor: fiolet, nacisk: 0.3 }];
  const trzy = Array(3).fill(jedna[0]);
  assert.ok(walor(warstwyKredek(trzy)) > walor(warstwyKredek(jedna)));
  assert.ok(zostajePapieru(trzy) < zostajePapieru(jedna));
});

test('burnishing fills the whole tooth', () => {
  const w = [{ kolor: fiolet, nacisk: 0.3 }, { kolor: '#f4ecd8', nacisk: 0.9 }];
  assert.equal(zostajePapieru(w, 'gladki', true), 0);
  assert.ok(zostajePapieru(w) > 0);
  assert.ok(walor(warstwyKredek(w, 'gladki', true)) > walor(warstwyKredek(w)));
});
