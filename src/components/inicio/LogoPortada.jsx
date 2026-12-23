/**
 * EL LOGO de la portada: el original, sin tocarle nada.
 *
 * En computadora y tableta, el símbolo con grosor: detrás del arte van sus copias en color liso, cada una más lejos y más
 * oscura, y son el canto que se ve cuando se ladea con el cursor. En teléfono, la marca entera —símbolo, nombre y firma— en una
 * pieza que se inclina con el dedo. Al tocar el símbolo hace una cosa distinta cada vez: salta, destella, da la vuelta y firma.
 */
import { useEffect, useRef, useState } from 'react';

const quieto = () => document.documentElement.getAttribute('data-movimiento') === 'calma';
const fino = () => matchMedia('(pointer: fine)').matches;
const ACCIONES = ['salto', 'destello', 'giro', 'nombre'];
const DURA = { salto: 1050, destello: 1050, giro: 1600, nombre: 3600 };

/** Persigue al puntero sobre `zona` ladeando `pieza`: con inercia, y se apaga al llegar. */
function useLadeo(zona, pieza, gx, gy, k, soloFino) {
  useEffect(() => {
    const z = zona.current;
    const o = pieza.current;
    if (!z || !o || quieto() || (soloFino && !fino())) return undefined;
    let raf = 0;
    let meta = [0, 0];
    const va = [0, 0];
    const pinta = () => {
      va[0] += (meta[0] - va[0]) * k;
      va[1] += (meta[1] - va[1]) * k;
      o.style.transform = `rotateX(${va[1].toFixed(2)}deg) rotateY(${va[0].toFixed(2)}deg)`;
      raf = Math.abs(meta[0] - va[0]) < 0.03 && Math.abs(meta[1] - va[1]) < 0.03 ? 0 : requestAnimationFrame(pinta);
    };
    const anda = () => (raf ||= requestAnimationFrame(pinta));
    const mueve = (e) => {
      const r = z.getBoundingClientRect();
      meta = [((e.clientX - r.left) / r.width - 0.5) * gx, -((e.clientY - r.top) / r.height - 0.5) * gy];
      anda();
    };
    const suelta = () => {
      meta = [0, 0];
      anda();
    };
    const oye = [['pointermove', mueve], ['pointerleave', suelta], ['pointercancel', suelta], ...(soloFino ? [] : [['pointerup', suelta]])];
    oye.forEach(([n, f]) => z.addEventListener(n, f, { passive: true }));
    return () => {
      cancelAnimationFrame(raf);
      oye.forEach(([n, f]) => z.removeEventListener(n, f));
    };
  }, [zona, pieza, gx, gy, k, soloFino]);
}

function Simbolo() {
  const marco = useRef(null);
  const pila = useRef(null);
  const reloj = useRef(0);
  const turno = useRef(0);
  const [hace, setHace] = useState(null);
  /* Con el dedo bastan la mitad de las capas al doble de distancia: el canto se ve igual y cuesta la mitad. */
  const [{ capas, paso, merma }] = useState(() => (fino() ? { capas: 14, paso: 6.5, merma: 0.045 } : { capas: 7, paso: 13, merma: 0.09 }));
  useLadeo(marco, pila, 26, 18, 0.09, true);
  useEffect(() => () => clearTimeout(reloj.current), []);

  const actuar = () => {
    if (quieto()) return;
    const cual = ACCIONES[turno.current++ % ACCIONES.length];
    clearTimeout(reloj.current);
    setHace(null);
    /* Dos cuadros sin nada: sólo así la misma animación puede volver a empezar. */
    requestAnimationFrame(() => requestAnimationFrame(() => setHace(cual)));
    reloj.current = setTimeout(() => setHace(null), DURA[cual]);
  };

  return (
    <div className="logo3d" ref={marco} data-hace={hace ?? undefined} onClick={actuar}>
      <div className="logo3d__escena">
        <div className="logo3d__pila" ref={pila}>
          {Array.from({ length: capas - 1 }, (_, i) => capas - 1 - i).map((i) => (
            <img key={i} className="logo3d__capa" src="/marca/simbolo-solido.webp" alt="" width="600" height="607" draggable="false" fetchPriority="low" style={{ transform: `translateZ(${-i * paso}px)`, filter: `brightness(${(0.92 - i * merma).toFixed(3)})` }} />
          ))}
          <img className="logo3d__capa logo3d__capa--frente" src="/marca/simbolo-v2-lg.webp" srcSet="/marca/simbolo-v2-md.webp 520w, /marca/simbolo-v2-lg.webp 1000w" sizes="(min-width: 1000px) 38vw, 460px" alt="" width="1000" height="1011" draggable="false" fetchPriority="high" />
          <span className="logo3d__brillo" />
        </div>
      </div>
      <img className="logo3d__nombre" src="/marca/nombre.webp" alt="" width="1100" height="272" draggable="false" loading="lazy" />
    </div>
  );
}

function MarcaEntera() {
  const zona = useRef(null);
  const pieza = useRef(null);
  useLadeo(zona, pieza, 32, 24, 0.12, false);
  return (
    <div className="logo-entero" ref={zona}>
      <div className="logo-entero__pieza" ref={pieza}>
        <img src="/marca/lockup-apilado.webp" alt="" width="720" height="787" fetchPriority="high" draggable="false" />
        <span className="logo-entero__brillo" />
      </div>
    </div>
  );
}

export default function LogoPortada() {
  const [telefono, setTelefono] = useState(() => matchMedia('(max-width: 700px)').matches);
  useEffect(() => {
    const m = matchMedia('(max-width: 700px)');
    const oye = () => setTelefono(m.matches);
    m.addEventListener('change', oye);
    return () => m.removeEventListener('change', oye);
  }, []);
  return <div className="portada__logo" aria-hidden="true">{telefono ? <MarcaEntera /> : <Simbolo />}</div>;
}
