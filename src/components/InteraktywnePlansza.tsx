'use client';

import { useMemo, useState } from 'react';
import { druk, FORMATY, marginesy, pikseli, piksele, podzialka, trojpodzial, zapisSkali } from '@/lib/plansza';
import { SegmentedControl, Slider, Switch } from './ds';
import { Tekst } from './rysunek';
import { Detal, Koszyczek, Rumianek } from './SchematyPlansza';

const z = (v: number) => Math.round(v * 10) / 10;

type Uklad = 'srodek' | 'trojpodzial' | 'seria';

/** One A4 plate in three layouts, with margins and thirds on demand. */
export function UkladPlanszy() {
  const [uklad, setUklad] = useState<Uklad>('trojpodzial');
  const [siatka, setSiatka] = useState(true);
  const sk = 0.84;
  const W = FORMATY.A4.szer * sk;
  const H = FORMATY.A4.wys * sk;
  const ox = 60;
  const oy = 10;
  const m = marginesy('A4');
  const p = { x: ox + m.pole.x * sk, y: oy + m.pole.y * sk, szer: m.pole.szer * sk, wys: m.pole.wys * sk };
  const t = trojpodzial(p.x, p.y, p.szer, p.wys);
  const roslinaX = uklad === 'srodek' ? p.x + p.szer / 2 : t.pion[0];
  const detale =
    uklad === 'srodek'
      ? []
      : uklad === 'trojpodzial'
        ? [
            { x: t.pion[1] + 10, y: t.poziom[0], nr: '1' },
            { x: t.pion[1] + 10, y: t.poziom[1], nr: '2' },
          ]
        : [
            { x: p.x + p.szer * 0.2, y: p.y + p.wys * 0.9, nr: '1' },
            { x: p.x + p.szer * 0.5, y: p.y + p.wys * 0.9, nr: '2' },
            { x: p.x + p.szer * 0.8, y: p.y + p.wys * 0.9, nr: '3' },
          ];
  const opis = {
    srodek: 'sama roślina na środku: czytelna, ale pusta',
    trojpodzial: 'roślina na linii trójpodziału, szczegóły po prawej',
    seria: 'roślina na środku, szczegóły w rzędzie na dole',
  }[uklad];
  const podstawa = uklad === 'seria' ? p.y + p.wys * 0.76 : p.y + p.wys * 0.96;
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 270" role="img" aria-label={`Plansza A4: ${opis}.`} className="sch--papier">
        <rect x={ox} y={oy} width={z(W)} height={z(H)} fill="#ffffff" stroke="#c9c2b2" />
        {siatka && (
          <g>
            <rect x={z(p.x)} y={z(p.y)} width={z(p.szer)} height={z(p.wys)} fill="none" className="sch__pomoc" />
            <path d={`M${z(t.pion[0])},${z(p.y)} V${z(p.y + p.wys)} M${z(t.pion[1])},${z(p.y)} V${z(p.y + p.wys)} M${z(p.x)},${z(t.poziom[0])} H${z(p.x + p.szer)} M${z(p.x)},${z(t.poziom[1])} H${z(p.x + p.szer)}`} className="sch__pomoc" opacity={0.6} />
          </g>
        )}
        <Rumianek x={z(roslinaX)} y={z(podstawa)} wys={z(uklad === 'seria' ? p.wys * 0.62 : p.wys * 0.78)} />
        {detale.map((d) => (
          <Detal key={d.nr} x={z(d.x)} y={z(d.y)} r={15} nr={d.nr}>
            <Koszyczek x={z(d.x)} y={z(d.y)} r={10} />
          </Detal>
        ))}
        <text x={z(ox + W / 2)} y={z(oy + H - m.dol * sk * 0.45)} textAnchor="middle" className="sch__tekst sch__tekst--kursywa" style={{ fontSize: 8 }}>
          Matricaria chamomilla L.
        </text>
        <Tekst x={300} y={60} kotwica="start" klasa="sch__tekst--duzy">
          {{ srodek: 'środek', trojpodzial: 'trójpodział', seria: 'seria' }[uklad]}
        </Tekst>
        <Tekst x={300} y={88} kotwica="start">
          {opis}
        </Tekst>
        {siatka && (
          <g>
            <Tekst x={300} y={130} kotwica="start" klasa="sch__tekst--akcent">
              {`marginesy A4: ${m.gora} mm u góry i z boków, ${m.dol} mm na dole`}
            </Tekst>
            <Tekst x={300} y={154} kotwica="start" klasa="sch__tekst--akcent">
              linie dzielą pole na trzy części
            </Tekst>
          </g>
        )}
      </svg>
      <div className="interaktywny__sterowanie">
        <SegmentedControl
          legend="Układ"
          options={[
            { value: 'srodek', label: 'Środek' },
            { value: 'trojpodzial', label: 'Trójpodział' },
            { value: 'seria', label: 'Seria' },
          ]}
          value={uklad}
          onChange={(v) => setUklad(v as Uklad)}
          size="sm"
        />
        <Switch label="Marginesy i siatka" checked={siatka} onChange={setSiatka} />
      </div>
    </div>
  );
}

/** A chamomile head drawn at a chosen magnification, with its scale and scale bar. */
export function SkalaRysunku() {
  const [pow, setPow] = useState(2);
  const mmNaPx = 2.2;
  const srednicaMm = 18;
  const r = z((srednicaMm * pow * mmNaPx) / 2);
  const bar = podzialka(pow, 60);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 260" role="img" aria-label={`Koszyczek rumianku w skali ${zapisSkali(pow)}, podziałka ${bar.opis}.`} className="sch--papier">
        <defs>
          <clipPath id="sch-skala-kadr">
            <rect x={20} y={10} width={400} height={240} rx={8} />
          </clipPath>
        </defs>
        <rect x={20} y={10} width={400} height={240} rx={8} fill="#ffffff" stroke="#c9c2b2" />
        <g clipPath="url(#sch-skala-kadr)">
          <Koszyczek x={220} y={124} r={r} />
        </g>
        <path d={`M460,200 h${z(bar.naPapierze * mmNaPx)} M460,194 v12 M${z(460 + bar.naPapierze * mmNaPx)},194 v12`} stroke="#2b2a28" strokeWidth={1.6} />
        <Tekst x={460} y={226} kotwica="start">
          {bar.opis}
        </Tekst>
        <Tekst x={460} y={80} kotwica="start" klasa="sch__tekst--duzy">
          {zapisSkali(pow)}
        </Tekst>
        <Tekst x={460} y={106} kotwica="start">
          {pow === 1 ? 'naturalna wielkość' : pow > 1 ? `${String(pow).replace('.', ',')} razy większy` : `${String(1 / pow).replace('.', ',')} razy mniejszy`}
        </Tekst>
        <Tekst x={460} y={140} kotwica="start" klasa="sch__tekst--akcent">
          podziałka rośnie
        </Tekst>
        <Tekst x={460} y={160} kotwica="start" klasa="sch__tekst--akcent">
          razem z rysunkiem
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Powiększenie" min={0.5} max={5} step={0.5} value={pow} onChange={setPow} formatValue={zapisSkali} />
      </div>
    </div>
  );
}

const DPI = [150, 300, 600, 1200];

/** A fine ink line scanned at four resolutions, and what each gives for print. */
export function RozdzielczoscSkanu() {
  const [dpi, setDpi] = useState(300);
  // the window shows 4 mm of paper; a 0.1 pen line is 0.1 / 4 of it
  const ile = Math.round((4 / 25.4) * dpi);
  const { k, komorki } = useMemo(() => piksele(ile, 200, 140, 5), [ile]);
  const px = pikseli(FORMATY.A4.szer, dpi);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 250" role="img" aria-label={`Linia 0,1 mm zeskanowana w ${dpi} dpi. Szerokość A4: ${px} pikseli.`} className="sch--papier">
        <rect x={20} y={20} width={200} height={200} fill="#ffffff" stroke="#c9c2b2" />
        <g transform="translate(20 20)">
          {komorki.map((c) => (
            <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width={k} height={k} fill="#2b2a28" opacity={Math.round(c.pokrycie * 100) / 100} />
          ))}
        </g>
        <Tekst x={120} y={240}>
          4 mm kartki z bliska
        </Tekst>
        <Tekst x={250} y={60} kotwica="start" klasa="sch__tekst--duzy">
          {`${dpi} dpi`}
        </Tekst>
        <Tekst x={250} y={92} kotwica="start">
          {`A4 ma wtedy ${px} pikseli szerokości`}
        </Tekst>
        <Tekst x={250} y={118} kotwica="start">
          {`wydruk w 300 dpi: do ${druk(px, 300)} mm szerokości`}
        </Tekst>
        <Tekst x={250} y={160} kotwica="start" klasa="sch__tekst--akcent">
          {dpi < 300 ? 'za mało: kreska się rozpada' : dpi < 600 ? 'wystarczy do koloru, za mało do kreski' : 'dobrze do kreski i tuszu'}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <SegmentedControl legend="Rozdzielczość" options={DPI.map((d) => ({ value: String(d), label: `${d}` }))} value={String(dpi)} onChange={(v) => setDpi(Number(v))} size="sm" />
      </div>
    </div>
  );
}
