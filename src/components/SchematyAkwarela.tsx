import type { ReactNode } from 'react';
import { KONSYSTENCJE, laserunek } from '@/lib/akwarela';
import { blaszka, nerwy, polowa } from '@/lib/geometria';
import { Tekst } from './rysunek';

/**
 * Drawings for module A5 (watercolour). Washes get a slightly wobbly edge
 * and a darker pigment rim from `FiltrAkwareli`, and overlapping shapes
 * multiply (`.sch__akw`), the way transparent glazes do on paper.
 */

export const CZERWIEN_MAKU = '#d23a26';
export const ZIELEN_LISCIA = '#3f7a35';

/** A wobbly edge and a darker rim where pigment gathers as the wash dries. */
export function FiltrAkwareli({ id, brzeg = 2.4, ziarno = 0.035 }: { id: string; brzeg?: number; ziarno?: number }) {
  return (
    <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency={ziarno} numOctaves={3} seed={5} result="szum" />
      <feDisplacementMap in="SourceGraphic" in2="szum" scale={brzeg * 2.5} xChannelSelector="R" yChannelSelector="G" result="plama" />
      <feMorphology in="plama" operator="erode" radius={brzeg} result="srodek" />
      <feGaussianBlur in="srodek" stdDeviation={brzeg} result="srodekMiekki" />
      <feComposite in="plama" in2="srodekMiekki" operator="out" result="obwodka" />
      <feComponentTransfer in="plama" result="jasniej">
        <feFuncA type="linear" slope={0.82} />
      </feComponentTransfer>
      <feMerge>
        <feMergeNode in="jasniej" />
        <feMergeNode in="obwodka" />
      </feMerge>
    </filter>
  );
}

/** One brushstroke: a band that swells in the middle and thins to a point. */
function pociagniecie(x: number, y: number, dl: number, gr: number) {
  return `M${x},${y} C${x + dl * 0.25},${y - gr} ${x + dl * 0.7},${y - gr * 0.9} ${x + dl},${y - gr * 0.2} C${x + dl * 0.72},${y + gr * 0.55} ${x + dl * 0.3},${y + gr * 0.75} ${x},${y}Z`;
}

function Konsystencje() {
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-konsystencje-t" className="sch--papier">
      <title id="sch-konsystencje-t">
        Cztery konsystencje farby, od najwięcej wody do najmniej: herbata, mleko, śmietana i masło. Każde pociągnięcie jest ciemniejsze od poprzedniego.
      </title>
      <defs>
        <FiltrAkwareli id="sch-akw-kons" />
      </defs>
      {KONSYSTENCJE.map((k, i) => {
        const y = 52 + i * 64;
        return (
          <g key={k.nazwa}>
            <Tekst x={124} y={y + 4} kotwica="end" klasa="sch__tekst--duzy">
              {k.nazwa}
            </Tekst>
            <path d={pociagniecie(146, y, 290, 26)} fill={laserunek([{ kolor: ZIELEN_LISCIA, woda: k.woda }])} filter="url(#sch-akw-kons)" />
            <Tekst x={456} y={y + 4} kotwica="start">
              {k.opis}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

function LaserunekLiscia() {
  const x = 320;
  const y = 270;
  const dl = 220;
  const szer = 74;
  const poz = 0.42;
  const warstwa = (woda: number) => laserunek([{ kolor: ZIELEN_LISCIA, woda }]);
  const etapy = ['1. cały liść, herbata', '2. połowa w cieniu, mleko', '3. przy nerwach, śmietana'];
  return (
    <svg viewBox="0 0 640 320" role="img" aria-labelledby="sch-laserunek-lisc-t" className="sch--papier">
      <title id="sch-laserunek-lisc-t">
        Liść malowany w trzech laserunkach. Najpierw cały liść bladą zielenią. Po wyschnięciu połowa w cieniu drugą warstwą. Na końcu ciemne pasma przy
        nerwach.
      </title>
      <defs>
        <FiltrAkwareli id="sch-akw-lisc" />
        <clipPath id="sch-akw-lisc-obrys">
          <path d={blaszka(x, y, dl, szer, poz)} />
        </clipPath>
      </defs>
      <path d={blaszka(x, y, dl, szer, poz)} className="sch__olowkowy" />
      <g className="sch__akw">
        <path d={blaszka(x, y, dl, szer, poz)} fill={warstwa(0.78)} filter="url(#sch-akw-lisc)" className="sch-laserunek-1" />
        <path d={polowa(x, y, dl, szer, poz, -1)} fill={warstwa(0.7)} filter="url(#sch-akw-lisc)" className="sch-laserunek-2" />
        <g clipPath="url(#sch-akw-lisc-obrys)" className="sch-laserunek-3">
          <path d={polowa(x, y, dl, szer * 0.38, poz, -1)} fill={warstwa(0.45)} filter="url(#sch-akw-lisc)" />
          <path d={polowa(x, y - 8, dl * 0.9, szer * 0.22, poz, 1)} fill={warstwa(0.55)} filter="url(#sch-akw-lisc)" />
          <path d={nerwy(x, y, dl, szer, poz, 6)} stroke={warstwa(0.4)} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        </g>
      </g>
      <path d={`M${x},${y} L${x},${y + 30}`} stroke={warstwa(0.3)} strokeWidth={4} strokeLinecap="round" />
      {etapy.map((e, i) => (
        <Tekst key={e} x={24} y={60 + i * 28} kotwica="start" klasa={`sch-laserunek-${i + 1}`}>
          {e}
        </Tekst>
      ))}
      <Tekst x={24} y={280} kotwica="start" klasa="sch__tekst--akcent">
        każda warstwa dopiero
      </Tekst>
      <Tekst x={24} y={300} kotwica="start" klasa="sch__tekst--akcent">
        po wyschnięciu poprzedniej
      </Tekst>
    </svg>
  );
}

function Gradienty() {
  const rodzaje = [
    { nazwa: 'płaski', opis: 'jeden ton', id: 'plaski' },
    { nazwa: 'stopniowany', opis: 'od farby do wody', id: 'stopniowany' },
    { nazwa: 'dwubarwny', opis: 'żółć wpływa w czerwień', id: 'dwubarwny' },
  ];
  const czerwien = laserunek([{ kolor: CZERWIEN_MAKU, woda: 0.25 }]);
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-gradienty-t" className="sch--papier">
      <title id="sch-gradienty-t">
        Trzy rodzaje laserunku: płaski w jednym tonie, stopniowany od pełnej farby do czystej wody i dwubarwny, w którym żółć przechodzi w czerwień.
      </title>
      <defs>
        <FiltrAkwareli id="sch-akw-grad" />
        <linearGradient id="sch-grad-stopniowany" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={czerwien} />
          <stop offset="1" stopColor={czerwien} stopOpacity={0.04} />
        </linearGradient>
        <linearGradient id="sch-grad-dwubarwny" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.1" stopColor="#efc21a" />
          <stop offset="0.9" stopColor={czerwien} />
        </linearGradient>
      </defs>
      {rodzaje.map((r, i) => {
        const x = 40 + i * 200;
        const wypelnienie = r.id === 'plaski' ? laserunek([{ kolor: CZERWIEN_MAKU, woda: 0.55 }]) : `url(#sch-grad-${r.id})`;
        return (
          <g key={r.id}>
            <rect x={x} y={30} width={160} height={200} rx={6} fill={wypelnienie} filter="url(#sch-akw-grad)" />
            <Tekst x={x + 80} y={258} klasa="sch__tekst--duzy">
              {r.nazwa}
            </Tekst>
            <Tekst x={x + 80} y={284}>
              {r.opis}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

function Krawedzie() {
  const kolor = laserunek([{ kolor: CZERWIEN_MAKU, woda: 0.35 }]);
  const platek = (x: number) =>
    `M${x},230 C${x - 70},214 ${x - 84},110 ${x - 40},70 C${x - 10},42 ${x + 22},50 ${x + 40},66 C${x + 82},104 ${x + 74},214 ${x},230Z`;
  const rodzaje = [
    { nazwa: 'twarda', opis: 'farba na suchym', filtr: 'url(#sch-akw-kraw)' },
    { nazwa: 'miękka', opis: 'krawędź zmiękczona wodą', filtr: 'url(#sch-kraw-miekka)' },
    { nazwa: 'zgubiona', opis: 'płatek znika w świetle', filtr: undefined, maska: true },
  ];
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-krawedzie-t" className="sch--papier">
      <title id="sch-krawedzie-t">
        Trzy krawędzie tego samego płatka: twarda, namalowana na suchym papierze, miękka, rozmyta czystą wodą, i zgubiona, gdzie płatek przechodzi w papier.
      </title>
      <defs>
        <FiltrAkwareli id="sch-akw-kraw" />
        <filter id="sch-kraw-miekka" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={6} />
        </filter>
        <linearGradient id="sch-kraw-gubienie" x1="0" y1="0.2" x2="1" y2="0">
          <stop offset="0.3" stopColor={kolor} />
          <stop offset="0.9" stopColor={kolor} stopOpacity={0} />
        </linearGradient>
      </defs>
      {rodzaje.map((r, i) => {
        const x = 110 + i * 210;
        return (
          <g key={r.nazwa}>
            <path d={platek(x)} fill={r.maska ? 'url(#sch-kraw-gubienie)' : kolor} filter={r.filtr} />
            <Tekst x={x} y={262} klasa="sch__tekst--duzy">
              {r.nazwa}
            </Tekst>
            <Tekst x={x} y={288}>
              {r.opis}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

function MakKroki() {
  const platek = (cx: number, cy: number, k: number) =>
    `M${cx},${cy} C${cx + k * 6},${cy - 62} ${cx + k * 62},${cy - 74} ${cx + k * 66},${cy - 16} C${cx + k * 68},${cy + 36} ${cx + k * 28},${cy + 46} ${cx},${cy + 18}Z`;
  const kwiat = (cx: number, cy: number, etap: number) => {
    const jasna = laserunek([{ kolor: CZERWIEN_MAKU, woda: 0.7 }]);
    const ciemna = laserunek([{ kolor: CZERWIEN_MAKU, woda: 0.25 }]);
    return (
      <g>
        {[-1, 1].map((k) => (
          <g key={k}>
            <path d={platek(cx, cy, k as 1 | -1)} className="sch__olowkowy" />
            {etap >= 2 && <path d={platek(cx, cy, k as 1 | -1)} fill={jasna} filter="url(#sch-akw-mak)" className="sch__akw" />}
            {etap >= 3 && (
              <path
                d={`M${cx},${cy + 10} C${cx + k * 14},${cy - 28} ${cx + k * 36},${cy - 34} ${cx + k * 32},${cy + 6} C${cx + k * 26},${cy + 28} ${cx + k * 10},${cy + 28} ${cx},${cy + 14}Z`}
                fill={ciemna}
                filter="url(#sch-akw-mak)"
                className="sch__akw"
              />
            )}
          </g>
        ))}
        {etap >= 4 && (
          <g>
            <ellipse cx={cx} cy={cy + 2} rx={13} ry={11} fill="#1d1a17" />
            {Array.from({ length: 9 }, (_, i) => {
              const a = (i / 9) * Math.PI * 2;
              return <circle key={i} cx={Math.round((cx + Math.cos(a) * 17) * 10) / 10} cy={Math.round((cy + 2 + Math.sin(a) * 14) * 10) / 10} r={2.2} fill="#1d1a17" />;
            })}
          </g>
        )}
        <path d={`M${cx},${cy + 18} C${cx - 4},${cy + 60} ${cx + 6},${cy + 90} ${cx},${cy + 120}`} stroke={etap >= 4 ? ZIELEN_LISCIA : '#9c978c'} strokeWidth={etap >= 4 ? 3 : 1} fill="none" />
      </g>
    );
  };
  const opisy = ['ołówek 2H', 'herbata na mokrym', 'mleko u nasady', 'czerń i łodyga'];
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-mak-t" className="sch--papier">
      <title id="sch-mak-t">
        Mak w czterech krokach: lekki szkic ołówkiem, pierwszy blady laserunek na mokrym papierze, ciemniejsza czerwień u nasady płatków i na końcu czarne
        znamię i zielona łodyga.
      </title>
      <defs>
        <FiltrAkwareli id="sch-akw-mak" />
      </defs>
      {opisy.map((o, i) => (
        <g key={o}>
          {kwiat(80 + i * 160, 110, i + 1)}
          <Tekst x={80 + i * 160} y={268} klasa="sch__tekst--duzy">
            {String(i + 1)}
          </Tekst>
          <Tekst x={80 + i * 160} y={290}>
            {o}
          </Tekst>
        </g>
      ))}
    </svg>
  );
}

export const schematyAkwarela: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  konsystencje: { rysunek: Konsystencje, podpis: 'Ile wody, tyle światła: cztery konsystencje farby.' },
  'laserunek-lisc': { rysunek: LaserunekLiscia, podpis: 'Trzy przezroczyste warstwy, każda na suchą poprzednią.' },
  gradienty: { rysunek: Gradienty, podpis: 'Płaski, stopniowany i dwubarwny: trzy laserunki, z których zbudujesz każdy płatek.' },
  krawedzie: { rysunek: Krawedzie, podpis: 'Ta sama farba, trzy krawędzie. Twarda przyciąga wzrok, zgubiona oddaje światło.' },
  'mak-kroki': { rysunek: MakKroki, podpis: 'Mak polny w czterech krokach, od szkicu do czarnego znamienia.' },
};
