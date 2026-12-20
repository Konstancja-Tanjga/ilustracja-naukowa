'use client';

import { useState } from 'react';
import { spirale } from '@/lib/filotaksja';
import { SegmentedControl, Slider, Switch } from './ds';
import { Tekst } from './rysunek';
import { FiltrGrafitu, ton } from './SchematyGrafit';

/** A sphere lit from a direction the learner moves; the zones of light and shadow follow. */
export function KulaSwiatlo() {
  const [kat, setKat] = useState(-135);
  const [podpisy, setPodpisy] = useState(true);
  const cx = 300;
  const cy = 150;
  const r = 100;
  const a = (kat * Math.PI) / 180;
  // Rounded so the server and the browser print the same numbers.
  const dx = Math.round(Math.cos(a) * 1000) / 1000;
  const dy = Math.round(Math.sin(a) * 1000) / 1000;
  const fx = 0.5 + dx * 0.28;
  const fy = 0.5 + dy * 0.28;
  // Cast shadow: on the ground, away from the light, longer when the light is low.
  const podloga = cy + r;
  const dlugosc = Math.min(2.6, 1.1 / Math.max(0.25, -dy));
  const cienX = cx - dx * r * dlugosc;
  const punkt = (k: number, odl: number) => [cx + dx * r * odl * k, cy + dy * r * odl * k] as const;
  const [bx, by] = punkt(1, 0.5);
  const [gx, gy] = punkt(-1, 0.42);
  const [rx, ry] = punkt(-1, 0.86);
  const slonce: [number, number] = [cx + dx * 200, cy + dy * 140];
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 320" role="img" aria-label="Kula oświetlona z wybranej strony: blik, półton, granica cienia, refleks i cień rzucony." className="sch--papier">
        <defs>
          <FiltrGrafitu id="sch-grafit-kula" />
          <radialGradient id="sch-kula-ton" cx={fx} cy={fy} r="0.78" fx={0.5 + dx * 0.34} fy={0.5 + dy * 0.34}>
            <stop offset="0" stopColor={ton(1)} />
            <stop offset="0.12" stopColor={ton(1.6)} />
            <stop offset="0.45" stopColor={ton(4)} />
            <stop offset="0.72" stopColor={ton(7.6)} />
            <stop offset="0.86" stopColor={ton(7)} />
            <stop offset="1" stopColor={ton(5.5)} />
          </radialGradient>
          <radialGradient id="sch-cien-rzucony" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={ton(7.5)} />
            <stop offset="0.6" stopColor={ton(6)} stopOpacity="0.8" />
            <stop offset="1" stopColor={ton(3)} stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d={`M20,${podloga} L620,${podloga}`} className="sch__pomoc sch__pomoc--ciagla" />
        <ellipse cx={(cx + cienX) / 2} cy={podloga} rx={r * 0.8 + Math.abs(cienX - cx) / 2} ry={22} fill="url(#sch-cien-rzucony)" filter="url(#sch-grafit-kula)" />
        <ellipse cx={cx} cy={podloga - 2} rx={r * 0.45} ry={6} fill={ton(8.6)} filter="url(#sch-grafit-kula)" />
        <circle cx={cx} cy={cy} r={r} fill="url(#sch-kula-ton)" filter="url(#sch-grafit-kula)" />
        <circle cx={slonce[0]} cy={slonce[1]} r={14} className="sch__slonce" />
        <path d={`M${slonce[0]},${slonce[1]} L${bx},${by}`} className="sch__pomoc" />
        {podpisy && (
          <g className="sch__podpisy">
            <Znacznik x={bx} y={by} tekst="blik" />
            <Znacznik x={cx + (bx - cx) * 0.2 + dy * 40} y={cy + (by - cy) * 0.2 - dx * 40} tekst="półton" />
            <Znacznik x={gx} y={gy} tekst="granica cienia" />
            <Znacznik x={rx} y={ry} tekst="refleks" />
            <Znacznik x={cienX} y={podloga + 22} tekst="cień rzucony" bezKropki />
            <Znacznik x={cx} y={podloga + 22} tekst="" bezKropki />
          </g>
        )}
      </svg>
      <div className="interaktywny__sterowanie">
        <Slider label="Skąd pada światło" min={-170} max={-10} step={1} value={kat} onChange={setKat} formatValue={(v) => (v < -110 ? 'z lewej' : v > -70 ? 'z prawej' : 'z góry')} />
        <Switch label="Podpisy stref" checked={podpisy} onChange={setPodpisy} />
      </div>
    </div>
  );
}

function Znacznik({ x, y, tekst, bezKropki = false }: { x: number; y: number; tekst: string; bezKropki?: boolean }) {
  if (!tekst) return null;
  return (
    <g>
      {!bezKropki && <circle cx={x} cy={y} r={3.5} className="sch__kropka" />}
      <Tekst x={x} y={y - 9} klasa="sch__tekst--obwodka">
        {tekst}
      </Tekst>
    </g>
  );
}

const ZADANIA = [6, 2, 8, 4, 5, 3, 7];

/** A tone-matching game: which step of the 9-tone scale is this patch? */
export function DopasujTon() {
  const [nr, setNr] = useState(0);
  const [wynik, setWynik] = useState<{ dobre: number; razem: number }>({ dobre: 0, razem: 0 });
  const [odpowiedz, setOdpowiedz] = useState<number | null>(null);
  const cel = ZADANIA[nr % ZADANIA.length];
  const wybierz = (n: number) => {
    if (odpowiedz !== null) return;
    setOdpowiedz(n);
    setWynik((w) => ({ dobre: w.dobre + (n === cel ? 1 : 0), razem: w.razem + 1 }));
  };
  const dalej = () => {
    setOdpowiedz(null);
    setNr((n) => n + 1);
  };
  const komunikat =
    odpowiedz === null
      ? 'Który to ton? Zmruż oczy i porównaj.'
      : odpowiedz === cel
        ? `Tak, ton ${cel}.`
        : `To ton ${cel}. Wybrałaś ${odpowiedz}: ${odpowiedz < cel ? 'za jasno' : 'za ciemno'}.`;
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 200" role="img" aria-label="Plama tonu do rozpoznania na tle papieru" className="sch--papier">
        <defs>
          <FiltrGrafitu id="sch-grafit-gra" />
        </defs>
        <path
          d="M250,40 C300,24 380,36 392,96 C404,156 340,182 286,176 C226,170 196,128 206,90 C212,64 228,48 250,40 Z"
          fill={ton(cel)}
          filter="url(#sch-grafit-gra)"
        />
        <Tekst x={320} y={196} klasa={odpowiedz === null ? '' : odpowiedz === cel ? 'sch__tekst--dobrze' : 'sch__tekst--akcent'}>
          {komunikat}
        </Tekst>
      </svg>
      <div className="skala-przyciski" role="group" aria-label="Skala dziewięciu tonów">
        {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            className={`skala-przyciski__ton bh-focusable${odpowiedz !== null && n === cel ? ' skala-przyciski__ton--cel' : ''}`}
            style={{ background: ton(n) }}
            onClick={() => wybierz(n)}
            aria-label={`Ton ${n}`}
            aria-pressed={odpowiedz === n}
          >
            <span>{n}</span>
          </button>
        ))}
      </div>
      <div className="interaktywny__wynik">
        <span>
          Trafione: {wynik.dobre} z {wynik.razem}
        </span>
        {odpowiedz !== null && (
          <button type="button" className="interaktywny__dalej bh-focusable" onClick={dalej}>
            Następna plama →
          </button>
        )}
      </div>
    </div>
  );
}

type Widok = 'luski' | '8' | '13';

/** A pine cone seen from below: scales in a golden-angle spiral; the 8 and 13 spirals can be traced. */
export function SzyszkaSpirale() {
  const [widok, setWidok] = useState<Widok>('8');
  const cx = 320;
  const cy = 170;
  const { punkty, linie } = spirale(150, 11.5, widok === 'luski' ? 0 : Number(widok));
  return (
    <div className="interaktywny">
      <svg viewBox="0 0 640 340" role="img" aria-label={`Spód szyszki: łuski ułożone w spirale${widok === 'luski' ? '' : `, zaznaczone ${widok} spiral`}.`} className="sch--papier">
        {punkty.map((p) => (
          <ellipse
            key={p.n}
            cx={cx + p.x}
            cy={cy + p.y}
            rx={p.rozmiar}
            ry={p.rozmiar * 0.7}
            transform={`rotate(${p.kat} ${cx + p.x} ${cy + p.y})`}
            className="sch__luska"
          />
        ))}
        {linie.map((l, i) => (
          <polyline
            key={i}
            points={l.map(([x, y]) => `${cx + x},${cy + y}`).join(' ')}
            className={i % 2 ? 'sch__spirala' : 'sch__spirala sch__spirala--druga'}
          />
        ))}
        <Tekst x={560} y={60} klasa="sch__tekst--duzy">
          {widok === 'luski' ? '' : widok}
        </Tekst>
        <Tekst x={560} y={84}>
          {widok === 'luski' ? '' : 'spiral'}
        </Tekst>
      </svg>
      <div className="interaktywny__sterowanie">
        <SegmentedControl
          legend="Pokaż"
          options={[
            { value: 'luski', label: 'Łuski' },
            { value: '8', label: '8 spiral' },
            { value: '13', label: '13 spiral' },
          ]}
          value={widok}
          onChange={(v) => setWidok(v as Widok)}
          size="sm"
        />
      </div>
    </div>
  );
}
