/**
 * Lo que mueve las demostraciones: el guion que avanza sólo mientras la escena se ve, la mano que la usa —la misma del punto
 * de venta— y la cifra que rueda.
 */
import { useEffect, useRef, useState } from 'react';
import { motion as Motion } from 'motion/react';

import { useReducedMotion } from '../../hooks/useReducedMotion';
import { FIRME } from '../../lib/resortes';

/** El paso en que va la escena. Fuera de la vista no corre; al volver, empieza por el principio. */
export function useGuion(duraciones, { activo = true, ref, quieto } = {}) {
  const sinMovimiento = useReducedMotion();
  const [paso, setPaso] = useState(0);
  const [aLaVista, setALaVista] = useState(false);
  const total = duraciones.length;

  useEffect(() => {
    const nodo = ref?.current;
    if (!nodo || typeof IntersectionObserver === 'undefined') {
      setALaVista(true);
      return undefined;
    }
    const io = new IntersectionObserver(([e]) => setALaVista(e.isIntersecting), { threshold: 0.2 });
    io.observe(nodo);
    return () => io.disconnect();
  }, [ref]);

  const corriendo = activo && aLaVista && !sinMovimiento;

  /* Al volver a entrar en escena la historia empieza por el principio: verla
     arrancar a la mitad es verla sin entenderla. */
  useEffect(() => {
    if (corriendo) setPaso(0);
  }, [corriendo]);

  useEffect(() => {
    if (!corriendo) return undefined;
    const reloj = setTimeout(() => setPaso((p) => (p + 1) % total), duraciones[paso] ?? 1200);
    return () => clearTimeout(reloj);
    // `duraciones` es una constante de módulo en todos los usos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [corriendo, paso, total]);

  if (sinMovimiento) return [quieto ?? total - 1, true];
  return [paso, !corriendo];
}

/** La mano: una flecha en la computadora, la yema de un dedo en el teléfono. `x` e `y` van en porcentaje de su caja. */
export function Cursor({ x = 50, y = 50, pulsa = 0, dedo = false, oculto = false }) {
  if (useReducedMotion()) return null;
  return (
    <Motion.span className={`mano-demo ${dedo ? 'mano-demo--dedo' : ''}`} aria-hidden="true" initial={false} animate={{ x: `${x}%`, y: `${y}%`, opacity: oculto ? 0 : 1 }} transition={{ ...FIRME, opacity: { duration: 0.2 } }}>
      <span key={`onda-${pulsa}`} className={`mano-demo__onda ${pulsa ? 'is-viva' : ''}`} />
      <span key={`punta-${pulsa}`} className={`mano-demo__punta ${pulsa ? 'is-pulsando' : ''}`} />
    </Motion.span>
  );
}

const formato = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 });

export function Cifra({ valor, prefijo = '$', sufijo = '', ms = 520, className = '' }) {
  const sinMovimiento = useReducedMotion();
  const [visto, setVisto] = useState(valor);
  const desde = useRef(valor);

  useEffect(() => {
    if (sinMovimiento) {
      desde.current = valor;
      setVisto(valor);
      return undefined;
    }
    const origen = desde.current;
    const t0 = performance.now();
    let raf = requestAnimationFrame(function paso(ahora) {
      const u = Math.min(1, (ahora - t0) / ms);
      const e = 1 - (1 - u) ** 3;
      const v = origen + (valor - origen) * e;
      desde.current = v;
      setVisto(v);
      if (u < 1) raf = requestAnimationFrame(paso);
    });
    return () => cancelAnimationFrame(raf);
  }, [valor, ms, sinMovimiento]);

  return (
    <span className={`cifra ${className}`} aria-label={`${prefijo}${formato.format(valor)}${sufijo}`}>
      <span aria-hidden="true">
        {prefijo}
        {formato.format(Math.round(visto))}
        {sufijo}
      </span>
    </span>
  );
}

export const pesos = (n) => `$${formato.format(n)}`;
