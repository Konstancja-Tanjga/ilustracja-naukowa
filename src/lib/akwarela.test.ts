import assert from 'node:assert/strict';
import { test } from 'node:test';
import { laserunek, rozlanie } from './akwarela.ts';
import { PAPIER, walor } from './kolor.ts';

const zielen = '#2f7a3b';

test('no layers is bare paper, one layer without water is the paint itself', () => {
  assert.equal(laserunek([]), PAPIER);
  assert.equal(laserunek([{ kolor: zielen, woda: 0 }]), zielen);
  assert.ok(walor(laserunek([{ kolor: zielen, woda: 0.7 }])) < walor(zielen));
});

test('each glaze makes the colour darker', () => {
  const w = { kolor: zielen, woda: 0.75 };
  const tony = [1, 2, 3, 4].map((n) => walor(laserunek(Array(n).fill(w))));
  for (let i = 1; i < tony.length; i++) assert.ok(tony[i] >= tony[i - 1]);
  assert.ok(tony[3] > tony[0]);
});

test('a yellow glaze over a blue one gives a green', () => {
  const k = laserunek([
    { kolor: '#0f63a8', woda: 0.6 },
    { kolor: '#f3e21c', woda: 0.3 },
  ]);
  const n = parseInt(k.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  assert.ok(g > r && g > b);
});

test('wetter paper spreads the drop further and softens its edge', () => {
  const s = rozlanie(0);
  const m = rozlanie(0.7);
  assert.equal(s.twarda, true);
  assert.equal(s.etap, 'sucho');
  assert.ok(m.zasieg > s.zasieg && m.rozmycie > s.rozmycie);
  assert.equal(rozlanie(1).etap, 'kaluza');
});
