import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ETAPY, figury, harmonogram } from './projekt.ts';

test('a schedule fills the weeks exactly, every stage gets one, execution most', () => {
  for (const t of [5, 6, 8, 10, 13]) {
    const h = harmonogram(t);
    assert.equal(h.reduce((s, e) => s + e.tygodnie, 0), t);
    assert.ok(h.every((e) => e.tygodnie >= 1));
    const wyk = h.find((e) => e.id === 'wykonanie')!;
    assert.ok(h.every((e) => e.tygodnie <= wyk.tygodnie));
  }
  // from seven weeks on, execution gets more than any other stage
  for (const t of [7, 8, 10, 12]) {
    const h = harmonogram(t);
    const wyk = h.find((e) => e.id === 'wykonanie')!.tygodnie;
    assert.ok(h.every((e) => e.id === 'wykonanie' || e.tygodnie < wyk), `${t} weeks`);
  }
  // stages follow each other without gaps
  const h = harmonogram(8);
  for (let i = 1; i < h.length; i++) assert.equal(h[i].od, h[i - 1].od + h[i - 1].tygodnie);
  assert.equal(harmonogram(2).length, ETAPY.length);
});

test('figures are numbered in reading order', () => {
  assert.deepEqual(figury(['pokrój', 'kwiat']).map((f) => f.numer), ['Fig. 1', 'Fig. 2']);
});
