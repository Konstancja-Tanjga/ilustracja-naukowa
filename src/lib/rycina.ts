/** One historic plate (content/ryciny.json); safe to import in client code. */
export type Rycina = {
  id: string;
  /** Master in content/mistrzowie.json whose gallery shows it, if any. */
  mistrz?: string;
  /** Polish caption: what the plate shows. */
  podpis: string;
  alt: string;
  autor: string;
  /** The work the plate comes from, as published. */
  dzielo: string;
  rok: string;
  licencja: string;
  /** Where the scan comes from: its Commons file page or the book on the Internet Archive. */
  strona: string;
  /** A 960 px Commons thumbnail (960, 1280 and 1920 are the sizes it serves), or our own copy in /ryciny/. */
  miniatura: string;
  szer: number;
  wys: number;
};

/** The same Commons thumbnail at another width (never wider than the original). */
export function wSzerokosci(r: Rycina, px: number) {
  const w = Math.min(px, r.szer);
  return w >= r.szer ? r.miniatura : r.miniatura.replace(/\/\d+px-/, `/${w}px-`);
}
