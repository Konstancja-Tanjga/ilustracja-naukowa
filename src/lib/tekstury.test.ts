import assert from 'node:assert/strict';
import { test } from 'node:test';
import { kropla, nerwyRzedu, wloski } from './tekstury.ts';

test('the highlight faces the light and the shadow falls away from it', () => {
  const zLewej = kropla(100, 100, 20, 180);
  assert.ok(zLewej.blask.x < 100);
  assert.ok(zLewej.cien.x > 100);
  assert.ok(zLewej.swiatloOdbite.x > 100);
  const zGory = kropla(100, 100, 20, -90);
  assert.ok(zGory.blask.y < 100);
});

test('hairs: denser setting gives more hairs, the same seed gives the same hairs', () => {
  const krawedz: [number, number][] = [[0, 0], [0, 200]];
  assert.ok(wloski(krawedz, 20, 10).length > wloski(krawedz, 5, 10).length);
  assert.deepEqual(wloski(krawedz, 10, 10, 30, 7), wloski(krawedz, 10, 10, 30, 7));
  for (const w of wloski(krawedz, 10, 10)) assert.ok(Math.hypot(w.x1 - w.x0, w.y1 - w.y0) <= 13.1);
});

test('vein orders add detail step by step', () => {
  const r1 = nerwyRzedu(0, 200, 180, 60, 1);
  const r2 = nerwyRzedu(0, 200, 180, 60, 2);
  const r3 = nerwyRzedu(0, 200, 180, 60, 3);
  assert.equal(r1.boczne, '');
  assert.ok(r2.boczne.length > 0 && r2.drobne === '');
  assert.ok(r3.drobne.length > 0);
});
