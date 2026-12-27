import type { ReactNode } from 'react';
import { dychotomia, dzwon, macki, pecherzyki, promienie, tasma } from '@/lib/morze';
import { Tekst } from './rysunek';

/**
 * Drawings for module B3 (sea flora and fauna): bladder wrack, the four
 * kinds of seaweed, floating a specimen onto paper, and a see-through
 * jellyfish painted in layers.
 */

export const OLIWKA = '#8a7a2e';
export const OLIWKA_CIEN = '#5a4e1a';
export const CZERWONY_GLON = '#b2443f';
export const ZIELONY_GLON = '#7fb04a';
export const WODA = '#d9e8ec';
export const MEDUZA = '#e9c9d8';
export const MEDUZA_KRESKA = '#a2607f';

const z = (v: number) => Math.round(v * 10) / 10;

/** Bladder wrack from its holdfast at (x, y): forked straps with midribs, paired bladders, swollen tips. */
export function Morszczyn({ x, y, dl, szer, pokolenia = 5, rozwarcie = 38, pecherze = true, kolor = OLIWKA }: { x: number; y: number; dl: number; szer: number; pokolenia?: number; rozwarcie?: number; pecherze?: boolean; kolor?: string }) {
  const o = dychotomia(x, y, dl, szer, pokolenia, rozwarcie);
  const max = pokolenia - 1;
  return (
    <g>
      <path d={`M${z(x - szer * 0.9)},${z(y + 4)} C${z(x - szer * 0.4)},${z(y - 2)} ${z(x + szer * 0.4)},${z(y - 2)} ${z(x + szer * 0.9)},${z(y + 4)}`} fill="none" stroke={OLIWKA_CIEN} strokeWidth={2.4} strokeLinecap="round" />
      {/* outline pass under the fills, so joined straps read as one frond */}
      {o.map((k, i) => (
        <path key={`o${i}`} d={tasma(k).d} fill={OLIWKA_CIEN} stroke={OLIWKA_CIEN} strokeWidth={1.4} strokeLinejoin="round" />
      ))}
      {o.map((k, i) => (
        <path key={`f${i}`} d={tasma(k).d} fill={kolor} />
      ))}
      {o.map((k, i) => (
        <path key={`z${i}`} d={tasma(k).zeberko} stroke={OLIWKA_CIEN} strokeWidth={k.pokolenie === 0 ? 1.6 : 0.8} opacity={0.7} />
      ))}
      {pecherze &&
        pecherzyki(o).map((p, i) => (
          <ellipse key={i} cx={p.x} cy={p.y} rx={p.rx} ry={p.ry} transform={`rotate(${p.kat} ${p.x} ${p.y})`} fill="#b7a24a" stroke={OLIWKA_CIEN} strokeWidth={0.6} />
        ))}
      {o
        .filter((k) => k.pokolenie === max && max > 1)
        .map((k, i) => (
          <ellipse key={i} cx={k.x2} cy={k.y2} rx={z(k.w2 * 0.6)} ry={z(k.w2 * 0.95)} fill="#c2a443" stroke={OLIWKA_CIEN} strokeWidth={0.6} transform={`rotate(${Math.round((Math.atan2(k.x2 - k.x1, k.y1 - k.y2) * 180) / Math.PI)} ${k.x2} ${k.y2})`} />
        ))}
    </g>
  );
}

/** A red seaweed: fine, many-times branched fronds, like Plocamium. */
function CzerwonyGlon({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const o = dychotomia(x, y, 34 * s, 3 * s, 6, 52);
  return (
    <g>
      {o.map((k, i) => (
        <path key={i} d={`M${k.x1},${k.y1} L${k.x2},${k.y2}`} stroke={CZERWONY_GLON} strokeWidth={z(Math.max(0.7, k.w1))} strokeLinecap="round" />
      ))}
    </g>
  );
}

/** Sea lettuce: one thin, ruffled green sheet. */
function Salata({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const p = (dx: number, dy: number) => `${z(x + dx * s)},${z(y + dy * s)}`;
  return (
    <g>
      <path d={`M${p(0, 0)} C${p(-40, -20)} ${p(-56, -70)} ${p(-30, -110)} C${p(-22, -100)} ${p(-12, -128)} ${p(4, -122)} C${p(14, -134)} ${p(34, -112)} ${p(30, -96)} C${p(52, -80)} ${p(44, -30)} ${p(0, 0)}Z`} fill={ZIELONY_GLON} fillOpacity={0.8} stroke="#4e7a26" strokeWidth={0.7} />
      <path d={`M${p(-20, -60)} C${p(-6, -70)} ${p(10, -62)} ${p(22, -74)} M${p(-24, -90)} C${p(-8, -96)} ${p(6, -88)} ${p(18, -100)}`} fill="none" stroke="#4e7a26" strokeWidth={0.5} opacity={0.6} />
    </g>
  );
}

/** Eelgrass: a flowering plant, not an alga. Ribbon leaves from a creeping rhizome with roots. */
function Zostera({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g>
      <path d={`M${z(x - 34 * s)},${y} L${z(x + 34 * s)},${y}`} stroke="#8a7a5a" strokeWidth={2.4} strokeLinecap="round" />
      {[-26, -8, 12, 28].map((dx) => (
        <path key={dx} d={`M${z(x + dx * s)},${y} l-3,8 M${z(x + dx * s)},${y} l2,10 M${z(x + dx * s)},${y} l5,7`} stroke="#8a7a5a" strokeWidth={0.6} fill="none" />
      ))}
      {[-14, -6, 2, 10].map((k, i) => (
        <path key={k} d={`M${z(x + (i - 1.5) * 3 * s)},${y} C${z(x + k * s)},${z(y - 60 * s)} ${z(x + k * 2.6 * s)},${z(y - 100 * s)} ${z(x + k * 3.6 * s)},${z(y - (130 - i * 8) * s)}`} fill="none" stroke="#4f8a3c" strokeWidth={z(4 * s)} strokeLinecap="round" />
      ))}
    </g>
  );
}

function TypyGlonow() {
  const kolumny = [
    { x: 85, nazwa: 'brunatne', przyklad: 'morszczyn' },
    { x: 245, nazwa: 'czerwone', przyklad: 'krasnorost' },
    { x: 405, nazwa: 'zielone', przyklad: 'sałata morska' },
    { x: 565, nazwa: 'nie glon', przyklad: 'trawa morska' },
  ];
  return (
    <svg viewBox="0 0 640 290" role="img" aria-labelledby="sch-typy-glonow-t" className="sch--papier">
      <title id="sch-typy-glonow-t">
        Cztery rodzaje roślinności morskiej: brunatny morszczyn z rozwidloną plechą i pęcherzykami, czerwony krasnorost o drobnych gałązkach, zielona
        sałata morska jak cienki liść i trawa morska, która jest rośliną kwiatową z korzeniami.
      </title>
      <Morszczyn x={85} y={236} dl={58} szer={16} pokolenia={4} />
      <CzerwonyGlon x={245} y={236} s={1.3} />
      <Salata x={405} y={236} s={1.4} />
      <Zostera x={565} y={236} s={1.4} />
      {kolumny.map((k) => (
        <g key={k.x}>
          <Tekst x={k.x} y={262} klasa="sch__tekst--duzy">
            {k.nazwa}
          </Tekst>
          <Tekst x={k.x} y={282}>
            {k.przyklad}
          </Tekst>
        </g>
      ))}
    </svg>
  );
}

function MorszczynCzesci() {
  const odnosnik = (x1: number, y1: number, x2: number, y2: number, tekst: string, kotwica: 'start' | 'end') => (
    <g>
      <path d={`M${x1},${y1} L${x2},${y2}`} className="sch__pomoc" />
      <Tekst x={kotwica === 'start' ? x2 + 6 : x2 - 6} y={y2 + 4} kotwica={kotwica}>
        {tekst}
      </Tekst>
    </g>
  );
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-morszczyn-t" className="sch--papier">
      <title id="sch-morszczyn-t">
        Morszczyn pęcherzykowaty z opisem części: chwytnik przyczepiony do kamienia, trzonek, płaska plecha z żeberkiem, rozwidlająca się zawsze na dwie
        równe gałęzie, pary pęcherzyków powietrznych po obu stronach żeberka i zgrubiałe zbiorniki rozrodcze na końcach.
      </title>
      <path d="M262,286 C270,270 350,268 360,286Z" fill="#b9b2a2" stroke="#7d786c" />
      <Morszczyn x={310} y={274} dl={74} szer={20} pokolenia={5} />
      {odnosnik(300, 276, 190, 270, 'chwytnik na kamieniu', 'end')}
      {odnosnik(310, 230, 190, 220, 'trzonek z żeberkiem', 'end')}
      {odnosnik(270, 160, 190, 150, 'rozwidlenie na dwie', 'end')}
      {odnosnik(338, 168, 440, 170, 'pęcherzyki parami', 'start')}
      {odnosnik(392, 40, 440, 60, 'zbiorniki rozrodcze', 'start')}
    </svg>
  );
}

function GlonWWodzie() {
  const kuweta = (x: number) => <rect x={x - 66} y={60} width={132} height={150} rx={6} fill={WODA} stroke="#8fb2bb" />;
  const kroki = ['pływa w kuwecie', 'papier pod spód', 'podnieś ukośnie', 'popraw i susz'];
  return (
    <svg viewBox="0 0 640 280" role="img" aria-labelledby="sch-glon-w-wodzie-t" className="sch--papier">
      <title id="sch-glon-w-wodzie-t">
        Jak przenieść delikatny glon na papier w czterech krokach: glon pływa rozłożony w kuwecie z wodą, pod niego wsuwasz arkusz papieru, podnosisz
        papier ukośnie, żeby woda spłynęła, a glon osiadł płasko, i na koniec poprawiasz gałązki pędzelkiem i suszysz pod tkaniną.
      </title>
      {[85, 245, 405].map((x) => (
        <g key={x}>{kuweta(x)}</g>
      ))}
      <CzerwonyGlon x={85} y={190} s={0.62} />
      <rect x={190} y={150} width={110} height={54} fill="#fffdf7" stroke="#c9c2b2" transform="rotate(-6 245 177)" />
      <CzerwonyGlon x={245} y={190} s={0.62} />
      <path d="M180,110 l18,0 l-6,-5 m6,5 l-6,5" stroke="#7d786c" fill="none" />
      <g transform="rotate(-24 405 180)">
        <rect x={350} y={110} width={110} height={90} fill="#fffdf7" stroke="#c9c2b2" />
        <CzerwonyGlon x={405} y={196} s={0.62} />
      </g>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${370 + i * 10},${214} q2,8 0,14`} stroke="#8fb2bb" strokeWidth={1.4} fill="none" />
      ))}
      <rect x={505} y={70} width={120} height={140} fill="#fffdf7" stroke="#c9c2b2" />
      <CzerwonyGlon x={565} y={196} s={0.62} />
      <path d="M598,90 L580,128" stroke="#7d786c" strokeWidth={2} strokeLinecap="round" />
      <path d="M580,128 l-3,8" stroke="#2b2a28" strokeWidth={2.4} strokeLinecap="round" />
      {kroki.map((k, i) => (
        <g key={k}>
          <Tekst x={[85, 245, 405, 565][i]} y={240} klasa="sch__tekst--duzy">
            {String(i + 1)}
          </Tekst>
          <Tekst x={[85, 245, 405, 565][i]} y={262}>
            {k}
          </Tekst>
        </g>
      ))}
    </svg>
  );
}

/** A side-view jellyfish whose bell lets you see what lies behind and inside it. */
export function Meduza({ cx, y, szer, wys, przezroczystosc = 0.7 }: { cx: number; y: number; szer: number; wys: number; przezroczystosc?: number }) {
  const ramiona = macki(cx, y, szer * 0.4, 4, wys * 1.6, 5);
  const nitki = macki(cx, y, szer * 0.96, 11, wys * 2.1, 9);
  return (
    <g>
      {nitki.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={MEDUZA_KRESKA} strokeWidth={0.6} opacity={0.7} />
      ))}
      {ramiona.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#c98aa8" strokeWidth={4} strokeLinecap="round" opacity={0.75} />
      ))}
      <g>
        {[-1, 1].map((k) => (
          <path key={k} d={`M${z(cx + k * szer * 0.06)},${z(y - wys * 0.3)} c${z(k * szer * 0.1)},${z(-wys * 0.2)} ${z(k * szer * 0.26)},${z(-wys * 0.16)} ${z(k * szer * 0.22)},${z(wys * 0.06)} c${z(-k * szer * 0.06)},${z(wys * 0.1)} ${z(-k * szer * 0.18)},${z(wys * 0.06)} ${z(-k * szer * 0.22)},${z(-wys * 0.06)}Z`} fill="#c56a95" opacity={0.85} />
        ))}
      </g>
      <path d={dzwon(cx, y, szer, wys)} fill={MEDUZA} fillOpacity={z(1 - przezroczystosc * 0.85)} stroke={MEDUZA_KRESKA} strokeWidth={1} />
      <path d={`M${z(cx - szer * 0.3)},${z(y - wys * 0.72)} C${z(cx - szer * 0.18)},${z(y - wys * 0.92)} ${z(cx + szer * 0.02)},${z(y - wys * 0.94)} ${z(cx + szer * 0.1)},${z(y - wys * 0.9)}`} fill="none" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" opacity={0.9} />
      <path d={`M${z(cx - szer / 2 + 3)},${z(y - 2)} C${z(cx - szer * 0.3)},${z(y - wys * 0.1)} ${z(cx + szer * 0.3)},${z(y - wys * 0.1)} ${z(cx + szer / 2 - 3)},${z(y - 2)}`} fill="none" stroke="#ffffff" strokeWidth={1.4} opacity={0.8} />
    </g>
  );
}

function MeduzaWarstwy() {
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-meduza-warstwy-t" className="sch--papier">
      <title id="sch-meduza-warstwy-t">
        Meduza malowana w czterech warstwach: najpierw cienki kontur dzwonu ołówkiem, potem gonady i macki, które widać przez dzwon, potem jeden bardzo
        jasny laserunek na dzwon i na końcu białe blaski na szczycie i przy brzegu.
      </title>
      {[0, 1, 2, 3].map((i) => {
        const cx = 85 + i * 160;
        return (
          <g key={i}>
            {i === 0 && <path d={dzwon(cx, 120, 110, 80)} fill="none" stroke="#7d786c" strokeWidth={0.8} strokeDasharray="3 2" />}
            {i >= 1 && (
              <g>
                {macki(cx, 120, 105, 11, 160, 9).map((d, k) => (
                  <path key={k} d={d} fill="none" stroke={MEDUZA_KRESKA} strokeWidth={0.6} opacity={0.7} />
                ))}
                {macki(cx, 120, 44, 4, 120, 5).map((d, k) => (
                  <path key={k} d={d} fill="none" stroke="#c98aa8" strokeWidth={4} strokeLinecap="round" opacity={0.75} />
                ))}
                {[-1, 1].map((k) => (
                  <ellipse key={k} cx={cx + k * 14} cy={100} rx={13} ry={8} fill="#c56a95" opacity={0.85} />
                ))}
              </g>
            )}
            {i === 1 && <path d={dzwon(cx, 120, 110, 80)} fill="none" stroke={MEDUZA_KRESKA} strokeWidth={0.8} />}
            {i === 2 && <path d={dzwon(cx, 120, 110, 80)} fill={MEDUZA} fillOpacity={0.4} stroke={MEDUZA_KRESKA} strokeWidth={0.8} />}
            {i === 3 && <Meduza cx={cx} y={120} szer={110} wys={80} />}
            <Tekst x={cx} y={250} klasa="sch__tekst--duzy">
              {String(i + 1)}
            </Tekst>
            <Tekst x={cx} y={272}>
              {['kontur ołówkiem', 'to, co w środku i za', 'jeden jasny laserunek', 'blaski bielą'][i]}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

/** One sector drawn, the rest turned: the Haeckel way to a radial plate. */
export function Promienista({ cx, cy, r, n, motyw, jedenWycinek = false }: { cx: number; cy: number; r: number; n: number; motyw: 'meduza' | 'okrzemka' | 'ukwial'; jedenWycinek?: boolean }) {
  const { wycinek, katy } = promienie(n);
  const p = (k: number, rr: number) => {
    const a = ((k - 90) * Math.PI) / 180;
    return `${z(cx + Math.cos(a) * rr)},${z(cy + Math.sin(a) * rr)}`;
  };
  const motywy: Record<typeof motyw, (k: number) => ReactNode> = {
    meduza: (k) => (
      <g>
        <path d={`M${p(k, r * 0.18)} L${p(k, r * 0.92)}`} stroke={MEDUZA_KRESKA} strokeWidth={1} />
        <path d={`M${p(k - wycinek * 0.28, r * 0.3)} Q${p(k, r * 0.62)} ${p(k + wycinek * 0.28, r * 0.3)}`} fill="#c56a95" fillOpacity={0.7} stroke={MEDUZA_KRESKA} strokeWidth={0.5} />
        <circle cx={Number(p(k + wycinek / 2, r * 0.97).split(',')[0])} cy={Number(p(k + wycinek / 2, r * 0.97).split(',')[1])} r={z(r * 0.03)} fill={MEDUZA_KRESKA} />
      </g>
    ),
    okrzemka: (k) => (
      <g>
        <path d={`M${p(k, r * 0.22)} L${p(k, r * 0.98)}`} stroke="#6b7a4a" strokeWidth={1.4} />
        {[0.4, 0.55, 0.7, 0.85].map((t) => (
          <circle key={t} cx={Number(p(k + wycinek / 2, r * t).split(',')[0])} cy={Number(p(k + wycinek / 2, r * t).split(',')[1])} r={z(r * 0.025 * (1 + t))} fill="none" stroke="#6b7a4a" strokeWidth={0.6} />
        ))}
      </g>
    ),
    ukwial: (k) => (
      <path d={`M${p(k - wycinek * 0.18, r * 0.42)} C${p(k - wycinek * 0.1, r * 0.8)} ${p(k, r * 1.02)} ${p(k, r * 1.02)} C${p(k, r * 1.02)} ${p(k + wycinek * 0.1, r * 0.8)} ${p(k + wycinek * 0.18, r * 0.42)}Z`} fill="#e48a6a" stroke="#a24e34" strokeWidth={0.6} />
    ),
  };
  const tlo = motyw === 'okrzemka' ? '#eef0dc' : motyw === 'meduza' ? MEDUZA : '#f6d2bf';
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={tlo} fillOpacity={motyw === 'meduza' ? 0.45 : 0.7} stroke="#9c978c" strokeWidth={0.8} />
      {katy.map((k, i) => (
        <g key={k} opacity={jedenWycinek && i > 0 ? 0.25 : 1}>
          {motywy[motyw](k)}
        </g>
      ))}
      <circle cx={cx} cy={cy} r={z(r * (motyw === 'ukwial' ? 0.4 : 0.16))} fill={motyw === 'ukwial' ? '#c9604a' : '#ffffff'} fillOpacity={0.8} stroke="#9c978c" strokeWidth={0.6} />
      {jedenWycinek && (
        <path d={`M${cx},${cy} L${p(-wycinek / 2, r * 1.08)} M${cx},${cy} L${p(wycinek / 2, r * 1.08)}`} className="sch__pomoc" />
      )}
    </g>
  );
}

function PlanszaMorska() {
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-plansza-morska-t" className="sch--papier">
      <title id="sch-plansza-morska-t">
        Plansza w stylu Haeckla: w środku duża meduza widziana z góry, wokół symetrycznie mniejsze okrzemki i ukwiały, wszystko ułożone na osiach symetrii.
      </title>
      <path d="M320,10 L320,290 M40,150 L600,150" className="sch__pomoc" />
      <Promienista cx={320} cy={150} r={92} n={8} motyw="meduza" />
      {[
        [130, 70],
        [510, 70],
        [130, 230],
        [510, 230],
      ].map(([x, y], i) => (
        <Promienista key={i} cx={x} cy={y} r={44} n={i % 3 === 0 ? 12 : 6} motyw="okrzemka" />
      ))}
      {[
        [200, 150],
        [440, 150],
      ].map(([x, y]) => (
        <Promienista key={x} cx={x} cy={y} r={26} n={10} motyw="ukwial" />
      ))}
    </svg>
  );
}

/** A drawing helper for lesson 5: one wrack frond in three watercolour layers. */
function GlonAkwarela() {
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-glon-akwarela-t" className="sch--papier">
      <title id="sch-glon-akwarela-t">
        Morszczyn w akwareli w trzech warstwach: jasna oliwkowa podmalówka na całą plechę, ciemniejszy laserunek przy żeberku i w cieniu rozwidleń,
        na koniec pęcherzyki z jasnym blaskiem i cienka kreska żeberka.
      </title>
      <Morszczyn x={110} y={262} dl={60} szer={18} pokolenia={4} pecherze={false} kolor="#cfc48a" />
      <g>
        <Morszczyn x={320} y={262} dl={60} szer={18} pokolenia={4} pecherze={false} kolor="#a8973f" />
      </g>
      <Morszczyn x={530} y={262} dl={60} szer={18} pokolenia={4} />
      {[
        [530 - 4, 160],
        [530 + 30, 120],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={2} fill="#fffdf2" />
      ))}
      {['1  podmalówka, jasno', '2  laserunek w cieniu', '3  pęcherzyki i blaski'].map((t, i) => (
        <Tekst key={t} x={[110, 320, 530][i]} y={290}>
          {t}
        </Tekst>
      ))}
    </svg>
  );
}

export const schematyMorze: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  'typy-glonow': { rysunek: TypyGlonow, podpis: 'Brunatne, czerwone, zielone, a obok trawa morska, która glonem nie jest.' },
  'morszczyn-czesci': { rysunek: MorszczynCzesci, podpis: 'Morszczyn nie ma liści ani korzeni: ma plechę, żeberko i chwytnik.' },
  'glon-w-wodzie': { rysunek: GlonWWodzie, podpis: 'Delikatny glon układa się tylko w wodzie. Na papier przenosisz go od spodu.' },
  'meduza-warstwy': { rysunek: MeduzaWarstwy, podpis: 'Przezroczystość maluje się od środka: najpierw to, co widać przez dzwon.' },
  'plansza-morska': { rysunek: PlanszaMorska, podpis: 'Plansza jak u Haeckla: osie symetrii i jeden wielki okaz w środku.' },
  'glon-akwarela': { rysunek: GlonAkwarela, podpis: 'Glon w akwareli: trzy warstwy, od jasnej do ciemnej.' },
};
