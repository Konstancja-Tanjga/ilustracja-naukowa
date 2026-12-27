import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GATUNKI, pioro, skrzydlo, uklad } from './ptaki.ts';

const dlugosc = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

test('a perched bird has its head on top and its feet below', () => {
  const u = uklad(GATUNKI.pustulka, 200, 200, 100, 65);
  assert.ok(u.glowa.cy < 200 - 30);
  assert.ok(u.stopy && u.stopy.y > 240);
  assert.ok(u.ogonKoniec.y > 200);
  assert.equal(uklad(GATUNKI.pustulka, 0, 0, 100, 0).stopy, null);
});

test('folded wing tips: short of the tail in the kestrel, past it in the barn owl', () => {
  for (const [g, krotsze] of [
    [GATUNKI.pustulka, true],
    [GATUNKI.plomykowka, false],
  ] as const) {
    const u = uklad(g, 0, 0, 100, 60);
    const tyl = { x: (u.ogon[0].x + u.ogon[3].x) / 2, y: (u.ogon[0].y + u.ogon[3].y) / 2 };
    assert.equal(dlugosc(tyl, u.skrzydlo.czubek) < dlugosc(tyl, u.ogonKoniec), krotsze);
  }
});

test('a wing has ten primaries that fan wider as it opens', () => {
  const rozpietosc = (o: number) => {
    const l = skrzydlo(0, 0, 200, o).filter((p) => p.grupa === 'lotki1');
    assert.equal(l.length, 10);
    return l[9].kat - l[0].kat;
  };
  assert.ok(rozpietosc(1) > rozpietosc(0));
});

test('a flight feather has a narrow outer vane', () => {
  const f = pioro(0, 0, 0, 100, 20, 0.5);
  assert.match(f.d, /^M.+Z$/);
  assert.match(f.stosina, /^M0,0 L98,0$/);
});
