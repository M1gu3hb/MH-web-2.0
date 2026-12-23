/**
 * MORPHIQPOS en la portada: el sistema de verdad, a todo lo ancho. Llega acostado y se endereza al bajar; pasa solo por el
 * turno (orden, cocina, cobro, mesas) hasta que alguien lo toma, y su propia barra cambia de pantalla.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

import Viva from '../../pos/escenas/Viva';
import { useALaVista } from '../producto/useVista';
import '../../pos/pos.css';

const VUELTA = ['orden', 'cocina', 'cobrar', 'mesas'];

export default function PosInicio() {
  const [caja, vista] = useALaVista(0.35);
  const giro = useRef(null);
  const [id, setId] = useState(VUELTA[0]);
  const [telefono, setTelefono] = useState(() => matchMedia('(max-width: 639px)').matches);
  const suya = useRef(false);

  useEffect(() => {
    const m = matchMedia('(max-width: 639px)');
    const oye = () => setTelefono(m.matches);
    m.addEventListener('change', oye);
    return () => m.removeEventListener('change', oye);
  }, []);

  /* Se endereza con el desplazamiento: sólo transform, en el mismo cuadro. */
  useEffect(() => {
    if (document.documentElement.dataset.movimiento === 'calma') return undefined;
    let raf = 0;
    const mueve = () => {
      raf = 0;
      const n = giro.current;
      if (!n) return;
      const r = n.parentElement.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, (innerHeight * 0.98 - r.top) / (innerHeight * 0.72)));
      const f = 1 - (1 - k) ** 2;
      n.style.transform = f > 0.998 ? 'none' : `rotateX(${(24 * (1 - f)).toFixed(2)}deg) scale(${(0.87 + 0.13 * f).toFixed(4)}) translateY(${(50 * (1 - f)).toFixed(1)}px)`;
    };
    const pide = () => (raf ||= requestAnimationFrame(mueve));
    mueve();
    addEventListener('scroll', pide, { passive: true });
    addEventListener('resize', pide);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('scroll', pide);
      removeEventListener('resize', pide);
    };
  }, []);

  const navega = useCallback((ruta) => {
    suya.current = true;
    setId(ruta);
  }, []);
  return (
    <div ref={caja} className="pos-inicio__escena">
      <div ref={giro} className="pos-inicio__aparato">
        <Viva id={id} telefono={telefono} enMarcha={vista} demuestra={!suya.current} limpia alNavegar={navega} alAcabar={() => !suya.current && setId((x) => VUELTA[(VUELTA.indexOf(x) + 1) % VUELTA.length])} />
      </div>
    </div>
  );
}
