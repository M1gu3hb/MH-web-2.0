/**
 * La mano que enseña cómo se usa una demostración: la misma del punto de venta. Oprime los botones de verdad mientras la
 * pieza se ve; al primer toque de la persona se va y la pieza es suya.
 */
import { useEffect, useRef, useState } from 'react';

import { crearMano } from '../../pos/escenas/guion';

const tactil = () => matchMedia('(pointer: coarse)').matches;

export function Mano({ guion, className = '', etiqueta, children }) {
  const caja = useRef(null);
  const cursor = useRef(null);
  const [suya, setSuya] = useState(false);
  useEffect(() => {
    if (suya || !guion || document.documentElement.dataset.movimiento === 'calma') return undefined;
    let corte = null;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !corte) {
          corte = new AbortController();
          const mano = crearMano({ caja: caja.current, cursor: cursor.current, senal: corte.signal, escala: () => 1, tactil: tactil() });
          const { signal } = corte;
          (async () => {
            while (!signal.aborted) await guion(mano);
          })().catch((x) => x.name !== 'AbortError' && console.warn('[demostración]', x)).finally(() => mano.esconde());
        } else if (!e.isIntersecting && corte) {
          corte.abort();
          corte = null;
        }
      },
      { threshold: 0.45 }
    );
    io.observe(caja.current);
    return () => {
      io.disconnect();
      corte?.abort();
    };
  }, [guion, suya]);
  const toma = (e) => e.nativeEvent.isTrusted && setSuya(true);
  return (
    <div ref={caja} className={`con-mano ${className}`} role="group" aria-label={etiqueta} onPointerDownCapture={toma} onKeyDownCapture={toma}>
      {children}
      <span ref={cursor} className="mano" data-tactil={tactil() ? '' : undefined} aria-hidden="true" />
    </div>
  );
}
