import type { ReactNode } from 'react';
import { diagramKwiatowy, KWIATY, kwiat3d, rzut, wzorKwiatowy, type Kwiat } from '@/lib/morfologia';
import { blaszka } from '@/lib/geometria';
import { Tekst } from './rysunek';

/**
 * Drawings for module B1 (plant morphology), all built around the wild
 * tulip (Tulipa sylvestris): a yellow, six-tepalled flower whose stigma
 * sits straight on the ovary, which makes its section easy to read.
 */

export const ZOLTY = '#efc531';
export const ZOLTY_CIEN = '#b5861a';
export const ZIELEN = '#4f8a3c';
export const ZOLTY_WNETRZE = '#dba52a';

export type Czesc = 'okwiat' | 'preciki' | 'slupek' | 'zalazania' | 'szypulka';

/** A part is lit when it is the chosen one or belongs to it (the ovary is part of the pistil); the rest fades. */
const klasa = (czesci: Czesc[], wyroznij?: Czesc) => (!wyroznij ? '' : czesci.includes(wyroznij) ? 'sch__wyroznione' : 'sch__wygaszone');

/** A longitudinal section of a tulip, at (x, y) = the top of the pedicel, scaled by s. */
export function PrzekrojTulipana({ x, y, s = 1, wyroznij }: { x: number; y: number; s?: number; wyroznij?: Czesc }) {
  const p = (dx: number, dy: number) => `${Math.round((x + dx * s) * 10) / 10},${Math.round((y + dy * s) * 10) / 10}`;
  const listek = (k: 1 | -1, o: number) =>
    `M${p(k * 10, 0)} C${p(k * (40 + o), -20)} ${p(k * (58 + o), -80)} ${p(k * (34 + o), -150)} C${p(k * (26 + o), -160)} ${p(k * (18 + o), -150)} ${p(k * (22 + o), -120)} C${p(k * (34 + o), -70)} ${p(k * 26, -20)} ${p(k * 6, -4)}Z`;
  const precik = (k: 1 | -1, o: number) => (
    <g key={`${k}${o}`}>
      <path d={`M${p(k * (8 + o * 0.3), -4)} C${p(k * (12 + o * 0.4), -30)} ${p(k * (14 + o * 0.4), -50)} ${p(k * (14 + o * 0.5), -62)}`} fill="none" stroke="#c9a227" strokeWidth={2 * s} />
      <ellipse cx={x + k * (14 + o * 0.5) * s} cy={y - 76 * s} rx={3.4 * s} ry={14 * s} fill="#6b4a1c" />
    </g>
  );
  return (
    <g>
      <g className={klasa(['szypulka'], wyroznij)}>
        <path d={`M${p(-5, 0)} L${p(-6, 80)} L${p(6, 80)} L${p(5, 0)}Z`} fill={ZIELEN} />
        <path d={`M${p(-12, 0)} C${p(-10, 8)} ${p(10, 8)} ${p(12, 0)} L${p(8, -6)} L${p(-8, -6)}Z`} fill="#6e9a4a" />
      </g>
      <g className={klasa(['okwiat'], wyroznij)}>
        {([-1, 1] as const).flatMap((k) => [<path key={`z${k}`} d={listek(k, 8)} fill={ZOLTY} stroke={ZOLTY_CIEN} strokeWidth={0.8} />, <path key={`w${k}`} d={listek(k, -6)} fill="#f5d968" stroke={ZOLTY_CIEN} strokeWidth={0.6} />])}
      </g>
      <g className={klasa(['preciki'], wyroznij)}>{([-1, 1] as const).flatMap((k) => [precik(k, 0), precik(k, 12)])}</g>
      <g>
        <g className={klasa(['slupek', 'zalazania'], wyroznij)}>
          <path d={`M${p(-9, -6)} C${p(-11, -30)} ${p(-10, -56)} ${p(-6, -64)} L${p(6, -64)} C${p(10, -56)} ${p(11, -30)} ${p(9, -6)}Z`} fill="#9cc46f" stroke="#5e7d22" strokeWidth={0.8} />
          {[-30, -42, -54, -18].map((dy) => (
            <circle key={dy} cx={x - 2.5 * s} cy={y + dy * s} r={2 * s} fill="#f4f0dc" stroke="#5e7d22" strokeWidth={0.4} />
          ))}
          <path d={`M${p(0, -8)} L${p(0, -62)}`} stroke="#5e7d22" strokeWidth={0.6} />
        </g>
        <path className={klasa(['slupek'], wyroznij)} d={`M${p(-10, -64)} C${p(-14, -72)} ${p(-4, -76)} ${p(0, -70)} C${p(4, -76)} ${p(14, -72)} ${p(10, -64)}Z`} fill="#e6d27a" stroke="#8a7a2a" strokeWidth={0.8} />
      </g>
    </g>
  );
}

/** A floral diagram with its formula underneath. */
export function Diagram({ kwiat, cx, cy, r, maly = false }: { kwiat: Kwiat; cx: number; cy: number; r: number; maly?: boolean }) {
  const el = diagramKwiatowy(kwiat, cx, cy, r);
  return (
    <g>
      <circle cx={cx} cy={Math.round((cy - r * 1.15) * 10) / 10} r={3} fill="#2b2a28" />
      {el.map((e, i) => {
        if (e.rodzaj === 'precik') {
          return <ellipse key={i} cx={e.x} cy={e.y} rx={Math.max(2, r * 0.07)} ry={Math.max(1.4, r * 0.045)} transform={`rotate(${e.kat + 90} ${e.x} ${e.y})`} fill="#6b4a1c" />;
        }
        if (e.rodzaj === 'slupek') {
          return <circle key={i} cx={e.x} cy={e.y} r={Math.max(2.5, r * 0.09)} fill="#9cc46f" stroke="#5e7d22" strokeWidth={0.8} />;
        }
        const kolor = e.rodzaj === 'kielich' ? '#7fae5a' : e.rodzaj === 'korona' ? '#f2d7e0' : ZOLTY;
        return <ellipse key={i} cx={e.x} cy={e.y} rx={r * 0.24} ry={r * 0.1} transform={`rotate(${e.kat + 90} ${e.x} ${e.y})`} fill={kolor} stroke="#8a7a4a" strokeWidth={0.7} />;
      })}
      <Tekst x={cx} y={Math.round((cy + r * 1.45) * 10) / 10} klasa={maly ? 'sch__tekst--akcent' : 'sch__tekst--duzy'}>
        {wzorKwiatowy(kwiat)}
      </Tekst>
    </g>
  );
}

/** A flower in 3D projection: stem, back tepals, the centre, then the front tepals. */
export function Kwiat3d({ cx, cy, wys, szer, pochylenie, obrot = 0, lodyga = 0 }: { cx: number; cy: number; wys: number; szer: number; pochylenie: number; obrot?: number; lodyga?: number }) {
  const listki = kwiat3d(cx, cy, wys, szer, 6, pochylenie, obrot);
  const r = (x: number, y: number, zz: number) => rzut(cx, cy, pochylenie, x, y, zz);
  const dol = r(0, -lodyga, 0);
  const szczyt = r(0, wys * 0.42, 0);
  const preciki = [0, 1, 2, 3, 4, 5].map((k) => {
    const a = ((obrot + 30 + k * 60) * Math.PI) / 180;
    return { od: r(Math.sin(a) * szer * 0.06, wys * 0.05, Math.cos(a) * szer * 0.06), pylnik: r(Math.sin(a) * szer * 0.16, wys * 0.4, Math.cos(a) * szer * 0.16) };
  });
  const srodek = (
    <g key="srodek">
      {preciki.map((p, k) => (
        <g key={k}>
          <path d={`M${p.od.x},${p.od.y} L${p.pylnik.x},${p.pylnik.y}`} stroke="#c9a227" strokeWidth={1.2} />
          <circle cx={p.pylnik.x} cy={p.pylnik.y} r={Math.max(1.6, szer * 0.035)} fill="#6b4a1c" />
        </g>
      ))}
      <path d={`M${cx},${cy} L${szczyt.x},${szczyt.y}`} stroke="#7fae4a" strokeWidth={Math.max(2, szer * 0.08)} strokeLinecap="round" />
      <circle cx={szczyt.x} cy={szczyt.y} r={Math.max(2, szer * 0.06)} fill="#e6d27a" stroke="#8a7a2a" strokeWidth={0.6} />
    </g>
  );
  const przod = listki.findIndex((l) => l.glebia > szczyt.glebia);
  const podzial = przod === -1 ? listki.length : przod;
  const listek = (l: (typeof listki)[number]) => (
    <g key={l.i}>
      <path d={l.d} fill={l.wnetrze ? ZOLTY_WNETRZE : l.zewn ? ZOLTY : '#f5d968'} stroke={ZOLTY_CIEN} strokeWidth={0.9} strokeLinejoin="round" />
      <path d={l.nerw} fill="none" stroke={ZOLTY_CIEN} strokeWidth={0.5} opacity={0.6} />
    </g>
  );
  return (
    <g>
      {lodyga > 0 && <path d={`M${dol.x},${dol.y} L${cx},${cy}`} stroke={ZIELEN} strokeWidth={4} strokeLinecap="round" />}
      {listki.slice(0, podzial).map(listek)}
      {srodek}
      {listki.slice(podzial).map(listek)}
    </g>
  );
}

function SekcjaKroki() {
  const kroki = ['kwiat na desce', 'cięcie żyletką przez środek', 'dwie połówki', 'połówka narysowana'];
  return (
    <svg viewBox="0 0 640 270" role="img" aria-labelledby="sch-sekcja-kroki-t" className="sch--papier">
      <title id="sch-sekcja-kroki-t">
        Sekcja kwiatu w czterech krokach: kwiat leży na desce, cięcie żyletką wzdłuż osi przez środek zalążni, dwie połówki obok siebie i jedna połówka
        narysowana z widocznymi pręcikami i zalążkami.
      </title>
      <Kwiat3d cx={80} cy={170} wys={110} szer={90} pochylenie={10} lodyga={40} />
      <Kwiat3d cx={240} cy={170} wys={110} szer={90} pochylenie={10} lodyga={40} />
      <path d="M240,44 L240,214" stroke="#7d786c" strokeWidth={1.2} strokeDasharray="5 4" />
      <path d="M228,30 L252,30 L247,42 L233,42Z" fill="#c9c2b2" stroke="#7d786c" />
      <g transform="translate(-30 0)">
        <PrzekrojTulipana x={400} y={170} s={0.62} />
      </g>
      <g transform="translate(30 0) scale(-1 1) translate(-800 0)">
        <PrzekrojTulipana x={400} y={170} s={0.62} />
      </g>
      <PrzekrojTulipana x={565} y={170} s={0.62} />
      {kroki.map((k, i) => (
        <g key={k}>
          <Tekst x={[80, 240, 400, 560][i]} y={246} klasa="sch__tekst--duzy">
            {String(i + 1)}
          </Tekst>
          <Tekst x={[80, 240, 400, 560][i]} y={266}>
            {k}
          </Tekst>
        </g>
      ))}
    </svg>
  );
}

function WidokiArkusz() {
  return (
    <svg viewBox="0 0 640 290" role="img" aria-labelledby="sch-widoki-t" className="sch--papier">
      <title id="sch-widoki-t">
        Arkusz sekcji kwiatu: tulipan z boku, z góry, w przekroju i jako diagram kwiatowy ze wzorem P3+3 A3+3 G(3). Wszystkie cztery widoki w tej samej skali.
      </title>
      <Kwiat3d cx={90} cy={170} wys={120} szer={96} pochylenie={8} lodyga={50} />
      <Kwiat3d cx={250} cy={130} wys={120} szer={96} pochylenie={90} />
      <PrzekrojTulipana x={410} y={170} s={0.8} />
      <Diagram kwiat={KWIATY.tulipan} cx={555} cy={120} r={52} maly />
      {['z boku', 'z góry', 'przekrój', 'diagram i wzór'].map((t, i) => (
        <Tekst key={t} x={[90, 250, 410, 560][i]} y={276}>
          {t}
        </Tekst>
      ))}
      <path d="M20,232 L620,232" className="sch__pomoc" />
    </svg>
  );
}

function ZielnikArkusz() {
  const pasek = (x: number, y: number, kat: number) => <rect x={x} y={y} width={26} height={7} fill="#f4ecd8" stroke="#c9c2b2" transform={`rotate(${kat} ${x + 13} ${y + 3.5})`} />;
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-zielnik-t" className="sch--papier">
      <title id="sch-zielnik-t">
        Arkusz zielnikowy: zasuszona roślina przytwierdzona paskami papieru, koperta na nasiona w lewym górnym rogu i etykieta w prawym dolnym rogu z nazwą,
        miejscem, datą i nazwiskiem zbierającego.
      </title>
      <rect x={180} y={10} width={200} height={280} fill="#fbf8f0" stroke="#c9c2b2" />
      <path d="M270,276 C272,220 268,160 276,80" stroke="#6e8a4a" strokeWidth={2.2} fill="none" />
      <path d={blaszka(271, 250, 100, 16, 0.4)} fill="#8aa66a" stroke="#5f7a45" strokeWidth={0.6} transform="rotate(-22 271 250)" />
      <path d={blaszka(272, 200, 84, 13, 0.4)} fill="#8aa66a" stroke="#5f7a45" strokeWidth={0.6} transform="rotate(24 272 200)" />
      <g transform="translate(276 82) scale(0.55) translate(-276 -82)">
        <Kwiat3d cx={276} cy={82} wys={80} szer={64} pochylenie={10} />
      </g>
      {pasek(258, 250, -10)}
      {pasek(262, 170, 8)}
      {pasek(262, 120, -6)}
      <rect x={192} y={22} width={44} height={34} fill="#f1e9d4" stroke="#b9b09a" />
      <path d="M192,22 L214,40 L236,22" fill="none" stroke="#b9b09a" />
      <rect x={290} y={238} width={82} height={44} fill="#ffffff" stroke="#9c978c" />
      {[250, 260, 270, 278].map((y, i) => (
        <path key={y} d={`M296,${y} L${[364, 350, 356, 330][i]},${y}`} stroke="#9c978c" strokeWidth={i === 0 ? 1.4 : 0.8} />
      ))}
      <path d="M236,40 L420,40" className="sch__pomoc" />
      <Tekst x={426} y={44} kotwica="start">
        koperta na nasiona
      </Tekst>
      <path d="M268,173 L420,140" className="sch__pomoc" />
      <Tekst x={426} y={144} kotwica="start">
        paski papieru zamiast taśmy
      </Tekst>
      <path d="M372,260 L420,240" className="sch__pomoc" />
      <Tekst x={426} y={238} kotwica="start">
        etykieta: nazwa, miejsce, data,
      </Tekst>
      <Tekst x={426} y={256} kotwica="start">
        kto zebrał, numer okazu
      </Tekst>
      <path d="M180,100 L150,100" className="sch__pomoc" />
      <Tekst x={144} y={104} kotwica="end">
        cała roślina
      </Tekst>
      <Tekst x={144} y={122} kotwica="end">
        z korzeniem
      </Tekst>
    </svg>
  );
}

export const schematyMorfologia: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  'sekcja-kroki': { rysunek: SekcjaKroki, podpis: 'Sekcja kwiatu: jedno cięcie przez środek pokazuje to, czego nie widać z zewnątrz.' },
  'widoki-arkusz': { rysunek: WidokiArkusz, podpis: 'Cztery widoki jednego kwiatu w jednej skali. To jest praca tego modułu.' },
  'zielnik-arkusz': { rysunek: ZielnikArkusz, podpis: 'Arkusz zielnikowy: okaz, który przetrwa sto lat i da się sprawdzić.' },
};
