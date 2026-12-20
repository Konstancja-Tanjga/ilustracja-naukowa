import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KAT_ZLOTY, spirale } from './filotaksja.ts';

test('the golden angle is about 137.5 degrees', () => {
  assert.ok(Math.abs(KAT_ZLOTY - 137.508) < 0.001);
});

test('joining every k-th scale gives k spirals that move outwards', () => {
  for (const k of [8, 13]) {
    const { punkty, linie } = spirale(150, 10, k);
    assert.equal(punkty.length, 150);
    assert.equal(linie.length, k);
    for (const l of linie) {
      const r = l.map(([x, y]) => Math.hypot(x, y));
      assert.ok(r.every((v, i) => i === 0 || v > r[i - 1]));
    }
  }
});

test('with k = 0 there are only scales', () => {
  assert.equal(spirale(20, 10, 0).linie.length, 0);
});
