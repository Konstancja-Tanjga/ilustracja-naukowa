'use client';

import { useMemo, useState } from 'react';
import { RZEDY, tonKopuly } from '@/lib/owady';
import { SegmentedControl, Slider, Switch } from './ds';
import { Tekst } from './rysunek';
import { Kropki, Motyl, Owad, type CzescOwada } from './SchematyOwady';

type Rodzaj = keyof typeof RZEDY;

/** Beetle, bee or ant: the same plan. Light one part, or draw just one half and mirror it. */
export function BudowaOwada() {
  const [rodzaj, setRodzaj] = useState<Rodzaj>('chrzaszcz');
  const [czesc, setCzesc] = useState<CzescOwada | 'wszystko'>('wszystko');
  const [polowa, setPolowa] = useState(false);
  const r = RZEDY[rodzaj];
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 300" role="img" aria-label={`${r.nazwa} z góry${polowa ? ', narysowana jedna połowa' : ''}.`} className="sch--papier">
        <Owad r={r} x={250} y={88} L={rodzaj === 'mrowka' ? 160 : 180} polowa={polowa} wyroznij={czesc === 'wszystko' ? undefined : czesc} />
        <Tekst x={510} y={80} klasa="sch__tekst--duzy">
          {r.nazwa}
        </Tekst>
        <Tekst x={510} y={106}>
          {polowa ? 'rysujesz lewą połowę,' : 'głowa, tułów, odwłok'}
        </Tekst>
        <Tekst x={510} y={126}>
          {polowa ? 'prawą odbijasz kalką' : '6 odnóży z tułowia'}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <SegmentedControl
          legend="Owad"
          options={[
            { value: 'chrzaszcz', label: 'Chrząszcz' },
            { value: 'pszczola', label: 'Pszczoła' },
            { value: 'mrowka', label: 'Mrówka' },
          ]}
          value={rodzaj}
          onChange={(v) => setRodzaj(v as Rodzaj)}
          size="sm"
        />
        <Switch label="Jedna połowa" checked={polowa} onChange={setPolowa} />
        <div style={{ gridColumn: '1 / -1' }}>
          <SegmentedControl
            legend="Część"
            options={[
              { value: 'wszystko', label: 'Całość' },
              { value: 'glowa', label: 'Głowa' },
              { value: 'tulow', label: 'Tułów' },
              { value: 'odwlok', label: 'Odwłok' },
              { value: 'nogi', label: 'Odnóża' },
            ]}
            value={czesc}
            onChange={(v) => setCzesc(v as CzescOwada | 'wszystko')}
            size="sm"
          />
        </div>
      </div>
    </div>
  );
}

/** Set a butterfly: turn the forewings until their hind margins form one line across the body. */
export function UlozenieMotyla() {
  const [kat, setKat] = useState(55);
  const ok = Math.abs(kat - 90) <= 3;
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 300" role="img" aria-label={`Motyl, tylne brzegi przednich skrzydeł pod kątem ${kat} stopni do ciała${ok ? ', ułożony prawidłowo' : ''}.`} className="sch--papier">
        <path d="M60,120 L480,120" className="sch__pomoc" />
        <path d="M270,20 L270,290" className="sch__pomoc" />
        <Motyl x={270} y={120} dl={150} kat={kat} />
        <Tekst x={570} y={100} klasa="sch__tekst--duzy">
          {`${kat}°`}
        </Tekst>
        <Tekst x={570} y={126} klasa={ok ? 'sch__tekst--akcent' : ''}>
          {ok ? 'ułożony' : kat < 90 ? 'podnieś skrzydła' : 'za wysoko'}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Przednie skrzydła" min={30} max={120} step={1} value={kat} onChange={setKat} formatValue={(v) => `${v}°`} />
      </div>
    </div>
  );
}

/** Stipple a domed shell: move the light, change the spacing of the dots. */
export function Kropkowanie() {
  const [swiatlo, setSwiatlo] = useState(135);
  const [odstep, setOdstep] = useState(3);
  const ton = useMemo(() => tonKopuly(swiatlo), [swiatlo]);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 300" role="img" aria-label={`Pokrywa chrząszcza w kropkach, światło z ${swiatlo} stopni, odstęp ${odstep}.`} className="sch--papier">
        <ellipse cx={250} cy={150} rx={110} ry={130} fill="#fffdf7" stroke="#24211d" />
        <Kropki cx={250} cy={150} rx={108} ry={128} ton={ton} proby={30000} odstep={odstep} r={Math.max(0.7, odstep * 0.32)} />
        <circle cx={Math.round(250 + Math.cos((swiatlo * Math.PI) / 180) * 150)} cy={Math.round(150 - Math.sin((swiatlo * Math.PI) / 180) * 130)} r={10} fill="#f3c74a" stroke="#b3861a" />
        <Tekst x={520} y={110} klasa="sch__tekst--duzy">
          {odstep < 2.5 ? 'gęsto' : odstep > 4.5 ? 'rzadko' : 'w sam raz'}
        </Tekst>
        <Tekst x={520} y={136}>
          {odstep < 2.5 ? 'dużo pracy, gładki ton' : odstep > 4.5 ? 'szybko, ale ziarniście' : 'ton i kształt czytelne'}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Światło" min={0} max={360} step={5} value={swiatlo} onChange={setSwiatlo} formatValue={(v) => `${v}°`} />
        <Slider label="Odstęp kropek" min={1.8} max={6} step={0.2} value={odstep} onChange={setOdstep} formatValue={(v) => v.toFixed(1).replace('.', ',')} />
      </div>
    </div>
  );
}
