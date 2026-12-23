'use client';

import { useState } from 'react';
import { farba, hsl, KOLO, mieszaj, PALETA, rozcienczaj, walor } from '@/lib/kolor';
import { SegmentedControl, Slider, Switch } from './ds';
import { Tekst } from './rysunek';
import { ton } from './SchematyGrafit';

type Harmonia = 'dopelniajace' | 'analogiczne' | 'triada';
const PRZESUNIECIA: Record<Harmonia, number[]> = { dopelniajace: [6], analogiczne: [-1, 1], triada: [4, 8] };

/** A 12-hue painter's wheel: pick a hue, see its complement, neighbours or triad. */
export function KoloBarw() {
  const [wybrany, setWybrany] = useState(8);
  const [harmonia, setHarmonia] = useState<Harmonia>('dopelniajace');
  const cx = 220;
  const cy = 170;
  const r = 130;
  const para = PRZESUNIECIA[harmonia].map((p) => (wybrany + p + 12) % 12);
  const wycinek = (i: number) => {
    const a0 = ((i * 30 - 105) * Math.PI) / 180;
    const a1 = (((i + 1) * 30 - 105) * Math.PI) / 180;
    const z = (v: number) => Math.round(v * 10) / 10;
    const ri = 62;
    return `M${z(cx + ri * Math.cos(a0))},${z(cy + ri * Math.sin(a0))} L${z(cx + r * Math.cos(a0))},${z(cy + r * Math.sin(a0))} A${r},${r} 0 0 1 ${z(cx + r * Math.cos(a1))},${z(cy + r * Math.sin(a1))} L${z(cx + ri * Math.cos(a1))},${z(cy + ri * Math.sin(a1))} A${ri},${ri} 0 0 0 ${z(cx + ri * Math.cos(a0))},${z(cy + ri * Math.sin(a0))}Z`;
  };
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 340" role="img" aria-label={`Koło barw: wybrany ${KOLO[wybrany].nazwa}, a z nim ${para.map((p) => KOLO[p].nazwa).join(' i ')}.`} className="sch--papier">
        {KOLO.map((k, i) => (
          <path
            key={k.nazwa}
            d={wycinek(i)}
            fill={k.hex}
            className={i === wybrany || para.includes(i) ? 'sch__wycinek sch__wycinek--wybrany' : 'sch__wycinek'}
            onClick={() => setWybrany(i)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setWybrany(i))}
            tabIndex={0}
            role="button"
            aria-label={k.nazwa}
          />
        ))}
        <Tekst x={cx} y={cy + 5}>
          kliknij barwę
        </Tekst>
        {[wybrany, ...para].map((i, j) => (
          <g key={`${i}-${j}`}>
            <rect x={420} y={60 + j * 84} width={60} height={60} rx={10} fill={KOLO[i].hex} />
            <Tekst x={494} y={96 + j * 84} kotwica="start">
              {KOLO[i].nazwa}
            </Tekst>
          </g>
        ))}
      </svg>
      <div className="interaktywny__sterowanie">
        <SegmentedControl
          legend="Harmonia"
          options={[
            { value: 'dopelniajace', label: 'Dopełniające' },
            { value: 'analogiczne', label: 'Analogiczne' },
            { value: 'triada', label: 'Triada' },
          ]}
          value={harmonia}
          onChange={(v) => setHarmonia(v as Harmonia)}
          size="sm"
        />
      </div>
    </div>
  );
}

/** Two paints from the palette, their proportion and water: the mix appears as it would on paper. */
export function Mieszalnik() {
  const [a, setA] = useState('cytrynowa');
  const [b, setB] = useState('ftalowy');
  const [udzial, setUdzial] = useState(50);
  const [woda, setWoda] = useState(0);
  const mieszanina = rozcienczaj(mieszaj([[farba(a).hex, 100 - udzial], [farba(b).hex, udzial]]), woda / 100);
  const wybor = (aktywna: string, ustaw: (id: string) => void, inna: string, y: number) => (
    <g>
      {PALETA.map((f, i) => (
        <g
          key={f.id}
          onClick={() => f.id !== inna && ustaw(f.id)}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && f.id !== inna && (e.preventDefault(), ustaw(f.id))}
          tabIndex={f.id === inna ? -1 : 0}
          role="button" aria-label={f.nazwa} aria-pressed={aktywna === f.id} className={f.id === inna ? 'sch__wybor sch__wybor--zajety' : 'sch__wybor'}>
          <rect x={24 + i * 52} y={y} width={44} height={44} rx={8} fill={f.hex} stroke={aktywna === f.id ? '#2b2a28' : 'none'} strokeWidth={3} />
        </g>
      ))}
    </g>
  );
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 260" role="img" aria-label={`Mieszanina: ${farba(a).nazwa} i ${farba(b).nazwa}, ${udzial}% drugiej farby, ${woda}% wody.`} className="sch--papier">
        <Tekst x={24} y={22} kotwica="start">
          {`pierwsza: ${farba(a).nazwa}`}
        </Tekst>
        {wybor(a, setA, b, 32)}
        <Tekst x={24} y={112} kotwica="start">
          {`druga: ${farba(b).nazwa}`}
        </Tekst>
        {wybor(b, setB, a, 122)}
        <path d="M352,40 C420,10 600,20 610,110 C620,200 520,240 430,230 C350,222 330,150 340,100 C344,70 346,52 352,40 Z" fill={mieszanina} className="sch__plama" />
        <Tekst x={480} y={252}>
          {`walor: ton ${walor(mieszanina)}`}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Ile drugiej farby" min={0} max={100} step={5} value={udzial} onChange={setUdzial} formatValue={(v) => `${v}%`} />
        <Slider label="Woda" min={0} max={90} step={5} value={woda} onChange={setWoda} formatValue={(v) => (v === 0 ? 'bez wody' : `${v}%`)} />
      </div>
    </div>
  );
}

/** Hue, saturation and lightness of one colour, with a switch that shows only its value. */
export function WalorKoloru() {
  const [barwa, setBarwa] = useState(225);
  const [nasyc, setNasyc] = useState(65);
  const [jasn, setJasn] = useState(45);
  const [szaro, setSzaro] = useState(false);
  const kolor = hsl(barwa, nasyc / 100, jasn / 100);
  const t = walor(kolor);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 260" role="img" aria-label={`Kolor o walorze ${t} na skali dziewięciu tonów.`} className="sch--papier">
        {/* a cornflower head: nine narrow florets */}
        {Array.from({ length: 9 }, (_, i) => (
          <ellipse key={i} cx={170} cy={78} rx={20} ry={62} transform={`rotate(${i * 40} 170 130)`} fill={szaro ? ton(t) : kolor} className="sch__platek" />
        ))}
        <circle cx={170} cy={130} r={22} fill={szaro ? ton(Math.min(9, t + 2)) : hsl(barwa, nasyc / 100, Math.max(0.1, jasn / 100 - 0.22))} />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i}>
            <rect x={360 + (i % 3) * 64} y={30 + Math.floor(i / 3) * 64} width={56} height={56} rx={6} fill={ton(i + 1)} stroke={i + 1 === t ? '#8a5f12' : '#9c978c'} strokeWidth={i + 1 === t ? 3 : 1} />
            <Tekst x={388 + (i % 3) * 64} y={62 + Math.floor(i / 3) * 64} klasa="sch__tekst--obwodka">
              {i + 1}
            </Tekst>
          </g>
        ))}
        <Tekst x={452} y={248} klasa="sch__tekst--akcent">
          {`ten kolor to ton ${t}`}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Barwa" min={0} max={359} step={1} value={barwa} onChange={setBarwa} hideValue />
        <Slider label="Nasycenie" min={0} max={100} step={1} value={nasyc} onChange={setNasyc} formatValue={(v) => `${v}%`} />
        <Slider label="Jasność" min={10} max={90} step={1} value={jasn} onChange={setJasn} formatValue={(v) => `${v}%`} />
        <Switch label="Pokaż sam walor" checked={szaro} onChange={setSzaro} />
      </div>
    </div>
  );
}
