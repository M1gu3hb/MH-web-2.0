/**
 * LOS GIROS: cinco objetos en una repisa y, debajo, el sistema de ese negocio funcionando. Avanza solo mientras nadie lo
 * toca; al elegir uno, se queda.
 */
import { Suspense, lazy, useEffect, useRef, useState } from 'react';

import { POS_GIROS } from '../../content/morphiqpos';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { Objeto } from './Objeto';
import { useALaVista, useCerca } from './useVista';

const Viva = lazy(() => import('../../pos/escenas/Viva'));
const Giro = lazy(() => import('../../pos/escenas/giros'));
export const PALETA_GIRO = { restaurante: 'electrico', cafeteria: 'humo', tienda: 'lima', ferreteria: 'cielo', estetica: 'uva' };
const CADA = 15000;

export function Giros({ alCambiar }) {
  const [i, setI] = useState(0);
  const [elegido, setElegido] = useState(false);
  const [caja, cerca] = useCerca();
  const [marco, aLaVista] = useALaVista(0.3);
  const telefono = useMediaQuery('(max-width: 819px)');
  const quieto = useReducedMotion();
  const botones = useRef([]);
  const lista = useRef(null);
  const giro = POS_GIROS[i];

  useEffect(() => alCambiar?.(PALETA_GIRO[giro.id]), [giro.id, alCambiar]);
  useEffect(() => {
    if (elegido || !aLaVista || quieto) return undefined;
    const id = setTimeout(() => setI((n) => (n + 1) % POS_GIROS.length), CADA);
    return () => clearTimeout(id);
  }, [i, elegido, aLaVista, quieto]);
  /* En el teléfono la repisa corre de lado: el elegido queda al centro (sin mover la página). */
  useEffect(() => {
    const l = lista.current;
    const b = botones.current[i];
    if (l && b && l.scrollWidth > l.clientWidth) l.scrollTo({ left: b.offsetLeft - (l.clientWidth - b.offsetWidth) / 2, behavior: quieto ? 'auto' : 'smooth' });
  }, [i, quieto]);

  const elegir = (n, foco) => {
    setElegido(true);
    setI(n);
    if (foco) botones.current[n]?.focus({ preventScroll: true });
  };
  const teclas = (e) => {
    const n = POS_GIROS.length;
    const a = { ArrowRight: (i + 1) % n, ArrowDown: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (a === undefined) return;
    e.preventDefault();
    elegir(a, true);
  };

  return (
    <div className="giros" ref={caja}>
      <div className="giros__repisa" role="tablist" aria-label="Tipos de negocio" onKeyDown={teclas} ref={lista}>
        {POS_GIROS.map((g, n) => (
          <button key={g.id} ref={(b) => { botones.current[n] = b; }} type="button" role="tab" id={`giro-${g.id}`} aria-selected={n === i} aria-controls="giro-panel" tabIndex={n === i ? 0 : -1} onClick={() => elegir(n)}>
            <Objeto id={g.id} />
            <strong>{g.nombre}</strong>
            <span>{g.lema}</span>
          </button>
        ))}
      </div>

      <div className="giros__panel" role="tabpanel" id="giro-panel" aria-labelledby={`giro-${giro.id}`}>
        <div className="giros__pantalla" ref={marco}>
          {cerca && (
            <Suspense fallback={<div className="hueco-pantalla" data-telefono={telefono || undefined} />}>
              {giro.id === 'restaurante' ? <Restaurante telefono={telefono} enMarcha={aLaVista} /> : <Giro id={giro.id} telefono={telefono} enMarcha={aLaVista} />}
            </Suspense>
          )}
        </div>
        <div className="giros__texto" key={giro.id}>
          <p className="t3">{giro.cuerpo}</p>
          <ul>
            {giro.modulos.map((m, n) => <li key={m} style={{ '--i': n }}>{m}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* El restaurante es el sistema completo: su barra sí cambia de pantalla. */
function Restaurante(props) {
  const [id, setId] = useState('mesas');
  return <Viva id={id} alNavegar={setId} demuestra={id === 'mesas'} {...props} />;
}
