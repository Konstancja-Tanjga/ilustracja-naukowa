import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ciemnoscKuli, kropkiKuli, losowanie, pokrycie, tonZPokrycia } from './tusz.ts';

test('more layers of hatching cover more paper and read darker', () => {
  const t = [1, 2, 3, 4].map((w) => tonZPokrycia(pokrycie(0.5, 3, w)));
  assert.ok(t.every((v, i) => i === 0 || v > t[i - 1]));
  assert.equal(tonZPokrycia(0), 1);
  assert.equal(tonZPokrycia(1), 9);
});

test('the seeded generator repeats itself', () => {
  const a = losowanie(3);
  const b = losowanie(3);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
});

test('the side away from the light gets more dots', () => {
  assert.ok(ciemnoscKuli(0.6, 0.5) > ciemnoscKuli(-0.4, -0.4));
  const k = kropkiKuli(6000);
  const cien = k.filter(([x, y]) => x + y > 0).length;
  assert.ok(cien > (k.length - cien) * 2);
  assert.ok(kropkiKuli(6000).length > kropkiKuli(1000).length);
});
