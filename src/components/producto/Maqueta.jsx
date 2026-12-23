/**
 * LA MAQUETA: el restaurante en miniatura del punto de venta (el mismo código: src/pos/real/maqueta). Cada objeto es una
 * parte del sistema: se levanta al señalarlo, dice qué es y lleva a esa parte de la página.
 *
 * Primero se ve la imagen; el 3D llega después y sólo dibuja cuando algo se mueve. Sin tarjeta de video se queda la imagen,
 * con lo escrito pintado encima, y los mismos objetos se señalan con luz.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight02Icon } from '@hugeicons/core-free-icons';

import { CANTO, LETRERO, PAPEL, pintaCanto, pintaInclinado, pintaLetrero, pintaPapel } from '~/maqueta/pintado';
import { ESQUINAS, SITIOS } from '~/maqueta/sitios';
import { pideTarjeta } from '~/maqueta/tarjeta';
import { imagenMaqueta, TONOS_MAQUETA } from '~/tokens';

import { useTema } from '../../lib/tema';
import { Icono } from '../piezas';
import { rotulosDe } from './rotulos';

const quieto = () => document.documentElement.getAttribute('data-movimiento') === 'calma';
/** El orden en que se presenta sola: del salón a la caja, a la cocina y a lo del dueño. */
const PASEO = ['salon', 'portal', 'cocina', 'aparatos', 'ticket', 'insumos', 'cajas', 'personas', 'datos', 'negocio'];

export default function Maqueta({ paleta = 'lima', nombre = null, objetos, alElegir }) {
  const noche = useTema() === 'dark';
  const caja = useRef(null);
  const lienzo = useRef(null);
  const letras = useRef(null);
  const viva = useRef(null);
  const [lista, setLista] = useState(false);
  const [plana, setPlana] = useState(false);
  const [arriba, setArriba] = useState(null);
  const [aLaVista, setALaVista] = useState(false);
  const tocada = useRef(false);
  const tono = TONOS_MAQUETA[paleta];

  /* El 3D se trae cuando la página ya se leyó y la maqueta está a la vista. */
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setALaVista(e.isIntersecting), { threshold: 0.25 });
    io.observe(caja.current);
    return () => io.disconnect();
  }, []);
  const [traer, setTraer] = useState(false);
  useEffect(() => {
    if (!aLaVista || traer) return undefined;
    const pide = window.requestIdleCallback ?? ((f) => setTimeout(f, 300));
    const id = setTimeout(() => pide(() => setTraer(true), { timeout: 1500 }), 700);
    return () => clearTimeout(id);
  }, [aLaVista, traer]);
  useEffect(() => {
    if (!traer) return undefined;
    let sigue = true;
    let mia = null;
    const cae = () => sigue && setPlana(true);
    if (!pideTarjeta(lienzo.current)) {
      cae();
      return undefined;
    }
    import('~/maqueta/viva')
      .then(({ montar }) => {
        if (!sigue) return;
        mia = montar({ lienzo: lienzo.current, alPerder: cae });
        mia.quieta(quieto());
        viva.current = mia;
        setLista('armando');
      })
      .catch(cae);
    return () => {
      sigue = false;
      viva.current = null;
      mia?.desmontar();
    };
  }, [traer]);

  /* Lo escrito: en el 3D va en sus telas; en la imagen, pintado encima con la misma inclinación. */
  const armando = lista === 'armando';
  useEffect(() => {
    let sigue = true;
    rotulosDe(nombre).then((r) => {
      if (!sigue) return;
      const v = { ...r, noche, tono, mesas: 22 };
      if (viva.current) {
        viva.current.vestir(v).then(() => sigue && setLista(true), () => sigue && setPlana(true));
        return;
      }
      const c = letras.current?.getContext('2d');
      if (!c) return;
      c.clearRect(0, 0, c.canvas.width, c.canvas.height);
      pintaInclinado(c, ESQUINAS.letrero, LETRERO, (l, w, h) => pintaLetrero(l, w, h, v));
      pintaInclinado(c, ESQUINAS.canto, CANTO, (l, w, h) => pintaCanto(l, w, h, v));
      if (r.tinta) pintaInclinado(c, ESQUINAS.papel, PAPEL, (l, w) => pintaPapel(l, w, r.tinta));
    });
    return () => {
      sigue = false;
    };
  }, [nombre, noche, tono, armando]);

  const senala = useCallback((id) => {
    const sitio = id ? (viva.current?.levantar(id) ?? SITIOS[id]?.rotulo ?? null) : (viva.current?.levantar(null), null);
    setArriba(id && sitio ? { id, ...sitio } : null);
  }, []);

  /* Mientras nadie la toca, se presenta sola: un objeto a la vez. */
  useEffect(() => {
    if (!aLaVista || tocada.current || quieto()) return undefined;
    let i = 0;
    let id = setTimeout(function sigue() {
      if (tocada.current) return;
      senala(PASEO[i++ % PASEO.length]);
      id = setTimeout(() => {
        if (tocada.current) return;
        senala(null);
        id = setTimeout(sigue, 420);
      }, 2100);
    }, 1600);
    return () => clearTimeout(id);
  }, [aLaVista, senala]);

  const quien = useCallback((e) => {
    const r = caja.current.getBoundingClientRect();
    const delVivo = viva.current?.senalado(e.clientX, e.clientY);
    if (delVivo) return delVivo;
    if (viva.current) return null;
    const [x, y] = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
    return Object.entries(SITIOS).filter(([, s]) => x > s.caja[0] && x < s.caja[2] && y > s.caja[1] && y < s.caja[3]).sort((a, b) => area(a[1]) - area(b[1]))[0]?.[0] ?? null;
  }, []);
  const ultimo = useRef(0);
  const alMover = (e) => {
    if (e.pointerType !== 'mouse') return;
    const t = performance.now();
    if (t - ultimo.current < 50) return;
    ultimo.current = t;
    const id = quien(e);
    if (!id && !tocada.current) return;
    tocada.current = true;
    if (id !== (arriba?.id ?? null)) senala(id && objetos[id] ? id : null);
  };
  const alTocar = (e) => {
    const id = quien(e);
    tocada.current = true;
    if (!id || !objetos[id]) return senala(null);
    /* Con el dedo, el primer toque lo levanta; el segundo (o tocar su nombre) lleva a su parte. */
    if (arriba?.id === id || e.nativeEvent.pointerType === 'mouse') return alElegir?.(id);
    return senala(id);
  };

  const luz = arriba && plana ? SITIOS[arriba.id].caja : null;
  const rotulo = arriba && objetos[arriba.id];
  const alReves = arriba && arriba.x > 0.72;
  const nombres = useMemo(() => Object.entries(objetos), [objetos]);

  return (
    <div className="maqueta" ref={caja} onPointerMove={alMover} onPointerLeave={() => tocada.current && senala(null)} onClick={alTocar} data-viva={lista === true || undefined} data-senala={arriba ? '' : undefined}>
      <div className="maqueta__plana" aria-hidden="true">
        <img src={imagenMaqueta(paleta, noche ? 'dark' : 'light')} alt="" width="1640" height="1180" fetchPriority="high" draggable="false" />
        <canvas ref={letras} width="1640" height="1180" />
        {luz && <span className="maqueta__luz" style={{ '--x': `${((luz[0] + luz[2]) / 2) * 100}%`, '--y': `${((luz[1] + luz[3]) / 2) * 100}%`, '--r': `${Math.max(luz[2] - luz[0], luz[3] - luz[1]) * 62}%` }} />}
      </div>
      {!plana && <canvas ref={lienzo} className="maqueta__viva" aria-hidden="true" />}
      {rotulo && (
        <a
          key={arriba.id}
          href={`#${rotulo.a}`}
          className="maqueta__rotulo a-flotante"
          data-reves={alReves || undefined}
          tabIndex={-1}
          aria-hidden="true"
          style={{ left: `${(alReves ? SITIOS[arriba.id].caja[0] : arriba.x) * 100}%`, top: `${arriba.y * 100}%` }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            alElegir?.(arriba.id);
          }}
        >
          {rotulo.nombre}
          <Icono i={ArrowRight02Icon} t={16} />
        </a>
      )}
      <ul className="maqueta__lista" aria-label="Lo que hay en la maqueta">
        {nombres.map(([id, o]) => (
          <li key={id}>
            <a href={`#${o.a}`} onFocus={() => ((tocada.current = true), senala(id))} onBlur={() => senala(null)} onClick={(e) => (e.preventDefault(), e.stopPropagation(), alElegir?.(id))}>
              {o.nombre}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
const area = (s) => (s.caja[2] - s.caja[0]) * (s.caja[3] - s.caja[1]);
