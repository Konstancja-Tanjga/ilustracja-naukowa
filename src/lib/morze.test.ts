import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dychotomia, macki, pecherzyki, promienie, tasma } from './morze.ts';

test('a dichotomous thallus doubles every generation', () => {
  for (const n of [1, 3, 5]) assert.equal(dychotomia(0, 0, 50, 12, n, 40).length, 2 ** n - 1);
  const o = dychotomia(0, 0, 50, 12, 3, 40);
  // children start where their parent ends, and get narrower
  const [p, a, b] = [o[0], o[1], o[o.length - 3]];
  assert.deepEqual([a.x1, a.y1], [p.x2, p.y2]);
  assert.ok(a.w1 < p.w1);
  assert.ok(b.pokolenie >= 1);
  assert.match(tasma(p).d, /^M.+Z$/);
});

test('bladders come in pairs and skip the stipe and the tips', () => {
  const o = dychotomia(0, 0, 50, 12, 4, 40);
  const p = pecherzyki(o);
  assert.equal(p.length % 2, 0);
  assert.equal(p.length, 2 * (2 + 4));
});

test('radial sectors are equal and start at the top', () => {
  const r = promienie(8);
  assert.equal(r.wycinek, 45);
  assert.deepEqual(r.katy.slice(0, 3), [0, 45, 90]);
});

test('tentacles are seeded', () => {
  assert.deepEqual(macki(0, 0, 100, 5, 80), macki(0, 0, 100, 5, 80));
  assert.equal(macki(0, 0, 100, 5, 80).length, 5);
});
