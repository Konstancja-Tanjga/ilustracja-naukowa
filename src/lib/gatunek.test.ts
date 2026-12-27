import assert from 'node:assert/strict';
import { test } from 'node:test';
import { archetyp, okazy, skalaDoPola, zlamanie } from './gatunek.ts';

test('specimens vary and the archetype is the undamaged median', () => {
  const o = okazy(5);
  assert.equal(o.length, 5);
  assert.ok(new Set(o.map((k) => k.wys)).size > 1);
  const a = archetyp(o);
  const wys = o.map((k) => k.wys).sort((x, y) => x - y);
  assert.equal(a.wys, wys[2]);
  assert.equal(a.uszkodzony, false);
  assert.equal(a.pochylenie, 0);
  // one giant does not drag the archetype
  assert.equal(archetyp([...o, { ...o[0], wys: 900 }]).wys <= wys[4], true);
});

test('a stem is folded into the fewest pieces that fit', () => {
  assert.equal(zlamanie(40, 50).czesci, 1);
  const n = zlamanie(140, 50);
  assert.equal(n.czesci, 3);
  assert.equal(n.ksztalt, 'N');
  assert.equal(n.pkt.length, 4);
  for (const p of n.pkt) assert.ok(-p.y <= 50);
  // every piece keeps the stem length
  for (let i = 1; i < n.pkt.length; i++) {
    const d = Math.hypot(n.pkt[i].x - n.pkt[i - 1].x, n.pkt[i].y - n.pkt[i - 1].y);
    assert.ok(Math.abs(d - n.odcinek) < 0.3);
  }
});

test('scale to the field rounds down to a plate step', () => {
  assert.equal(skalaDoPola(30, 45), 1);
  assert.equal(skalaDoPola(120, 45), 1 / 3);
  assert.equal(skalaDoPola(60, 45), 0.75);
  assert.equal(skalaDoPola(70, 45), 0.5);
});
