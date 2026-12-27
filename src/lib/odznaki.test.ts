import assert from 'node:assert/strict';
import { test } from 'node:test';
import { poniedzialek, seria, stanModulow, wyroznienia } from './odznaki.ts';

test('poniedzialek: the Monday of the ISO week', () => {
  assert.equal(poniedzialek('2026-12-19'), '2026-12-14'); // a Saturday
  assert.equal(poniedzialek('2026-12-14'), '2026-12-14');
  assert.equal(poniedzialek('2027-01-03'), '2026-12-28'); // a Sunday across the year
});

test('seria counts weeks in a row back from this week or the last', () => {
  assert.equal(seria([], '2026-12-19'), 0);
  assert.equal(seria(['2026-12-15'], '2026-12-19'), 1);
  assert.equal(seria(['2026-12-08', '2026-12-15', '2026-12-01'], '2026-12-19'), 3);
  // nothing yet this week: the streak still stands from last week
  assert.equal(seria(['2026-12-08', '2026-12-01'], '2026-12-19'), 2);
  // a gap of a week breaks it
  assert.equal(seria(['2026-12-15', '2026-12-01'], '2026-12-19'), 1);
  // two weeks without a work: no streak
  assert.equal(seria(['2026-12-01'], '2026-12-19'), 0);
});

test('stanModulow: plant needs every lesson, badge needs a work too', () => {
  const m = [{ slug: 'a1', id: 'A1', sciezka: 'A', tytul: 'x', roslina: 'r', odznaka: 'o', lekcje: ['l1', 'l2'] }];
  assert.deepEqual(stanModulow(m, { 'a1/l1': '2026-12-01' }, [])[0], {
    slug: 'a1', ukonczone: 1, wszystkie: 2, roslina: false, odznaka: false, prace: 0,
  });
  const gotowe = { 'a1/l1': '2026-12-01', 'a1/l2': '2026-12-02' };
  assert.equal(stanModulow(m, gotowe, [])[0].roslina, true);
  assert.equal(stanModulow(m, gotowe, [])[0].odznaka, false);
  assert.equal(stanModulow(m, gotowe, [{ modul: 'a1', data: '2026-12-03' }])[0].odznaka, true);
  assert.equal(stanModulow(m, gotowe, [{ modul: 'b1', data: '2026-12-03' }])[0].odznaka, false);
});

const modul = (sciezka: string, n: number, lekcje = ['l1', 'l2']) => ({
  slug: `${sciezka}${n}`.toLowerCase(), id: `${sciezka}${n}`, sciezka, tytul: 'x', roslina: 'r', odznaka: 'o', lekcje,
});
const KURS = [1, 2, 3, 4, 5].map((n) => modul('A', n)).concat([modul('B', 1), modul('P', 1, [])]);
const DZIS = '2026-12-19';
const ukoncz = (...slugi: string[]) => Object.fromEntries(slugi.flatMap((m) => [[`${m}/l1`, DZIS], [`${m}/l2`, DZIS]]));
const licz = (postep: Record<string, string>, prace: { modul: string; data: string; ocena?: unknown }[], asystent = false) =>
  wyroznienia({ moduly: KURS, postep, prace, dzis: DZIS, asystent });
const zdobyte = (...a: Parameters<typeof licz>) => licz(...a).filter((w) => w.zdobyte).map((w) => w.id);

test('wyroznienia: twelve, and nothing earned from an empty start', () => {
  assert.equal(licz({}, []).length, 12);
  assert.deepEqual(zdobyte({}, [], true), []);
  // a path without lessons cannot be earned by doing nothing
  assert.ok(wyroznienia({ moduly: [], postep: {}, prace: [], dzis: DZIS, asystent: true }).every((w) => !w.zdobyte));
});

test('wyroznienia: a finished module, then a finished path', () => {
  assert.deepEqual(zdobyte(ukoncz('a1'), []), ['pierwsza-lekcja', 'pierwszy-modul']);
  const a = licz(ukoncz('a1', 'a2'), []).find((w) => w.id === 'sciezka-a');
  assert.deepEqual([a?.ile, a?.cel, a?.zdobyte], [2, 5, false]);
  const cala = zdobyte(ukoncz('a1', 'a2', 'a3', 'a4', 'a5'), []);
  assert.ok(cala.includes('sciezka-a') && cala.includes('dziesiec-lekcji') && !cala.includes('sciezka-b'));
});

test('wyroznienia: works from five modules are not five badges until the lessons are done', () => {
  const prace = ['a1', 'a2', 'a3', 'a4', 'a5'].map((m) => ({ modul: m, data: DZIS }));
  assert.deepEqual(zdobyte({}, prace), ['pierwsza-praca', 'piec-technik']);
  assert.ok(zdobyte(ukoncz('a1', 'a2', 'a3', 'a4', 'a5'), prace).includes('piec-odznak'));
  // ten works of one module fill the portfolio, not the palette
  assert.deepEqual(zdobyte({}, Array(10).fill({ modul: 'a1', data: DZIS })), ['pierwsza-praca', 'dziesiec-prac']);
});

test('wyroznienia: the count stops at its goal', () => {
  const w = licz(ukoncz('a1', 'a2', 'a3', 'a4', 'a5', 'b1'), []).find((x) => x.id === 'dziesiec-lekcji');
  assert.deepEqual([w?.ile, w?.cel], [10, 10]);
});

test('wyroznienia: with the assistant off, its achievement shows only once earned', () => {
  const ma = (prace: { modul: string; data: string; ocena?: unknown }[], asystent: boolean) => licz({}, prace, asystent).some((w) => w.id === 'pierwsza-korekta');
  assert.equal(ma([], true), true);
  assert.equal(ma([], false), false);
  assert.equal(ma([{ modul: 'tusz', data: '2026-12-18', ocena: {} }], false), true);
});
