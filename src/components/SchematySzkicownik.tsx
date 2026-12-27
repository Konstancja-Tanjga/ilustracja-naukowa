import type { ReactNode } from 'react';
import { GRZYBY } from '@/lib/grzyby';
import { GATUNKI, uklad } from '@/lib/ptaki';
import { etapySzkicu, liniatura, podzialka, rozlozStrone, type Blok, type Tempo } from '@/lib/szkicownik';
import { Jaszczurka } from './SchematyGady';
import { Grzyb } from './SchematyGrzyby';
import { Ptak } from './SchematyPtaki';
import { Tekst } from './rysunek';

/**
 * Drawings for module B8 (field sketchbook): the same kestrel in 30 seconds,
 * 2 and 10 minutes, a sketchbook page and how it is laid out, lettering
 * between guide lines, a small map with its scale and a block of field data.
 */

const z = (v: number) => Math.round(v * 10) / 10;
const OLOWEK = '#5c574c';
export const PAPIER = '#fbf8f0';

/** A kestrel sketched in the time given: gesture only, then shapes, then everything. */
export function SzkicNaCzas({ x, y, L, tempo }: { x: number; y: number; L: number; tempo: Tempo }) {
  const g = GATUNKI.pustulka;
  const etapy = etapySzkicu(tempo);
  const u = uklad(g, x, y, L, 62);
  if (etapy.length === 1) {
    // 30 seconds: one line through head, body and tail, and the angle of the perch
    return (
      <g fill="none" stroke={OLOWEK} strokeWidth={1.3} strokeLinecap="round">
        <path d={`M${u.dziob.x},${u.dziob.y} Q${u.glowa.cx},${z(u.glowa.cy - u.glowa.r)} ${u.tulow.cx},${u.tulow.cy} T${u.ogonKoniec.x},${u.ogonKoniec.y}`} />
        <circle cx={u.glowa.cx} cy={u.glowa.cy} r={u.glowa.r} strokeWidth={0.9} />
        <path d={`M${z(x - L * 0.7)},${z(u.stopy ? u.stopy.y + 3 : y + L)} L${z(x + L * 0.8)},${z(u.stopy ? u.stopy.y : y + L)}`} />
      </g>
    );
  }
  return <Ptak g={g} x={x} y={y} L={L} postawa={62} upierzenie={etapy.length === 2 ? 'szkic' : 'samiec'} owale={etapy.length === 2} />;
}

function TrzyTempa() {
  const tempa: [Tempo, string, string][] = [
    [30, '30 sekund', 'gest i kierunek'],
    [120, '2 minuty', 'owale i sylwetka'],
    [600, '10 minut', 'szczegół, kolor, notatka'],
  ];
  return (
    <svg viewBox="0 0 640 290" role="img" aria-labelledby="sch-trzy-tempa-t" className="sch--papier">
      <title id="sch-trzy-tempa-t">
        Ta sama pustułka narysowana w trzech tempach: w 30 sekund jedna linia przez głowę, tułów i ogon oraz kółko głowy, w 2 minuty owale i sylwetka, w 10 minut pełny rysunek z kolorem i notatką.
      </title>
      {tempa.map(([t, a, b], i) => {
        const x = 110 + i * 210;
        return (
          <g key={t}>
            <SzkicNaCzas x={x} y={115} L={78} tempo={t} />
            {t === 600 && (
              <g>
                <Tekst x={x - 52} y={60} kotwica="end">
                  ♂, 9:40
                </Tekst>
                <Tekst x={x - 52} y={76} kotwica="end">
                  z drutu
                </Tekst>
              </g>
            )}
            <Tekst x={x} y={252} klasa="sch__tekst--duzy">
              {a}
            </Tekst>
            <Tekst x={x} y={274}>
              {b}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

export const BLOKI: Record<string, Blok & { nazwa: string }> = {
  naglowek: { id: 'naglowek', w: 0, h: 34, nazwa: 'nagłówek: data, miejsce, pogoda' },
  szkic: { id: 'szkic', w: 170, h: 190, nazwa: 'główny szkic' },
  detal: { id: 'detal', w: 92, h: 70, nazwa: 'detal w powiększeniu' },
  notatki: { id: 'notatki', w: 130, h: 96, nazwa: 'notatki' },
  mapka: { id: 'mapka', w: 140, h: 82, nazwa: 'mapka' },
  pasek: { id: 'pasek', w: 122, h: 66, nazwa: 'pasek kolorów' },
};

/** One sketchbook page from the blocks given, laid out in reading order. */
export function Strona({ x, y, szer, wys, bloki, etykiety = true }: { x: number; y: number; szer: number; wys: number; bloki: string[]; etykiety?: boolean }) {
  const miejsca = rozlozStrone(bloki.map((b) => BLOKI[b]), szer, wys);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={szer} height={wys} fill={PAPIER} stroke="#9c978c" />
      {miejsca.map((m) => (
        <g key={m.id}>
          {m.id === 'naglowek' && (
            <g>
              <text x={m.x} y={m.y + 16} className="sch__tekst sch__tekst--duzy" style={{ fontSize: 15 }}>
                27 XII, Puszcza Kampinoska
              </text>
              <Tekst x={m.x} y={m.y + 31} kotwica="start">
                −2°C, mgła, bezwietrznie, 9:30–11:00
              </Tekst>
            </g>
          )}
          {m.id === 'szkic' && <SzkicNaCzas x={m.x + m.w * 0.45} y={m.y + m.h * 0.3} L={m.h * 0.42} tempo={600} />}
          {m.id === 'detal' && (
            <g>
              <circle cx={m.x + m.w / 2} cy={m.y + m.h / 2} r={m.h * 0.42} fill="#ffffff" stroke="#9c978c" />
              <Grzyb g={GRZYBY.muchomor} x={m.x + m.w / 2} ziemia={m.y + m.h * 0.82} R={m.h * 0.28} grzybnia={false} />
            </g>
          )}
          {m.id === 'notatki' &&
            [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${m.x},${m.y + 12 + i * 13} L${z(m.x + m.w * (i === 4 ? 0.55 : 0.95))},${m.y + 12 + i * 13}`} stroke="#b3ab9a" strokeWidth={1.4} strokeLinecap="round" />)}
          {m.id === 'mapka' && <Mapka x={m.x} y={m.y} szer={m.w} wys={m.h} maly />}
          {m.id === 'pasek' &&
            ['#a35a2e', '#c9864a', '#8c939c', '#3f2c22', '#e8b52a'].map((k, i) => (
              <g key={k}>
                <rect x={m.x + i * 24} y={m.y + 8} width={20} height={34} fill={k} />
                <Tekst x={m.x + i * 24 + 10} y={m.y + 58}>
                  {String(i + 1)}
                </Tekst>
              </g>
            ))}
          {etykiety && m.id !== 'naglowek' && (
            <text x={m.x + m.w} y={m.y + m.h + 9} textAnchor="end" className="sch__tekst" style={{ fontSize: 9, fill: '#b8962e' }}>
              {BLOKI[m.id].nazwa}
            </text>
          )}
          {etykiety && <rect x={m.x - 3} y={m.y - 3} width={m.w + 6} height={m.h + 6} fill="none" className="sch__pomoc" />}
        </g>
      ))}
    </g>
  );
}

function UkladStrony() {
  return (
    <svg viewBox="0 0 640 380" role="img" aria-labelledby="sch-uklad-strony-t" className="sch--papier">
      <title id="sch-uklad-strony-t">
        Rozkładówka szkicownika: na lewej stronie nagłówek z datą, miejscem i pogodą, duży szkic pustułki, detal w kółku i notatki; na prawej mapka trasy, pasek kolorów i kolejne notatki. Ramki pokazują bloki strony.
      </title>
      <Strona x={20} y={14} szer={296} wys={352} bloki={['naglowek', 'szkic', 'detal', 'notatki']} />
      <Strona x={324} y={14} szer={296} wys={352} bloki={['naglowek', 'mapka', 'pasek', 'notatki', 'detal']} />
    </svg>
  );
}

/** A small route map: a forest edge, a stream, the path, observation points, north and scale. */
export function Mapka({ x, y, szer, wys, pxNaMetr = 0.12, maly = false }: { x: number; y: number; szer: number; wys: number; pxNaMetr?: number; maly?: boolean }) {
  const s = podzialka(pxNaMetr, szer * 0.4);
  const P = (u: number, v: number) => `${z(x + u * szer)},${z(y + v * wys)}`;
  return (
    <g>
      <rect x={x} y={y} width={szer} height={wys} fill="#ffffff" stroke="#9c978c" />
      {/* forest: a scalloped edge with small tree marks */}
      <path d={`M${P(0, 0.55)} Q${P(0.15, 0.4)} ${P(0.3, 0.5)} Q${P(0.45, 0.38)} ${P(0.55, 0.2)} Q${P(0.6, 0.05)} ${P(0.7, 0)} L${P(0, 0)}Z`} fill="#dfe6cf" stroke="#7d8a48" strokeWidth={0.8} />
      {[0.1, 0.25, 0.4, 0.18, 0.33, 0.5].map((u, i) => (
        <circle key={i} cx={z(x + u * szer)} cy={z(y + (i < 3 ? 0.15 : 0.3) * wys)} r={maly ? 2 : 3.5} fill="none" stroke="#7d8a48" strokeWidth={0.8} />
      ))}
      <path d={`M${P(0.62, 1)} C${P(0.7, 0.7)} ${P(0.55, 0.5)} ${P(0.8, 0.3)} S${P(0.9, 0.05)} ${P(1, 0)}`} fill="none" stroke="#6f9bb8" strokeWidth={maly ? 2 : 3} />
      <path d={`M${P(0.05, 0.95)} C${P(0.3, 0.8)} ${P(0.45, 0.75)} ${P(0.6, 0.62)} S${P(0.85, 0.45)} ${P(0.95, 0.4)}`} fill="none" stroke="#7a4a2a" strokeWidth={maly ? 1 : 1.4} strokeDasharray="4 3" />
      {(
        [
          [0.3, 0.8, '1'],
          [0.62, 0.62, '2'],
          [0.92, 0.42, '3'],
        ] as const
      ).map(([u, v, n]) => (
        <g key={n}>
          <circle cx={z(x + u * szer)} cy={z(y + v * wys)} r={maly ? 4 : 7} fill="#c8321f" />
          <text x={z(x + u * szer)} y={z(y + v * wys + (maly ? 2.5 : 4))} textAnchor="middle" style={{ fontSize: maly ? 6 : 10, fill: '#ffffff', fontFamily: 'var(--in-font-ui)' }}>
            {n}
          </text>
        </g>
      ))}
      <g transform={`translate(${z(x + szer - (maly ? 12 : 22))} ${z(y + wys - (maly ? 22 : 40))})`}>
        <path d={maly ? 'M0,-8 L4,4 L0,1 L-4,4Z' : 'M0,-14 L7,8 L0,3 L-7,8Z'} fill="#2b2420" />
        <text y={maly ? -10 : -18} textAnchor="middle" style={{ fontSize: maly ? 7 : 11, fontFamily: 'var(--in-font-ui)' }}>
          N
        </text>
      </g>
      <g transform={`translate(${z(x + 8)} ${z(y + wys - 8)})`}>
        <path d={`M0,0 L${s.px},0 M0,-3 L0,3 M${s.px},-3 L${s.px},3 M${z(s.px / 2)},-2 L${z(s.px / 2)},2`} stroke="#2b2420" strokeWidth={1} fill="none" />
        <text x={z(s.px / 2)} y={-5} textAnchor="middle" style={{ fontSize: maly ? 6 : 10, fontFamily: 'var(--in-font-ui)' }}>
          {s.etykieta}
        </text>
      </g>
    </g>
  );
}

function MapkaTrasy() {
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-mapka-trasy-t" className="sch--papier">
      <title id="sch-mapka-trasy-t">
        Mapka trasy w szkicowniku: skraj lasu z kółkami drzew, strumień, przerywana ścieżka i trzy czerwone punkty obserwacji z numerami, strzałka północy i podziałka. Obok legenda: co zobaczono w punktach 1, 2 i 3.
      </title>
      <Mapka x={30} y={20} szer={360} wys={260} />
      {(
        [
          ['1', '9:40 pustułka na drucie'],
          ['2', '10:15 muchomory pod brzozą'],
          ['3', '10:50 ślady sarny w błocie'],
        ] as const
      ).map(([n, t], i) => (
        <g key={n}>
          <circle cx={420} cy={70 + i * 40} r={8} fill="#c8321f" />
          <text x={420} y={74 + i * 40} textAnchor="middle" style={{ fontSize: 10, fill: '#ffffff', fontFamily: 'var(--in-font-ui)' }}>
            {n}
          </text>
          <Tekst x={436} y={74 + i * 40} kotwica="start">
            {t}
          </Tekst>
        </g>
      ))}
      <path d="M420,200 L450,200" stroke="#7a4a2a" strokeWidth={1.4} strokeDasharray="4 3" />
      <Tekst x={460} y={204} kotwica="start">
        trasa
      </Tekst>
      <path d="M420,225 L450,225" stroke="#6f9bb8" strokeWidth={3} />
      <Tekst x={460} y={229} kotwica="start">
        strumień
      </Tekst>
    </svg>
  );
}

/** One line of lettering between its guide lines. */
export function Liniatura({ x, y, szer, wysX, tekst, kursywa = false, rozstaw = 0 }: { x: number; y: number; szer: number; wysX: number; tekst: string; kursywa?: boolean; rozstaw?: number }) {
  const l = liniatura(y, wysX);
  return (
    <g>
      {[l.wydluzenia, l.x, l.bazowa, l.dolne].map((ly, i) => (
        <path key={i} d={`M${x},${ly} L${x + szer},${ly}`} stroke={i === 2 ? '#b8962e' : '#d8cfb8'} strokeWidth={i === 2 ? 1 : 0.7} />
      ))}
      {kursywa &&
        Array.from({ length: Math.floor(szer / 40) }, (_, i) => (
          <path key={i} d={`M${x + 20 + i * 40},${l.dolne} l${z((l.dolne - l.wydluzenia) * 0.2)},${z(l.wydluzenia - l.dolne)}`} stroke="#e4dcc8" strokeWidth={0.7} />
        ))}
      <text x={x + 6} y={l.bazowa} className={`sch__litery${kursywa ? ' sch__litery--kursywa' : ''}`} style={{ fontSize: z(wysX * 1.9), letterSpacing: `${rozstaw / 100}em` }}>
        {tekst}
      </text>
    </g>
  );
}

function Liternictwo() {
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-liternictwo-t" className="sch--papier">
      <title id="sch-liternictwo-t">
        Liternictwo w szkicowniku na liniach pomocniczych: nazwa polska pismem prostym między linią bazową a linią średnią, nazwa łacińska kursywą z ukośnymi liniami nachylenia, data i miejsce mniejszymi wersalikami.
      </title>
      <Liniatura x={30} y={70} szer={580} wysX={18} tekst="Krwawnik pospolity" />
      <Liniatura x={30} y={160} szer={580} wysX={16} tekst="Achillea millefolium L." kursywa />
      <Liniatura x={30} y={235} szer={580} wysX={10} tekst="27 XII 2026 · PUSZCZA KAMPINOSKA · −2°C" rozstaw={12} />
      <Tekst x={610} y={66} kotwica="end">
        linia bazowa
      </Tekst>
      <Tekst x={610} y={48} kotwica="end">
        linia średnia (wysokość x)
      </Tekst>
      <Tekst x={610} y={262} kotwica="end">
        wersaliki z rozstawem
      </Tekst>
    </svg>
  );
}

function NotatkaTerenowa() {
  const wiersze: [string, string][] = [
    ['data', '27 grudnia 2026, 9:30–11:00'],
    ['miejsce', 'Puszcza Kampinoska, skraj lasu przy Granicy'],
    ['współrzędne', '52.32° N, 20.52° E'],
    ['pogoda', 'mgła, −2°C, bezwietrznie'],
    ['siedlisko', 'łąka, brzozy, rów z wodą'],
    ['okaz', 'pustułka ♂, poluje z drutu'],
  ];
  return (
    <svg viewBox="0 0 640 260" role="img" aria-labelledby="sch-notatka-terenowa-t" className="sch--papier">
      <title id="sch-notatka-terenowa-t">Blok danych terenowych: data i godzina, miejsce, współrzędne, pogoda, siedlisko i okaz, każde w osobnym wierszu, obok ikony słońca, chmury i termometru.</title>
      <rect x={30} y={20} width={430} height={220} fill={PAPIER} stroke="#9c978c" />
      {wiersze.map(([a, b], i) => (
        <g key={a}>
          <Tekst x={46} y={54 + i * 32} kotwica="start" klasa="sch__tekst--akcent">
            {a}
          </Tekst>
          <Tekst x={150} y={54 + i * 32} kotwica="start">
            {b}
          </Tekst>
          <path d={`M46,${62 + i * 32} L444,${62 + i * 32}`} stroke="#e4dcc8" />
        </g>
      ))}
      <g transform="translate(540 70)" fill="none" stroke="#2b2420" strokeWidth={1.2} strokeLinecap="round">
        <circle r={14} />
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return <path key={i} d={`M${z(Math.cos(a) * 19)},${z(Math.sin(a) * 19)} L${z(Math.cos(a) * 25)},${z(Math.sin(a) * 25)}`} />;
        })}
      </g>
      <path d="M512,150 q0,-18 18,-18 q6,-14 22,-10 q16,-6 22,10 q16,2 14,18Z" fill="#ffffff" stroke="#2b2420" strokeWidth={1.2} />
      <g transform="translate(540 190)">
        <rect x={-5} y={-30} width={10} height={36} rx={5} fill="#ffffff" stroke="#2b2420" />
        <circle cy={12} r={9} fill="#c8321f" stroke="#2b2420" />
        <rect x={-2} y={-8} width={4} height={18} fill="#c8321f" />
      </g>
    </svg>
  );
}

function PracaSzkicownik() {
  const strony: string[][] = [
    ['naglowek', 'szkic', 'detal', 'notatki'],
    ['naglowek', 'mapka', 'pasek', 'notatki'],
    ['naglowek', 'szkic', 'notatki', 'detal'],
    ['naglowek', 'detal', 'detal', 'szkic'],
    ['naglowek', 'szkic', 'pasek'],
    ['naglowek', 'mapka', 'notatki', 'detal'],
    ['naglowek', 'szkic', 'detal', 'notatki'],
    ['naglowek', 'detal', 'notatki', 'mapka'],
  ];
  return (
    <svg viewBox="0 0 640 340" role="img" aria-labelledby="sch-praca-szkicownik-t" className="sch--papier">
      <title id="sch-praca-szkicownik-t">
        Osiem stron szkicownika w dwóch rzędach, każda z nagłówkiem: daty, miejsca i pogody, i z innym układem: szkice, detale w kółkach, notatki, mapka trasy, pasek kolorów i jaszczurka.
      </title>
      {strony.map((b, i) => {
        const kol = i % 4;
        const rz = Math.floor(i / 4);
        return (
          <g key={i} transform={`translate(${20 + kol * 152} ${12 + rz * 166}) scale(0.47)`}>
            <Strona x={0} y={0} szer={296} wys={340} bloki={b} etykiety={false} />
            {i === 3 && <Jaszczurka x={20} y={300} L={250} fala={0.035} faza={0.9} />}
          </g>
        );
      })}
    </svg>
  );
}

export const schematySzkicownik: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  'trzy-tempa': { rysunek: TrzyTempa, podpis: 'Ten sam ptak w 30 sekund, 2 i 10 minut. Zawsze zaczynasz od gestu.' },
  'uklad-strony': { rysunek: UkladStrony, podpis: 'Strona szkicownika to bloki: nagłówek, szkic, detal, notatki, mapka.' },
  'mapka-trasy': { rysunek: MapkaTrasy, podpis: 'Mapka: trasa, punkty obserwacji, północ i podziałka.' },
  liternictwo: { rysunek: Liternictwo, podpis: 'Litery między liniami pomocniczymi: prosto, kursywą, wersalikami.' },
  'notatka-terenowa': { rysunek: NotatkaTerenowa, podpis: 'Dane terenowe: zawsze w tej samej kolejności, na każdej stronie.' },
  'praca-szkicownik': { rysunek: PracaSzkicownik, podpis: 'Osiem stron szkicownika: to jest praca tego modułu.' },
};
