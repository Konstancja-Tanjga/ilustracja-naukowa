import type { ReactNode } from 'react';
import { jaszczurka, luski, PROFILE, zaba, type Pkt } from '@/lib/gady';
import { Tekst } from './rysunek';

/**
 * Drawings for module B7 (reptiles and amphibians), led by a sand lizard and a
 * common frog seen from above: the gesture of the spine, scales that turn with
 * the body, and moist skin that shines.
 */

const z = (v: number) => Math.round(v * 10) / 10;
export const TUSZ = '#2b2420';
const linia = (p: Pkt[]) => 'M' + p.map((q) => `${q.x},${q.y}`).join(' L');
const zamknij = (p: Pkt[]) => linia(p) + 'Z';

export const JASZCZURKA = { grzbiet: '#8a7a4a', bok: '#6f8a3c', pas: '#4a3b26', oko: '#c79a32' };
export const ZABA = { skora: '#8f7a3e', plamy: '#4f3f22', brzuch: '#d9c48a' };

/** Thick limb: an ink pass under a coloured pass, so joints stay round. */
function Konczyna({ pkt, w, kolor }: { pkt: Pkt[]; w: number; kolor: string }) {
  return (
    <g>
      <path d={linia(pkt)} fill="none" stroke={TUSZ} strokeWidth={z(w + 2)} strokeLinecap="round" strokeLinejoin="round" />
      <path d={linia(pkt)} fill="none" stroke={kolor} strokeWidth={z(w)} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

export type CzescGada = 'glowa' | 'tulow' | 'ogon' | 'nogi';

/** A lizard from above. `szkielet` shows only the spine and joints; `luskiOn` covers it in scales. */
export function Jaszczurka({ x, y, L, fala = 0.04, faza = 0, kolor = true, szkielet = false, tylkoOs = false, luskiOn = false, wyroznij }: { x: number; y: number; L: number; fala?: number; faza?: number; kolor?: boolean; szkielet?: boolean; tylkoOs?: boolean; luskiOn?: boolean; wyroznij?: CzescGada }) {
  const j = jaszczurka(x, y, L, fala, faza);
  const przygas = (c: CzescGada) => (wyroznij && wyroznij !== c ? 0.2 : 1);
  const cialo = kolor ? JASZCZURKA.grzbiet : '#fbf8f0';
  const kreg = j.kreg;
  const odcinek = (od: number, do_: number) => kreg.filter((k) => k.s >= od && k.s <= do_);
  if (szkielet) {
    return (
      <g>
        <path d={linia(kreg)} fill="none" stroke="#b8962e" strokeWidth={1.4} />
        {!tylkoOs && j.nogi.map((n, i) => (
          <g key={i}>
            <path d={linia([kreg[Math.round((n.przod ? 0.18 : 0.41) * (kreg.length - 1))], ...n.pkt])} fill="none" stroke="#5c574c" strokeWidth={1} />
            {n.pkt.map((p, k) => (
              <circle key={k} cx={p.x} cy={p.y} r={2.2} fill="#5c574c" />
            ))}
          </g>
        ))}
        <ellipse cx={z(kreg[5].x)} cy={z(kreg[5].y)} rx={z(L * 0.05)} ry={z(L * 0.04)} fill="none" stroke="#5c574c" />
      </g>
    );
  }
  const l = luskiOn ? luski(kreg, PROFILE.jaszczurka, L, 0.13, 0.96, 9) : [];
  return (
    <g>
      <g opacity={przygas('nogi')}>
        {j.nogi.map((n, i) => (
          <g key={i}>
            <Konczyna pkt={n.pkt} w={L * 0.016} kolor={kolor ? JASZCZURKA.bok : '#fbf8f0'} />
            {n.palce.map((p, k) => (
              <path key={k} d={linia(p)} stroke={TUSZ} strokeWidth={z(Math.max(1, L * 0.004))} strokeLinecap="round" />
            ))}
          </g>
        ))}
      </g>
      <path d={zamknij(j.obrys)} fill={cialo} stroke={TUSZ} strokeWidth={1.1} strokeLinejoin="round" />
      {kolor && (
        <g>
          {/* the dark dorsal band with pale-centred spots, as in a sand lizard */}
          <path d={linia(odcinek(0.12, 0.7).map((k) => ({ x: k.x, y: k.y })))} fill="none" stroke={JASZCZURKA.pas} strokeWidth={z(L * 0.03)} strokeLinecap="round" opacity={0.75} />
          {odcinek(0.15, 0.55)
            .filter((_, i) => i % 3 === 0)
            .map((k, i) => (
              <circle key={i} cx={z(k.x)} cy={z(k.y)} r={z(L * 0.006)} fill="#efe6c8" />
            ))}
          {[1, -1].map((st) =>
            odcinek(0.14, 0.4).map((k, i) =>
              i % 2 ? null : <circle key={`${st}${i}`} cx={z(k.x - k.ty * st * L * 0.04)} cy={z(k.y + k.tx * st * L * 0.04)} r={z(L * 0.009)} fill={JASZCZURKA.bok} opacity={0.8} />,
            ),
          )}
        </g>
      )}
      {l.map((q, i) => (
        <ellipse key={i} cx={q.cx} cy={q.cy} rx={q.rx} ry={q.ry} transform={`rotate(${q.kat} ${q.cx} ${q.cy})`} fill="none" stroke={TUSZ} strokeWidth={0.4} opacity={0.6} />
      ))}
      {/* head shields */}
      <path d={linia([kreg[2], kreg[8]].map((k) => ({ x: z(k.x), y: z(k.y) })))} stroke={TUSZ} strokeWidth={0.6} opacity={0.6} />
      {j.oczy.map((o, i) => (
        <circle key={i} cx={o.x} cy={o.y} r={z(L * 0.009)} fill={TUSZ} />
      ))}
    </g>
  );
}

/** A frog sitting, seen from above. `mokra` adds the sharp highlights of wet skin. */
export function Zaba({ x, y, L, kolor = true, mokra = true, swiatlo = 135 }: { x: number; y: number; L: number; kolor?: boolean; mokra?: boolean; swiatlo?: number }) {
  const f = zaba(x, y, L);
  const skora = kolor ? ZABA.skora : '#fbf8f0';
  const a = (swiatlo * Math.PI) / 180;
  // where light comes from, a highlight falls on each rounded form, a little toward the light
  const blask = (cx: number, cy: number, r: number) => ({ x: z(cx + Math.cos(a) * r * 0.45), y: z(cy - Math.sin(a) * r * 0.45) });
  const ksztalty: [number, number, number][] = [
    [x + L * 0.55, y, L * 0.3],
    [x + L * 0.22, y, L * 0.22],
    ...f.oczy.map((o) => [o.x, o.y, L * 0.07] as [number, number, number]),
  ];
  return (
    <g>
      {f.nogi.map((n, i) => (
        <g key={i}>
          <Konczyna pkt={n.tylna.slice(2)} w={L * 0.04} kolor={skora} />
          <Konczyna pkt={n.tylna.slice(1, 3)} w={L * 0.065} kolor={skora} />
          <Konczyna pkt={n.tylna.slice(0, 2)} w={L * 0.1} kolor={skora} />
          {n.tylnePalce.map((p, k) => (
            <Konczyna key={k} pkt={p} w={L * 0.016} kolor={skora} />
          ))}
          <Konczyna pkt={n.przednia} w={L * 0.045} kolor={skora} />
          {n.przedniePalce.map((p, k) => (
            <Konczyna key={k} pkt={p} w={L * 0.014} kolor={skora} />
          ))}
          {kolor &&
            [0.3, 0.6].map((t) => {
              const [p0, p1] = [n.tylna[1], n.tylna[2]];
              return <path key={t} d={`M${z(p0.x + (p1.x - p0.x) * t)},${z(p0.y + (p1.y - p0.y) * t - L * 0.04)} l${z(L * 0.02)},${z(L * 0.08)}`} stroke={ZABA.plamy} strokeWidth={z(L * 0.025)} strokeLinecap="round" />;
            })}
        </g>
      ))}
      <path d={zamknij(f.obrys)} fill={skora} stroke={TUSZ} strokeWidth={1.2} strokeLinejoin="round" />
      {kolor && (
        <g fill={ZABA.plamy} opacity={0.85}>
          {/* the dark mask behind the eye, and a scatter of blotches on the back */}
          {[1, -1].map((st) => (
            <path key={st} d={`M${z(x + L * 0.2)},${z(y + st * L * 0.2)} q${z(L * 0.08)},${z(st * L * 0.05)} ${z(L * 0.17)},${z(st * L * 0.04)} l${z(-L * 0.02)},${z(st * L * 0.04)} q${z(-L * 0.1)},0 ${z(-L * 0.15)},${z(-st * L * 0.03)}Z`} />
          ))}
          {[[0.5, 0.08], [0.62, -0.1], [0.72, 0.12], [0.42, -0.06], [0.8, -0.02]].map(([s, w], i) => (
            <ellipse key={i} cx={z(x + s * L)} cy={z(y + w * L)} rx={z(L * 0.035)} ry={z(L * 0.025)} />
          ))}
        </g>
      )}
      {/* dorsolateral folds */}
      {[1, -1].map((st) => (
        <path key={st} d={`M${z(x + L * 0.3)},${z(y + st * L * 0.13)} Q${z(x + L * 0.6)},${z(y + st * L * 0.18)} ${z(x + L * 0.88)},${z(y + st * L * 0.12)}`} fill="none" stroke={kolor ? '#b8a466' : '#a89c84'} strokeWidth={z(L * 0.018)} strokeLinecap="round" />
      ))}
      {f.oczy.map((o, i) => (
        <g key={i}>
          <circle cx={o.x} cy={o.y} r={z(L * 0.07)} fill={kolor ? '#c9a640' : '#fbf8f0'} stroke={TUSZ} strokeWidth={1} />
          <ellipse cx={o.x} cy={o.y} rx={z(L * 0.045)} ry={z(L * 0.025)} fill={TUSZ} />
        </g>
      ))}
      {mokra &&
        ksztalty.map(([cx, cy, r], i) => {
          const b = blask(cx, cy, r);
          return <ellipse key={i} cx={b.x} cy={b.y} rx={z(r * (i < 2 ? 0.16 : 0.28))} ry={z(r * (i < 2 ? 0.08 : 0.16))} transform={`rotate(${z(-swiatlo)} ${b.x} ${b.y})`} fill="#ffffff" opacity={0.85} />;
        })}
      {mokra && <ellipse cx={blask(x + L * 0.55, y, L * 0.3).x} cy={blask(x + L * 0.55, y, L * 0.3).y} rx={z(L * 0.09)} ry={z(L * 0.03)} transform={`rotate(${z(-swiatlo)} ${blask(x + L * 0.55, y, L * 0.3).x} ${blask(x + L * 0.55, y, L * 0.3).y})`} fill="#ffffff" opacity={0.3} />}
    </g>
  );
}

function Gest() {
  const kroki = ['linia gestu: kręgosłup', 'stawy kończyn', 'obrys ciała', 'wzór i łuski'];
  return (
    <svg viewBox="0 0 640 380" role="img" aria-labelledby="sch-gest-jaszczurki-t" className="sch--papier">
      <title id="sch-gest-jaszczurki-t">
        Jaszczurka w czterech krokach od góry do dołu: najpierw jedna linia w kształcie litery S jako kręgosłup, potem stawy czterech kończyn, potem obrys ciała z ogonem, na końcu kolor, ciemny pas na grzbiecie i oczy.
      </title>
      {kroki.map((k, i) => {
        const y = 48 + i * 94;
        return (
          <g key={k}>
            <Tekst x={20} y={y + 4} kotwica="start" klasa="sch__tekst--duzy">
              {String(i + 1)}
            </Tekst>
            <Tekst x={44} y={y + 4} kotwica="start">
              {k}
            </Tekst>
            {i === 0 && <Jaszczurka x={200} y={y} L={400} faza={0.6} szkielet tylkoOs />}
            {i === 1 && <Jaszczurka x={200} y={y} L={400} faza={0.6} szkielet />}
            {i === 2 && <Jaszczurka x={200} y={y} L={400} faza={0.6} kolor={false} />}
            {i === 3 && <Jaszczurka x={200} y={y} L={400} faza={0.6} />}
          </g>
        );
      })}
    </svg>
  );
}

function ZabaZGory() {
  const L = 170;
  const f = zaba(150, 150, L);
  const n = f.nogi[0];
  const pol = (p: Pkt, q: Pkt) => ({ x: z((p.x + q.x) / 2), y: z((p.y + q.y) / 2) });
  const etykiety: [string, Pkt, number][] = [
    ['oko', f.oczy[1], 40],
    ['fałd grzbietowo-boczny', { x: z(150 + L * 0.6), y: z(150 - L * 0.17) }, 80],
    ['udo', pol(n.tylna[0], n.tylna[1]), 150],
    ['goleń', pol(n.tylna[1], n.tylna[2]), 190],
    ['stopa z błoną pławną', n.tylnePalce[2][1], 250],
  ];
  return (
    <svg viewBox="0 0 640 300" role="img" aria-labelledby="sch-zaba-z-gory-t" className="sch--papier">
      <title id="sch-zaba-z-gory-t">
        Żaba trawna z góry: szeroka głowa z wypukłymi oczami, ciemna plama za okiem, pękate ciało z fałdami po bokach grzbietu, krótkie przednie łapy i tylne złożone w zygzak: udo do przodu, goleń do tyłu, długa stopa znów do przodu.
      </title>
      <Zaba x={150} y={150} L={L} />
      {etykiety.map(([t, p, ty]) => (
        <g key={t}>
          <path d={`M${p.x},${p.y} L${464},${ty - 4}`} className="sch__pomoc" />
          <Tekst x={470} y={ty} kotwica="start">
            {t}
          </Tekst>
        </g>
      ))}
    </svg>
  );
}

/** Scales round a short length of body, as round a cylinder: `obrot` turns it, `swiatlo` shades each scale. */
export function Walec({ x, y, dl, R, obrot = 0, cien = true, kolumny = 14, rzedy = 18 }: { x: number; y: number; dl: number; R: number; obrot?: number; cien?: boolean; kolumny?: number; rzedy?: number }) {
  const luski: { cx: number; cy: number; rx: number; ry: number; ton: number }[] = [];
  for (let r = 0; r < kolumny; r++) {
    for (let k = 0; k < rzedy; k++) {
      const th = ((k + (r % 2 ? 0.5 : 0)) / rzedy) * Math.PI * 2 + obrot;
      const c = Math.cos(th);
      if (c <= 0.02) continue;
      // light from the upper left: scales facing up are lighter
      const ton = 0.5 + 0.5 * Math.cos(th + 0.6);
      luski.push({ cx: z(x + (r + 0.5) * (dl / kolumny)), cy: z(y + R * Math.sin(th)), rx: z((dl / kolumny) * 0.55), ry: z(((Math.PI * R) / rzedy) * c * 0.95), ton });
    }
  }
  luski.sort((a, b) => a.ry - b.ry);
  return (
    <g>
      <rect x={x} y={y - R} width={dl} height={R * 2} rx={4} fill="#d9cfa8" stroke={TUSZ} strokeWidth={1} />
      {luski.map((l, i) => (
        <ellipse key={i} cx={l.cx} cy={l.cy} rx={l.rx} ry={l.ry} fill={cien ? `hsl(80 28% ${z(28 + l.ton * 44)}%)` : '#efe8cf'} stroke={TUSZ} strokeWidth={0.5} />
      ))}
    </g>
  );
}

function LuskiRodzaje() {
  const R = 78;
  const typy = ['ziarniste', 'dachówkowate', 'tarczki na głowie'];
  const opis = ['gekon, boki jaszczurki', 'grzbiet, ogon, węże', 'głowa jaszczurki'];
  return (
    <svg viewBox="0 0 640 270" role="img" aria-labelledby="sch-luski-rodzaje-t" className="sch--papier">
      <title id="sch-luski-rodzaje-t">Trzy rodzaje łusek w powiększeniu: drobne ziarniste jak kaszka, dachówkowate zachodzące na siebie z grzebykiem pośrodku i duże wielokątne tarczki na głowie.</title>
      <defs>
        {[0, 1, 2].map((i) => (
          <clipPath key={i} id={`luski-kolo-${i}`}>
            <circle cx={110 + i * 210} cy={115} r={R} />
          </clipPath>
        ))}
      </defs>
      {[0, 1, 2].map((i) => {
        const cx = 110 + i * 210;
        return (
          <g key={i}>
            <circle cx={cx} cy={115} r={R} fill="#cfc391" />
            <g clipPath={`url(#luski-kolo-${i})`}>
              {i === 0 &&
                Array.from({ length: 22 }, (_, r) =>
                  Array.from({ length: 22 }, (_, k) => {
                    const px = cx - R + k * 7.4 + (r % 2 ? 3.7 : 0);
                    const py = 115 - R + r * 6.6;
                    return <circle key={`${r}${k}`} cx={z(px)} cy={z(py)} r={3} fill="#8f8a52" stroke={TUSZ} strokeWidth={0.4} />;
                  }),
                )}
              {i === 1 &&
                Array.from({ length: 12 }, (_, r) =>
                  Array.from({ length: 9 }, (_, k) => {
                    const px = cx - R + k * 20 + (r % 2 ? 10 : 0);
                    const py = 115 - R + r * 15;
                    return (
                      <g key={`${r}${k}`}>
                        <path d={`M${z(px - 10)},${z(py)} Q${z(px - 10)},${z(py + 16)} ${z(px)},${z(py + 20)} Q${z(px + 10)},${z(py + 16)} ${z(px + 10)},${z(py)}Z`} fill="#7d8a48" stroke={TUSZ} strokeWidth={0.6} />
                        <path d={`M${z(px)},${z(py + 3)} L${z(px)},${z(py + 17)}`} stroke="#c9cf9a" strokeWidth={1} />
                      </g>
                    );
                  }),
                )}
              {i === 2 && (
                <g fill="#a39a5c" stroke={TUSZ} strokeWidth={0.9} strokeLinejoin="round">
                  <path d={`M${cx - 20},${45} L${cx + 20},${45} L${cx + 24},${95} L${cx},${110} L${cx - 24},${95}Z`} />
                  <path d={`M${cx - 24},${95} L${cx},${110} L${cx},${160} L${cx - 30},${150}Z`} />
                  <path d={`M${cx + 24},${95} L${cx},${110} L${cx},${160} L${cx + 30},${150}Z`} />
                  <path d={`M${cx - 30},${150} L${cx},${160} L${cx + 30},${150} L${cx + 28},${195} L${cx - 28},${195}Z`} />
                  <path d={`M${cx - 20},${45} L${cx - 24},${95} L${cx - 58},${100} L${cx - 50},${50}Z`} />
                  <path d={`M${cx + 20},${45} L${cx + 24},${95} L${cx + 58},${100} L${cx + 50},${50}Z`} />
                  <path d={`M${cx - 24},${95} L${cx - 30},${150} L${cx - 66},${140} L${cx - 58},${100}Z`} />
                  <path d={`M${cx + 24},${95} L${cx + 30},${150} L${cx + 66},${140} L${cx + 58},${100}Z`} />
                </g>
              )}
            </g>
            <circle cx={cx} cy={115} r={R} fill="none" stroke={TUSZ} strokeWidth={1} />
            <Tekst x={cx} y={222} klasa="sch__tekst--duzy">
              {typy[i]}
            </Tekst>
            <Tekst x={cx} y={244}>
              {opis[i]}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

function LuskiNaCiele() {
  return (
    <svg viewBox="0 0 640 260" role="img" aria-labelledby="sch-luski-na-ciele-t" className="sch--papier">
      <title id="sch-luski-na-ciele-t">
        Łuski na walcu i na jaszczurce: pośrodku grzbietu łuski widać w pełnej szerokości, ku bokom robią się coraz węższe, bo ciało odwraca się od nas. Rząd łusek wygina się razem z kręgosłupem.
      </title>
      <Walec x={40} y={120} dl={200} R={70} />
      <path d="M30,50 L250,50 M30,190 L250,190" className="sch__pomoc" />
      <Tekst x={140} y={226}>
        na bokach łuski się zwężają
      </Tekst>
      <Jaszczurka x={290} y={120} L={330} faza={0.9} kolor={false} luskiOn />
      <Tekst x={455} y={226}>
        rzędy idą za kręgosłupem
      </Tekst>
    </svg>
  );
}

function OdblaskKroki() {
  const kroki = ['ton lokalny', 'cień własny', 'światło odbite', 'blask: czysty papier'];
  return (
    <svg viewBox="0 0 640 260" role="img" aria-labelledby="sch-odblask-kroki-t" className="sch--papier">
      <title id="sch-odblask-kroki-t">
        Wilgotna skóra w czterech krokach na wypukłym oku żaby: płaski ton, potem cień po stronie odwróconej od światła, potem jaśniejszy pas światła odbitego przy dolnym brzegu, na końcu ostry, mały blask zostawiony białym papierem.
      </title>
      <defs>
        <clipPath id="odblask-oko">
          <circle cx={0} cy={0} r={52} />
        </clipPath>
      </defs>
      {kroki.map((k, i) => {
        const x = 85 + i * 157;
        return (
          <g key={k} transform={`translate(${x} 110)`}>
            <g clipPath="url(#odblask-oko)">
              <circle r={52} fill="#8f7a3e" />
              {i >= 1 && <circle cx={18} cy={18} r={52} fill="#3f3420" opacity={0.55} />}
              {i >= 1 && <circle cx={-6} cy={-6} r={44} fill="#8f7a3e" />}
              {i >= 2 && <path d="M-40,34 Q0,58 40,34" fill="none" stroke="#c3ad6a" strokeWidth={7} strokeLinecap="round" opacity={0.8} />}
            </g>
            {i >= 3 && <ellipse cx={-18} cy={-22} rx={11} ry={6} transform="rotate(-35 -18 -22)" fill="#ffffff" />}
            {i >= 3 && <circle cx={4} cy={-30} r={2.5} fill="#ffffff" />}
            <circle r={52} fill="none" stroke={TUSZ} strokeWidth={1} />
            <Tekst x={0} y={92} klasa="sch__tekst--duzy">
              {String(i + 1)}
            </Tekst>
            <Tekst x={0} y={114}>
              {k}
            </Tekst>
          </g>
        );
      })}
    </svg>
  );
}

function KredkiJaszczurka() {
  const L = 300;
  const kroki = ['jasna żółć na całość', 'zieleń warstwami', 'brąz wzoru, mocno', 'blask gumką, polerowanie'];
  return (
    <svg viewBox="0 0 640 400" role="img" aria-labelledby="sch-kredki-jaszczurka-t" className="sch--papier">
      <title id="sch-kredki-jaszczurka-t">
        Jaszczurka zwinka kredkami w czterech krokach: najpierw jasna żółć na całe ciało, potem zieleń kładziona warstwami na bokach, potem ciemny brąz wzoru na grzbiecie z mocnym naciskiem, na końcu wyciągnięte gumką blaski i wypolerowana powierzchnia.
      </title>
      {kroki.map((k, i) => {
        const y = 52 + i * 92;
        const j = jaszczurka(240, y, L, 0.035, 0.9);
        const kolor = ['#e7d27a', '#9fae4a', '#8a7a4a', '#7f8f3c'][i];
        return (
          <g key={k}>
            <Tekst x={20} y={y + 4} kotwica="start" klasa="sch__tekst--duzy">
              {String(i + 1)}
            </Tekst>
            <Tekst x={44} y={y + 4} kotwica="start">
              {k}
            </Tekst>
            {i < 3 ? (
              <g>
                {j.nogi.map((n, m) => (
                  <path key={m} d={linia(n.pkt)} fill="none" stroke={i === 0 ? '#e7d27a' : '#9fae4a'} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
                ))}
                <path d={zamknij(j.obrys)} fill={kolor} stroke="#9c978c" strokeWidth={0.6} />
                {i >= 1 && <path d={zamknij(j.obrys)} fill="#e7d27a" opacity={i === 1 ? 0.35 : 0} />}
                {i === 2 && <path d={linia(j.kreg.filter((q) => q.s > 0.12 && q.s < 0.7))} fill="none" stroke={JASZCZURKA.pas} strokeWidth={9} strokeLinecap="round" />}
              </g>
            ) : (
              <g>
                <Jaszczurka x={240} y={y} L={L} fala={0.035} faza={0.9} />
                {j.kreg
                  .filter((q) => q.s > 0.15 && q.s < 0.45)
                  .filter((_, m) => m % 4 === 0)
                  .map((q, m) => (
                    <path key={m} d={`M${z(q.x - 3)},${z(q.y - L * 0.03)} l6,-1`} stroke="#fffbe8" strokeWidth={1.4} strokeLinecap="round" opacity={0.9} />
                  ))}
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function PracaGad() {
  return (
    <svg viewBox="0 0 640 320" role="img" aria-labelledby="sch-praca-gad-t" className="sch--papier">
      <title id="sch-praca-gad-t">
        Plansza kredkami: jaszczurka zwinka z góry jako okaz główny, pod nią żaba trawna z góry, w kółku powiększenie tarczek na głowie jaszczurki, podziałka i nazwy łacińskie.
      </title>
      <Jaszczurka x={40} y={80} L={430} fala={0.035} faza={0.9} />
      <text x={255} y={140} textAnchor="middle" className="sch__tekst sch__tekst--kursywa">
        Lacerta agilis L.
      </text>
      <Zaba x={130} y={235} L={110} />
      <text x={330} y={300} textAnchor="middle" className="sch__tekst sch__tekst--kursywa">
        Rana temporaria L.
      </text>
      <circle cx={555} cy={225} r={58} fill="#cfc391" stroke={TUSZ} />
      <g fill="#a39a5c" stroke={TUSZ} strokeWidth={0.8} strokeLinejoin="round" transform="translate(555 225) scale(0.74) translate(-110 -120)">
        <path d="M90,45 L130,45 L134,95 L110,110 L86,95Z" />
        <path d="M86,95 L110,110 L110,160 L80,150Z" />
        <path d="M134,95 L110,110 L110,160 L140,150Z" />
        <path d="M80,150 L110,160 L140,150 L138,195 L82,195Z" />
      </g>
      <path d="M520,40 L600,40 M520,35 L520,45 M560,37 L560,43 M600,35 L600,45" stroke={TUSZ} strokeWidth={1} fill="none" />
      <Tekst x={560} y={60}>
        2 cm
      </Tekst>
    </svg>
  );
}

export const schematyGady: Record<string, { rysunek: () => ReactNode; podpis: string }> = {
  'gest-jaszczurki': { rysunek: Gest, podpis: 'Jaszczurka zaczyna się od jednej linii: kręgosłupa w kształcie litery S.' },
  'zaba-z-gory': { rysunek: ZabaZGory, podpis: 'Żaba z góry: tylne nogi złożone w zygzak obok ciała.' },
  'luski-rodzaje': { rysunek: LuskiRodzaje, podpis: 'Łuski ziarniste, dachówkowate i tarczki: każde rysujesz inaczej.' },
  'luski-na-ciele': { rysunek: LuskiNaCiele, podpis: 'Łuska na boku ciała jest węższa niż na grzbiecie, bo ciało jest walcem.' },
  'odblask-kroki': { rysunek: OdblaskKroki, podpis: 'Wilgotna skóra: ostry blask tuż obok ciemnego tonu.' },
  'kredki-jaszczurka': { rysunek: KredkiJaszczurka, podpis: 'Kredki od jasnych do ciemnych, blask wyciągnięty na końcu.' },
  'praca-gad': { rysunek: PracaGad, podpis: 'Plansza kredkami: to jest praca tego modułu.' },
};
