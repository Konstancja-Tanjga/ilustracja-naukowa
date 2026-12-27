import type { ReactNode } from 'react';
import { pokrycieKredki, warstwyKredek, type Papier } from '@/lib/kredki';
import { rozcienczaj } from '@/lib/kolor';
import { Tekst } from './rysunek';

/**
 * Drawings for module A6 (coloured pencils). `FiltrZiarna` keeps only the
 * part of a shape that lies on the peaks of the paper's tooth, so a layer
 * looks the way wax pencil does: colour with white specks of paper.
 */

export const FIOLET = '#5b2a86';
export const NIEBIESKI = '#2b3f9e';
export const ZOLTY = '#f2c43a';
export const KREM = '#f4ecd8';

/** Grain mask: `pokrycie` is the share of paper the pencil reaches (0…1). A faint tint sits under the grain, as wax smears a little into the valleys. */
export function FiltrZiarna({ id, pokrycie, papier = 'gladki', ziarno = 5 }: { id: string; pokrycie: number; papier?: Papier; ziarno?: number }) {
  const c = Math.min(1, pokrycie);
  const prog = Math.round((0.62 - 0.3 * c) * 1000) / 1000;
  const k = 6;
  const tlo = Math.round((0.12 + c * 0.25) * 100) / 100;
  if (c >= 1) {
    return (
      <filter id={id}>
        <feComponentTransfer>
          <feFuncA type="linear" slope={1} />
        </feComponentTransfer>
      </filter>
    );
  }
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency={papier === 'ziarnisty' ? '0.32 0.5' : '0.7 1.1'} numOctaves={3} seed={ziarno} result="szum" />
      <feColorMatrix in="szum" type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${k} 0 0 0 ${Math.round(-k * prog * 1000) / 1000}`} result="alfa" />
      <feComposite in="SourceGraphic" in2="alfa" operator="in" result="ziarno" />
      <feComponentTransfer in="SourceGraphic" result="tlo">
        <feFuncA type="linear" slope={tlo} />
      </feComponentTransfer>
      <feMerge>
        <feMergeNode in="tlo" />
        <feMergeNode in="ziarno" />
      </feMerge>
    </filter>
  );
}

/** A patch of pencil: a rounded block filtered through the paper's tooth. */
export function Lata({ x, y, w, h, kolor, nacisk, papier = 'gladki', id, ziarno }: { x: number; y: number; w: number; h: number; kolor: string; nacisk: number; papier?: Papier; id: string; ziarno?: number }) {
  return (
    <g>
      <defs>
        <FiltrZiarna id={id} pokrycie={pokrycieKredki(nacisk, papier)} papier={papier} ziarno={ziarno} />
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={kolor} filter={`url(#${id})`} />
    </g>
  );
}

function KierunekKreski() {
  const kolor = '#3f7a35';
  const kolka = Array.from({ length: 42 }, (_, i) => {
    const cx = 60 + (i % 7) * 18 + (Math.floor(i / 7) % 2) * 9;
    const cy = 70 + Math.floor(i / 7) * 16;
    return `M${cx + 7},${cy} a7,6 0 1,0 -14,0 a7,6 0 1,0 14,0`;
  }).join(' ');
  const kreski = Array.from({ length: 30 }, (_, i) => `M${250 + i * 5},180 L${270 + i * 5},60`).join(' ');
  const luki = Array.from({ length: 12 }, (_, i) => {
    const r = 30 + i * 6;
    return `M${560 - r},${190} A${r},${r} 0 0,1 ${560 + r * 0.1},${190 - r}`;
  }).join(' ');
  return (
    <svg viewBox="0 0 640 260" role="img" aria-labelledby="sch-kierunek-t" className="sch--papier">
      <title id="sch-kierunek-t">
        Trzy sposoby prowadzenia kredki: drobne kółeczka, które dają gładki ton bez śladów kreski, równoległe kreski i łuki po kształcie płatka.
      </title>
      <g fill="none" stroke={kolor} strokeWidth={1.4} strokeLinecap="round" opacity={0.75}>
        <path d={kolka} />
        <path d={kreski} />
        <path d={luki} />
      </g>
      {[
        { x: 120, t: 'kółeczka', o: 'gładki ton tła i płatków' },
        { x: 320, t: 'kreski', o: 'tekstura, łodygi, cienie' },
        { x: 520, t: 'po kształcie', o: 'płatek się wygina' },
      ].map((e) => (
        <g key={e.t}>
          <Tekst x={e.x} y={222} klasa="sch__tekst--duzy">
            {e.t}
          </Tekst>
          <Tekst x={e.x} y={246}>
            {e.o}
          </Tekst>
        </g>
      ))}
    </svg>
  );
}

function Polerowanie() {
  const przed = [{ kolor: FIOLET, nacisk: 0.3 }, { kolor: NIEBIESKI, nacisk: 0.25 }];
  return (
    <svg viewBox="0 0 640 260" role="img" aria-labelledby="sch-polerowanie-t" className="sch--papier">
      <title id="sch-polerowanie-t">
        Polerowanie: po lewej dwie lekkie warstwy z białymi plamkami papieru. Po prawej te same warstwy wypolerowane mocnym naciskiem jasnej kredki: ziarno
        jest zamknięte, kolor gładki i błyszczący.
      </title>
      <Lata x={40} y={30} w={240} h={160} kolor={FIOLET} nacisk={0.3} id="sch-pol-1" />
      <Lata x={40} y={30} w={240} h={160} kolor={NIEBIESKI} nacisk={0.25} id="sch-pol-2" ziarno={9} />
      <rect x={360} y={30} width={240} height={160} rx={8} fill={warstwyKredek([...przed, { kolor: KREM, nacisk: 1 }], 'gladki', true)} stroke="#ffffff" strokeOpacity={0.35} />
      <path d="M300,110 L340,110 M332,102 L340,110 L332,118" className="sch__pomoc sch__pomoc--ciagla" />
      <Tekst x={160} y={222} klasa="sch__tekst--duzy">
        przed
      </Tekst>
      <Tekst x={160} y={246}>
        dwie lekkie warstwy, widać ziarno
      </Tekst>
      <Tekst x={480} y={222} klasa="sch__tekst--duzy">
        po polerowaniu
      </Tekst>
      <Tekst x={480} y={246}>
        jasna kredka, mocny nacisk
      </Tekst>
    </svg>
  );
}

function Wglobienie() {
  const nerwy = 'M110,200 C150,150 190,110 250,60 M150,160 C150,130 135,110 115,95 M150,160 C175,150 200,150 225,140 M190,120 C190,100 180,85 165,75 M190,120 C210,115 230,110 248,100';
  return (
    <svg viewBox="0 0 640 260" role="img" aria-labelledby="sch-wglobienie-t" className="sch--papier">
      <title id="sch-wglobienie-t">
        Wgłobienie: najpierw wciskasz w papier linie nerwów pustym rysikiem albo końcem pędzla. Potem kładziesz kolor płasko, a wciśnięte linie zostają białe.
      </title>
      <path d={nerwy} fill="none" stroke="#c9c2b2" strokeWidth={2.5} strokeLinecap="round" />
      <Tekst x={180} y={236}>
        1. wciśnij linie rysikiem
      </Tekst>
      <defs>
        <mask id="sch-wgl-maska">
          <rect x={330} y={40} width={280} height={180} fill="#fff" />
          <path d={nerwy} transform="translate(300 0)" fill="none" stroke="#000" strokeWidth={2.5} strokeLinecap="round" />
        </mask>
      </defs>
      <g mask="url(#sch-wgl-maska)">
        <Lata x={380} y={50} w={200} h={160} kolor="#3f7a35" nacisk={0.65} id="sch-wgl-lata" />
      </g>
      <Tekst x={480} y={236}>
        2. połóż kolor, linie zostają białe
      </Tekst>
    </svg>
  );
}

function KredkiAkwarelowe() {
  return (
    <svg viewBox="0 0 640 260" role="img" aria-labelledby="sch-kredki-akw-t" className="sch--papier">
      <title id="sch-kredki-akw-t">
        Kredka akwarelowa: na sucho daje ziarnistą warstwę jak zwykła kredka. Pędzel z wodą rozpuszcza ją w gładką plamę akwareli.
      </title>
      <defs>
        <filter id="sch-kredki-rozmyj" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={1.2} />
        </filter>
        <clipPath id="sch-kredki-mokra">
          <path d="M330,20 L620,20 L620,210 L300,210 Z" />
        </clipPath>
      </defs>
      <Lata x={40} y={40} w={560} h={150} kolor={FIOLET} nacisk={0.4} id="sch-kredki-sucha" />
      <g clipPath="url(#sch-kredki-mokra)">
        <rect x={40} y={40} width={560} height={150} rx={8} fill={rozcienczaj(FIOLET, 0.3)} filter="url(#sch-kredki-rozmyj)" />
      </g>
      <path d="M318,20 C330,80 300,150 316,214" fill="none" stroke="#8fb6d8" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
      <Tekst x={170} y={228} klasa="sch__tekst--duzy">
        na sucho
      </Tekst>
      <Tekst x={470} y={228} klasa="sch__tekst--duzy">
        pędzel z wodą
      </Tekst>
      <Tekst x={320} y={252}>
        ten sam fiolet, dwa wyglądy
      </Tekst>
    </svg>
  );
}

/** A tricolour viola, built from five petals. */
function Bratek({ cx, cy, etap, id }: { cx: number; cy: number; etap: number; id: string }) {
  const platek = (kat: number, dl: number, szer: number) => {
    const a = (kat * Math.PI) / 180;
    const z = (v: number) => Math.round(v * 10) / 10;
    const ex = z(cx + Math.cos(a) * dl);
    const ey = z(cy + Math.sin(a) * dl);
    const nx = Math.cos(a + Math.PI / 2) * szer;
    const ny = Math.sin(a + Math.PI / 2) * szer;
    return `M${cx},${cy} C${z(cx + nx * 0.4 + Math.cos(a) * dl * 0.3)},${z(cy + ny * 0.4 + Math.sin(a) * dl * 0.3)} ${z(ex + nx)},${z(ey + ny)} ${ex},${ey} C${z(ex - nx)},${z(ey - ny)} ${z(cx - nx * 0.4 + Math.cos(a) * dl * 0.3)},${z(cy - ny * 0.4 + Math.sin(a) * dl * 0.3)} ${cx},${cy}Z`;
  };
  const gorne = [platek(-115, 50, 26), platek(-65, 50, 26)];
  const boczne = [platek(-170, 44, 20), platek(-10, 44, 20)];
  const dolny = platek(90, 50, 30);
  const linie = [-24, -12, 0, 12, 24].map((d) => `M${cx},${cy + 6} L${cx + d * 0.7},${cy + 30}`).join(' ');
  const kolorGorny = etap >= 3 ? warstwyKredek([{ kolor: FIOLET, nacisk: 0.35 }, { kolor: NIEBIESKI, nacisk: 0.3 }, { kolor: FIOLET, nacisk: 0.5 }]) : FIOLET;
  return (
    <g>
      {etap === 1 && (
        <g className="sch__olowkowy">
          {[...gorne, ...boczne, dolny].map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      )}
      {etap >= 2 && (
        <g>
          <defs>
            <FiltrZiarna id={`${id}-z`} pokrycie={etap >= 4 ? 1 : pokrycieKredki(etap === 2 ? 0.3 : 0.6)} />
          </defs>
          <g filter={`url(#${id}-z)`}>
            {gorne.map((d) => (
              <path key={d} d={d} fill={kolorGorny} />
            ))}
            {boczne.map((d) => (
              <path key={d} d={d} fill={etap >= 3 ? '#8a5fc0' : '#a88ad0'} />
            ))}
            <path d={dolny} fill={ZOLTY} />
          </g>
          {etap >= 3 && <path d={linie} stroke="#2a1844" strokeWidth={1.3} strokeLinecap="round" fill="none" />}
          <circle cx={cx} cy={cy + 2} r={4} fill={etap >= 3 ? '#e39a1c' : ZOLTY} />
        </g>
      )}
    </g>
  );
}

function BratekKroki() {
  const opisy = ['ołówek 2H', 'piórko: pierwsze warstwy', 'cienie i ciemne linie', 'polerowanie'];
  return (
    <svg viewBox="0 0 640 260" role="img" aria-labelledby="sch-bratek-t" className="sch--papier">
      <title id="sch-bratek-t">
        Fiołek trójbarwny w czterech krokach: szkic ołówkiem, pierwsze lekkie warstwy fioletu i żółci, cienie i ciemne linie na dolnym płatku, na końcu
        polerowanie, które zamyka ziarno papieru.
      </title>
      {opisy.map((o, i) => (
        <g key={o}>
          <Bratek cx={80 + i * 160} cy={110} etap={i + 1} id={`sch-bratek-${i}`} />
          <Tekst x={80 + i * 160} y={214} klasa="sch__tekst--duzy">
            {String(i + 1)}
          </Tekst>
          <Tekst x={80 + i * 160} y={240}>
            {o}
          </Tekst>
        </g>
      ))}
    </svg>
  );
}

export const schematyKredki: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  'kierunek-kreski': { rysunek: KierunekKreski, podpis: 'Ruch kredki zostaje w rysunku. Kółeczka znikają, kreski zostają widoczne.' },
  polerowanie: { rysunek: Polerowanie, podpis: 'Polerowanie zamyka ziarno papieru. Robisz je na końcu, bo po nim kredka już nie chwyta.' },
  wglobienie: { rysunek: Wglobienie, podpis: 'Białe nerwy i włoski bez gumki: wciśnij je w papier, zanim położysz kolor.' },
  'kredki-akwarelowe': { rysunek: KredkiAkwarelowe, podpis: 'Kredka akwarelowa to kredka i akwarela w jednym.' },
  'bratek-kroki': { rysunek: BratekKroki, podpis: 'Fiołek trójbarwny w czterech krokach. To jest praca tego modułu.' },
};
