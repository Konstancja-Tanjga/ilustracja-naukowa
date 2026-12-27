import assert from 'node:assert/strict';
import { test } from 'node:test';
import { etapySzkicu, liniatura, podzialka, rozlozStrone } from './szkicownik.ts';

test('a scale bar is a round length that fits', () => {
  assert.deepEqual(podzialka(0.5, 120), { metry: 200, px: 100, etykieta: '200 m' });
  assert.equal(podzialka(0.05, 120).etykieta, '2 km');
  assert.equal(podzialka(10, 120).metry, 10);
  for (const p of [0.013, 0.2, 3, 47]) assert.ok(podzialka(p, 150).px <= 150);
});

test('lettering guides stack above and below the baseline', () => {
  const l = liniatura(100, 10);
  assert.ok(l.wydluzenia < l.wersaliki && l.wersaliki < l.x && l.x < l.bazowa && l.bazowa < l.dolne);
});

test('a page layout fills the page on a grid, with blocks apart', () => {
  const bloki = [
    { id: 'naglowek', rola: 'naglowek' as const, h: 30 },
    { id: 'szkic', rola: 'glowny' as const },
    { id: 'detal', rola: 'boczny' as const },
    { id: 'mapka', rola: 'glowny' as const },
    { id: 'notatki', rola: 'stopka' as const, h: 60 },
    { id: 'pasek', rola: 'stopka' as const, h: 60 },
  ];
  const s = rozlozStrone(bloki, 300, 400);
  const po = (id: string) => s.find((m) => m.id === id)!;
  assert.equal(s.length, 6);
  assert.equal(po('naglowek').w, 272);
  // the second main block goes to the side column, which ends where the main block ends
  assert.equal(po('mapka').rola, 'boczny');
  assert.ok(Math.abs(po('mapka').y + po('mapka').h - (po('szkic').y + po('szkic').h)) < 0.2);
  // the footer reaches the bottom margin, the side column the right one
  assert.ok(Math.abs(po('pasek').y + po('pasek').h - 386) < 0.2);
  assert.ok(Math.abs(po('detal').x + po('detal').w - 286) < 0.2);
  for (const a of s) assert.ok(a.x >= 14 && a.y >= 14 && a.x + a.w <= 286.01 && a.y + a.h <= 386.01);
  for (let i = 0; i < s.length; i++)
    for (let j = i + 1; j < s.length; j++) {
      const [a, b] = [s[i], s[j]];
      assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${a.id} overlaps ${b.id}`);
    }
  // one block alone takes the whole body
  const sam = rozlozStrone([{ id: 'szkic', rola: 'boczny' }], 300, 400);
  assert.deepEqual([sam[0].w, sam[0].h], [272, 372]);
});

test('a longer sketch adds stages in order', () => {
  assert.deepEqual(etapySzkicu(30), ['gest']);
  assert.deepEqual(etapySzkicu(120), ['gest', 'ksztalt']);
  assert.equal(etapySzkicu(600).length, 5);
});
