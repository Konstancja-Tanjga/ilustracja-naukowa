import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diagramKwiatowy, KWIATY, kwiat3d, wzorKwiatowy } from './morfologia.ts';

test('floral formulas', () => {
  assert.equal(wzorKwiatowy(KWIATY.tulipan), 'P3+3 A3+3 G\u0332(3)');
  assert.equal(wzorKwiatowy(KWIATY.kapusta), 'K4 C4 A2+4 G\u0332(2)');
  assert.equal(wzorKwiatowy(KWIATY.jablon), 'K(5) C5 A∞ Ḡ(5)');
});

test('a tulip diagram has 6 tepals, 6 stamens and 3 carpels, whorls alternating', () => {
  const d = diagramKwiatowy(KWIATY.tulipan, 0, 0, 100);
  assert.equal(d.filter((e) => e.rodzaj === 'okwiat').length, 6);
  assert.equal(d.filter((e) => e.rodzaj === 'precik').length, 6);
  assert.equal(d.filter((e) => e.rodzaj === 'slupek').length, 3);
  const zewn = d.find((e) => e.okolek === 0)!;
  const wewn = d.find((e) => e.okolek === 1)!;
  assert.notEqual(zewn.kat, wewn.kat);
});

test('the 3D flower returns every tepal sorted back to front', () => {
  const l = kwiat3d(0, 0, 100, 60, 6, 30);
  assert.equal(l.length, 6);
  for (let i = 1; i < l.length; i++) assert.ok(l[i].glebia >= l[i - 1].glebia);
});
