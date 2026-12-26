'use client';

import { useState } from 'react';
import { archetyp, okazy, skalaDoPola, zlamanie } from '@/lib/gatunek';
import { SegmentedControl, Slider } from './ds';
import { Tekst } from './rysunek';
import { Naparstnica, Zlamana } from './SchematyGatunek';

const LAKA = okazy(9, 11);

/** Add specimens one by one and watch the archetype settle. */
export function Archetyp() {
  const [ile, setIle] = useState(3);
  const wybrane = LAKA.slice(0, ile);
  const a = archetyp(wybrane);
  const krok = Math.min(46, 380 / ile);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 300" role="img" aria-label={`Archetyp z ${ile} okazów: wysokość ${a.wys} cm, ${a.kwiatow} kwiatów, ${a.lisci} liści w rozecie.`} className="sch--papier">
        {wybrane.map((o, i) => (
          <Naparstnica key={i} x={Math.round(30 + krok * i + krok / 2)} y={268} wys={Math.round(o.wys * 1.2)} okaz={o} />
        ))}
        <path d="M430,40 L430,280" className="sch__pomoc" />
        <Naparstnica x={530} y={268} wys={Math.round(a.wys * 1.2)} okaz={a} />
        <Tekst x={530} y={292} klasa="sch__tekst--akcent">
          {`archetyp: ${a.wys} cm, ${a.kwiatow} kwiatów`}
        </Tekst>
        <Tekst x={220} y={292}>
          {ile === 1 ? 'jeden okaz to jeszcze nie gatunek' : `${ile} okazów z jednej łąki`}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Okazy" min={1} max={9} step={1} value={ile} onChange={setIle} />
      </div>
    </div>
  );
}

type Sposob = 'zmniejsz' | 'zlam';

/** A plant of any height on a 45 cm field: scale it down or fold it. */
export function NaArkusz() {
  const [wys, setWys] = useState(130);
  const [sposob, setSposob] = useState<Sposob>('zlam');
  const POLE = 45;
  const px = 5; // px per cm on the sheet
  const skala = skalaDoPola(wys, POLE);
  const zl = zlamanie(wys, POLE);
  const typowa = archetyp(LAKA);
  const opis =
    sposob === 'zmniejsz'
      ? skala === 1
        ? 'mieści się w skali 1:1'
        : `skala ${skala === 2 / 3 ? '2:3' : skala === 1 / 3 ? '1:3' : `1:${Math.round((1 / skala) * 10) / 10}`.replace('.', ',')}`
      : zl.czesci === 1
        ? 'nie trzeba łamać'
        : `złamana w ${zl.ksztalt}`;
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 300" role="img" aria-label={`Roślina ${wys} cm na polu 45 cm: ${opis}.`} className="sch--papier">
        <rect x={190} y={30} width={260} height={POLE * px + 20} fill="#fffdf7" stroke="#c9c2b2" />
        <path d={`M184,40 L184,${40 + POLE * px}`} stroke="#9c978c" />
        <Tekst x={176} y={150} kotwica="end">
          45 cm
        </Tekst>
        {sposob === 'zmniejsz' ? (
          <Naparstnica x={320} y={40 + POLE * px} wys={Math.round(wys * skala * px)} okaz={{ ...typowa, wys }} />
        ) : (
          <Zlamana x={zl.czesci === 1 ? 320 : 320 - Math.round(((zl.czesci - 1) * POLE * px * 0.2) / 2)} y={40 + POLE * px} dl={wys * px} wys={POLE * px} />
        )}
        <Tekst x={470} y={60} kotwica="start" klasa="sch__tekst--duzy">
          {`${wys} cm`}
        </Tekst>
        <Tekst x={470} y={86} kotwica="start">
          {opis}
        </Tekst>
        {sposob === 'zlam' && zl.czesci > 1 && (
          <>
            <Tekst x={470} y={108} kotwica="start">
              {`${zl.czesci} odcinki po ${Math.round(zl.odcinek)} cm`}
            </Tekst>
            <Tekst x={470} y={130} kotwica="start">
              kwiaty w skali 1:1
            </Tekst>
          </>
        )}
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Wysokość rośliny" min={30} max={180} step={5} value={wys} onChange={setWys} formatValue={(v) => `${v} cm`} />
        <SegmentedControl
          legend="Sposób"
          options={[
            { value: 'zmniejsz', label: 'Zmniejsz' },
            { value: 'zlam', label: 'Złam łodygę' },
          ]}
          value={sposob}
          onChange={(v) => setSposob(v as Sposob)}
          size="sm"
        />
      </div>
    </div>
  );
}
