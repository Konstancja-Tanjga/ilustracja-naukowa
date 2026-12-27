import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bezPatrzenia, LISCIE_SZKICU, profil, reka, zarysLiscia } from './szkice.ts';

test('szkice: ten different leaves for the two-minute sheet', () => {
  assert.equal(new Set(LISCIE_SZKICU.map((l) => l.nazwa)).size, 10);
});

test('profil: closed at both ends, widest where the leaf says', () => {
  for (const l of LISCIE_SZKICU) {
    assert.equal(profil(l, 0), 0);
    assert.equal(profil(l, 1), 0);
    const t = Array.from({ length: 99 }, (_, i) => (i + 1) / 100);
    const naj = t.reduce((a, b) => (profil(l, b) > profil(l, a) ? b : a));
    assert.ok(Math.abs(naj - l.poz) <= 0.02, `${l.nazwa}: ${naj}`);
  }
});

test('zarysLiscia: goes round the blade and closes at its base', () => {
  for (const l of LISCIE_SZKICU) {
    const p = zarysLiscia(l, 100);
    assert.ok(Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < 4, l.nazwa);
    assert.ok(p.flat().every(Number.isFinite), l.nazwa);
  }
});

test('bezPatrzenia: every point of the edge kept, and the line does not close', () => {
  const p = zarysLiscia(LISCIE_SZKICU[3], 100);
  const b = bezPatrzenia(p, 100);
  assert.equal(b.length, p.length);
  const [a, z] = [b[0], b[b.length - 1]];
  assert.ok(Math.hypot(a[0] - z[0], a[1] - z[1]) > 10);
});

test('reka: the same hand every time', () => {
  const p = zarysLiscia(LISCIE_SZKICU[0], 100);
  assert.deepEqual(reka(p, 1, 3), reka(p, 1, 3));
});
