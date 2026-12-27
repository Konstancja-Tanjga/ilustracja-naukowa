import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lustro, owad, puentylizm, RZEDY, tonKopuly } from './owady.ts';

test('an insect has three body parts and three legs a side, all from the thorax', () => {
  const o = owad(RZEDY.chrzaszcz, 100, 0, 200);
  assert.deepEqual(o.czesci.map((c) => c.nazwa), ['glowa', 'tulow', 'odwlok']);
  assert.equal(o.nogi.length, 3);
  const t = o.czesci[1];
  for (const n of o.nogi) assert.ok(n[0].y >= t.cy - t.ry && n[0].y <= t.cy + t.ry);
  // museum convention: the front pair points forward, the hind pair back
  assert.ok(o.nogi[0][3].y < o.nogi[0][0].y);
  assert.ok(o.nogi[2][3].y > o.nogi[2][0].y);
  // the body ends where its parts add up
  const ostatnia = o.czesci[2];
  assert.equal(Math.round(ostatnia.cy + ostatnia.ry), 200);
});

test('a mirrored half lands on the other side of the axis', () => {
  assert.deepEqual(lustro([{ x: 80, y: 5 }], 100), [{ x: 120, y: 5 }]);
});

test('stippling puts more dots where the tone is darker, never too close', () => {
  const k = puentylizm(0, 0, 100, 100, (u) => (u < 0 ? 0.9 : 0.15), 6000, 4);
  const lewa = k.filter((p) => p.x < 0).length;
  const prawa = k.length - lewa;
  assert.ok(lewa > prawa * 2);
  for (let i = 0; i < 200; i++) for (let j = i + 1; j < 200; j++) assert.ok(Math.hypot(k[i].x - k[j].x, k[i].y - k[j].y) >= 3.9);
});

test('a dome is lighter towards the light', () => {
  const t = tonKopuly(135);
  assert.ok(t(-0.5, -0.5) < t(0.5, 0.5));
});
