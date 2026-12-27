import assert from 'node:assert/strict';
import { test } from 'node:test';
import { wierszeGalerii } from './galeria.ts';

const ile = (p: number[]) => wierszeGalerii(p, (x) => x).map((w) => w.length);

test('plates fall into rows of similar height, in order', () => {
  assert.deepEqual(ile(Array(4).fill(0.7)), [4]);
  assert.deepEqual(ile(Array(6).fill(0.7)), [3, 3]);
  assert.deepEqual(ile(Array(8).fill(0.7)), [4, 4]);
  assert.deepEqual(wierszeGalerii([1.4, 1.4, 0.7, 0.7, 0.7, 0.7], (x) => x).flat(), [1.4, 1.4, 0.7, 0.7, 0.7, 0.7]);
  assert.deepEqual(ile([1.4, 1.4, 0.7, 0.7, 0.7, 0.7]), [2, 4]);
  assert.deepEqual(ile([0.7]), [1]);
  assert.deepEqual(ile([]), []);
});
