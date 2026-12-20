import rycinyJson from '../../content/ryciny.json';
import type { Rycina } from './rycina';

export type { Rycina };

/**
 * Historic plates shown in the course: every one is in the public domain (or
 * CC0) and comes from Wikimedia Commons, which records where the scan was
 * made (a library or museum). Each carries its author, work, year and a link
 * to its Commons page, shown with the plate. scripts/ryciny.py makes the
 * entries; nothing else should be added by hand.
 */
export const ryciny = rycinyJson.ryciny as Rycina[];

const DOZWOLONE = /^(Public domain|CC0( 1\.0)?|PD.*)$/i;

for (const r of ryciny) {
  if (!DOZWOLONE.test(r.licencja)) throw new Error(`rycina ${r.id}: licence "${r.licencja}" is not public domain`);
  if (!r.strona.startsWith('https://commons.wikimedia.org/wiki/File:')) throw new Error(`rycina ${r.id}: not a Commons file page`);
  if (!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(r.miniatura)) throw new Error(`rycina ${r.id}: thumbnail not on Commons`);
  if (!r.podpis || !r.alt || !r.autor) throw new Error(`rycina ${r.id}: caption, alt and author are required`);
}

export function znajdzRycine(id: string) {
  const r = ryciny.find((x) => x.id === id);
  if (!r) throw new Error(`<rycina data-id="${id}">: no such plate in content/ryciny.json`);
  return r;
}

export const rycinyMistrza = (mistrz: string) => ryciny.filter((r) => r.mistrz === mistrz);
