import type { ReactNode } from 'react';
import { FORMATY, marginesy } from '@/lib/plansza';
import { Tekst } from './rysunek';

/**
 * Drawings for module A8 (composition and scan). The plant on the plates is
 * a chamomile, the module's flower, drawn small and simple so that the
 * layout, not the plant, is what the eye reads.
 */

const z = (v: number) => Math.round(v * 10) / 10;

/** One chamomile head: white rays around a domed yellow centre. */
export function Koszyczek({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * 360;
        return <ellipse key={i} cx={x} cy={z(y - r * 0.62)} rx={z(r * 0.2)} ry={z(r * 0.45)} transform={`rotate(${a} ${x} ${y})`} fill="#ffffff" stroke="#9c978c" strokeWidth={0.5} />;
      })}
      <circle cx={x} cy={y} r={z(r * 0.36)} fill="#e9c330" stroke="#b58a17" strokeWidth={0.5} />
    </g>
  );
}

/** A chamomile plant, `wys` tall, standing on (x, y). */
export function Rumianek({ x, y, wys }: { x: number; y: number; wys: number }) {
  const s = wys / 200;
  const p = (dx: number, dy: number) => `${z(x + dx * s)},${z(y - dy * s)}`;
  const lodygi = [
    `M${p(0, 0)} C${p(2, 60)} ${p(-4, 120)} ${p(0, 200)}`,
    `M${p(0, 90)} C${p(14, 120)} ${p(30, 150)} ${p(40, 170)}`,
    `M${p(-1, 120)} C${p(-14, 140)} ${p(-28, 156)} ${p(-36, 162)}`,
  ];
  const listki = [
    [10, 40, 1],
    [-10, 60, -1],
    [12, 80, 1],
    [-12, 104, -1],
  ].map(([dx, dy, k]) => `M${p(0, dy)} q${z(k * 14 * s)},${z(-6 * s)} ${z(k * 22 * s)},${z(-16 * s)} M${p(dx * 0.6, dy + 3)} l${z(k * 6 * s)},${z(-8 * s)} M${p(dx * 1.2, dy + 7)} l${z(k * 5 * s)},${z(-9 * s)}`);
  return (
    <g>
      <path d={[...lodygi, ...listki].join(' ')} fill="none" stroke="#4f8a3c" strokeWidth={Math.max(0.8, 1.6 * s)} strokeLinecap="round" />
      <Koszyczek x={x} y={z(y - 200 * s)} r={z(16 * s)} />
      <Koszyczek x={z(x + 40 * s)} y={z(y - 170 * s)} r={z(13 * s)} />
      <Koszyczek x={z(x - 36 * s)} y={z(y - 162 * s)} r={z(11 * s)} />
    </g>
  );
}

/** A detail in a circle with its number, as on a plate. */
export function Detal({ x, y, r, nr, children }: { x: number; y: number; r: number; nr: string; children?: ReactNode }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#ffffff" stroke="#9c978c" strokeWidth={0.6} />
      {children}
      <text x={z(x - r * 0.9)} y={z(y - r * 0.75)} className="sch__tekst sch__tekst--kursywa" style={{ fontSize: Math.max(8, r * 0.38) }}>
        {nr}
      </text>
    </g>
  );
}

function PlanszaElementy() {
  const sk = 0.82;
  const W = FORMATY.A4.szer * sk;
  const H = FORMATY.A4.wys * sk;
  const ox = 40;
  const oy = 12;
  const m = marginesy('A4');
  const pole = { x: ox + m.pole.x * sk, y: oy + m.pole.y * sk, szer: m.pole.szer * sk, wys: m.pole.wys * sk };
  const odnosnik = (x1: number, y1: number, x2: number, tekst: string, ty = y1) => (
    <g>
      <path d={`M${z(x1)},${z(y1)} L${x2 - 16},${z(y1)} L${x2 - 6},${z(ty)}`} className="sch__pomoc" />
      <Tekst x={x2} y={z(ty + 4)} kotwica="start">
        {tekst}
      </Tekst>
    </g>
  );
  return (
    <svg viewBox="0 0 640 270" role="img" aria-labelledby="sch-plansza-el-t" className="sch--papier">
      <title id="sch-plansza-el-t">
        Elementy planszy botanicznej: cała roślina, szczegóły w kołach z numerami, podziałka, podpis z nazwą łacińską i polską, autorem i datą, oraz marginesy z
        najszerszym na dole.
      </title>
      <rect x={ox} y={oy} width={z(W)} height={z(H)} fill="#ffffff" stroke="#c9c2b2" />
      <rect x={z(pole.x)} y={z(pole.y)} width={z(pole.szer)} height={z(pole.wys)} fill="none" className="sch__pomoc" />
      <Rumianek x={z(pole.x + pole.szer * 0.38)} y={z(pole.y + pole.wys * 0.8)} wys={z(pole.wys * 0.7)} />
      <Detal x={z(pole.x + pole.szer * 0.82)} y={z(pole.y + pole.wys * 0.18)} r={16} nr="1">
        <Koszyczek x={z(pole.x + pole.szer * 0.82)} y={z(pole.y + pole.wys * 0.18)} r={12} />
      </Detal>
      <Detal x={z(pole.x + pole.szer * 0.82)} y={z(pole.y + pole.wys * 0.46)} r={16} nr="2">
        <ellipse cx={z(pole.x + pole.szer * 0.82)} cy={z(pole.y + pole.wys * 0.46)} rx={4} ry={8} fill="#c9b98a" stroke="#8a7a4a" strokeWidth={0.6} />
      </Detal>
      <path d={`M${z(pole.x + pole.szer * 0.66)},${z(pole.y + pole.wys * 0.86)} l20,0 M${z(pole.x + pole.szer * 0.66)},${z(pole.y + pole.wys * 0.86 - 3)} l0,6 M${z(pole.x + pole.szer * 0.66 + 20)},${z(pole.y + pole.wys * 0.86 - 3)} l0,6`} stroke="#2b2a28" strokeWidth={1} />
      <text x={z(pole.x + pole.szer * 0.5)} y={z(oy + H - m.dol * sk * 0.45)} textAnchor="middle" className="sch__tekst sch__tekst--kursywa" style={{ fontSize: 7 }}>
        Matricaria chamomilla L. · rumianek pospolity
      </text>
      {odnosnik(pole.x + pole.szer * 0.5, pole.y + pole.wys * 0.5, 260, 'habitus: cała roślina, 1:1')}
      {odnosnik(pole.x + pole.szer * 0.82 + 16, pole.y + pole.wys * 0.18, 260, '1, 2: szczegóły w kołach, z numerami')}
      {odnosnik(pole.x + pole.szer * 0.66 + 22, pole.y + pole.wys * 0.86, 260, 'podziałka: 1 cm')}
      {odnosnik(pole.x + pole.szer * 0.9, oy + H - m.dol * sk * 0.5, 260, 'podpis: nazwa łacińska, polska, autor, data', oy + H - m.dol * sk * 0.5 - 12)}
      {odnosnik(ox + W, oy + H - 6, 260, 'margines dolny najszerszy', oy + H + 4)}
    </svg>
  );
}

function PodpisPlanszy() {
  const wiersze = [
    { y: 58, t: 'Matricaria chamomilla L.', styl: { fontSize: 20 }, kursywa: true, opis: 'kursywa, z autorem nazwy' },
    { y: 86, t: 'rumianek pospolity', styl: { fontSize: 15 }, opis: 'nazwa polska' },
    { y: 114, t: '1. koszyczek, 2:1 · 2. niełupka, 10:1', styl: { fontSize: 11 }, opis: 'numery i skale szczegółów' },
    { y: 142, t: 'Mazowsze, łąka, 12.06.2027 · rys. A. Nowak', styl: { fontSize: 10 }, opis: 'gdzie, kiedy, kto' },
  ];
  return (
    <svg viewBox="0 0 640 210" role="img" aria-labelledby="sch-podpis-t" className="sch--papier">
      <title id="sch-podpis-t">
        Podpis planszy w czterech wierszach: nazwa łacińska kursywą z autorem nazwy, nazwa polska, objaśnienie numerów szczegółów i na końcu miejsce, data i
        autor rysunku.
      </title>
      <rect x={30} y={24} width={400} height={140} fill="#ffffff" stroke="#c9c2b2" />
      {wiersze.map((w) => (
        <g key={w.opis}>
          <text x={230} y={w.y} textAnchor="middle" className={`sch__tekst${w.kursywa ? ' sch__tekst--kursywa' : ''}`} style={w.styl}>
            {w.t}
          </text>
          <path d={`M436,${w.y - 4} L452,${w.y - 4}`} className="sch__pomoc" />
          <Tekst x={458} y={w.y} kotwica="start" klasa="sch__tekst--akcent">
            {w.opis}
          </Tekst>
        </g>
      ))}
      <Tekst x={320} y={194}>
        pismo maleje z każdym wierszem: od nazwy do szczegółów
      </Tekst>
    </svg>
  );
}

function SkanKroki() {
  const histogram = (x: number, przyciete: boolean) => {
    const slupki = Array.from({ length: 24 }, (_, i) => {
      const t = i / 23;
      const h = przyciete ? (t > 0.08 && t < 0.92 ? 10 + 50 * Math.exp(-((t - 0.78) ** 2) / 0.01) + 22 * Math.exp(-((t - 0.25) ** 2) / 0.02) : 2) : 6 + 46 * Math.exp(-((t - 0.62) ** 2) / 0.008) + 18 * Math.exp(-((t - 0.38) ** 2) / 0.02);
      return <rect key={i} x={z(x + i * 4)} y={z(150 - h)} width={3} height={z(h)} fill="#5c5a54" />;
    });
    return <g>{slupki}</g>;
  };
  const kroki = ['skan 600 dpi', 'poziomy: biel i czerń', 'kadr i obrót', 'zapis'];
  return (
    <svg viewBox="0 0 640 230" role="img" aria-labelledby="sch-skan-t" className="sch--papier">
      <title id="sch-skan-t">
        Skan w czterech krokach: skan w 600 dpi, poziomy, które ustawiają biel papieru i czerń kreski, kadr i prosty obrót, zapis w TIFF do archiwum i w JPEG do sieci.
      </title>
      <rect x={30} y={60} width={120} height={80} rx={6} fill="#e4dfd3" stroke="#9c978c" />
      <rect x={40} y={70} width={100} height={46} fill="#f7f3ea" stroke="#c9c2b2" />
      <path d="M40,124 L140,124" stroke="#8fb6d8" strokeWidth={3} />
      <rect x={180} y={80} width={100} height={72} fill="#ece6d8" />
      {histogram(184, false)}
      <rect x={300} y={80} width={100} height={72} fill="#ffffff" />
      {histogram(304, true)}
      <path d="M440,60 L560,70 L552,150 L432,140 Z" fill="#ffffff" stroke="#c9c2b2" transform="rotate(0)" />
      <rect x={444} y={70} width={110} height={74} fill="none" className="sch__pomoc" />
      <rect x={580} y={70} width={40} height={50} fill="#ffffff" stroke="#9c978c" />
      <Tekst x={600} y={100}>
        TIFF
      </Tekst>
      <rect x={580} y={126} width={40} height={30} fill="#ffffff" stroke="#9c978c" />
      <Tekst x={600} y={146}>
        JPEG
      </Tekst>
      {kroki.map((k, i) => (
        <g key={k}>
          <Tekst x={[90, 290, 496, 600][i]} y={186} klasa="sch__tekst--duzy">
            {String(i + 1)}
          </Tekst>
          <Tekst x={[90, 290, 496, 598][i]} y={210}>
            {k}
          </Tekst>
        </g>
      ))}
      <Tekst x={230} y={70} kotwica="middle">
        przed
      </Tekst>
      <Tekst x={350} y={70} kotwica="middle">
        po
      </Tekst>
    </svg>
  );
}

function Seria() {
  const sk = 0.5;
  const W = FORMATY.A4.szer * sk;
  const H = FORMATY.A4.wys * sk;
  const okazy = [
    { nazwa: 'Matricaria chamomilla', wys: 0.62 },
    { nazwa: 'Tripleurospermum inodorum', wys: 0.7 },
    { nazwa: 'Anthemis arvensis', wys: 0.5 },
  ];
  return (
    <svg viewBox="0 0 640 210" role="img" aria-labelledby="sch-seria-t" className="sch--papier">
      <title id="sch-seria-t">
        Seria trzech plansz podobnych roślin, rumianku, maruny i rumianu polnego, w jednym układzie, jak u Sowerby&apos;ego: te same marginesy, roślina w tym samym miejscu, szczegół w kole w prawym górnym rogu i
        podpis w tym samym miejscu na dole.
      </title>
      {okazy.map((o, i) => {
        const x = 70 + i * 180;
        return (
          <g key={o.nazwa}>
            <rect x={x} y={20} width={z(W)} height={z(H)} fill="#ffffff" stroke="#c9c2b2" />
            <Rumianek x={z(x + W * 0.4)} y={z(20 + H * 0.82)} wys={z(H * o.wys)} />
            <Detal x={z(x + W * 0.78)} y={z(20 + H * 0.18)} r={11} nr="1">
              <Koszyczek x={z(x + W * 0.78)} y={z(20 + H * 0.18)} r={8} />
            </Detal>
            <text x={z(x + W / 2)} y={z(20 + H - 8)} textAnchor="middle" className="sch__tekst sch__tekst--kursywa" style={{ fontSize: 7 }}>
              {o.nazwa}
            </text>
          </g>
        );
      })}
      <path d="M60,40 L600,40" className="sch__pomoc" />
      <path d="M60,175 L600,175" className="sch__pomoc" />
    </svg>
  );
}

export const schematyPlansza: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  'plansza-elementy': { rysunek: PlanszaElementy, podpis: 'Pięć elementów każdej planszy botanicznej.' },
  'podpis-planszy': { rysunek: PodpisPlanszy, podpis: 'Podpis czyta się od góry: najpierw nazwa, na końcu kto, gdzie i kiedy.' },
  'skan-kroki': { rysunek: SkanKroki, podpis: 'Od kartki do pliku w czterech krokach.' },
  seria: { rysunek: Seria, podpis: 'Seria plansz w jednym układzie. Tak pracował Sowerby przy „English Botany”.' },
};
