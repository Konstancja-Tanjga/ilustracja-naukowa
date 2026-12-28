import rycinyJson from '../../content/ryciny.json';
import type { Rycina } from './rycina';

export type { Rycina };

/**
 * Plates shown in the course. The author's own sketchbook pages (AUTORKA) stay
 * under her copyright and are in public/szkicowniki/. Every historic one is in the public domain (or
 * CC0) and comes from Wikimedia Commons, which records where the scan was
 * made (a library or museum), or, where Commons has none, from a scanned book
 * on the Internet Archive, cropped to the picture in public/ryciny/. Each carries its author, work, year and a link
 * to its source page, shown with the plate.
 */
export const ryciny = rycinyJson.ryciny as Rycina[];

const DOZWOLONE = /^(Public domain|CC0( 1\.0)?|PD.*)$/i;

const AUTORKA = '© Konstancja Tanjga-Nawrot';

for (const r of ryciny) {
  if (!r.podpis || !r.alt || !r.autor) throw new Error(`rycina ${r.id}: caption, alt and author are required`);
  if (r.licencja === AUTORKA) {
    if (r.strona || r.miniatura !== `/szkicowniki/960px-${r.id}.jpg`) throw new Error(`rycina ${r.id}: the author's own page is /szkicowniki/960px-${r.id}.jpg and has no source page`);
    continue;
  }
  if (!r.strona || !r.rok) throw new Error(`rycina ${r.id}: source page and year are required`);
  if (!DOZWOLONE.test(r.licencja)) throw new Error(`rycina ${r.id}: licence "${r.licencja}" is not public domain`);
  const zCommons = r.strona.startsWith('https://commons.wikimedia.org/wiki/File:') && /^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(r.miniatura);
  const zArchiwum = r.strona.startsWith('https://archive.org/details/') && /^\/ryciny\/[a-z0-9-]+\.jpg$/.test(r.miniatura);
  if (!zCommons && !zArchiwum) throw new Error(`rycina ${r.id}: neither a Commons file nor an Internet Archive scan in public/ryciny/`);
}

export function znajdzRycine(id: string) {
  const r = ryciny.find((x) => x.id === id);
  if (!r) throw new Error(`<rycina data-id="${id}">: no such plate in content/ryciny.json`);
  return r;
}

export const rycinyMistrza = (mistrz: string) => ryciny.filter((r) => r.mistrz === mistrz);
