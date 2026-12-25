'use client';

import { useState } from 'react';
import { NACISKI, pokrycieKredki, warstwyKredek, zostajePapieru, type Papier } from '@/lib/kredki';
import { walor } from '@/lib/kolor';
import { SegmentedControl, Slider, Switch } from './ds';
import { Tekst } from './rysunek';
import { FIOLET, FiltrZiarna, KREM, NIEBIESKI } from './SchematyKredki';

/** One pencil on smooth or rough paper: pressure decides how much of the tooth it fills. */
export function NaciskKredki() {
  const [nacisk, setNacisk] = useState(35);
  const [papier, setPapier] = useState<Papier>('gladki');
  const pokrycie = pokrycieKredki(nacisk / 100, papier);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 250" role="img" aria-label={`Kredka pokrywa ${Math.round(pokrycie * 100)}% papieru.`} className="sch--papier">
        <defs>
          <FiltrZiarna id="sch-nacisk-z" pokrycie={pokrycie} papier={papier} />
          {NACISKI.map((n, i) => (
            <FiltrZiarna key={n.nazwa} id={`sch-nacisk-wzor-${i}`} pokrycie={pokrycieKredki(n.nacisk, papier)} papier={papier} ziarno={i + 2} />
          ))}
        </defs>
        <rect x={30} y={24} width={300} height={190} rx={10} fill={FIOLET} filter="url(#sch-nacisk-z)" />
        {NACISKI.map((n, i) => (
          <g key={n.nazwa}>
            <rect x={370} y={24 + i * 50} width={120} height={38} rx={6} fill={FIOLET} filter={`url(#sch-nacisk-wzor-${i})`} />
            <Tekst x={504} y={48 + i * 50} kotwica="start">
              {n.nazwa}
            </Tekst>
          </g>
        ))}
        <Tekst x={180} y={240} klasa="sch__tekst--akcent">
          {`kredka pokrywa ${Math.round(pokrycie * 100)}% papieru`}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Nacisk" min={0} max={100} step={1} value={nacisk} onChange={setNacisk} formatValue={(v) => (v < 20 ? 'piórko' : v < 50 ? 'lekki' : v < 80 ? 'średni' : 'mocny')} />
        <SegmentedControl
          legend="Papier"
          options={[
            { value: 'gladki', label: 'Gładki' },
            { value: 'ziarnisty', label: 'Ziarnisty' },
          ]}
          value={papier}
          onChange={(v) => setPapier(v as Papier)}
          size="sm"
        />
      </div>
    </div>
  );
}

const KOLEJNE = [
  { kolor: FIOLET, nacisk: 0.3, nazwa: 'fiolet, lekko' },
  { kolor: NIEBIESKI, nacisk: 0.25, nazwa: 'błękit w cieniu' },
  { kolor: FIOLET, nacisk: 0.45, nazwa: 'fiolet, mocniej' },
  { kolor: '#2a1844', nacisk: 0.3, nazwa: 'ciemny fiolet, akcenty' },
];

/** Layers of a viola petal laid one by one, with burnishing at the end. */
export function WarstwyKredek() {
  const [ile, setIle] = useState(2);
  const [poler, setPoler] = useState(false);
  const warstwy = [...KOLEJNE.slice(0, ile), ...(poler ? [{ kolor: KREM, nacisk: 1, nazwa: 'polerowanie' }] : [])];
  const reszta = zostajePapieru(warstwy, 'gladki', poler);
  const kolor = warstwyKredek(warstwy, 'gladki', poler);
  const platek = 'M210,226 C150,214 84,170 78,110 C72,52 130,22 200,26 C270,22 336,48 336,108 C334,168 270,214 210,226Z';
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 250" role="img" aria-label={`${ile} warstwy kredki${poler ? ' i polerowanie' : ''}. Papieru prześwituje ${Math.round(reszta * 100)}%.`} className="sch--papier">
        <defs>
          {warstwy.map((w, i) => (
            <FiltrZiarna key={i} id={`sch-warstwy-${i}`} pokrycie={poler && i === warstwy.length - 1 ? 1 : pokrycieKredki(w.nacisk)} ziarno={i * 3 + 1} />
          ))}
          <clipPath id="sch-warstwy-platek">
            <path d={platek} />
          </clipPath>
        </defs>
        <g clipPath="url(#sch-warstwy-platek)" className="sch__akw">
          {poler ? (
            <rect x={60} y={20} width={300} height={210} fill={kolor} />
          ) : (
            warstwy.map((w, i) => <rect key={i} x={60} y={20} width={300} height={210} fill={w.kolor} filter={`url(#sch-warstwy-${i})`} opacity={0.85} />)
          )}
        </g>
        <path d={platek} fill="none" stroke="#9c978c" strokeWidth={1} />
        {warstwy.map((w, i) => (
          <g key={i}>
            <rect x={400} y={30 + i * 34} width={22} height={22} rx={4} fill={w.kolor} stroke="#9c978c" />
            <Tekst x={432} y={46 + i * 34} kotwica="start">
              {`${i + 1}. ${w.nazwa}`}
            </Tekst>
          </g>
        ))}
        <Tekst x={400} y={236} kotwica="start" klasa="sch__tekst--akcent">
          {`ton ${walor(kolor)}, papieru prześwituje ${Math.round(reszta * 100)}%`}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Warstwy" min={1} max={4} step={1} value={ile} onChange={setIle} />
        <Switch label="Polerowanie" checked={poler} onChange={setPoler} />
      </div>
    </div>
  );
}
