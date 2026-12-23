/**
 * El menú: una cápsula de cristal que flota, la misma pieza que la barra del punto de venta.
 *   · Dónde estás lo dice una pastilla negra que viaja de un enlace a otro.
 *   · «Servicios» se abre desde su propio botón: la lista nace ahí y crece con resorte.
 *   · En el teléfono es otra: la hoja sale del botón del menú y lo enseña todo de una vez.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowDown01Icon, ArrowRight02Icon, Cancel01Icon, Menu02Icon, Moon02Icon, Sun03Icon, WhatsappIcon } from '@hugeicons/core-free-icons';
import { AnimatePresence, motion as Motion } from 'motion/react';

import { useReducedMotion } from '../../hooks/useReducedMotion';
import { MENU, RUTAS } from '../../config/rutas';
import { FIRME, VIVO } from '../../lib/resortes';
import { alternarTema, useTema } from '../../lib/tema';
import { trackWhatsApp, whatsappUrl } from '../../lib/whatsapp';
import { Icono } from '../piezas/Icono';
import { MarcaMorphiq } from './Marca';

const ENFOCABLE = 'a[href], button:not([disabled])';

export function BotonTema({ className = '' }) {
  const t = useTema();
  const noche = t === 'dark';
  return (
    <button
      type="button"
      className={`a-redondo boton-tema ${className}`}
      aria-label={noche ? 'Cambiar a modo día' : 'Cambiar a modo noche'}
      aria-pressed={noche}
      onClick={(e) => alternarTema(e.currentTarget)}
    >
      <span className="boton-tema__sol"><Icono i={Sun03Icon} /></span>
      <span className="boton-tema__luna"><Icono i={Moon02Icon} /></span>
    </button>
  );
}

function Pastilla() {
  const quieto = useReducedMotion();
  if (quieto) return <span className="nav__pastilla" aria-hidden="true" />;
  return <Motion.span className="nav__pastilla" aria-hidden="true" layoutId="nav-aqui" transition={VIVO} />;
}

/** Una hoja de cristal que nace del botón que la abre: su recorte va del botón a la hoja completa. */
function Hoja({ id, origen, className, children, ...resto }) {
  const quieto = useReducedMotion();
  const hoja = useRef(null);
  const [desde, setDesde] = useState(null);
  useLayoutEffect(() => {
    const h = hoja.current?.getBoundingClientRect();
    const b = origen.current?.getBoundingClientRect();
    if (!h || !b) return;
    const izq = Math.max(0, b.left - h.left);
    const der = Math.max(0, h.right - b.right);
    setDesde(`inset(0px ${der}px ${Math.max(0, h.height - b.height)}px ${izq}px round 28px)`);
  }, [origen]);
  const cerrado = quieto || !desde ? { opacity: 0 } : { opacity: 0, clipPath: desde };
  return (
    <Motion.div
      ref={hoja}
      id={id}
      className={`hoja ${className}`}
      initial={{ opacity: 0 }}
      animate={desde ? { opacity: 1 } : { opacity: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.18 } }}
      transition={{ duration: 0.12 }}
      {...resto}
    >
      {desde && (
        <>
          <Motion.span className="hoja__sombra" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.12, duration: 0.3 }} />
          <Motion.div className="hoja__cuerpo" initial={cerrado} animate={quieto ? { opacity: 1 } : { opacity: 1, clipPath: 'inset(0px 0px 0px 0px round 32px)' }} exit={cerrado} transition={{ ...FIRME, opacity: { duration: 0.14 } }}>
            {children}
          </Motion.div>
        </>
      )}
    </Motion.div>
  );
}

function Servicios({ entrada }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef(null);
  const boton = useRef(null);
  const espera = useRef(0);
  const id = useId();
  const { pathname } = useLocation();
  const aqui = pathname === entrada.href || entrada.hijos.some((h) => pathname === h.href);
  const cerrar = useCallback(() => setAbierto(false), []);

  useEffect(() => cerrar(), [pathname, cerrar]);
  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => !caja.current?.contains(e.target) && cerrar();
    const tecla = (e) => {
      if (e.key !== 'Escape') return;
      cerrar();
      boton.current?.focus();
    };
    document.addEventListener('pointerdown', fuera);
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('pointerdown', fuera);
      document.removeEventListener('keydown', tecla);
    };
  }, [abierto, cerrar]);

  /* Con ratón también abre al pasar; el retraso al salir deja cruzar el hueco sin que se cierre. */
  const raton = (abre) => (e) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(espera.current);
    espera.current = setTimeout(() => setAbierto(abre), abre ? 60 : 180);
  };
  useEffect(() => () => clearTimeout(espera.current), []);

  return (
    <div className="nav__servicios" ref={caja} onPointerEnter={raton(true)} onPointerLeave={raton(false)} onBlur={(e) => !caja.current?.contains(e.relatedTarget) && e.relatedTarget && cerrar()}>
      <button ref={boton} type="button" className="nav__enlace" data-aqui={aqui || undefined} aria-expanded={abierto} aria-controls={id} onClick={() => setAbierto((v) => !v)}>
        {aqui && <Pastilla />}
        <span>{entrada.etiqueta}</span>
        <Icono i={ArrowDown01Icon} t={15} trazo={2} className="nav__flecha" />
      </button>
      <AnimatePresence>
        {abierto && (
          <Hoja id={id} origen={boton} className="hoja--servicios">
            <ul>
              {entrada.hijos.map((h, i) => (
                <li key={h.href} style={{ '--i': i }}>
                  <Link to={h.href} aria-current={pathname === h.href ? 'page' : undefined} onClick={cerrar}>
                    <strong>{h.etiqueta}</strong>
                    <span>{h.resumen}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link className="hoja__todos con-flecha" to={entrada.href} onClick={cerrar}>
              Ver todos los servicios
              <Icono i={ArrowRight02Icon} t={17} className="boton-flecha" />
            </Link>
          </Hoja>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Navegacion() {
  const [abierto, setAbierto] = useState(false);
  const boton = useRef(null);
  const panel = useRef(null);
  const { pathname } = useLocation();
  const principales = MENU.filter((e) => !e.hijos);
  const servicios = MENU.find((e) => e.hijos)?.hijos ?? [];

  useEffect(() => setAbierto(false), [pathname]);

  /* Con la hoja abierta la página no se mueve, Escape la cierra y el foco no se sale. */
  useEffect(() => {
    if (!abierto) return undefined;
    document.body.classList.add('sin-rueda');
    const abridor = boton.current;
    const nodos = () => [...(panel.current?.querySelectorAll(ENFOCABLE) ?? [])];
    const luego = setTimeout(() => nodos()[0]?.focus({ preventScroll: true }), 60);
    const tecla = (e) => {
      if (e.key === 'Escape') return setAbierto(false);
      if (e.key !== 'Tab') return undefined;
      const n = nodos();
      const [primero, ultimo] = [n[0], n[n.length - 1]];
      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault();
        ultimo?.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primero?.focus();
      }
      return undefined;
    };
    window.addEventListener('keydown', tecla);
    return () => {
      clearTimeout(luego);
      window.removeEventListener('keydown', tecla);
      document.body.classList.remove('sin-rueda');
      abridor?.focus?.({ preventScroll: true });
    };
  }, [abierto]);

  return (
    <>
      <header className="nav">
        <div className="nav__capsula a-flotante" data-vidrio="">
          <Link className="nav__marca" to={RUTAS.inicio} aria-label="Morphiq. Ir al inicio">
            <MarcaMorphiq forma="full" nombre="" prioridad />
          </Link>
          <nav className="nav__enlaces" aria-label="Navegación principal">
            {MENU.map((e) =>
              e.hijos ? (
                <Servicios key={e.href} entrada={e} />
              ) : (
                <NavLink key={e.href} to={e.href} end={e.href === RUTAS.inicio} className="nav__enlace">
                  {({ isActive }) => (
                    <>
                      {isActive && <Pastilla />}
                      <span data-aqui={isActive || undefined}>{e.etiqueta}</span>
                    </>
                  )}
                </NavLink>
              )
            )}
          </nav>
          <div className="nav__acciones">
            <BotonTema />
            <Link className="a-boton nav__cotizar" data-tono="secundario" to={RUTAS.contacto}>
              Cotizar proyecto
            </Link>
            <button ref={boton} type="button" className="a-redondo nav__menu" aria-expanded={abierto} aria-controls="menu-telefono" aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setAbierto((v) => !v)}>
              <Icono i={abierto ? Cancel01Icon : Menu02Icon} t={21} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {abierto && (
          <Hoja id="menu-telefono" origen={boton} className="hoja--telefono" role="dialog" aria-modal="true" aria-label="Menú de navegación" data-lenis-prevent="">
            <div ref={panel} className="menu">
              <div className="menu__alto">
                <MarcaMorphiq forma="full" nombre="" />
                <button type="button" className="a-redondo" onClick={() => setAbierto(false)} aria-label="Cerrar menú">
                  <Icono i={Cancel01Icon} t={21} />
                </button>
              </div>
              <ul className="menu__paginas">
                {principales.map((e, i) => (
                  <li key={e.href} style={{ '--i': i }}>
                    <NavLink to={e.href} end={e.href === RUTAS.inicio}>{e.etiqueta}</NavLink>
                  </li>
                ))}
              </ul>
              <div className="menu__servicios">
                <p className="rotulo">Servicios</p>
                <ul>
                  {servicios.map((h, i) => (
                    <li key={h.href} style={{ '--i': principales.length + i }}>
                      <NavLink to={h.href}>
                        <strong>{h.etiqueta}</strong>
                        <span>{h.resumen}</span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="menu__pie">
                <Link className="a-boton" data-tono="primario" data-talla="grande" to={RUTAS.contacto}>
                  Cotizar proyecto
                </Link>
                <a className="a-boton" data-tono="secundario" data-talla="grande" href={whatsappUrl('nav')} target="_blank" rel="noreferrer" onClick={() => trackWhatsApp('nav')}>
                  <Icono i={WhatsappIcon} />
                  Escríbenos por WhatsApp
                </a>
              </div>
            </div>
          </Hoja>
        )}
      </AnimatePresence>
    </>
  );
}
