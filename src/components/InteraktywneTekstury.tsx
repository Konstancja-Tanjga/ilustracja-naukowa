'use client';

import { useState } from 'react';
import { nerwyRzedu, wloski } from '@/lib/tekstury';
import { blaszka } from '@/lib/geometria';
import { SegmentedControl, Slider, Switch } from './ds';
import { Tekst } from './rysunek';
import { BIEL, Kropla, LISC, LISC_CIEN } from './SchematyTekstury';

/** A drop on a leaf: move the light and watch the highlight, the crescent and the shadow swap sides. */
export function KroplaSwiatlo() {
  const [kat, setKat] = useState(-135);
  const [podpisy, setPodpisy] = useState(true);
  const cx = 300;
  const cy = 130;
  const r = 56;
  const a = (kat * Math.PI) / 180;
  const zr = { x: Math.round(cx + Math.cos(a) * 150), y: Math.round(cy + Math.sin(a) * 110) };
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 270" role="img" aria-label="Kropla wody na liściu z blaskiem od strony światła, jasnym sierpem i cieniem po stronie przeciwnej." className="sch--papier">
        <rect x={110} y={20} width={380} height={230} rx={16} fill={LISC} />
        <Kropla cx={cx} cy={cy} r={r} kat={kat} id="sch-kropla-swiatlo" />
        <circle cx={zr.x} cy={zr.y} r={12} fill="#f2c94c" stroke="#c98f1c" />
        <path d={`M${zr.x},${zr.y} L${Math.round(cx + Math.cos(a) * (r + 18))},${Math.round(cy + Math.sin(a) * (r + 18))}`} className="sch__pomoc" />
        {podpisy && (
          <g>
            <Tekst x={520} y={70} kotwica="start" klasa="sch__tekst--akcent">
              blask
            </Tekst>
            <Tekst x={520} y={96} kotwica="start">
              od strony światła
            </Tekst>
            <Tekst x={520} y={140} kotwica="start" klasa="sch__tekst--akcent">
              jasny sierp
            </Tekst>
            <Tekst x={520} y={166} kotwica="start">
              po stronie cienia
            </Tekst>
            <Tekst x={520} y={210} kotwica="start" klasa="sch__tekst--akcent">
              cień
            </Tekst>
            <Tekst x={520} y={236} kotwica="start">
              na liściu, od światła
            </Tekst>
          </g>
        )}
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Skąd pada światło" min={-180} max={0} step={1} value={kat} onChange={setKat} formatValue={(v) => (v < -120 ? 'z lewej' : v > -60 ? 'z prawej' : 'z góry')} />
        <Switch label="Podpisy" checked={podpisy} onChange={setPodpisy} />
      </div>
    </div>
  );
}

/** A leaf's veins in three orders, from the midrib to the fine net. */
export function NerwyLiscia() {
  const [rzad, setRzad] = useState<1 | 2 | 3>(2);
  const n = nerwyRzedu(320, 250, 220, 86, rzad);
  const opis = { 1: 'nerw główny: najgrubszy, od ogonka do wierzchołka', 2: 'nerwy boczne: cieńsze, dochodzą prawie do brzegu', 3: 'siatka: najcieńsze, łączą boczne' }[rzad];
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 280" role="img" aria-label={`Liść z nerwami do rzędu ${rzad}: ${opis}.`} className="sch--papier">
        <path d={blaszka(320, 250, 220, 86, 0.48)} fill="#9cc46f" stroke={LISC_CIEN} strokeWidth={1} />
        <path d="M320,250 L320,272" stroke={LISC_CIEN} strokeWidth={3} strokeLinecap="round" />
        <g fill="none" stroke={LISC_CIEN} strokeLinecap="round">
          <path d={n.glowny} strokeWidth={3} />
          {rzad >= 2 && <path d={n.boczne} strokeWidth={1.5} />}
          {rzad >= 3 && <path d={n.drobne} strokeWidth={0.7} />}
        </g>
        <Tekst x={320} y={20} klasa="sch__tekst--akcent">
          {opis}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <SegmentedControl
          legend="Rzędy nerwów"
          options={[
            { value: '1', label: 'Główny' },
            { value: '2', label: 'Boczne' },
            { value: '3', label: 'Siatka' },
          ]}
          value={String(rzad)}
          onChange={(v) => setRzad(Number(v) as 1 | 2 | 3)}
          size="sm"
        />
      </div>
    </div>
  );
}

/** Hairs along a stem: density and length, and the same hairs against the light. */
export function Wloski() {
  const [gestosc, setGestosc] = useState(14);
  const [podSwiatlo, setPodSwiatlo] = useState(false);
  const lewa: [number, number][] = [
    [260, 250],
    [270, 140],
    [290, 30],
  ];
  const prawa: [number, number][] = [
    [320, 30],
    [300, 140],
    [292, 250],
  ];
  const h = [...wloski(lewa, gestosc, 16, 40, 2), ...wloski(prawa, gestosc, 16, 40, 5)];
  const tlo = podSwiatlo ? '#3d4a36' : BIEL;
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 280" role="img" aria-label={`Łodyga z ${h.length} włoskami${podSwiatlo ? ', pod światło' : ''}.`} className="sch--papier">
        <rect x={140} y={14} width={320} height={252} rx={12} fill={tlo} />
        <path d="M260,250 L270,140 L290,30 L320,30 L300,140 L292,250Z" fill={podSwiatlo ? '#6f8a4e' : LISC} />
        <path d={h.map((w) => `M${w.x0},${w.y0} L${w.x1},${w.y1}`).join(' ')} stroke={podSwiatlo ? '#f4f0dc' : LISC_CIEN} strokeWidth={podSwiatlo ? 1.1 : 0.9} strokeLinecap="round" />
        <Tekst x={480} y={110} kotwica="start" klasa="sch__tekst--akcent">
          {podSwiatlo ? 'pod światło:' : 'na jasnym tle:'}
        </Tekst>
        <Tekst x={480} y={136} kotwica="start">
          {podSwiatlo ? 'włoski świecą jasno' : 'włoski ciemne, cienkie'}
        </Tekst>
        <Tekst x={480} y={162} kotwica="start">
          {podSwiatlo ? 'zostaw je z papieru' : 'rysuj od nasady'}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Gęstość włosków" min={4} max={30} step={1} value={gestosc} onChange={setGestosc} hideValue />
        <Switch label="Pod światło" checked={podSwiatlo} onChange={setPodSwiatlo} />
      </div>
    </div>
  );
}
