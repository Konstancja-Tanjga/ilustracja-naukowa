import type { ReactNode } from 'react';
import { archetyp, DETALE, okazy, zlamanie, type Okaz } from '@/lib/gatunek';
import { blaszka, nerwy } from '@/lib/geometria';
import { Tekst } from './rysunek';
import { Detal } from './SchematyPlansza';

/**
 * Drawings for module B2 (the plate of one species), all of the foxglove
 * (Digitalis purpurea): a tall one-sided raceme of hanging purple bells over
 * a rosette of soft leaves.
 */

export const PURPURA = '#b4508e';
export const PURPURA_CIEN = '#7d2e62';
export const ROZ_WNETRZE = '#f4d9e8';
export const LISC = '#7f9f5c';
export const LISC_KRESKA = '#55703c';
const PAPIER = '#fbf8f0';

const z = (v: number) => Math.round(v * 10) / 10;
const obroc = (x: number, y: number, kat: number, dx: number, dy: number) => {
  const a = (kat * Math.PI) / 180;
  return `${z(x + dx * Math.cos(a) - dy * Math.sin(a))},${z(y + dx * Math.sin(a) + dy * Math.cos(a))}`;
};

/** One foxglove bell hanging from (x, y), `dl` long, its mouth pointing along `kat` degrees (0 = right, 90 = down). */
export function Dzwonek({ x, y, dl, kat, otwarty = true }: { x: number; y: number; dl: number; kat: number; otwarty?: boolean }) {
  const w = dl * (otwarty ? 0.42 : 0.26);
  const p = (dx: number, dy: number) => obroc(x, y, kat, dx * dl, dy * w);
  const d = otwarty
    ? `M${p(0, -0.18)} C${p(0.3, -0.5)} ${p(0.7, -0.62)} ${p(1, -0.62)} C${p(1.06, -0.3)} ${p(1.08, 0.3)} ${p(1.04, 0.7)} C${p(0.7, 0.62)} ${p(0.3, 0.42)} ${p(0, 0.18)}Z`
    : `M${p(0, -0.2)} C${p(0.4, -0.6)} ${p(0.9, -0.5)} ${p(1, 0)} C${p(0.9, 0.5)} ${p(0.4, 0.6)} ${p(0, 0.2)}Z`;
  return (
    <g>
      <path d={d} fill={PURPURA} stroke={PURPURA_CIEN} strokeWidth={0.8} strokeLinejoin="round" />
      {otwarty && (
        <>
          <path d={`M${p(1, -0.62)} C${p(1.06, -0.3)} ${p(1.08, 0.3)} ${p(1.04, 0.7)} C${p(0.9, 0.5)} ${p(0.88, -0.3)} ${p(1, -0.62)}Z`} fill={ROZ_WNETRZE} stroke={PURPURA_CIEN} strokeWidth={0.5} />
          {[
            [0.92, 0.1],
            [0.94, 0.34],
            [0.86, 0.22],
            [0.97, 0.5],
          ].map(([a, b], i) => {
            const [cx, cy] = p(a, b).split(',').map(Number);
            return <circle key={i} cx={cx} cy={cy} r={z(Math.max(0.6, dl * 0.035))} fill={PURPURA_CIEN} />;
          })}
        </>
      )}
    </g>
  );
}

/**
 * A whole foxglove: rosette, stem and raceme. `wys` is the drawn stem height
 * in px; `okaz` carries the traits; `bez` hides parts for step-by-step drawings.
 */
export function Naparstnica({ x, y, wys, okaz, kolor = true }: { x: number; y: number; wys: number; okaz: Okaz; kolor?: boolean }) {
  const a = (okaz.pochylenie * Math.PI) / 180;
  const tip = { x: z(x + Math.sin(a) * wys), y: z(y - Math.cos(a) * wys) };
  const ctrl = { x: z(x + Math.sin(a) * wys * 0.2), y: z(y - wys * 0.55) };
  // a point on the stem's quadratic curve
  const na = (t: number) => ({
    x: z((1 - t) * (1 - t) * x + 2 * (1 - t) * t * ctrl.x + t * t * tip.x),
    y: z((1 - t) * (1 - t) * y + 2 * (1 - t) * t * ctrl.y + t * t * tip.y),
  });
  const s = wys / 300;
  const lisc = kolor ? LISC : 'none';
  const kwiaty = [];
  // a raceme is crowded: draw as many bells as fit without turning into a ladder
  const ile = Math.min(okaz.kwiatow, Math.round(10 + (okaz.kwiatow - 12) * 0.25));
  for (let i = 0; i < ile; i++) {
    const t = 0.42 + (i / ile) * 0.56;
    if (okaz.uszkodzony && i === 3) continue;
    const p = na(t);
    const otwarty = i < ile * 0.72;
    const dl = z((otwarty ? 52 - (i / ile) * 24 : 20 - (i / ile) * 8) * s);
    // flowers turn to one side, alternating slightly left and right of it
    const kat = 74 + (i % 2 ? -14 : 10) + okaz.pochylenie;
    kwiaty.push(
      <g key={i}>
        <path d={`M${p.x},${p.y} L${z(p.x + 4 * s)},${z(p.y + 2 * s)}`} stroke={LISC_KRESKA} strokeWidth={0.8} />
        <Dzwonek x={z(p.x + 4 * s)} y={z(p.y + 2 * s)} dl={dl} kat={kat} otwarty={otwarty} />
      </g>,
    );
  }
  const liscie = Array.from({ length: okaz.lisci }, (_, i) => {
    const strona = i % 2 ? -1 : 1;
    const dl = z((110 - i * 6) * s);
    const kat = strona * (58 - i * 5);
    return (
      <g key={i} transform={`rotate(${kat} ${x} ${y})`}>
        <path d={blaszka(x, y, dl, z(dl * 0.2), 0.45)} fill={lisc} stroke={LISC_KRESKA} strokeWidth={0.7} />
        <path d={nerwy(x, y, dl, z(dl * 0.2), 0.45, 5)} fill="none" stroke={LISC_KRESKA} strokeWidth={0.4} opacity={0.7} />
        {okaz.uszkodzony && i === 1 && <circle cx={x} cy={z(y - dl * 0.62)} r={z(dl * 0.12)} fill={PAPIER} transform={`translate(${z(dl * 0.12)} 0)`} />}
      </g>
    );
  });
  const lodygowe = [0.18, 0.3].map((t, i) => {
    const p = na(t);
    const k = i % 2 ? -1 : 1;
    return (
      <g key={t} transform={`rotate(${k * 50 + okaz.pochylenie} ${p.x} ${p.y})`}>
        <path d={blaszka(p.x, p.y, z(46 * s), z(10 * s), 0.4)} fill={lisc} stroke={LISC_KRESKA} strokeWidth={0.6} />
      </g>
    );
  });
  return (
    <g>
      {liscie}
      <path d={`M${x},${y} Q${ctrl.x},${ctrl.y} ${tip.x},${tip.y}`} fill="none" stroke={LISC_KRESKA} strokeWidth={z(Math.max(1.4, 4 * s))} strokeLinecap="round" />
      {lodygowe}
      {kwiaty}
    </g>
  );
}

const OKAZY = okazy(5);
const ARCHETYP = archetyp(OKAZY);

function PieciOkazow() {
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-piec-okazow-t" className="sch--papier">
      <title id="sch-piec-okazow-t">
        Pięć naparstnic z jednej łąki: różnej wysokości, z różną liczbą kwiatów, przechylone, niektóre z nadgryzionym liściem lub brakującym kwiatem. Po
        prawej archetyp złożony z nich: typowa wysokość i liczba kwiatów, prosta łodyga, bez uszkodzeń.
      </title>
      {OKAZY.map((o, i) => (
        <g key={i}>
          <Naparstnica x={50 + i * 82} y={262} wys={o.wys * 1.5} okaz={o} />
          <Tekst x={50 + i * 82} y={286}>
            {`okaz ${i + 1}`}
          </Tekst>
        </g>
      ))}
      <path d="M452,40 L452,270" className="sch__pomoc" />
      <Tekst x={472} y={150} klasa="sch__tekst--duzy">
        =
      </Tekst>
      <Naparstnica x={560} y={262} wys={ARCHETYP.wys * 1.5} okaz={ARCHETYP} />
      <Tekst x={560} y={286} klasa="sch__tekst--akcent">
        archetyp
      </Tekst>
    </svg>
  );
}

/** A folded stem on a sheet: the zigzag with the plant drawn along it. */
function LamanieLodygi() {
  const H = 210;
  const z3 = zlamanie(H * 2.6, H);
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-lamanie-t" className="sch--papier">
      <title id="sch-lamanie-t">
        Trzy sposoby, by wysoka naparstnica zmieściła się na arkuszu: zmniejszyć ją, złamać łodygę w kształt litery N, albo narysować tylko fragment,
        szczyt kwiatostanu i jeden liść, z dopiskiem wysokości.
      </title>
      <rect x={30} y={40} width={150} height={230} fill="#fffdf7" stroke="#c9c2b2" />
      <Naparstnica x={105} y={258} wys={200} okaz={ARCHETYP} />
      <Tekst x={105} y={290}>
        zmniejszona, skala 1:3
      </Tekst>
      <rect x={240} y={40} width={170} height={230} fill="#fffdf7" stroke="#c9c2b2" />
      <Zlamana x={276} y={258} dl={H * 2.6} wys={H} liscie={4} />
      <Tekst x={325} y={290}>
        {`złamana w ${z3.ksztalt}, w skali 1:1`}
      </Tekst>
      <rect x={470} y={40} width={150} height={230} fill="#fffdf7" stroke="#c9c2b2" />
      {Array.from({ length: 8 }, (_, i) => (
        <Dzwonek key={i} x={530} y={80 + i * 18} dl={30 - i * 2} kat={70 + (i % 2 ? -12 : 10)} otwarty={i < 6} />
      ))}
      <path d="M530,240 L530,66" stroke={LISC_KRESKA} strokeWidth={2.4} />
      <path d="M524,244 L536,236" stroke="#2b2a28" strokeWidth={1} />
      <path d="M524,250 L536,242" stroke="#2b2a28" strokeWidth={1} />
      <Tekst x={590} y={150}>
        ↕ 130 cm
      </Tekst>
      <Tekst x={545} y={290}>
        fragment z wysokością
      </Tekst>
    </svg>
  );
}

/** A foxglove whose stem of `dl` px is folded to fit `wys` px: rosette at (x, y), flowers on the last piece. */
export function Zlamana({ x, y, dl, wys, odstep, liscie = 6 }: { x: number; y: number; dl: number; wys: number; odstep?: number; liscie?: number }) {
  const zl = zlamanie(dl, wys, odstep ?? z(wys * 0.2));
  const pkt = zl.pkt.map((p) => ({ x: z(x + p.x), y: z(y + p.y) }));
  const a = pkt[pkt.length - 2];
  const b = pkt[pkt.length - 1];
  const odc = Math.hypot(b.x - a.x, b.y - a.y);
  const ile = Math.max(5, Math.min(14, Math.round(odc / 18)));
  const k = Math.min(1, wys / 250) * 0.72;
  return (
    <g>
      {Array.from({ length: liscie }, (_, i) => (
        <g key={i} transform={`rotate(${[48, -52, 70, -72, 30, -30][i % 6]} ${pkt[0].x} ${pkt[0].y})`}>
          <path d={blaszka(pkt[0].x, pkt[0].y, z((104 - i * 8) * k), z((22 - i) * k), 0.45)} fill={LISC} stroke={LISC_KRESKA} strokeWidth={0.7} />
          <path d={nerwy(pkt[0].x, pkt[0].y, z((104 - i * 8) * k), z((22 - i) * k), 0.45, 5)} fill="none" stroke={LISC_KRESKA} strokeWidth={0.4} opacity={0.7} />
        </g>
      ))}
      {pkt.slice(1).map((p, i) => (
        <path key={i} d={`M${pkt[i].x},${pkt[i].y} L${p.x},${p.y}`} stroke={LISC_KRESKA} strokeWidth={2.6} strokeLinecap="round" />
      ))}
      {pkt.slice(1, -1).map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={3} fill="none" stroke="#9c978c" />
      ))}
      {pkt.slice(0, -2).flatMap((p, i) =>
        [0.35, 0.7].map((t, j) => {
          const q = pkt[i + 1];
          const lx = z(p.x + (q.x - p.x) * t);
          const ly = z(p.y + (q.y - p.y) * t);
          const kat = Math.round((Math.atan2(q.x - p.x, p.y - q.y) * 180) / Math.PI) + (j ? -55 : 55);
          return <path key={`${i}${j}`} d={blaszka(lx, ly, z(52 * k), z(11 * k), 0.4)} fill={LISC} stroke={LISC_KRESKA} strokeWidth={0.6} transform={`rotate(${kat} ${lx} ${ly})`} />;
        }),
      )}
      {Array.from({ length: ile }, (_, i) => {
        const t = 0.2 + (i / ile) * 0.78;
        const kier = b.y < a.y ? 74 : -74;
        return <Dzwonek key={i} x={z(a.x + (b.x - a.x) * t + 2)} y={z(a.y + (b.y - a.y) * t)} dl={z((40 - (i / ile) * 22) * Math.max(0.5, k))} kat={kier + (i % 2 ? -12 : 10)} otwarty={i < ile * 0.75} />;
      })}
    </g>
  );
}

/** The full foxglove plate: the main specimen folded in N, with six numbered details around it. */
function PlanszaNaparstnicy() {
  const detale: { x: number; y: number; r: number; tresc: ReactNode }[] = [
    { x: 420, y: 70, r: 40, tresc: <Dzwonek x={392} y={62} dl={52} kat={20} /> },
    {
      x: 520,
      y: 70,
      r: 40,
      tresc: (
        <g>
          <path d="M492,56 C512,48 540,50 552,58 L552,86 C540,92 512,92 492,84Z" fill={ROZ_WNETRZE} stroke={PURPURA_CIEN} strokeWidth={0.7} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <path d={`M${500 + i * 4},70 C${512 + i * 6},${66 - (i % 2) * 6} ${520 + i * 6},${64 - (i % 2) * 6} ${526 + i * 6},${62 - (i < 2 ? 0 : 6)}`} fill="none" stroke="#c9a227" strokeWidth={0.8} />
              <ellipse cx={527 + i * 6} cy={61 - (i < 2 ? 0 : 6)} rx={2.4} ry={1.6} fill="#6b4a1c" />
            </g>
          ))}
        </g>
      ),
    },
    {
      x: 420,
      y: 170,
      r: 40,
      tresc: (
        <g>
          <path d="M414,200 C408,186 410,170 416,162 L424,162 C430,170 432,186 426,200Z" fill="#9cc46f" stroke="#5e7d22" strokeWidth={0.7} />
          <path d="M420,162 L420,140 M420,140 L414,134 M420,140 L426,134" stroke="#5e7d22" strokeWidth={1} fill="none" />
        </g>
      ),
    },
    {
      x: 520,
      y: 170,
      r: 40,
      tresc: (
        <g>
          <path d="M520,148 C536,160 538,184 520,198 C502,184 504,160 520,148Z" fill="#b99a6a" stroke="#6b5530" strokeWidth={0.7} />
          <path d="M520,148 L520,198" stroke="#6b5530" strokeWidth={0.5} />
        </g>
      ),
    },
    {
      x: 420,
      y: 262,
      r: 30,
      tresc: (
        <g>
          <rect x={408} y={252} width={24} height={18} rx={3} fill="#8a6a3c" stroke="#4e3a1c" strokeWidth={0.6} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${410 + i * 7},254 L${412 + i * 7},268`} stroke="#4e3a1c" strokeWidth={0.4} />
          ))}
        </g>
      ),
    },
    {
      x: 520,
      y: 262,
      r: 30,
      tresc: (
        <g>
          <path d={blaszka(500, 268, 50, 12, 0.45)} fill="#a9bf8a" stroke={LISC_KRESKA} strokeWidth={0.5} transform="rotate(60 500 268)" />
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d={`M${504 + i * 3.6},${262 - (i % 3)} l2,-4`} stroke={LISC_KRESKA} strokeWidth={0.4} />
          ))}
        </g>
      ),
    },
  ];
  return (
    <svg viewBox="0 0 640 320" role="img" aria-labelledby="sch-plansza-naparstnicy-t" className="sch--papier">
      <title id="sch-plansza-naparstnicy-t">
        Pełna plansza naparstnicy: po lewej okaz główny ze złamaną łodygą i rozetą liści, po prawej sześć ponumerowanych detali w powiększeniu: kwiat z
        boku, kwiat rozcięty z czterema pręcikami, słupek, torebka nasienna, nasiono i liść od spodu z włoskami. Pod spodem nazwa gatunku.
      </title>
      <g className="sch__warstwa">
        <Zlamana x={90} y={290} dl={560} wys={250} />
      </g>
      <g className="sch__warstwa sch__warstwa--2">
        {detale.map((d, i) => (
          <Detal key={i} x={d.x} y={d.y} r={d.r} nr={DETALE[i].nr}>
            {d.tresc}
          </Detal>
        ))}
      </g>
      <g className="sch__warstwa sch__warstwa--3">
        {DETALE.map((d, i) => (
          <Tekst key={d.nr} x={[420, 520][i % 2] + [40, 40, 40, 40, 30, 30][i] - 4} y={[70, 70, 170, 170, 262, 262][i] + [40, 40, 40, 40, 30, 30][i] + 2} kotwica="end" klasa="sch__tekst--kursywa">
            {d.skala === 1 ? '1:1' : `${String(d.skala).replace('.', ',')}:1`}
          </Tekst>
        ))}
      </g>
      <g className="sch__warstwa sch__warstwa--4">
        <text x={470} y={312} textAnchor="middle" className="sch__tekst sch__tekst--kursywa">
          Digitalis purpurea L.
        </text>
      </g>
    </svg>
  );
}

export const schematyGatunek: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  'piec-okazow': { rysunek: PieciOkazow, podpis: 'Żadna naparstnica nie jest typowa. Archetyp składasz z wielu.' },
  'lamanie-lodygi': { rysunek: LamanieLodygi, podpis: 'Za wysoka na arkusz: zmniejsz, złam albo pokaż fragment.' },
  'plansza-naparstnicy': { rysunek: PlanszaNaparstnicy, podpis: 'Pełna plansza: okaz główny, potem detale, potem skale i nazwa.' },
};
