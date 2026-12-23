/**
 * El fondo de todo el sitio: la malla de color viva de MorphiqPOS, la misma. Llega después del texto y sube desde el papel;
 * si el aparato va lento, se queda quieta en CSS. Contesta a lo que se toca con una luz que sale de ahí.
 */
import { useEffect } from 'react';

import { avivarFondo, Fondo } from '~/fondo/fondo';

export default function FondoVivo() {
  useEffect(() => {
    let antes = 0;
    const alTocar = (e) => {
      const t = performance.now();
      if (t - antes < 260 || !(e.target instanceof Element)) return;
      const control = e.target.closest('a, button, [role="button"], input, select, textarea, summary, label');
      antes = t;
      avivarFondo({ x: e.clientX / innerWidth, y: e.clientY / innerHeight, fuerza: control ? 0.6 : 0.28, alcance: control ? 0.55 : 0.34, dura: 1400 });
    };
    window.addEventListener('pointerdown', alTocar, { passive: true });
    return () => window.removeEventListener('pointerdown', alTocar);
  }, []);
  return <Fondo />;
}
