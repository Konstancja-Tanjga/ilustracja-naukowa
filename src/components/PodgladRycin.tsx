'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { wSzerokosci, type Rycina } from '@/lib/rycina';
import { Button } from './ds';
import { ZrodloRyciny } from './ZrodloRyciny';

const POWIEKSZENIA = [1, 1.5, 2, 3, 4, 6];

/**
 * A plate over the whole window: zoom with the buttons, + and -, or a double
 * click, drag to move, arrows to the next plate of the same gallery. "Cały
 * ekran" hides the browser too, where it lets a page do that.
 */
export function PodgladRycin({ ryciny, start, onClose }: { ryciny: Rycina[]; start: number; onClose: () => void }) {
  const okno = useRef<HTMLDialogElement>(null);
  const calosc = useRef<HTMLDivElement>(null);
  const pole = useRef<HTMLDivElement>(null);
  const chwyt = useRef<{ x: number; y: number; lewo: number; gora: number } | null>(null);
  const [nr, setNr] = useState(start);
  const [stopien, setStopien] = useState(0);
  const [pelny, setPelny] = useState(false);
  const r = ryciny[nr];
  const zoom = POWIEKSZENIA[stopien];

  useEffect(() => {
    const d = okno.current;
    if (d && !d.open) d.showModal();
    const zmiana = () => setPelny(document.fullscreenElement !== null);
    document.addEventListener('fullscreenchange', zmiana);
    return () => {
      document.removeEventListener('fullscreenchange', zmiana);
      d?.close();
    };
  }, []);

  /** Keeps the middle of the view (or the point under the pointer) in place. */
  function powieksz(nowy: number, punkt?: { x: number; y: number }) {
    const p = pole.current;
    if (!p || nowy < 0 || nowy >= POWIEKSZENIA.length || nowy === stopien) return;
    const x = punkt?.x ?? p.clientWidth / 2;
    const y = punkt?.y ?? p.clientHeight / 2;
    const k = POWIEKSZENIA[nowy] / zoom;
    const cel = { left: (p.scrollLeft + x) * k - x, top: (p.scrollTop + y) * k - y };
    setStopien(nowy);
    // The button that reached the limit is disabled now; keep the keyboard in the window.
    if (nowy === 0 || nowy === POWIEKSZENIA.length - 1) p.focus({ preventScroll: true });
    requestAnimationFrame(() => p.scrollTo(cel));
  }
  function idz(o: number) {
    setNr((nr + o + ryciny.length) % ryciny.length);
    setStopien(0);
  }
  function klawisz(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '+' || e.key === '=') powieksz(stopien + 1);
    else if (e.key === '-') powieksz(stopien - 1);
    else if (e.key === '0') powieksz(0);
    // Zoomed in, the arrows move the picture, as in any scrolled field.
    else if (stopien === 0 && ryciny.length > 1 && e.key === 'ArrowRight') idz(1);
    else if (stopien === 0 && ryciny.length > 1 && e.key === 'ArrowLeft') idz(-1);
    else return;
    e.preventDefault();
  }
  function chwyc(e: PointerEvent<HTMLDivElement>) {
    // A finger scrolls by itself; a mouse needs dragging.
    if (e.pointerType !== 'mouse' || e.button !== 0 || stopien === 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    chwyt.current = { x: e.clientX, y: e.clientY, lewo: e.currentTarget.scrollLeft, gora: e.currentTarget.scrollTop };
  }
  function przesun(e: PointerEvent<HTMLDivElement>) {
    const c = chwyt.current;
    if (c) e.currentTarget.scrollTo(c.lewo - (e.clientX - c.x), c.gora - (e.clientY - c.y));
  }

  return (
    <dialog ref={okno} className="podglad" aria-label={r.podpis} onClose={() => !okno.current?.open && onClose()} onKeyDown={klawisz}>
      <div ref={calosc} className="podglad__calosc">
        <div className="podglad__pasek">
          <p className="podglad__podpis" aria-live="polite">
            <strong>{r.podpis}</strong>
            {ryciny.length > 1 && <span> ({nr + 1} z {ryciny.length})</span>}
          </p>
          <div className="podglad__przyciski">
            {ryciny.length > 1 && (
              <>
                <Button variant="secondary" size="sm" onClick={() => idz(-1)}>Poprzednia</Button>
                <Button variant="secondary" size="sm" onClick={() => idz(1)}>Następna</Button>
              </>
            )}
            <Button variant="secondary" size="sm" onClick={() => powieksz(stopien - 1)} disabled={stopien === 0}>Pomniejsz</Button>
            <Button variant="secondary" size="sm" onClick={() => powieksz(stopien + 1)} disabled={stopien === POWIEKSZENIA.length - 1}>Powiększ</Button>
            {typeof document !== 'undefined' && document.fullscreenEnabled && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  const zmiana = pelny ? document.exitFullscreen() : calosc.current?.requestFullscreen();
                  zmiana?.catch((e) => console.error('[podglad] full screen refused', e));
                }}
              >
                {pelny ? 'Zmniejsz okno' : 'Cały ekran'}
              </Button>
            )}
            <Button size="sm" onClick={() => okno.current?.close()}>Zamknij</Button>
          </div>
        </div>
        <div
          ref={pole}
          className="podglad__pole"
          data-powiekszone={stopien > 0 ? '' : undefined}
          tabIndex={0}
          role="group"
          aria-label="Plansza, przewijaj po powiększeniu"
          onPointerDown={chwyc}
          onPointerMove={przesun}
          onPointerUp={() => (chwyt.current = null)}
          onPointerCancel={() => (chwyt.current = null)}
          onDoubleClick={(e) => {
            const ramka = e.currentTarget.getBoundingClientRect();
            powieksz(stopien === 0 ? 2 : 0, { x: e.clientX - ramka.left, y: e.clientY - ramka.top });
          }}
        >
          <div className="podglad__arkusz" style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- Commons serves the sizes itself */}
            <img key={r.id} src={wSzerokosci(r, stopien > 1 ? 3840 : 1920)} alt={r.alt} draggable={false} />
          </div>
        </div>
        <p className="podglad__zrodlo">
          <ZrodloRyciny r={r} />
        </p>
      </div>
    </dialog>
  );
}
