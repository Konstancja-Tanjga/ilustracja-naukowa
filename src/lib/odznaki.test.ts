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
  const m = [{ slug: 'a1', id: 'A1', tytul: 'x', roslina: 'r', odznaka: 'o', lekcje: ['l1', 'l2'] }];
  assert.deepEqual(stanModulow(m, { 'a1/l1': '2026-12-01' }, [])[0], {
    slug: 'a1', ukonczone: 1, wszystkie: 2, roslina: false, odznaka: false, prace: 0,
  });
  const gotowe = { 'a1/l1': '2026-12-01', 'a1/l2': '2026-12-02' };
  assert.equal(stanModulow(m, gotowe, [])[0].roslina, true);
  assert.equal(stanModulow(m, gotowe, [])[0].odznaka, false);
  assert.equal(stanModulow(m, gotowe, [{ modul: 'a1', data: '2026-12-03' }])[0].odznaka, true);
  assert.equal(stanModulow(m, gotowe, [{ modul: 'b1', data: '2026-12-03' }])[0].odznaka, false);
});

test('wyroznienia: nothing earned from an empty start', () => {
  assert.ok(wyroznienia({}, [], '2026-12-19').every((w) => !w.zdobyte));
});

test('wyroznienia: with the assistant off, its achievement shows only once earned', () => {
  const ma = (prace: { modul: string; data: string; ocena?: unknown }[], asystent: boolean) =>
    wyroznienia({}, prace, '2026-12-19', asystent).some((w) => w.id === 'pierwsza-korekta');
  assert.equal(ma([], true), true);
  assert.equal(ma([], false), false);
  assert.equal(ma([{ modul: 'tusz', data: '2026-12-18', ocena: {} }], false), true);
});
