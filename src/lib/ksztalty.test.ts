import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nazwaKsztaltu, opisProporcji } from './ksztalty.ts';

test('names the blade by its widest point and proportion', () => {
  assert.equal(nazwaKsztaltu(0.3, 2), 'jajowaty');
  assert.equal(nazwaKsztaltu(0.5, 2), 'eliptyczny');
  assert.equal(nazwaKsztaltu(0.7, 2), 'odwrotnie jajowaty');
  assert.equal(nazwaKsztaltu(0.3, 4), 'lancetowaty');
  assert.equal(nazwaKsztaltu(0.5, 1.1), 'okrągły');
});

test('describes proportions with the nearest simple fraction', () => {
  assert.equal(opisProporcji(0.35, 2.5), 'długi na 2,5 szerokości, najszerszy ok. 1/3 od nasady');
  assert.equal(opisProporcji(0.5, 2), 'długi na 2 szerokości, najszerszy ok. 1/2 od nasady');
});
