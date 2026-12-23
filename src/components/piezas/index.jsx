/**
 * Las piezas que se repiten en todo el sitio. Salen del punto de venta: el cristal, los botones y las cifras son los suyos
 * (src/estilos/piezas.css); aquí se arman en títulos, precios, preguntas y cierres.
 */
import { Children, Fragment, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight02Icon, PlusSignIcon, WhatsappIcon } from '@hugeicons/core-free-icons';

import { RUTAS, contactoCon } from '../../config/rutas';
import { precioDe } from '../../config/pricing';
import { usePaletaDe } from '../../lib/paleta';
import { trackWhatsApp, whatsappUrl } from '../../lib/whatsapp';
import { MarcaMorphiq } from '../marco/Marca';
import { Icono } from './Icono';

export { Icono, RUTAS, contactoCon };
export { MarcaMorphiq, MarcaPos } from '../marco/Marca';

/* ── Cómo llega cada cosa ──────────────────────────────────── */
let ojo;
const mirar = (n) => {
  ojo ??= new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('ya'), ojo.unobserve(e.target))), { rootMargin: '0px 0px -3% 0px', threshold: 0 });
  ojo.observe(n);
  return () => ojo.unobserve(n);
};
/** Llega desde el desenfoque cuando entra en pantalla; `i` es su turno dentro del grupo. */
export function Llega({ as: E = 'div', i = 0, className = '', style, children, ...resto }) {
  const ref = useRef(null);
  useEffect(() => mirar(ref.current), []);
  return (
    <E ref={ref} className={`llega ${className}`} style={{ ...style, '--i': i }} {...resto}>
      {children}
    </E>
  );
}

/* ── Secciones y títulos ───────────────────────────────────── */
export function Seccion({ paleta, intensidad, estilo, fija, className = '', children, ...resto }) {
  const ref = usePaletaDe(paleta, { intensidad, estilo, fija });
  return (
    <section ref={ref} className={`seccion ${className}`} {...resto}>
      {children}
    </section>
  );
}

/** Lo que importa del título engorda; no cambia de color. */
export function conFuerza(texto, resalte) {
  const i = resalte ? texto.indexOf(resalte) : -1;
  if (i < 0) return texto;
  return (
    <>
      {texto.slice(0, i)}
      <em className="fuerte">{resalte}</em>
      {texto.slice(i + resalte.length)}
    </>
  );
}

export function Titulo({ nivel: N = 'h2', talla = 't2', lineas, resalte, className = '', id }) {
  const ref = useRef(null);
  useEffect(() => mirar(ref.current), []);
  const l = Array.isArray(lineas) ? lineas : [lineas];
  return (
    <N ref={ref} id={id} className={`${talla} titulo ${className}`}>
      {l.map((t, i) => (
        <Fragment key={t}>
          <span className="titulo__linea" style={{ '--i': i }}>{conFuerza(t, resalte)}</span>{' '}
        </Fragment>
      ))}
    </N>
  );
}

/** El encabezado de una sección. `reparto`: el título a la izquierda y la entrada abajo a la derecha. */
export function Cabeza({ rotulo, titulo, resalte, entrada, reparto = false, ancha = false, nivel, children }) {
  return (
    <header className={`cabeza ${reparto ? 'cabeza--reparto' : ''} ${ancha ? 'cabeza--ancha' : ''}`}>
      {rotulo && <Llega as="p" className="rotulo">{rotulo}</Llega>}
      <Titulo nivel={nivel} lineas={titulo} resalte={resalte} />
      {(entrada || children) && (
        <Llega i={1} className="cabeza__entrada">
          {entrada && <p className="guia">{entrada}</p>}
          {children}
        </Llega>
      )}
    </header>
  );
}

export function Migas({ ruta }) {
  return (
    <nav className="migas" aria-label="Ruta de navegación">
      <ol>
        {ruta.map((p, i) => (
          <li key={p.path}>{i === ruta.length - 1 ? <span aria-current="page">{p.nombre}</span> : <Link to={p.path}>{p.nombre}</Link>}</li>
        ))}
      </ol>
    </nav>
  );
}

/* ── Acciones ──────────────────────────────────────────────── */
export function Boton({ to, href, tono = 'primario', grande = false, flecha = true, icono, className = '', children, ...resto }) {
  const props = { className: `a-boton ${className}`, 'data-tono': tono, 'data-talla': grande ? 'grande' : undefined, ...resto };
  const dentro = (
    <>
      {icono && <Icono i={icono} />}
      {children}
      {flecha && <Icono i={ArrowRight02Icon} t={19} className="boton-flecha" />}
    </>
  );
  if (to) return <Link to={to} {...props}>{dentro}</Link>;
  if (href) return <a href={href} {...props}>{dentro}</a>;
  return <button type="button" {...props}>{dentro}</button>;
}

export function BotonWhatsApp({ origen = 'contact', tono = 'secundario', grande = false, children = 'Escríbenos por WhatsApp' }) {
  return (
    <Boton href={whatsappUrl(origen)} target="_blank" rel="noreferrer" tono={tono} grande={grande} flecha={false} icono={WhatsappIcon} onClick={() => trackWhatsApp(origen)}>
      {children}
    </Boton>
  );
}

/* ── Precios ───────────────────────────────────────────────── */
/** «$3,000 MXN» en grande y delgado, con el signo y la moneda chicos. Leído de corrido dice lo mismo. */
export function Monto({ texto, cola, className = '' }) {
  const m = /^\$([\d,.]+)\s*(.*)$/.exec(texto);
  if (!m) return <span className={`monto monto--palabras ${className}`}>{texto}</span>;
  return (
    <span className={`monto ${className}`}>
      <span className="monto__signo">$</span>
      <span>{m[1]}</span>
      <span className="monto__cola">{[m[2], cola].filter(Boolean).join(' ')}</span>
    </span>
  );
}

export function Precio({ plan, className = '' }) {
  const p = precioDe(plan);
  return (
    <p className={`precio ${className}`} data-palabras={plan.desde ? undefined : ''}>
      {p.prefijo && <span className="precio__desde">{p.prefijo}</span>}
      <Monto texto={p.importe} cola={p.periodo} />
      {p.extra && <span className="precio__extra">{p.extra}</span>}
    </p>
  );
}

/* ── Preguntas ─────────────────────────────────────────────── */
/** Un renglón que se abre: la respuesta está siempre en el documento (la lee un buscador) y crece con resorte. */
function Pregunta({ q, a, i }) {
  const [abierta, setAbierta] = useState(false);
  const id = useId();
  return (
    <Llega as="li" i={Math.min(i, 4)} className="pregunta" data-abierta={abierta || undefined}>
      <h3>
        <button type="button" id={`${id}-b`} aria-expanded={abierta} aria-controls={`${id}-r`} onClick={() => setAbierta((v) => !v)}>
          <span>{q}</span>
          <span className="pregunta__mas"><Icono i={PlusSignIcon} t={22} trazo={1.4} /></span>
        </button>
      </h3>
      <div className="pregunta__hueco" id={`${id}-r`} role="region" aria-labelledby={`${id}-b`} inert={!abierta || undefined}>
        <div><p>{a}</p></div>
      </div>
    </Llega>
  );
}
export function Preguntas({ items }) {
  return (
    <ul className="preguntas">
      {items.map((x, i) => <Pregunta key={x.q} q={x.q} a={x.a} i={i} />)}
    </ul>
  );
}

/* ── El cierre de cada página ──────────────────────────────── */
const partir = (t) => {
  const c = t.search(/(?<=[.?!])\s+(?=\S)/);
  return c < 0 ? [t] : [t.slice(0, c).trim(), t.slice(c).trim()];
};
export function Cierre({ titulo, lineas, resalte, cuerpo, servicio, etiqueta = 'Cuéntanos tu proyecto', rotulo = 'Hablemos', kicker = '¿Tienes una idea?', segunda, paleta = 'casa-cobalto', conNota = true, fondo }) {
  return (
    <Seccion paleta={paleta} intensidad={1} className="cierre" data-sin-flotante="">
      <div className="lienzo cierre__lienzo">
        {fondo ?? <div className="cierre__marca" aria-hidden="true"><MarcaMorphiq forma="icon" nombre="" /></div>}
        <p className="rotulo cierre__rotulo">
          <span>{rotulo}</span>
          <span>{kicker}</span>
        </p>
        <Titulo talla="t1" lineas={lineas ?? partir(titulo)} resalte={resalte} />
        <Llega i={2} className="cierre__abajo">
          <p className="guia">{cuerpo}</p>
          <div className="acciones">
            <Boton to={contactoCon(servicio)} grande>{etiqueta}</Boton>
            {segunda ?? <BotonWhatsApp grande />}
          </div>
          {conNota && <p className="nota">Te responde un asesor, no un formulario automático. Si prefieres verle la cara a alguien del equipo, también hacemos videollamada.</p>}
        </Llega>
      </div>
    </Seccion>
  );
}

/** Una fila de pasos numerados con la cifra enorme y delgada. */
export function Pasos({ pasos }) {
  return (
    <ol className="pasos">
      {Children.toArray(
        pasos.map((p, i) => (
          <Llega as="li" i={i} key={p.titulo}>
            <span className="a-cifra pasos__cifra" aria-hidden="true">{i + 1}</span>
            <h3 className="t3">{p.titulo}</h3>
            <p>{p.cuerpo}</p>
          </Llega>
        ))
      )}
    </ol>
  );
}
