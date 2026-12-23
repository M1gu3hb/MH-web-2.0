/** Lo que comparten las páginas de adentro: la portada, los bloques de texto y las listas que se leen al bajar. */
import { useEffect, useRef } from 'react';
import { Tick02Icon } from '@hugeicons/core-free-icons';

import { Icono } from './Icono';
import { Llega, Migas, Seccion, Titulo } from './index';
import '../../estilos/pagina.css';

/**
 * La portada de una página de adentro. `forma`:
 *   'lado'  → el texto a la izquierda y la pieza a la derecha.
 *   'abajo' → el título a todo lo ancho; la pieza debajo, con la entrada y las acciones a un lado.
 *   'sola'  → sin pieza: el título manda.
 */
export function Portadilla({ migas, rotulo, titulo, resalte, entrada, acciones, pieza, pista, paleta, forma = pieza ? 'lado' : 'sola', antes, children }) {
  return (
    <Seccion paleta={paleta} className={`portadilla portadilla--${forma}`}>
      <div className="lienzo portadilla__lienzo">
        {migas && <Migas ruta={migas} />}
        <div className="portadilla__titulo">
          {rotulo && <Llega as="p" className="rotulo">{rotulo}</Llega>}
          <Titulo nivel="h1" talla="t1" lineas={titulo} resalte={resalte} />
        </div>
        <Llega i={2} className="portadilla__texto">
          {antes}
          {entrada && <p className="guia">{entrada}</p>}
          {acciones && <div className="acciones">{acciones}</div>}
          {children}
        </Llega>
        {pieza && (
          <figure className="portadilla__pieza">
            {pieza}
            {pista && <figcaption>{pista}</figcaption>}
          </figure>
        )}
      </div>
    </Seccion>
  );
}

/** Una idea dicha despacio: el título grande de un lado, el párrafo del otro y su remate con peso. */
export function Idea({ titulo, cuerpo, remate, reves = false, children }) {
  return (
    <div className={`idea ${reves ? 'idea--reves' : ''}`}>
      <Titulo lineas={titulo} />
      <Llega i={1} className="idea__texto">
        <p className="guia">{cuerpo}</p>
        {remate && <p className="idea__remate">{remate}</p>}
        {children}
      </Llega>
    </div>
  );
}

/** Frases que se leen de una en una: la que va cruzando la pantalla tiene toda la tinta. */
export function Frases({ items }) {
  const lista = useRef(null);
  useEffect(() => {
    if (document.documentElement.dataset.movimiento === 'calma') return undefined;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.toggleAttribute('data-ahora', e.isIntersecting)), { rootMargin: '-34% 0px -40% 0px' });
    lista.current.setAttribute('data-sigue', '');
    [...lista.current.children].forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);
  return (
    <ul ref={lista} className="frases">
      {items.map((x) => <li key={x}>{x}</li>)}
    </ul>
  );
}

/** Título y una línea, en dos columnas largas. */
export function Cambios({ items }) {
  return (
    <dl className="cambios">
      {items.map((b, i) => (
        <Llega key={b.titulo} i={i % 2}>
          <dt>{b.titulo}</dt>
          <dd>{b.cuerpo}</dd>
        </Llega>
      ))}
    </dl>
  );
}

/** Todo lo que se puede construir, en una sola hoja partida por rayas. */
export function Hoja({ grupos }) {
  return (
    <Llega className="hoja-grupos" style={{ '--n': grupos.length }}>
      {grupos.map((g) => (
        <section key={g.nombre}>
          <h3>{g.nombre}</h3>
          <ul>
            {g.items.map((x) => <li key={x}><Icono i={Tick02Icon} t={18} trazo={1.6} /><span>{x}</span></li>)}
          </ul>
        </section>
      ))}
    </Llega>
  );
}
