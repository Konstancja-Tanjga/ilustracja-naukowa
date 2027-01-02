import type { ReactNode } from 'react';
import { RamkaSchematu } from './RamkaSchematu';
import { blaszka, nerwy, polowa, zabkowany, type Punkt } from '@/lib/geometria';
import { KsztaltLiscia, PrzestrzenNegatywna } from './Interaktywne';
import { DopasujTon, KulaSwiatlo, SzyszkaSpirale } from './InteraktywneGrafit';
import { schematyGrafit } from './SchematyGrafit';
import { GestoscKreskowania, Puentylizm } from './InteraktywneTusz';
import { schematyTusz } from './SchematyTusz';
import { KoloBarw, Mieszalnik, WalorKoloru } from './InteraktywneKolor';
import { schematyKolor } from './SchematyKolor';
import { Laserunki, MokreNaMokrym } from './InteraktywneAkwarela';
import { schematyAkwarela } from './SchematyAkwarela';
import { NaciskKredki, WarstwyKredek } from './InteraktywneKredki';
import { schematyKredki } from './SchematyKredki';
import { KroplaSwiatlo, NerwyLiscia, Wloski } from './InteraktywneTekstury';
import { schematyTekstury } from './SchematyTekstury';
import { RozdzielczoscSkanu, SkalaRysunku, UkladPlanszy } from './InteraktywnePlansza';
import { schematyPlansza } from './SchematyPlansza';
import { CzesciKwiatu, DiagramyKwiatowe, ObrotKwiatu } from './InteraktywneMorfologia';
import { schematyMorfologia } from './SchematyMorfologia';
import { Archetyp, NaArkusz } from './InteraktywneGatunek';
import { schematyGatunek } from './SchematyGatunek';
import { Przezroczystosc, Rozwidlenia, SymetriaPromienista } from './InteraktywneMorze';
import { schematyMorze } from './SchematyMorze';
import { BudowaPtaka, SkrzydloRozklad } from './InteraktywnePtaki';
import { schematyPtaki } from './SchematyPtaki';
import { BudowaOwada, Kropkowanie, UlozenieMotyla } from './InteraktywneOwady';
import { schematyOwady } from './SchematyOwady';
import { PodKapeluszem, RozwojGrzyba, WysypZarodnikow } from './InteraktywneGrzyby';
import { schematyGrzyby } from './SchematyGrzyby';
import { LuskiNaWalcu, RuchJaszczurki, WilgotnaSkora } from './InteraktywneGady';
import { schematyGady } from './SchematyGady';
import { CzasSzkicu, LiniaturaNapisu, PodzialkaMapy, StronaSzkicownika } from './InteraktywneSzkicownik';
import { schematySzkicownik } from './SchematySzkicownik';
import { HarmonogramProjektu, PlanszaProjektu } from './InteraktywneProjekt';
import { schematyProjekt } from './SchematyProjekt';
import { schematyCwiczenia } from './SchematyCwiczenia';
import { Strzalka, Tekst } from './rysunek';

/**
 * Simple instructional drawings in the manner of an old botanical plate:
 * ink outline, a light green wash, construction lines in the accent colour
 * and small sans labels. Colours come from the theme, so they follow the
 * dark palette too. Each drawing is used in a lesson as
 * `<schemat data-id="…">` and gets its caption from here.
 */

/** A simple pencil standing upright, point down at (x, y). */
function Olowek({ x, y, dl, kciuk }: { x: number; y: number; dl: number; kciuk?: number }) {
  const w = 7;
  const stozek = 18;
  return (
    <g className="sch__olowek">
      <path d={`M${x - w},${y - stozek} L${x - w},${y - dl} L${x + w},${y - dl} L${x + w},${y - stozek}`} className="sch__olowek-drewno" />
      <path d={`M${x - w / 3},${y - stozek} L${x - w / 3},${y - dl}`} className="sch__cienka" />
      <path d={`M${x - w},${y - stozek} L${x},${y} L${x + w},${y - stozek}Z`} className="sch__olowek-stozek" />
      <path d={`M${x - 2.4},${y - 6.5} L${x},${y} L${x + 2.4},${y - 6.5}Z`} className="sch__grafit" />
      {kciuk !== undefined && (
        <path
          d={`M${x + w + 1},${kciuk - 14} C${x + w + 20},${kciuk - 16} ${x + w + 24},${kciuk + 6} ${x + w + 6},${kciuk + 8} L${x + w + 1},${kciuk + 6}`}
          className="sch__kciuk"
        />
      )}
    </g>
  );
}

/* ---------- the drawings ---------- */

function OlowekMiarka() {
  // Panel 1: the pose. Panel 2: the pencil against the leaf.
  const lx = 470;
  const ly = 300;
  const dl = 150;
  const ogonek = 50;
  const jednostka = ogonek;
  return (
    <svg viewBox="0 0 640 340" role="img" aria-labelledby="sch-olowek-t">
      <title id="sch-olowek-t">
        Po lewej: osoba z wyprostowaną ręką trzyma pionowo ołówek przed okiem i patrzy jednym okiem na liść. Po prawej: ołówek przyłożony do liścia, kciuk
        wyznacza długość ogonka, a blaszka mieści trzy takie odcinki.
      </title>
      {/* panel 1 */}
      <Tekst x={20} y={28} kotwica="start" klasa="sch__numer">
        1
      </Tekst>
      <path d="M58,150 C46,128 52,96 82,90 C108,86 120,104 118,126 L126,140 L118,144 C120,156 116,166 104,168 L100,190" className="sch__kontur" />
      <path d="M98,118 C102,115 108,115 111,118" className="sch__kontur" />
      <path d="M99,124 C103,121 108,121 111,124" className="sch__cienka" />
      <path d="M64,190 L96,190 L228,176 M66,212 L100,212 L228,196" className="sch__kontur" />
      <Olowek x={236} y={226} dl={92} kciuk={196} />
      <path d="M110,121 L236,134 L326,148 M110,121 L236,206 L326,268" className="sch__pomoc" />
      <path d={blaszka(326, 268, 118, 22, 0.4)} className="sch__lisc" />
      <path d="M326,282 L326,154" className="sch__kontur" />
      <Tekst x={150} y={250}>ręka zupełnie prosta</Tekst>
      <Tekst x={104} y={76}>jedno oko zamknięte</Tekst>
      <Strzalka x1={148} y1={236} x2={160} y2={208} />

      {/* panel 2 */}
      <Tekst x={360} y={28} kotwica="start" klasa="sch__numer">
        2
      </Tekst>
      <path d={blaszka(lx, ly - ogonek, dl, 46, 0.42, 0.06)} className="sch__lisc" />
      <path d={`M${lx},${ly} L${lx},${ly - ogonek - dl * 0.97}`} className="sch__kontur" />
      <path d={nerwy(lx, ly - ogonek, dl, 46, 0.42, 5)} className="sch__cienka" />
      {/* The pencil steps up the leaf one unit at a time (CSS animation, still when motion is reduced). */}
      <g className="sch__anim-olowek">
        <Olowek x={lx - 70} y={ly} dl={170} kciuk={ly - jednostka} />
        <path d={`M${lx - 62},${ly} L${lx},${ly} M${lx - 62},${ly - jednostka} L${lx},${ly - jednostka}`} className="sch__pomoc" />
      </g>
      {[1, 2, 3].map((i) => (
        <path key={i} d={`M${lx + 54},${ly - jednostka * (i + 1)} L${lx + 62},${ly - jednostka * (i + 1)}`} className="sch__pomoc sch__pomoc--ciagla" />
      ))}
      <path d={`M${lx + 58},${ly - jednostka} L${lx + 58},${ly - jednostka * 4}`} className="sch__pomoc sch__pomoc--ciagla" />
      {[1, 2, 3].map((i) => (
        <Tekst key={i} x={lx + 70} y={ly - jednostka * (i + 0.5) + 4} kotwica="start" klasa={`sch__tekst--akcent sch__anim-liczba sch__anim-liczba--${i}`}>
          {i}
        </Tekst>
      ))}
      <Tekst x={lx + 10} y={ly - jednostka / 2 + 4} kotwica="start">
        ogonek = 1
      </Tekst>
      <Tekst x={lx + 10} y={322}>blaszka = 3 ogonki</Tekst>
    </svg>
  );
}

function NajszerszeMiejsce() {
  const liscie: { poz: number; nazwa: string; ulamek: string }[] = [
    { poz: 0.3, nazwa: 'jajowaty', ulamek: '1/3' },
    { poz: 0.5, nazwa: 'eliptyczny', ulamek: '1/2' },
    { poz: 0.68, nazwa: 'odwrotnie jajowaty', ulamek: '2/3' },
  ];
  const y = 280;
  const dl = 210;
  return (
    <svg viewBox="0 0 640 330" role="img" aria-labelledby="sch-najszersze-t">
      <title id="sch-najszersze-t">Trzy liście tej samej długości. Najszersze miejsce wypada na 1/3, 1/2 albo 2/3 długości od nasady.</title>
      {liscie.map((l, i) => {
        const x = 120 + i * 200;
        const yw = y - dl * l.poz;
        return (
          <g key={l.nazwa}>
            <path d={blaszka(x, y, dl, 52, l.poz)} className="sch__lisc" />
            <path d={`M${x},${y + 22} L${x},${y - dl * 0.97}`} className="sch__kontur" />
            <path d={nerwy(x, y, dl, 52, l.poz, 6)} className="sch__cienka" />
            <path d={`M${x - 72},${yw} L${x + 72},${yw}`} className="sch__pomoc" />
            <path d={`M${x - 72},${y} L${x - 60},${y} M${x - 72},${y - dl} L${x - 60},${y - dl}`} className="sch__pomoc sch__pomoc--ciagla" />
            <path d={`M${x - 66},${y} L${x - 66},${y - dl}`} className="sch__pomoc sch__pomoc--ciagla" />
            <Tekst x={x + 76} y={yw + 4} kotwica="start" klasa="sch__tekst--akcent">
              {l.ulamek}
            </Tekst>
            <Tekst x={x} y={y + 42}>
              {l.nazwa}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

function Podzialka() {
  const x = 230;
  const y = 250;
  const dl = 170;
  const cm = 40;
  return (
    <svg viewBox="0 0 640 320" role="img" aria-labelledby="sch-podzialka-t">
      <title id="sch-podzialka-t">Gotowy rysunek liścia. Obok podziałka 1 cm i podpis okazu: nazwa łacińska, miejsce i data.</title>
      <path d={blaszka(x, y - 30, dl, 50, 0.4, 0.08)} className="sch__lisc" />
      <path d={`M${x},${y} L${x},${y - 30 - dl * 0.97}`} className="sch__kontur" />
      <path d={nerwy(x, y - 30, dl, 50, 0.4, 5)} className="sch__cienka" />
      <g>
        <path d={`M${x + 140},${y} L${x + 140 + cm},${y}`} className="sch__podzialka" />
        <path d={`M${x + 140},${y - 6} L${x + 140},${y + 6} M${x + 140 + cm},${y - 6} L${x + 140 + cm},${y + 6}`} className="sch__kontur" />
        <Tekst x={x + 140 + cm / 2} y={y + 22}>
          1 cm
        </Tekst>
      </g>
      <Tekst x={x + 140} y={y - 60} kotwica="start" klasa="sch__tekst--kursywa">
        Tilia cordata
      </Tekst>
      <Tekst x={x + 140} y={y - 42} kotwica="start">
        Kraków, park, 12 V 2026
      </Tekst>
      <Tekst x={x + 140} y={y + 52} kotwica="start">
        podziałka zamiast „1:1”
      </Tekst>
    </svg>
  );
}

function PrzenoszenieWymiarow() {
  const lx = 150;
  const px = 470;
  const nasada = 300; // where the stalk ends
  const blaszkaOd = 262; // where the blade starts
  const dl = 190;
  const szer = 50;
  const poz = 0.4;
  const yw = blaszkaOd - dl * poz;
  const wierzcholek = blaszkaOd - dl;
  const punkty: Punkt[] = [
    [px, wierzcholek],
    [px, nasada],
    [px, blaszkaOd],
    [px - szer, yw],
    [px + szer, yw],
  ];
  return (
    <svg viewBox="0 0 640 340" role="img" aria-labelledby="sch-przenoszenie-t">
      <title id="sch-przenoszenie-t">
        Po lewej liść leży obok kartki, cyrkiel mierzy jego długość. Wymiary przechodzą poziomymi liniami na kartkę: wierzchołek, nasada ogonka, początek
        blaszki i najszersze miejsce. Na kartce zaznaczone są te punkty, a dopiero między nimi prowadzona jest linia liścia.
      </title>
      {/* the sheet */}
      <rect x={340} y={36} width={270} height={290} rx={4} className="sch__kartka" />
      {/* the leaf on the table */}
      <path d={blaszka(lx, blaszkaOd, dl, szer, poz, 0.06)} className="sch__lisc" />
      <path d={`M${lx},${nasada} L${lx},${wierzcholek + 6}`} className="sch__kontur" />
      <path d={nerwy(lx, blaszkaOd, dl, szer, poz, 5)} className="sch__cienka" />
      {/* the divider spanning the whole length */}
      <g className="sch__cyrkiel">
        <circle cx={64} cy={185} r={7} className="sch__kontur" />
        <path d={`M68,180 L${lx - 2},${wierzcholek} M68,190 L${lx - 2},${nasada}`} className="sch__kontur" />
        <path d={`M60,178 L56,150`} className="sch__kontur" />
      </g>
      {/* transfer lines */}
      {[wierzcholek, yw, blaszkaOd, nasada].map((yy) => (
        <path key={yy} d={`M${lx + 10},${yy} L${px - (yy === yw ? szer : 0) - 4},${yy}`} className="sch__pomoc" />
      ))}
      <Tekst x={278} y={wierzcholek - 8}>
        wierzchołek
      </Tekst>
      <Tekst x={278} y={yw - 8}>
        najszersze miejsce
      </Tekst>
      <Tekst x={278} y={blaszkaOd - 8}>
        początek blaszki
      </Tekst>
      <Tekst x={278} y={nasada - 8}>
        koniec ogonka
      </Tekst>
      {/* the marks, one after another, then the line between them */}
      {punkty.map(([x, y], i) => (
        <path
          key={`${x}-${y}`}
          d={`M${x - 6},${y} L${x + 6},${y} M${x},${y - 6} L${x},${y + 6}`}
          className={`sch__pomoc sch__pomoc--ciagla sch__anim-punkt`}
          style={{ animationDelay: `${i * 0.6}s` }}
        />
      ))}
      <path d={blaszka(px, blaszkaOd, dl, szer, poz, 0.06)} pathLength={1} className="sch__kontur sch__anim-rysuj" />
      <path d={`M${px},${nasada} L${px},${blaszkaOd}`} pathLength={1} className="sch__kontur sch__anim-rysuj" />
      <Tekst x={475} y={316}>
        najpierw punkty, potem linia
      </Tekst>
    </svg>
  );
}

function SzkicCzyPlansza() {
  return (
    <svg viewBox="0 0 640 320" role="img" aria-labelledby="sch-szkic-t">
      <title id="sch-szkic-t">
        Po lewej szybki szkic terenowy: kilka luźnych linii liścia, data i notatka. Po prawej plansza: dokładny liść, owoc w przekroju, litery a i b, podziałka i
        podpis.
      </title>
      {/* field sketch: loose, repeated strokes */}
      <g transform="rotate(-8 150 200)">
        <path d={polowa(150, 250, 170, 50, 0.4, 1)} className="sch__cienka sch__szkic" />
        <path d={polowa(152, 252, 172, 54, 0.38, 1)} className="sch__cienka sch__szkic" />
        <path d={polowa(150, 250, 170, 48, 0.42, -1)} className="sch__cienka sch__szkic" />
        <path d={polowa(147, 248, 166, 52, 0.4, -1)} className="sch__cienka sch__szkic" />
        <path d="M150,272 C152,220 150,150 150,84" className="sch__cienka sch__szkic" />
      </g>
      <Tekst x={24} y={40} kotwica="start" klasa="sch__tekst--kursywa">
        12 V, park, 5 min
      </Tekst>
      <Tekst x={24} y={60} kotwica="start" klasa="sch__tekst--kursywa">
        brzeg piłkowany!
      </Tekst>
      <Tekst x={150} y={300}>
        szkic terenowy
      </Tekst>
      {/* plate */}
      <rect x={340} y={30} width={270} height={250} rx={4} className="sch__kartka" />
      <path d={blaszka(420, 240, 170, 44, 0.4, 0.05)} className="sch__lisc" />
      <path d={`M420,262 L420,${240 - 165}`} className="sch__kontur" />
      <path d={nerwy(420, 240, 170, 44, 0.4, 5)} className="sch__cienka" />
      <circle cx={540} cy={110} r={26} className="sch__lisc" />
      <path d="M540,84 L540,136 M514,110 L566,110" className="sch__cienka" />
      <circle cx={540} cy={110} r={9} className="sch__kontur" />
      <Tekst x={380} y={70} klasa="sch__tekst--kursywa">
        a
      </Tekst>
      <Tekst x={575} y={86} klasa="sch__tekst--kursywa">
        b
      </Tekst>
      <path d="M510,250 L550,250" className="sch__podzialka" />
      <Tekst x={530} y={268}>
        1 cm
      </Tekst>
      <Tekst x={540} y={170} klasa="sch__tekst--kursywa">
        Prunus avium
      </Tekst>
      <Tekst x={475} y={300}>
        plansza
      </Tekst>
    </svg>
  );
}

function SymbolCzyLisc() {
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-symbol-t">
      <title id="sch-symbol-t">
        Po lewej symbol liścia: symetryczny migdał z prostą kreską. Po prawej prawdziwy liść: wygięty nerw, nierówne połówki, ząbkowany brzeg i ogonek pod kątem.
      </title>
      <path d={blaszka(160, 250, 190, 48, 0.5)} className="sch__kontur" fill="none" />
      <path d="M160,262 L160,62" className="sch__kontur" />
      <Tekst x={160} y={286}>
        symbol z głowy
      </Tekst>
      <g transform="rotate(-12 420 250)">
        <path d={zabkowany(420, 240, 190, 56, 0.38, 0.22)} className="sch__lisc" />
        <path d="M420,240 C430,180 430,120 414,52" className="sch__kontur" />
        <path d="M420,240 C416,256 406,268 390,282" className="sch__kontur" />
        <path d={nerwy(420, 240, 190, 56, 0.38, 6, 8)} className="sch__cienka" />
      </g>
      <Tekst x={420} y={292}>
        liść, który leży przed tobą
      </Tekst>
      <Tekst x={500} y={150} kotwica="start" klasa="sch__tekst--akcent">
        nierówne połówki
      </Tekst>
      <Tekst x={476} y={70} kotwica="start" klasa="sch__tekst--akcent">
        wygięty nerw
      </Tekst>
    </svg>
  );
}

function Brzegi() {
  const typy: { nazwa: string; d: (x: number, y: number) => string }[] = [
    { nazwa: 'gładki', d: (x, y) => `M${x},${y} L${x + 120},${y}` },
    { nazwa: 'piłkowany', d: (x, y) => zygzak(x, y, 8, 12, () => [12, 0, 4]) },
    { nazwa: 'ząbkowany', d: (x, y) => zygzak(x, y, 8, 12, () => [7, 7, 0]) },
    { nazwa: 'karbowany', d: (x, y) => Array.from({ length: 8 }, (_, i) => `${i === 0 ? `M${x},${y}` : ''} q7.5,-12 15,0`).join(' ') },
  ];
  return (
    <svg viewBox="0 0 640 150" role="img" aria-labelledby="sch-brzegi-t">
      <title id="sch-brzegi-t">Cztery rodzaje brzegu liścia w powiększeniu: gładki, piłkowany z ząbkami skierowanymi ku wierzchołkowi, ząbkowany z ząbkami prostymi i karbowany z zaokrąglonymi.</title>
      {typy.map((t, i) => {
        const x = 20 + i * 158;
        return (
          <g key={t.nazwa}>
            <path d={`${t.d(x, 70)} L${x + 120},${110} L${x},${110}Z`} className="sch__lisc" />
            <Tekst x={x + 60} y={138}>
              {t.nazwa}
            </Tekst>
          </g>
        );
      })}
      <Strzalka x1={20} y1={30} x2={140} y2={30} />
      <Tekst x={150} y={34} kotwica="start" klasa="sch__tekst--akcent">
        w stronę wierzchołka
      </Tekst>
    </svg>
  );
}

/** Teeth along a horizontal edge: each tooth goes up `wys` with its tip offset by the tuple. */
function zygzak(x: number, y: number, ile: number, wys: number, ksztalt: (i: number) => [number, number, number]) {
  const krok = 120 / ile;
  let d = `M${x},${y}`;
  for (let i = 0; i < ile; i++) {
    const [wzlot, , cofka] = ksztalt(i);
    const x0 = x + i * krok;
    d += ` L${x0 + Math.min(wzlot, krok - 1)},${y - wys} L${x0 + krok - cofka},${y - 2} L${x0 + krok},${y}`;
  }
  return d;
}

function GruboscLinii() {
  const y = 250;
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-linia-t">
      <title id="sch-linia-t">
        Dwa obrysy tego samego liścia. Po lewej jedna gruba kreska dookoła jak w kolorowance. Po prawej linia cienka po stronie światła i grubsza po stronie cienia.
      </title>
      <path d={blaszka(160, y, 190, 54, 0.42, 0.05)} className="sch__kontur sch__kontur--gruby" fill="none" />
      <Tekst x={160} y={286}>
        kolorowanka
      </Tekst>
      <path d={blaszka(460, y, 190, 54, 0.42, 0.05)} className="sch__lisc sch__lisc--bez-obrysu" />
      <path d={polowa(460, y, 190, 54 * 1.05, 0.42, 1)} className="sch__kontur sch__kontur--cien" />
      <path d={polowa(460, y, 190, 54 * 0.95, 0.42, -1)} className="sch__cienka" />
      <path d={nerwy(460, y, 190, 54, 0.42, 5)} className="sch__cienka" />
      <path d={`M460,${y + 20} L460,${y - 184}`} className="sch__kontur" />
      <Tekst x={460} y={286}>
        linia, która żyje
      </Tekst>
      <Tekst x={330} y={100} kotwica="start" klasa="sch__tekst--akcent">
        światło
      </Tekst>
      <Tekst x={560} y={150} kotwica="start" klasa="sch__tekst--akcent">
        cień
      </Tekst>
      <Strzalka x1={300} y1={40} x2={350} y2={84} />
    </svg>
  );
}

function LiscZlozony() {
  const kroki = ['punkty skrajne', 'oś i listki', 'luki', 'obrysy'];
  const listki = [0.2, 0.42, 0.64];
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-zlozony-t">
      <title id="sch-zlozony-t">
        Cztery kroki rysowania liścia złożonego: punkty skrajne, oś z miejscami listków, luki między listkami jako kształty i na końcu obrysy listków.
      </title>
      {kroki.map((k, i) => {
        const x = 80 + i * 160;
        const y = 240;
        const dl = 190;
        return (
          <g key={k}>
            <Tekst x={x - 62} y={28} kotwica="start" klasa="sch__numer">
              {i + 1}
            </Tekst>
            {/* bounding points */}
            {(
              [
                [x, y],
                [x, y - dl],
                [x - 58, y - dl * 0.5],
                [x + 58, y - dl * 0.5],
              ] as Punkt[]
            ).map(([px, py]) => (
              <path key={`${px}-${py}`} d={`M${px - 5},${py} L${px + 5},${py} M${px},${py - 5} L${px},${py + 5}`} className="sch__pomoc sch__pomoc--ciagla" />
            ))}
            {i >= 1 && (
              <>
                <path d={`M${x},${y} L${x},${y - dl + 30}`} className={i === 3 ? 'sch__kontur' : 'sch__pomoc sch__pomoc--ciagla'} />
                {listki.map((t) => (
                  <path
                    key={t}
                    d={`M${x},${y - dl * t} l-44,-20 M${x},${y - dl * t} l44,-20`}
                    className={i === 3 ? 'sch__cienka' : 'sch__pomoc sch__pomoc--ciagla'}
                  />
                ))}
              </>
            )}
            {i === 2 &&
              listki.slice(0, 2).map((t) => (
                <g key={t}>
                  <path d={`M${x + 6},${y - dl * t - 8} L${x + 40},${y - dl * t - 30} L${x + 8},${y - dl * (t + 0.22) + 8}Z`} fill="url(#sch-kreski2)" className="sch__luka" />
                  <path d={`M${x - 6},${y - dl * t - 8} L${x - 40},${y - dl * t - 30} L${x - 8},${y - dl * (t + 0.22) + 8}Z`} fill="url(#sch-kreski2)" className="sch__luka" />
                </g>
              ))}
            {i === 3 && (
              <>
                {listki.map((t) =>
                  ([1, -1] as const).map((s) => (
                    <path
                      key={`${t}${s}`}
                      d={blaszka(0, 0, 50, 13, 0.45)}
                      transform={`translate(${x} ${y - dl * t}) rotate(${s * 66})`}
                      className="sch__lisc"
                    />
                  )),
                )}
                <path d={blaszka(0, 0, 50, 13, 0.45)} transform={`translate(${x} ${y - dl + 30})`} className="sch__lisc" />
              </>
            )}
            <Tekst x={x} y={284}>
              {k}
            </Tekst>
          </g>
        );
      })}
      <defs>
        <pattern id="sch-kreski2" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0,0 L0,6" className="sch__kreska" />
        </pattern>
      </defs>
    </svg>
  );
}

export const schematy: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  ...schematyCwiczenia,
  ...schematyGrafit,
  ...schematyTusz,
  ...schematyKolor,
  ...schematyAkwarela,
  ...schematyKredki,
  ...schematyTekstury,
  ...schematyPlansza,
  ...schematyMorfologia,
  ...schematyGatunek,
  ...schematyMorze,
  ...schematyPtaki,
  ...schematyOwady,
  ...schematyGrzyby,
  ...schematyGady,
  ...schematySzkicownik,
  ...schematyProjekt,
  'budowa-owada': { rysunek: BudowaOwada, podpis: 'Chrząszcz, pszczoła i mrówka mają ten sam plan. Rysujesz połowę, drugą odbijasz.' },
  'ulozenie-motyla': { rysunek: UlozenieMotyla, podpis: 'Ułożony motyl: tylne brzegi przednich skrzydeł w jednej linii, pod kątem prostym do ciała.' },
  kropkowanie: { rysunek: Kropkowanie, podpis: 'Przesuń światło i zmień odstęp: ton robi gęstość kropek.' },
  'rozwoj-grzyba': { rysunek: RozwojGrzyba, podpis: 'Przesuń suwak: z jaja wyrasta muchomor, a z osłon zostają łuski, pierścień i pochwa.' },
  'pod-kapeluszem': { rysunek: PodKapeluszem, podpis: 'Ten sam grzyb z boku, w przekroju i od spodu. Zmień gatunek.' },
  'wysyp-zarodnikow': { rysunek: WysypZarodnikow, podpis: 'Wydłuż czas i zmień papier: jasny wysyp widać tylko na czarnym.' },
  'ruch-jaszczurki': { rysunek: RuchJaszczurki, podpis: 'Przesuń krok albo włącz chód: kręgosłup faluje, a nogi idą po przekątnej.' },
  'luski-na-walcu': { rysunek: LuskiNaWalcu, podpis: 'Obracaj walec: łuska zwęża się, kiedy odwraca się od ciebie.' },
  'wilgotna-skora': { rysunek: WilgotnaSkora, podpis: 'Przesuń światło i wysusz skórę: mokra żaba ma ostre blaski.' },
  'czas-szkicu': { rysunek: CzasSzkicu, podpis: 'Wybierz czas: w 30 sekund zdążysz tylko z gestem, w 10 minut z kolorem.' },
  'strona-szkicownika': { rysunek: StronaSzkicownika, podpis: 'Włączaj i wyłączaj bloki: strona wypełnia tę samą siatkę od nowa.' },
  'liniatura-napisu': { rysunek: LiniaturaNapisu, podpis: 'Zmień wysokość x i rozstaw: linie pomocnicze idą za napisem.' },
  'harmonogram-projektu': { rysunek: HarmonogramProjektu, podpis: 'Ustaw, ile masz tygodni: plan dzieli je między etapy, najwięcej daje na wykonanie.' },
  'plansza-projektu': { rysunek: PlanszaProjektu, podpis: 'Wybierz widoki: plansza układa się na siatce i sama numeruje figury.' },
  'podzialka-mapy': { rysunek: PodzialkaMapy, podpis: 'Zmień skalę mapy: podziałka zawsze pokazuje okrągłą odległość.' },
  'budowa-ptaka': { rysunek: BudowaPtaka, podpis: 'Cztery drapieżniki z tych samych owali. Zmieniają się tylko proporcje.' },
  'skrzydlo-rozklad': { rysunek: SkrzydloRozklad, podpis: 'Rozkładaj skrzydło i wyróżniaj po jednej grupie piór.' },
  rozwidlenia: { rysunek: Rozwidlenia, podpis: 'Dodawaj rozwidlenia: morszczyn rośnie, dzieląc każdy koniec na dwa.' },
  'symetria-promienista': { rysunek: SymetriaPromienista, podpis: 'Wybierz liczbę promieni. Rysujesz jeden wycinek, resztę daje obrót.' },
  przezroczystosc: { rysunek: Przezroczystosc, podpis: 'Im bardziej przezroczysty dzwon, tym więcej rysujesz tego, co za nim.' },
  archetyp: { rysunek: Archetyp, podpis: 'Dodawaj okazy: archetyp przestaje skakać i ustala się.' },
  'na-arkusz': { rysunek: NaArkusz, podpis: 'Wysoka roślina na polu 45 cm: zmniejsz ją albo złam łodygę.' },
  'czesci-kwiatu': { rysunek: CzesciKwiatu, podpis: 'Wybierz część kwiatu: reszta przekroju zbladnie.' },
  'diagramy-kwiatowe': { rysunek: DiagramyKwiatowe, podpis: 'Diagram kwiatowy to kwiat przecięty w poprzek i policzony okółek po okółku.' },
  'obrot-kwiatu': { rysunek: ObrotKwiatu, podpis: 'Pochyl i obróć kwiat: każdy widok pokazuje coś innego.' },
  'uklad-planszy': { rysunek: UkladPlanszy, podpis: 'Zmień układ i włącz siatkę: ta sama roślina, trzy plansze.' },
  'skala-rysunku': { rysunek: SkalaRysunku, podpis: 'Przesuń suwak: skala i podziałka zawsze idą razem z rysunkiem.' },
  'rozdzielczosc-skanu': { rysunek: RozdzielczoscSkanu, podpis: 'Ta sama kreska cienkopisu 0,1 w czterech rozdzielczościach skanu.' },
  'kropla-swiatlo': { rysunek: KroplaSwiatlo, podpis: 'Przesuń światło: blask i jasny sierp zawsze leżą po przeciwnych stronach kropli.' },
  'nerwy-liscia': { rysunek: NerwyLiscia, podpis: 'Trzy rzędy nerwów: każdy cieńszy od poprzedniego.' },
  wloski: { rysunek: Wloski, podpis: 'Zmień gęstość i odwróć światło: te same włoski raz ciemne, raz jasne.' },
  'nacisk-kredki': { rysunek: NaciskKredki, podpis: 'Przesuń suwak nacisku i zmień papier: kredka dotyka tylko wierzchołków ziarna.' },
  'warstwy-kredek': { rysunek: WarstwyKredek, podpis: 'Dokładaj warstwy i na końcu wypoleruj. Biel papieru znika krok po kroku.' },
  laserunki: { rysunek: Laserunki, podpis: 'Każdy stopień w prawo leży pod jedną warstwą więcej. Zmień farbę, liczbę warstw i wodę.' },
  'mokre-na-mokrym': { rysunek: MokreNaMokrym, podpis: 'Przesuń suwak: ta sama kropla farby na coraz mokrzejszym papierze.' },
  'kolo-barw': { rysunek: KoloBarw, podpis: 'Kliknij barwę na kole i wybierz harmonię: zobaczysz jej pary.' },
  mieszalnik: { rysunek: Mieszalnik, podpis: 'Wybierz dwie farby z palety, ich proporcję i ilość wody.' },
  'walor-koloru': { rysunek: WalorKoloru, podpis: 'Każdy kolor ma też walor. Włącz przełącznik i sprawdź, który to ton.' },
  'gestosc-kreskowania': { rysunek: GestoscKreskowania, podpis: 'Zmień warstwy, odstęp i cienkopis. Z daleka kreski zlewają się w jeden ton.' },
  puentylizm: { rysunek: Puentylizm, podpis: 'Przesuń suwak: kropek przybywa tam, gdzie kula odwraca się od światła.' },
  'kula-swiatlo': { rysunek: KulaSwiatlo, podpis: 'Przesuń światło. Strefy na kuli i cień rzucony idą za nim.' },
  'dopasuj-ton': { rysunek: DopasujTon, podpis: 'Ćwiczenie oka: dopasuj plamę do tonu ze skali.' },
  'szyszka-spirale': { rysunek: SzyszkaSpirale, podpis: 'Spód szyszki: łuski układają się w spirale, zwykle 8 w jedną stronę i 13 w drugą.' },
  'olowek-miarka': { rysunek: OlowekMiarka, podpis: 'Ołówek jako miarka: ręka prosta, jedno oko zamknięte, kciuk wyznacza jednostkę.' },
  'najszersze-miejsce': { rysunek: NajszerszeMiejsce, podpis: 'Gdzie wypada najszersze miejsce blaszki, licząc od nasady.' },
  'przenoszenie-wymiarow': { rysunek: PrzenoszenieWymiarow, podpis: 'Skala 1:1: liść obok kartki, wymiary przenosisz cyrklem albo linijką.' },
  podzialka: { rysunek: Podzialka, podpis: 'Każdy rysunek naukowy ma podziałkę i podpis okazu.' },
  'szkic-czy-plansza': { rysunek: SzkicCzyPlansza, podpis: 'Szkic terenowy notuje i uczy patrzenia. Plansza ma skalę, podpisy i części okazu.' },
  'symbol-czy-lisc': { rysunek: SymbolCzyLisc, podpis: 'Symbol liścia i prawdziwy liść.' },
  brzegi: { rysunek: Brzegi, podpis: 'Brzeg blaszki w powiększeniu.' },
  'przestrzen-negatywna': { rysunek: PrzestrzenNegatywna, podpis: 'Przełącz widok: luki między klapami to kształty, które też rysujesz.' },
  'ksztalt-liscia': { rysunek: KsztaltLiscia, podpis: 'Przesuń suwaki i zobacz, jak zmienia się kształt i jego nazwa.' },
  'grubosc-linii': { rysunek: GruboscLinii, podpis: 'Ta sama linia dookoła albo linia, która niesie światło i cień.' },
  'lisc-zlozony': { rysunek: LiscZlozony, podpis: 'Liść złożony w czterech krokach.' },
};

/** A drawing from `schematy` with its caption. Throws on an unknown id so a typo fails the build. */
export function Schemat({ id }: { id: string }) {
  const s = schematy[id];
  if (!s) throw new Error(`Nieznany schemat: ${id}`);
  const Rysunek = s.rysunek;
  return <RamkaSchematu rysunek={<Rysunek />} podpis={s.podpis} />;
}
