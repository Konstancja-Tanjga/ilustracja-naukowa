import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blaszki, GRZYBY, luski, owocnik, pory, wysyp } from './grzyby.ts';

test('a mushroom grows: the stem lengthens and the cap opens wider and flatter', () => {
  const g = GRZYBY.muchomor;
  const mlody = owocnik(g, 0, 200, 100, 0);
  const dojrzaly = owocnik(g, 0, 200, 100, 1);
  assert.ok(dojrzaly.brzeg < mlody.brzeg);
  assert.ok(dojrzaly.W > mlody.W);
  assert.ok(dojrzaly.H / dojrzaly.W < mlody.H / mlody.W);
  // the ring appears only once the veil has torn
  assert.equal(mlody.pierscien, '');
  assert.match(dojrzaly.pierscien, /^M.+Z$/);
  assert.equal(owocnik(GRZYBY.borowik, 0, 200, 100, 1).pierscien, '');
});

test('warts sit on the cap and do not overlap', () => {
  const o = owocnik(GRZYBY.muchomor, 0, 200, 100, 1);
  const l = luski(0, o.szczyt, o.brzeg, o.W, 20);
  assert.ok(l.length >= 12);
  for (const w of l) {
    assert.ok(w.cy >= o.szczyt - 1 && w.cy < o.brzeg);
    assert.ok(Math.abs(w.cx) <= o.W);
  }
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) assert.ok(Math.hypot(l[i].cx - l[j].cx, l[i].cy - l[j].cy) >= (l[i].rx + l[j].rx) * 0.9);
});

test('gills come in a 1, 1/4, 1/2, 1/4 rhythm; pores stay between stem and rim', () => {
  const b = blaszki(0, 0, 10, 100, 12);
  assert.equal(b.length, 48);
  assert.deepEqual(b.slice(0, 4).map((x) => x.dlugosc), [1, 0.25, 0.5, 0.25]);
  for (const p of pory(0, 0, 20, 100, 8)) {
    const d = Math.hypot(p.cx, p.cy);
    assert.ok(d > 20 && d < 100);
  }
});

test('a spore print darkens with time and is complete after eight hours', () => {
  const pusto = wysyp(0, 0, 10, 100, 12, 0);
  const pelno = wysyp(0, 0, 10, 100, 12, 12);
  assert.ok(pusto.every((s) => s.krycie === 0));
  assert.equal(pelno[0].krycie, 1);
  assert.ok(wysyp(0, 0, 10, 100, 12, 4)[0].krycie < 1);
});
