import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { wSzerokosci, type Rycina } from './rycina.ts';

const ryciny: Rycina[] = JSON.parse(readFileSync(new URL('../../content/ryciny.json', import.meta.url), 'utf8')).ryciny;

test("every size of the author's own pages that the viewer asks for is in public/", () => {
  const wlasne = ryciny.filter((r) => r.miniatura.startsWith('/szkicowniki/'));
  assert.ok(wlasne.length > 0);
  for (const r of wlasne) {
    for (const src of [r.miniatura, wSzerokosci(r, 1920), wSzerokosci(r, 3840)]) {
      assert.ok(existsSync(new URL(`../../public${src}`, import.meta.url)), src);
    }
  }
});
