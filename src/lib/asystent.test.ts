import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAKS_OBRAZ, sprawdzZapytanie, trescUzytkownika } from './asystent.ts';

test('a request needs a picture or a question', () => {
  assert.equal(sprawdzZapytanie({}).ok, false);
  assert.equal(sprawdzZapytanie({ pytanie: '  ' }).ok, false);
  assert.equal(sprawdzZapytanie({ pytanie: 'Jak zrobić laserunek?' }).ok, true);
});

test('only image data URLs, and not too big', () => {
  assert.equal(sprawdzZapytanie({ obraz: 'https://example.com/a.jpg' }).ok, false);
  assert.equal(sprawdzZapytanie({ obraz: 'data:text/html;base64,PGI+' }).ok, false);
  assert.equal(sprawdzZapytanie({ obraz: 'data:image/jpeg;base64,/9j/4AAQ' }).ok, true);
  assert.equal(sprawdzZapytanie({ obraz: `data:image/jpeg;base64,${'A'.repeat(MAKS_OBRAZ)}` }).ok, false);
});

test('the checklist is capped and goes into the prompt', () => {
  const r = sprawdzZapytanie({ obraz: 'data:image/png;base64,iVBO', lista: Array(30).fill('Proporcje'), lekcja: 'A1' });
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.z.lista?.length, 12);
    assert.match(trescUzytkownika(r.z), /Lista kontrolna lekcji:\n- Proporcje/);
    assert.match(trescUzytkownika(r.z), /Oceń moją pracę/);
  }
});
