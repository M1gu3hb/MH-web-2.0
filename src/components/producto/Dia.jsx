/**
 * UN DÍA: seis momentos con las seis pantallas de verdad. En la computadora la pantalla se queda fija y el día avanza con
 * la página; en el teléfono cada momento trae su teléfono. La mano usa el sistema hasta que alguien la releva.
 * A las 22:15 ya es de noche, y el sistema también.
 */
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { POS_DIA } from '../../content/morphiqpos';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { usePaletaDe } from '../../lib/paleta';
import { Llega } from '../piezas';
import { Reloj } from './Reloj';
import { useALaVista, useCerca } from './useVista';

const Viva = lazy(() => import('../../pos/escenas/Viva'));

/** Qué pantalla es cada momento, y su paleta (la misma que trae la pantalla). */
const PANTALLA = { mesas: 'mesas', orden: 'orden', cocina: 'cocina', cobro: 'cobrar', corte: 'corte', tablero: 'dashboard' };
const PALETA = { mesas: 'electrico', orden: 'cielo', cocina: 'humo', cobro: 'brasa', corte: 'uva', tablero: 'lima' };
const DE_NOCHE = { tema: 'dark' };
const ajustesDe = (id) => (id === 'corte' || id === 'tablero' ? DE_NOCHE : null);

function Texto({ m }) {
  return (
    <>
      <h3 className="t3">{m.titulo}</h3>
      <p className="dia__cuerpo">{m.cuerpo}</p>
      <ul className="dia__puntos">
        {m.puntos.map((p) => <li key={p}>{p}</li>)}
      </ul>
    </>
  );
}

function Tramo({ m, i, alLlegar }) {
  const paleta = usePaletaDe(PALETA[m.id]);
  useEffect(() => {
    const n = paleta.current;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && alLlegar(i), { rootMargin: '-49% 0px -49% 0px' });
    io.observe(n);
    return () => io.disconnect();
  }, [paleta, i, alLlegar]);
  return <div ref={paleta} id={`dia-${m.id}`} className="dia__tramo" style={{ '--i': i }} />;
}

function Fijo() {
  const [i, setI] = useState(0);
  const [caja, cerca] = useCerca();
  const [marco, aLaVista] = useALaVista(0.35);
  const [desvio, setDesvio] = useState(null);
  const m = POS_DIA[i];
  const llega = useCallback((n) => {
    setI(n);
    setDesvio(null);
  }, []);
  const ir = (n) => document.getElementById(`dia-${POS_DIA[n].id}`)?.scrollIntoView({ block: 'center', behavior: document.documentElement.dataset.movimiento === 'calma' ? 'auto' : 'smooth' });
  const id = desvio ?? PANTALLA[m.id];
  return (
    <div ref={caja} className="dia" style={{ '--n': POS_DIA.length }}>
      {POS_DIA.map((x, n) => <Tramo key={x.id} m={x} i={n} alLlegar={llega} />)}
      <div className="dia__fijo" ref={marco}>
        <div className="dia__lado">
          <Reloj hora={m.hora} className="dia__reloj" />
          <div className="dia__textos">
            {POS_DIA.map((x, n) => (
              <div key={x.id} className="dia__texto" data-aqui={n === i || undefined} data-paso={n < i ? 'antes' : n > i ? 'despues' : undefined}>
                <Texto m={x} />
              </div>
            ))}
          </div>
          <ol className="dia__horas" aria-label="Los momentos del día">
            {POS_DIA.map((x, n) => (
              <li key={x.id}>
                <button type="button" onClick={() => ir(n)} aria-current={n === i ? 'step' : undefined} aria-label={`${x.hora}, ${x.titulo}`}>
                  <span aria-hidden="true" />
                  {x.hora}
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="dia__pantalla" data-telefono={m.id === 'tablero' || undefined}>
          {cerca && (
            <Suspense fallback={<div className="hueco-pantalla" />}>
              <Viva key={m.id === 'tablero' ? 'telefono' : 'tableta'} id={id} telefono={m.id === 'tablero'} enMarcha={aLaVista} ajustes={ajustesDe(m.id)} alNavegar={setDesvio} demuestra={!desvio} limpia />
            </Suspense>
          )}
        </div>
      </div>
    </div>
  );
}

function Momento({ m }) {
  const paleta = usePaletaDe(PALETA[m.id]);
  const [caja, cerca] = useCerca('60% 0px');
  const [marco, aLaVista] = useALaVista(0.55);
  const [desvio, setDesvio] = useState(null);
  const id = desvio ?? PANTALLA[m.id];
  return (
    <li ref={paleta} id={`dia-${m.id}`} className="momento">
      <Llega><Reloj hora={m.hora} className="dia__reloj" /></Llega>
      <Llega i={1}><Texto m={m} /></Llega>
      <div ref={caja} className="momento__hueco">
        <div ref={marco} className="momento__pantalla">
          {cerca && (
            <Suspense fallback={<div className="hueco-pantalla" data-telefono="" />}>
              <Viva id={id} telefono enMarcha={aLaVista} ajustes={ajustesDe(m.id)} alNavegar={setDesvio} demuestra={!desvio} />
            </Suspense>
          )}
        </div>
      </div>
    </li>
  );
}

export function Dia() {
  const ancha = useMediaQuery('(min-width: 1000px)');
  const lista = useMemo(() => POS_DIA, []);
  if (ancha) return <Fijo />;
  return <ol className="momentos">{lista.map((m) => <Momento key={m.id} m={m} />)}</ol>;
}
