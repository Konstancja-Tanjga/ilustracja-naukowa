import type { ReactNode } from 'react';
import { archetyp, okazy } from '@/lib/gatunek';
import { figury } from '@/lib/projekt';
import { rozlozStrone, type Blok } from '@/lib/szkicownik';
import { Dzwonek, Naparstnica } from './SchematyGatunek';
import { Detal } from './SchematyPlansza';
import { Tekst } from './rysunek';

/**
 * Drawings for the final project: documenting your own specimen, thumbnails
 * of the plate's composition and the finished plate with numbered figures,
 * all on the foxglove from module B2.
 */

const z = (v: number) => Math.round(v * 10) / 10;
const ARCHETYP = archetyp(okazy(5));
const PAPIER = '#fbf8f0';

function Linijka({ x, y, dl, cm }: { x: number; y: number; dl: number; cm: number }) {
  return (
    <g>
      <rect x={x} y={y} width={dl} height={10} fill="#efe2b8" stroke="#9c8f78" strokeWidth={0.6} />
      {Array.from({ length: cm + 1 }, (_, i) => (
        <path key={i} d={`M${z(x + (dl * i) / cm)},${y} l0,${i % 5 === 0 ? 7 : 4}`} stroke="#5c574c" strokeWidth={0.6} />
      ))}
    </g>
  );
}

function DokumentacjaOkazu() {
  const dane = ['wysokość: 118 cm', 'kwiatów: 31, pąków: 12', 'liście: 6 w rozecie', 'kolor: purpura', 'wnętrze: ciemne kropki', 'stanowisko: zrąb'];
  const ramki = ['cała roślina z linijką', 'liść z linijką', 'kwiat z bliska'];
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-dokumentacja-okazu-t" className="sch--papier">
      <title id="sch-dokumentacja-okazu-t">
        Dokumentacja własnego okazu naparstnicy: trzy zdjęcia w ramkach, całej rośliny z linijką, liścia z linijką i kwiatu z bliska, a obok karta z pomiarami: wysokość, liczba kwiatów i pąków, liście, kolor, wnętrze kwiatu i stanowisko.
      </title>
      {ramki.map((t, i) => (
        <g key={t}>
          <rect x={20 + i * 145} y={20} width={135} height={235} fill="#ffffff" stroke="#9c978c" />
          <Tekst x={88 + i * 145} y={276}>
            {t}
          </Tekst>
        </g>
      ))}
      <Naparstnica x={88} y={228} wys={190} okaz={ARCHETYP} />
      <Linijka x={30} y={236} dl={115} cm={20} />
      <g transform="translate(226 140) rotate(-70)">
        <path d="M-80,0 Q-10,-34 70,-4 Q-10,30 -80,0Z" fill="#7f9f5c" stroke="#55703c" strokeWidth={1} />
        <path d="M-80,0 L70,-4" stroke="#55703c" strokeWidth={0.9} />
        {[-50, -25, 0, 25].map((u) => (
          <path key={u} d={`M${u},-1 q12,-10 24,-16 M${u},-1 q12,8 24,12`} fill="none" stroke="#55703c" strokeWidth={0.6} />
        ))}
      </g>
      <g transform="translate(284 50) rotate(90)">
        <Linijka x={0} y={0} dl={170} cm={25} />
      </g>
      <Dzwonek x={330} y={120} dl={100} kat={18} />
      <rect x={462} y={20} width={160} height={235} fill={PAPIER} stroke="#9c978c" />
      <Tekst x={474} y={44} kotwica="start" klasa="sch__tekst--akcent">
        okaz nr 3, 12 VI
      </Tekst>
      {dane.map((d, i) => (
        <g key={d}>
          <Tekst x={474} y={76 + i * 30} kotwica="start">
            {d}
          </Tekst>
          <path d={`M474,${84 + i * 30} L610,${84 + i * 30}`} stroke="#e4dcc8" />
        </g>
      ))}
    </svg>
  );
}

/** A pencil thumbnail of a plate: a quick plant, circles for details and a line for the caption. */
function Miniatura({ x, y, w, h, uklad, zle = false }: { x: number; y: number; w: number; h: number; uklad: 'srodek' | 'kolumna' | 'wokol' | 'ciasno'; zle?: boolean }) {
  const OL = '#7d776b';
  const [u, skala] = ({ srodek: [0.5, 1], kolumna: [0.36, 1], wokol: [0.4, 0.95], ciasno: [0.5, 1.15] } as Record<string, [number, number]>)[uklad];
  const detale = ({ srodek: [], kolumna: [[0.78, 0.22], [0.78, 0.46], [0.78, 0.7]], wokol: [[0.78, 0.2], [0.8, 0.52], [0.18, 0.2]], ciasno: [[0.2, 0.18], [0.8, 0.18], [0.18, 0.52], [0.82, 0.5], [0.24, 0.8], [0.78, 0.8]] } as Record<string, [number, number][]>)[uklad];
  const px = z(x + w * u);
  const dol = z(y + h * 0.82);
  const L = h * 0.68 * skala;
  return (
    <g fill="none" stroke={OL} strokeWidth={1} strokeLinecap="round">
      <rect x={x} y={y} width={w} height={h} fill="#ffffff" stroke={zle ? '#b0412e' : '#9c978c'} strokeWidth={zle ? 1.6 : 1} />
      <path d={`M${px},${dol} L${px},${z(dol - L)}`} />
      {[0.35, 0.47, 0.59, 0.71, 0.83].map((t) => (
        <path key={t} d={`M${px},${z(dol - L * t)} l${z(w * 0.07)},${z(w * 0.05)} l${z(-w * 0.01)},${z(w * 0.04)}`} />
      ))}
      <ellipse cx={z(px - w * 0.1)} cy={z(dol - h * 0.04)} rx={z(w * 0.12)} ry={z(h * 0.03)} />
      <ellipse cx={z(px + w * 0.1)} cy={z(dol - h * 0.04)} rx={z(w * 0.12)} ry={z(h * 0.03)} />
      {detale.map(([a, b], i) => (
        <circle key={i} cx={z(x + w * a)} cy={z(y + h * b)} r={z(w * 0.1)} />
      ))}
      <path d={`M${z(x + w * 0.3)},${z(y + h * 0.92)} l${z(w * 0.4)},0`} strokeWidth={1.4} />
    </g>
  );
}

function MiniaturyKompozycji() {
  const warianty: [Parameters<typeof Miniatura>[0]['uklad'], string, boolean][] = [
    ['srodek', 'sam okaz w osi', false],
    ['kolumna', 'okaz i kolumna detali', false],
    ['wokol', 'detale wokół okazu', false],
    ['ciasno', 'za ciasno', true],
  ];
  return (
    <svg viewBox="0 0 640 280" role="img" aria-labelledby="sch-miniatury-kompozycji-t" className="sch--papier">
      <title id="sch-miniatury-kompozycji-t">
        Cztery małe miniatury kompozycji planszy: sam okaz w osi, okaz z kolumną trzech detali, detale rozłożone wokół okazu i zła wersja, w której sześć detali tłoczy się przy zbyt dużym okazie.
      </title>
      {warianty.map(([u, t, zle], i) => (
        <g key={u}>
          <Miniatura x={22 + i * 155} y={20} w={135} h={190} uklad={u} zle={zle} />
          {zle && (
            <g>
              <circle cx={145 + i * 155} cy={28} r={10} fill="#b0412e" />
              <path d={`M${141 + i * 155},24 l8,8 M${149 + i * 155},24 l-8,8`} stroke="#ffffff" strokeWidth={2} strokeLinecap="round" />
            </g>
          )}
          <Tekst x={90 + i * 155} y={236} klasa="sch__tekst--duzy">
            {String(i + 1)}
          </Tekst>
          <Tekst x={90 + i * 155} y={258}>
            {t}
          </Tekst>
        </g>
      ))}
    </svg>
  );
}

export const WIDOKI: Record<string, { nazwa: string }> = {
  pokroj: { nazwa: 'pokrój' },
  kwiat: { nazwa: 'kwiat z boku' },
  przekroj: { nazwa: 'kwiat w przekroju' },
  lisc: { nazwa: 'liść odziomkowy' },
  owoc: { nazwa: 'torebka nasienna' },
};

/**
 * The plate on the same grid as a sketchbook page: the habit on the left as
 * Fig. 1, the chosen details in the column on the right, numbered in reading
 * order, and the title block across the bottom.
 */
export function Plansza({ x, y, szer, wys, widoki }: { x: number; y: number; szer: number; wys: number; widoki: string[] }) {
  const detale = widoki.filter((w) => w !== 'pokroj');
  const bloki: Blok[] = [{ id: 'pokroj', rola: 'glowny' }, ...detale.map((w) => ({ id: w, rola: 'boczny' as const })), { id: 'podpis', rola: 'stopka', h: 56 }];
  const siatka = rozlozStrone(bloki, szer, wys, 16, 12);
  // a detail is a circle, so its cell is square: the side column keeps square cells, centred in its height
  const boczne = siatka.filter((m) => m.rola === 'boczny');
  const wiersze = [...new Set(boczne.map((m) => m.y))];
  const bok = boczne.length ? Math.min(...boczne.map((m) => Math.min(m.w, m.h))) : 0;
  const glowny = siatka.find((m) => m.rola === 'glowny');
  const przesuniecie = glowny ? (glowny.h - (wiersze.length * bok + (wiersze.length - 1) * 12)) / 2 : 0;
  const miejsca = siatka.map((m) =>
    m.rola === 'boczny' ? { ...m, y: z(glowny!.y + przesuniecie + wiersze.indexOf(m.y) * (bok + 12)), x: z(m.x + (m.w - bok) / 2), w: bok, h: bok } : m,
  );
  const numery = figury(['pokroj', ...detale]);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={szer} height={wys} fill={PAPIER} stroke="#9c978c" />
      {miejsca.map((m) => {
        const cx = m.x + m.w / 2;
        const cy = m.y + m.h / 2;
        const nr = numery.find((n) => n.widok === m.id)?.numer.replace('Fig. ', '') ?? '';
        if (m.id === 'pokroj')
          return (
            <g key={m.id}>
              <Naparstnica x={z(cx)} y={z(m.y + m.h - 4)} wys={z(Math.min(m.h * 0.94, m.w * 2.1))} okaz={ARCHETYP} />
              <Tekst x={m.x} y={m.y + 10} kotwica="start">
                {`Fig. ${nr}`}
              </Tekst>
            </g>
          );
        if (m.id === 'podpis')
          return (
            <g key={m.id}>
              <path d={`M${m.x},${m.y} L${m.x + m.w},${m.y}`} stroke="#d8cfb8" />
              <text x={z(cx)} y={m.y + 22} textAnchor="middle" className="sch__litery" style={{ fontSize: 15, fill: '#2b2420' }}>
                Naparstnica purpurowa
              </text>
              <text x={z(cx)} y={m.y + 40} textAnchor="middle" className="sch__litery sch__litery--kursywa" style={{ fontSize: 13, fill: '#2b2420' }}>
                Digitalis purpurea L.
              </text>
              <path d={`M${m.x},${m.y + 48} l50,0 M${m.x},${m.y + 44} l0,8 M${m.x + 50},${m.y + 44} l0,8`} stroke="#2b2420" strokeWidth={1} fill="none" />
              <Tekst x={m.x + 56} y={m.y + 52} kotwica="start">
                5 cm
              </Tekst>
              <Tekst x={m.x + m.w} y={m.y + 52} kotwica="end">
                akwarela, 12 VI 2026
              </Tekst>
            </g>
          );
        const r = z(Math.min(m.w, m.h) / 2 - 2);
        return (
          <Detal key={m.id} x={cx} y={cy} r={r} nr={nr}>
            {m.id === 'kwiat' && <Dzwonek x={cx - r * 0.6} y={cy - r * 0.2} dl={r * 1.3} kat={20} />}
            {m.id === 'przekroj' && (
              <g>
                <path d={`M${z(cx - r * 0.7)},${z(cy - r * 0.25)} C${z(cx - r * 0.2)},${z(cy - r * 0.5)} ${z(cx + r * 0.4)},${z(cy - r * 0.45)} ${z(cx + r * 0.7)},${z(cy - r * 0.3)} L${z(cx + r * 0.7)},${z(cy + r * 0.35)} C${z(cx + r * 0.4)},${z(cy + r * 0.5)} ${z(cx - r * 0.2)},${z(cy + r * 0.45)} ${z(cx - r * 0.7)},${z(cy + r * 0.2)}Z`} fill="#f4d9e8" stroke="#7d2e62" strokeWidth={0.8} />
                {[0, 1, 2, 3].map((i) => (
                  <path key={i} d={`M${z(cx - r * 0.5 + i * 4)},${z(cy)} q${z(r * 0.4)},${z(-r * 0.1 - i * 2)} ${z(r * 0.7)},${z(-r * 0.15)}`} fill="none" stroke="#c9a227" strokeWidth={0.8} />
                ))}
              </g>
            )}
            {m.id === 'lisc' && <path d={`M${z(cx - r * 0.75)},${z(cy + r * 0.3)} Q${z(cx)},${z(cy - r * 0.7)} ${z(cx + r * 0.75)},${z(cy - r * 0.3)} Q${z(cx)},${z(cy + r * 0.5)} ${z(cx - r * 0.75)},${z(cy + r * 0.3)}Z M${z(cx - r * 0.75)},${z(cy + r * 0.3)} L${z(cx + r * 0.75)},${z(cy - r * 0.3)}`} fill="#7f9f5c" stroke="#55703c" strokeWidth={0.8} />}
            {m.id === 'owoc' && (
              <g>
                <ellipse cx={cx} cy={cy} rx={z(r * 0.3)} ry={z(r * 0.5)} fill="#a88a5a" stroke="#5c4a2a" strokeWidth={0.8} />
                <path d={`M${cx},${z(cy - r * 0.5)} L${cx},${z(cy + r * 0.5)}`} stroke="#5c4a2a" strokeWidth={0.6} />
              </g>
            )}
          </Detal>
        );
      })}
    </g>
  );
}

/** The habit through the stages of execution: pencil, ink, first glazes, full colour, captions. */
function EtapyWykonania() {
  const etapy = ['rysunek ołówkiem', 'kontur tuszem', 'pierwsze laserunki', 'pełny kolor', 'podpisy i podziałka'];
  return (
    <svg viewBox="0 0 640 330" role="img" aria-labelledby="sch-etapy-wykonania-t" className="sch--papier">
      <title id="sch-etapy-wykonania-t">
        Ta sama naparstnica w pięciu etapach wykonania planszy: cienki rysunek ołówkiem, kontur tuszem, pierwsze jasne laserunki, pełny kolor z cieniem i na końcu podpisy z nazwą łacińską i podziałką.
      </title>
      {etapy.map((e, i) => {
        const x = 22 + i * 122;
        return (
          <g key={e}>
            <rect x={x} y={14} width={110} height={250} fill={PAPIER} stroke="#9c978c" />
            <g opacity={i === 0 ? 0.45 : 1}>
              {i < 2 ? <Naparstnica x={x + 55} y={i === 4 ? 214 : 252} wys={220} okaz={ARCHETYP} kolor={false} /> : null}
              {i === 2 && (
                <g>
                  <g opacity={0.45}>
                    <Naparstnica x={x + 55} y={252} wys={220} okaz={ARCHETYP} />
                  </g>
                  <Naparstnica x={x + 55} y={252} wys={220} okaz={ARCHETYP} kolor={false} />
                </g>
              )}
              {i >= 3 && <Naparstnica x={x + 55} y={i === 4 ? 222 : 252} wys={i === 4 ? 190 : 220} okaz={ARCHETYP} />}
            </g>
            {i === 4 && (
              <g>
                <text x={x + 55} y={240} textAnchor="middle" className="sch__litery sch__litery--kursywa" style={{ fontSize: 10, fill: '#2b2420' }}>
                  Digitalis purpurea L.
                </text>
                <path d={`M${x + 20},252 l30,0 M${x + 20},249 l0,6 M${x + 50},249 l0,6`} stroke="#2b2420" strokeWidth={0.9} fill="none" />
                <text x={x + 56} y={255} className="sch__tekst" style={{ fontSize: 8 }}>
                  5 cm
                </text>
              </g>
            )}
            <Tekst x={x + 55} y={288} klasa="sch__tekst--duzy">
              {String(i + 1)}
            </Tekst>
            <Tekst x={x + 55} y={310}>
              {e}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

function PracaProjekt() {
  return (
    <svg viewBox="0 0 640 400" role="img" aria-labelledby="sch-praca-projekt-t" className="sch--papier">
      <title id="sch-praca-projekt-t">
        Gotowa plansza projektu końcowego: naparstnica w pokroju jako figura 1, obok w kółkach ponumerowane detale: kwiat z boku, kwiat w przekroju, liść i torebka nasienna, a na dole nazwa łacińska, polska, technika i podziałka.
      </title>
      <Plansza x={130} y={10} szer={380} wys={380} widoki={['kwiat', 'przekroj', 'lisc', 'owoc']} />
    </svg>
  );
}

export const schematyProjekt: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  'dokumentacja-okazu': { rysunek: DokumentacjaOkazu, podpis: 'Dokumentacja okazu: zdjęcia z linijką i karta pomiarów, zanim zwiędnie.' },
  'miniatury-kompozycji': { rysunek: MiniaturyKompozycji, podpis: 'Miniatury kompozycji: cztery szybkie układy, zanim wybierzesz jeden.' },
  'etapy-wykonania': { rysunek: EtapyWykonania, podpis: 'Pięć etapów wykonania. Każdy kończysz na całej planszy, zanim zaczniesz następny.' },
  'praca-projekt': { rysunek: PracaProjekt, podpis: 'Plansza projektu końcowego: to jest praca tego modułu.' },
};
