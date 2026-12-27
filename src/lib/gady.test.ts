import assert from 'node:assert/strict';
import { test } from 'node:test';
import { jaszczurka, kregoslup, luski, obrys, PROFILE, szerokosc, zaba } from './gady.ts';

test('a straight spine gives a symmetric outline, widest at the body', () => {
  const k = kregoslup(0, 0, 100, 0);
  const o = obrys(k, PROFILE.jaszczurka, 100);
  const n = k.length;
  for (let i = 0; i < n; i++) assert.ok(Math.abs(o[i].y + o[2 * n - 1 - i].y) < 0.2);
  const w = (s: number) => szerokosc(PROFILE.jaszczurka, s);
  assert.ok(w(0.27) > w(0.08) && w(0.08) > w(0.12) && w(0.6) > w(0.95));
});

test('the S-curve grows toward the tail and moves with the phase', () => {
  const k = kregoslup(0, 0, 100, 0.05, 0);
  const max = (od: number, do_: number) => Math.max(...k.filter((p) => p.s >= od && p.s <= do_).map((p) => Math.abs(p.y)));
  assert.ok(max(0.6, 1) > max(0, 0.2));
  assert.notDeepEqual(kregoslup(0, 0, 100, 0.05, 1)[60], k[60]);
});

test('a lizard has four legs of three joints and five toes; a frog two pairs', () => {
  const j = jaszczurka(0, 0, 200);
  assert.equal(j.nogi.length, 4);
  for (const n of j.nogi) {
    assert.equal(n.pkt.length, 3);
    assert.equal(n.palce.length, 5);
  }
  const z = zaba(0, 0, 100);
  assert.equal(z.nogi.length, 2);
  assert.equal(z.nogi[0].tylnePalce.length, 5);
  assert.equal(z.nogi[0].przedniePalce.length, 4);
});

test('scales narrow toward the flanks, as round a cylinder', () => {
  const k = kregoslup(0, 0, 300, 0);
  const l = luski(k, PROFILE.jaszczurka, 300, 0.25, 0.3);
  const srodek = l.filter((x) => Math.abs(x.v) < 0.2);
  const brzeg = l.filter((x) => Math.abs(x.v) > 0.9);
  assert.ok(srodek.length > 0 && brzeg.length > 0);
  assert.ok(Math.min(...srodek.map((x) => x.ry)) > Math.max(...brzeg.map((x) => x.ry)));
});
