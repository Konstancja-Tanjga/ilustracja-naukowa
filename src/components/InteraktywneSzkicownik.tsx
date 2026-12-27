'use client';

import { useState } from 'react';
import type { Tempo } from '@/lib/szkicownik';
import { podzialka } from '@/lib/szkicownik';
import { SegmentedControl, Slider, Switch } from './ds';
import { Tekst } from './rysunek';
import { Liniatura, Mapka, Strona, SzkicNaCzas } from './SchematySzkicownik';

const OPIS: Record<Tempo, [string, string]> = {
  30: ['30 sekund', 'tylko gest: głowa, oś, ogon, gałąź'],
  120: ['2 minuty', 'owale i sylwetka, bez szczegółów'],
  600: ['10 minut', 'szczegół, kolor i notatka'],
};

/** Pick the time you have: the same kestrel gets as far as that time allows. */
export function CzasSzkicu() {
  const [tempo, setTempo] = useState<Tempo>(30);
  const [a, b] = OPIS[tempo];
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 280" role="img" aria-label={`Pustułka narysowana w ${a}: ${b}.`} className="sch--papier">
        <SzkicNaCzas x={220} y={90} L={120} tempo={tempo} />
        <Tekst x={500} y={120} klasa="sch__tekst--duzy">
          {a}
        </Tekst>
        <Tekst x={500} y={146}>
          {b}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <SegmentedControl
          legend="Czas"
          options={[
            { value: '30', label: '30 s' },
            { value: '120', label: '2 min' },
            { value: '600', label: '10 min' },
          ]}
          value={String(tempo)}
          onChange={(v) => setTempo(Number(v) as Tempo)}
          size="sm"
        />
      </div>
    </div>
  );
}

/** Switch blocks on and off: the page lays itself out again in reading order. */
export function StronaSzkicownika() {
  const [wl, setWl] = useState({ szkic: true, detal: true, notatki: true, mapka: false, pasek: false });
  const bloki = ['naglowek', ...(['szkic', 'detal', 'notatki', 'mapka', 'pasek'] as const).filter((b) => wl[b])];
  const przelacz = (k: keyof typeof wl) => (v: boolean) => setWl((s) => ({ ...s, [k]: v }));
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 380" role="img" aria-label={`Strona szkicownika z blokami: ${bloki.join(', ')}.`} className="sch--papier">
        <Strona x={150} y={14} szer={340} wys={352} bloki={bloki} />
      </svg>
      <div className="interaktywny__sterowanie">
        <Switch label="Główny szkic" checked={wl.szkic} onChange={przelacz('szkic')} />
        <Switch label="Detal" checked={wl.detal} onChange={przelacz('detal')} />
        <Switch label="Notatki" checked={wl.notatki} onChange={przelacz('notatki')} />
        <Switch label="Mapka" checked={wl.mapka} onChange={przelacz('mapka')} />
        <Switch label="Pasek kolorów" checked={wl.pasek} onChange={przelacz('pasek')} />
      </div>
    </div>
  );
}

/** Change the x-height and spacing of a label and see where the guide lines go. */
export function LiniaturaNapisu() {
  const [wysX, setWysX] = useState(16);
  const [rozstaw, setRozstaw] = useState(0);
  const [kursywa, setKursywa] = useState(false);
  return (
    <div className="interaktywny">
      <svg viewBox="0 50 640 120" role="img" aria-label={`Napis Krwawnik pospolity, wysokość x ${wysX}, rozstaw ${rozstaw}${kursywa ? ', kursywą' : ''}.`} className="sch--papier">
        <Liniatura x={30} y={120} szer={580} wysX={wysX} tekst={kursywa ? 'Achillea millefolium' : 'Krwawnik pospolity'} kursywa={kursywa} rozstaw={rozstaw} />
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Wysokość x" min={8} max={26} step={1} value={wysX} onChange={setWysX} formatValue={(v) => `${v} px`} />
        <Slider label="Rozstaw liter" min={0} max={30} step={1} value={rozstaw} onChange={setRozstaw} />
        <Switch label="Kursywa (nazwa łacińska)" checked={kursywa} onChange={setKursywa} />
      </div>
    </div>
  );
}

/** Zoom the map: the scale bar always shows a round distance. */
export function PodzialkaMapy() {
  const [zoom, setZoom] = useState(12);
  const pxNaMetr = Math.pow(10, zoom / 10 - 2);
  const s = podzialka(pxNaMetr, 360 * 0.4);
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 280" role="img" aria-label={`Mapka trasy, podziałka ${s.etykieta}.`} className="sch--papier">
        <Mapka x={30} y={10} szer={360} wys={260} pxNaMetr={pxNaMetr} />
        <Tekst x={520} y={120} klasa="sch__tekst--duzy">
          {s.etykieta}
        </Tekst>
        <Tekst x={520} y={146}>
          okrągła liczba: 1, 2 albo 5
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Skala mapy" min={0} max={30} step={1} value={zoom} onChange={setZoom} formatValue={() => `1 cm ≈ ${Math.round(37.8 / pxNaMetr)} m`} />
      </div>
    </div>
  );
}
