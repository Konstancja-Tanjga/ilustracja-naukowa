/**
 * The herbarium's plants: one per module, drawn in code from a few traits, so
 * a new module needs only a line here. `kwiat` is the flower's petal count
 * and colour (none for ferns and grasses), `lisc` the leaf's shape.
 */
export type Lisc = 'lancetowaty' | 'jajowaty' | 'igla' | 'pierzasty' | 'trawa' | 'sercowaty';
export type Roslina = {
  nazwa: string;
  lacina: string;
  lisc: Lisc;
  liscie: number;
  kwiat?: { platki: number; kolor: string; srodek: string; ksztalt: 'okragly' | 'waski' | 'dzwonek' | 'kolos' };
};

export const ROSLINY: Record<string, Roslina> = {
  'babka-lancetowata': { nazwa: 'babka lancetowata', lacina: 'Plantago lanceolata', lisc: 'lancetowaty', liscie: 5, kwiat: { platki: 1, kolor: '#8a7a4a', srodek: '#e8e2c4', ksztalt: 'kolos' } },
  'sosna-zwyczajna': { nazwa: 'sosna zwyczajna', lacina: 'Pinus sylvestris', lisc: 'igla', liscie: 9 },
  'paproc-orlica': { nazwa: 'orlica pospolita', lacina: 'Pteridium aquilinum', lisc: 'pierzasty', liscie: 3 },
  'chaber-blawatek': { nazwa: 'chaber bławatek', lacina: 'Centaurea cyanus', lisc: 'lancetowaty', liscie: 4, kwiat: { platki: 9, kolor: '#3d63b8', srodek: '#2a2f6b', ksztalt: 'waski' } },
  'mak-polny': { nazwa: 'mak polny', lacina: 'Papaver rhoeas', lisc: 'pierzasty', liscie: 2, kwiat: { platki: 4, kolor: '#d23a26', srodek: '#1d1a17', ksztalt: 'okragly' } },
  'fiolek-trojbarwny': { nazwa: 'fiołek trójbarwny', lacina: 'Viola tricolor', lisc: 'jajowaty', liscie: 4, kwiat: { platki: 5, kolor: '#7b4ba8', srodek: '#f2c94c', ksztalt: 'okragly' } },
  dziewanna: { nazwa: 'dziewanna wielkokwiatowa', lacina: 'Verbascum densiflorum', lisc: 'jajowaty', liscie: 6, kwiat: { platki: 1, kolor: '#e9c330', srodek: '#c98f1c', ksztalt: 'kolos' } },
  rumianek: { nazwa: 'rumianek pospolity', lacina: 'Matricaria chamomilla', lisc: 'pierzasty', liscie: 3, kwiat: { platki: 14, kolor: '#fbfaf3', srodek: '#e7b627', ksztalt: 'waski' } },
  tulipan: { nazwa: 'tulipan leśny', lacina: 'Tulipa sylvestris', lisc: 'lancetowaty', liscie: 2, kwiat: { platki: 3, kolor: '#efc531', srodek: '#b5861a', ksztalt: 'dzwonek' } },
  naparstnica: { nazwa: 'naparstnica purpurowa', lacina: 'Digitalis purpurea', lisc: 'jajowaty', liscie: 5, kwiat: { platki: 1, kolor: '#b4508e', srodek: '#f4d9e8', ksztalt: 'kolos' } },
  morszczyn: { nazwa: 'morszczyn pęcherzykowaty', lacina: 'Fucus vesiculosus', lisc: 'trawa', liscie: 5 },
  wrzos: { nazwa: 'wrzos zwyczajny', lacina: 'Calluna vulgaris', lisc: 'igla', liscie: 6, kwiat: { platki: 1, kolor: '#b672b0', srodek: '#e7c9e5', ksztalt: 'kolos' } },
  'koniczyna-czerwona': { nazwa: 'koniczyna łąkowa', lacina: 'Trifolium pratense', lisc: 'sercowaty', liscie: 3, kwiat: { platki: 18, kolor: '#c94f7c', srodek: '#e48aa9', ksztalt: 'waski' } },
  'kosaciec-zolty': { nazwa: 'kosaciec żółty', lacina: 'Iris pseudacorus', lisc: 'trawa', liscie: 3, kwiat: { platki: 3, kolor: '#f0c419', srodek: '#7a5a12', ksztalt: 'dzwonek' } },
  'zawilec-gajowy': { nazwa: 'zawilec gajowy', lacina: 'Anemone nemorosa', lisc: 'pierzasty', liscie: 3, kwiat: { platki: 6, kolor: '#f7f3ec', srodek: '#e5c23a', ksztalt: 'okragly' } },
  krwawnik: { nazwa: 'krwawnik pospolity', lacina: 'Achillea millefolium', lisc: 'pierzasty', liscie: 3, kwiat: { platki: 7, kolor: '#f3eee3', srodek: '#d9cfae', ksztalt: 'okragly' } },
  storczyk: { nazwa: 'storczyk plamisty', lacina: 'Dactylorhiza maculata', lisc: 'lancetowaty', liscie: 3, kwiat: { platki: 1, kolor: '#cf8fc4', srodek: '#f3dcef', ksztalt: 'kolos' } },
};

export function nazwaRosliny(id: string) {
  return ROSLINY[id]?.nazwa ?? id;
}
