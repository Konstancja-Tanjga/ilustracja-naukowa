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

test('a page layout keeps blocks inside the page and apart', () => {
  const bloki = [
    { id: 'naglowek', w: 50, h: 30 },
    { id: 'szkic', w: 180, h: 160 },
    { id: 'detal', w: 90, h: 70 },
    { id: 'notatki', w: 90, h: 80 },
    { id: 'mapka', w: 120, h: 90 },
  ];
  const s = rozlozStrone(bloki, 300, 400);
  assert.equal(s[0].w, 276);
  for (const a of s) assert.ok(a.x >= 12 && a.y >= 12 && a.x + a.w <= 288.01 && a.y + a.h <= 388.01);
  for (let i = 0; i < s.length; i++)
    for (let j = i + 1; j < s.length; j++) {
      const [a, b] = [s[i], s[j]];
      assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${a.id} overlaps ${b.id}`);
    }
});

test('a longer sketch adds stages in order', () => {
  assert.deepEqual(etapySzkicu(30), ['gest']);
  assert.deepEqual(etapySzkicu(120), ['gest', 'ksztalt']);
  assert.equal(etapySzkicu(600).length, 5);
});
