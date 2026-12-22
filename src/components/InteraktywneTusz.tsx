'use client';

import { useMemo, useState } from 'react';
import { kropkiKuli, pokrycie, tonZPokrycia } from '@/lib/tusz';
import { SegmentedControl, Slider } from './ds';
import { Tekst } from './rysunek';
import { ton } from './SchematyGrafit';

const KATY = [-45, 45, 0, 90];

/** Lines clipped to a square: one layer of hatching at `kat` degrees, every `odstep`. */
function warstwa(x: number, y: number, bok: number, kat: number, odstep: number) {
  const r = bok * 1.5;
  const cx = x + bok / 2;
  const cy = y + bok / 2;
  const a = (kat * Math.PI) / 180;
  const c = Math.round(Math.cos(a) * 1000) / 1000;
  const s = Math.round(Math.sin(a) * 1000) / 1000;
  const d: string[] = [];
  for (let k = -r; k <= r; k += odstep) {
    const px = cx - k * s;
    const py = cy + k * c;
    d.push(`M${Math.round(px - r * c)},${Math.round(py - r * s)} L${Math.round(px + r * c)},${Math.round(py + r * s)}`);
  }
  return d.join(' ');
}

/** Layers, spacing and pen size of hatching; the tone it reads as is shown on the 9-step scale. */
export function GestoscKreskowania() {
  const [warstwy, setWarstwy] = useState(2);
  const [odstep, setOdstep] = useState(6);
  const [pioro, setPioro] = useState('0.3');
  const grubosc = pioro === '0.1' ? 0.8 : pioro === '0.3' ? 1.6 : 2.6;
  const t = tonZPokrycia(pokrycie(grubosc, odstep, warstwy));
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 260" role="img" aria-label={`Kreskowanie: ${warstwy} warstwy co ${odstep} jednostek, wygląda jak ton ${t} ze skali.`} className="sch--papier">
        <defs>
          <clipPath id="sch-gestosc">
            <rect x={40} y={30} width={180} height={180} rx={6} />
          </clipPath>
        </defs>
        <g clipPath="url(#sch-gestosc)">
          {KATY.slice(0, warstwy).map((k) => (
            <path key={k} d={warstwa(40, 30, 180, k, odstep)} stroke="currentColor" strokeWidth={grubosc} fill="none" />
          ))}
        </g>
        <rect x={40} y={30} width={180} height={180} rx={6} className="sch__obwodka" />
        <Tekst x={130} y={236}>
          z bliska
        </Tekst>
        <rect x={300} y={70} width={100} height={100} rx={6} fill={ton(t)} />
        <Tekst x={350} y={196}>
          z daleka
        </Tekst>
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i}>
            <rect x={440 + (i % 3) * 56} y={30 + Math.floor(i / 3) * 62} width={48} height={48} rx={4} fill={ton(i + 1)} stroke={i + 1 === t ? '#8a5f12' : '#9c978c'} strokeWidth={i + 1 === t ? 3 : 1} />
            <Tekst x={464 + (i % 3) * 56} y={59 + Math.floor(i / 3) * 62} klasa="sch__tekst--obwodka">
              {i + 1}
            </Tekst>
          </g>
        ))}
        <Tekst x={524} y={236} klasa="sch__tekst--akcent">
          {`wygląda jak ton ${t}`}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Warstwy kresek" min={1} max={4} step={1} value={warstwy} onChange={setWarstwy} />
        <Slider label="Odstęp między kreskami" min={3} max={12} step={1} value={odstep} onChange={setOdstep} formatValue={(v) => (v <= 4 ? 'gęsto' : v >= 9 ? 'rzadko' : 'średnio')} />
        <SegmentedControl
          legend="Cienkopis"
          options={[
            { value: '0.1', label: '0,1' },
            { value: '0.3', label: '0,3' },
            { value: '0.5', label: '0,5' },
          ]}
          value={pioro}
          onChange={setPioro}
          size="sm"
        />
      </div>
    </div>
  );
}

/** A stippled sphere: more dots, more tone; the dots gather where the sphere turns from the light. */
export function Puentylizm() {
  const [proby, setProby] = useState(4000);
  const kropki = useMemo(() => kropkiKuli(proby), [proby]);
  const cx = 230;
  const cy = 150;
  const r = 110;
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 300" role="img" aria-label={`Kula z ${kropki.length} kropek, gęstszych po stronie cienia.`} className="sch--papier">
        {kropki.map(([x, y], i) => (
          <circle key={i} cx={Math.round((cx + x * r) * 10) / 10} cy={Math.round((cy + y * r) * 10) / 10} r={1.1} fill="currentColor" />
        ))}
        <circle cx={cx} cy={cy} r={r} className="sch__obrys-kropki" />
        <ellipse cx={cx + 70} cy={cy + r + 8} rx={110} ry={12} className="sch__cien-kropki" />
        <Tekst x={470} y={130} klasa="sch__tekst--duzy">
          {kropki.length.toLocaleString('pl-PL')}
        </Tekst>
        <Tekst x={470} y={156}>
          kropek
        </Tekst>
        <Tekst x={470} y={190} klasa="sch__tekst--akcent">
          {kropki.length < 1500 ? 'szkic tonu' : kropki.length < 4000 ? 'półtony' : 'pełny walor'}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Ile kropek" min={500} max={12000} step={500} value={proby} onChange={setProby} hideValue />
      </div>
    </div>
  );
}
