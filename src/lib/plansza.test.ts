import assert from 'node:assert/strict';
import { test } from 'node:test';
import { druk, marginesy, pikseli, piksele, podzialka, zalecaneDpi, zapisSkali } from './plansza.ts';

test('the bottom margin is the widest and the field fits the sheet', () => {
  const m = marginesy('A4');
  assert.ok(m.dol > m.gora && m.dol > m.bok);
  assert.equal(m.pole.x * 2 + m.pole.szer, 210);
  assert.equal(m.gora + m.pole.wys + m.dol, 297);
});

test('scale is written the botanists’ way', () => {
  assert.equal(zapisSkali(1), '1:1');
  assert.equal(zapisSkali(2), '2:1');
  assert.equal(zapisSkali(0.5), '1:2');
  assert.equal(zapisSkali(2.5), '2,5:1');
  assert.throws(() => zapisSkali(0));
});

test('the scale bar is a round length that fits', () => {
  const p = podzialka(3, 40);
  assert.equal(p.prawdziwa, 10);
  assert.equal(p.naPapierze, 30);
  assert.equal(p.opis, '1 cm');
  assert.equal(podzialka(10, 40).opis, '2 mm');
});

test('scan resolution and print size', () => {
  assert.equal(pikseli(210, 300), 2480);
  assert.equal(druk(2480, 300), 210);
  assert.equal(zalecaneDpi('kreska'), 600);
  assert.equal(zalecaneDpi('kolor', 2), 600);
});

test('a finer grid draws the line with more, smaller cells', () => {
  const grube = piksele(10);
  const drobne = piksele(40);
  assert.ok(drobne.komorki.length > grube.komorki.length);
  assert.ok(drobne.k < grube.k);
});
