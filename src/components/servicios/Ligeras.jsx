/** Las demostraciones de los servicios que no son el punto de venta. Cada una hace lo que dice su pista, con botones de verdad. */
import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'motion/react';
import { CheckmarkCircle02Icon, ComputerIcon, File01Icon, GoogleSheetIcon, Mail01Icon, NotebookIcon, ShoppingBasket01Icon, SmartPhone01Icon, Tick02Icon, WhatsappIcon } from '@hugeicons/core-free-icons';

import { FIRME, FLOTAR, SUAVE, VIVO } from '../../lib/resortes';
import { useTema } from '../../lib/tema';
import { PapelImpreso } from '~/ui/ticket';
import { Boton, Icono, Monto } from '../piezas';
import { Mano } from './Mano';
import '../../pos/pos.css';
import '../../pos/escenas/escenario.css';

const pesos = (n) => `$${n.toLocaleString('es-MX')}`;
const quieto = () => document.documentElement.dataset.movimiento === 'calma';

/* ── Páginas web: la misma tienda en la computadora y en el teléfono ─────────── */
const VITRINA = [
  { id: 'a', nombre: 'Producto', precio: 320, foto: 'cafeteria' },
  { id: 'b', nombre: 'Producto', precio: 180, foto: 'tienda' },
  { id: 'c', nombre: 'Producto', precio: 450, foto: 'estetica' },
];
const COMPRA = async (m) => {
  await m.espera(1200);
  await m.toca('css:[data-p="a"]', { luego: 1100 });
  await m.toca('css:[data-p="c"]', { luego: 1300 });
  await m.toca('Teléfono', { luego: 1700 });
  await m.toca('css:[data-p="b"]', { luego: 1900 });
  await m.toca('Escritorio', { luego: 1600 });
};
export function Sitio() {
  const [movil, setMovil] = useState(false);
  const [n, setN] = useState(0);
  const carrito = useRef(null);
  /* Primero viaja el producto; la cuenta cambia cuando llega. */
  const agrega = (e) => {
    const foto = e.currentTarget.querySelector('img');
    const suma = () => setN((x) => (x >= 9 ? 1 : x + 1));
    if (quieto() || !carrito.current) return suma();
    const a = foto.getBoundingClientRect();
    const b = carrito.current.getBoundingClientRect();
    const v = foto.cloneNode();
    Object.assign(v.style, { position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, margin: 0, zIndex: 60, pointerEvents: 'none' });
    document.body.append(v);
    const [dx, dy, k] = [b.left + b.width / 2 - a.left - a.width / 2, b.top + b.height / 2 - a.top - a.height / 2, Math.min(0.3, 26 / a.width)];
    v.animate([{ transform: 'none' }, { transform: `translate(${dx * 0.45}px, ${Math.min(dy * 0.5, 0) - 46}px) scale(0.8) rotate(-9deg)`, offset: 0.45 }, { transform: `translate(${dx}px, ${dy}px) scale(${k}) rotate(8deg)`, opacity: 0.5 }], { duration: 620, easing: 'cubic-bezier(.4,.1,.3,1)' }).finished.finally(() => (v.remove(), suma()));
    return undefined;
  };
  return (
    <Mano guion={COMPRA} className="d-sitio" etiqueta="Una tienda en línea de ejemplo">
      <div className="d-interruptor" role="group" aria-label="Ver la página en">
        {[[false, 'Escritorio', ComputerIcon], [true, 'Teléfono', SmartPhone01Icon]].map(([v, t, i]) => (
          <button key={t} type="button" aria-pressed={movil === v} onClick={() => setMovil(v)}>
            {movil === v && <Motion.span layoutId="d-interruptor" className="d-interruptor__puesto" transition={VIVO} />}
            <span><Icono i={i} t={18} /> {t}</span>
          </button>
        ))}
      </div>
      <div className="d-sitio__mesa">
        <Motion.div layout className={`d-navegador ${movil ? 'd-navegador--movil' : ''}`} transition={SUAVE} style={{ borderRadius: movil ? 40 : 26 }}>
          <Motion.div layout="position" className="d-navegador__barra" transition={SUAVE}>
            <span>tu-negocio.mx</span>
            <span ref={carrito} className="d-carrito" data-lleno={n > 0 || undefined}>
              <Icono i={ShoppingBasket01Icon} t={18} /> <span className="d-carrito__t">Carrito</span>
              <Motion.b key={n} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={VIVO}>{n}</Motion.b>
            </span>
          </Motion.div>
          <Motion.div layout className="d-navegador__hero" transition={SUAVE}>
            <Motion.div layout="position" transition={SUAVE}>
              <strong>Tu negocio</strong>
              <span>Lo que vendes, con su precio y su botón.</span>
            </Motion.div>
          </Motion.div>
          <div className="d-vitrina">
            {VITRINA.map((p) => (
              <Motion.button layout key={p.id} data-p={p.id} type="button" className="d-producto" transition={SUAVE} onClick={agrega} aria-label={`Agregar ${p.nombre}, ${pesos(p.precio)}`}>
                <Motion.span layout="position" className="d-producto__foto" transition={SUAVE}><img src={`/objetos/${p.foto}-dia-v1.webp`} alt="" width="240" height="240" loading="lazy" /></Motion.span>
                <Motion.span layout="position" className="d-producto__dice" transition={SUAVE}>
                  <em>{p.nombre}</em>
                  <Monto texto={pesos(p.precio)} />
                  <span className="d-producto__mas">Agregar</span>
                </Motion.span>
              </Motion.button>
            ))}
          </div>
        </Motion.div>
      </div>
    </Mano>
  );
}

/* ── CRM: el cliente avanza y el mensaje sale solo ───────────── */
const ETAPAS = ['Nuevo', 'Cotizado', 'Cerrado'];
const AVISOS = ['Hola, gracias por escribir. Te paso la cotización hoy mismo.', 'Te dejo la cotización. Cualquier duda, aquí ando.', 'Listo, quedamos. Te mando los datos para el anticipo.'];
const AVANZA = async (m) => {
  await m.espera(2400);
  await m.toca('Cotizado', { luego: 3000 });
  await m.toca('Cerrado', { luego: 3400 });
  await m.toca('Nuevo', { luego: 700 });
};
export function Seguimiento() {
  const [etapa, setEtapa] = useState(0);
  return (
    <Mano guion={AVANZA} className="d-crm" etiqueta="Un cliente que avanza de etapa">
      <p className="d-crm__cabeza"><span>Seguimiento</span> <span>48 clientes</span></p>
      <div className="d-crm__carriles" role="group" aria-label="Mover el cliente de etapa">
        {ETAPAS.map((e, i) => (
          <button key={e} type="button" className="d-carril" aria-pressed={i === etapa} data-hecho={i < etapa || undefined} onClick={() => setEtapa(i)}>
            <span className="d-carril__nombre">{e}{i < etapa && <Icono i={Tick02Icon} t={17} trazo={1.8} />}</span>
          </button>
        ))}
        <Motion.div className="d-cliente" animate={{ x: `${etapa * 100}%`, rotate: [0, etapa ? 4 : -4, 0] }} transition={{ x: SUAVE, rotate: { duration: 0.5, ease: 'easeOut' } }} data-cerrado={etapa === 2 || undefined} initial={false}>
          <div className="d-cliente__ficha">
            <b>Café Origen</b>
            <em>Pedido para el viernes</em>
            <Monto texto="$8,400" />
          </div>
        </Motion.div>
      </div>
      <div className="d-mensaje" aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          <Motion.div key={etapa} className="d-mensaje__globo" style={{ originX: 0.17 + etapa * 0.33, originY: 0 }} initial={{ opacity: 0, scale: 0.5, y: -70 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.92, y: 22 }} transition={{ ...VIVO, delay: 0.26 }}>
            <span className="d-mensaje__de"><Icono i={WhatsappIcon} t={19} /> Automático</span>
            <p>{AVISOS[etapa]}</p>
          </Motion.div>
        </AnimatePresence>
        <p className="d-mensaje__pie">Enviado por WhatsApp · sin que nadie lo escribiera</p>
      </div>
    </Mano>
  );
}

/* ── Software a medida: tres herramientas que no encajan, o una que sí ───────── */
const DESORDEN = [
  { id: 'hoja', etiqueta: 'Hoja de cálculo', nota: 'copia_final_v3', icono: GoogleSheetIcon, x: '-58%', y: '-46%', r: -11 },
  { id: 'libreta', etiqueta: 'Libreta', nota: 'lo de ayer', icono: NotebookIcon, x: '52%', y: '-24%', r: 9 },
  { id: 'chat', etiqueta: 'WhatsApp', nota: '3 grupos', icono: WhatsappIcon, x: '-24%', y: '58%', r: 5 },
];
const CAMPOS = [['Cliente', 'Café Origen'], ['Proceso', 'Pedido especial'], ['Entrega', 'Viernes 18:00']];
const UNE = async (m) => {
  await m.espera(2000);
  await m.toca('Unificar', { luego: 4600 });
  await m.toca('Ver cómo', { luego: 900 });
};
export function Medida() {
  const [unido, setUnido] = useState(false);
  return (
    <Mano guion={UNE} className="d-medida" etiqueta="Tres herramientas que se vuelven una">
      <p className="d-crm__cabeza"><span>Tu proceso</span> <span>{unido ? 'Hecha a medida' : 'Hoy'}</span></p>
      <div className="d-medida__mesa">
        {DESORDEN.map((d, i) => (
          <Motion.div key={d.id} className="d-trasto" aria-hidden={unido || undefined} initial={false} animate={unido ? { x: '0%', y: '0%', rotate: 0, scale: 0.55, opacity: 0 } : { x: d.x, y: d.y, rotate: d.r, scale: 1, opacity: 1 }} transition={{ ...(unido ? FIRME : FLOTAR), delay: unido ? i * 0.05 : 0.12 + i * 0.07, opacity: { duration: 0.22, delay: unido ? 0.2 + i * 0.05 : 0.1 } }}>
            <Icono i={d.icono} t={30} trazo={1.1} />
            <b>{d.etiqueta}</b>
            <em>{d.nota}</em>
          </Motion.div>
        ))}
        <Motion.span className="d-grieta" initial={false} animate={{ opacity: unido ? 0 : 1 }} aria-hidden="true">no cuadra</Motion.span>
        <Motion.div className="d-app" aria-hidden={!unido || undefined} initial={false} animate={unido ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0.42, rotate: -4 }} transition={{ ...VIVO, delay: unido ? 0.22 : 0, opacity: { duration: 0.18, delay: unido ? 0.22 : 0 } }}>
          <p className="d-app__cabeza">Una sola pantalla</p>
          <dl>
            {CAMPOS.map(([k, v], i) => (
              <Motion.div key={k} initial={false} animate={unido ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }} transition={{ ...SUAVE, delay: unido ? 0.42 + i * 0.09 : 0 }}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </Motion.div>
            ))}
          </dl>
          <p className="d-app__pie"><Icono i={CheckmarkCircle02Icon} t={20} /> Guardado · nadie copió nada dos veces</p>
        </Motion.div>
      </div>
      <Boton flecha={false} className="d-accion" onClick={() => setUnido((x) => !x)}>{unido ? 'Ver cómo está hoy' : 'Unificar en una herramienta'}</Boton>
    </Mano>
  );
}

/* ── Facturación: el ticket se vuelve factura solo ───────────── */
const TICKET = [
  { tipo: 'nombre', texto: 'Café Origen' },
  { tipo: 'guiones' },
  { tipo: 'centro', texto: 'Ticket A-2841' },
  { tipo: 'guiones' },
  { tipo: 'platillo', cant: 4, nombre: 'Café de olla', importe: '248.00' },
  { tipo: 'platillo', cant: 2, nombre: 'Desayuno', importe: '1,000.00' },
  { tipo: 'guiones' },
  { tipo: 'suma', nombre: 'Subtotal', valor: '1,075.86' },
  { tipo: 'suma', nombre: 'IVA 16 %', valor: '172.14' },
  { tipo: 'total', nombre: 'Total', valor: '$1,248' },
  { tipo: 'guiones' },
  { tipo: 'centro', texto: 'El cliente pide factura' },
];
const FACTURA = async (m) => {
  await m.espera(1700);
  await m.toca('Facturar', { luego: 2000 });
  await m.toca('Timbrar', { luego: 2000 });
  await m.toca('Enviar por correo', { luego: 3000 });
  await m.toca('Otra venta', { luego: 500 });
};
export function Factura() {
  const [i, setI] = useState(0);
  const tema = useTema();
  const [armando, timbrada, enviada] = [i >= 1, i >= 2, i >= 3];
  const sigue = useCallback(() => setI((e) => (e >= 3 ? 0 : e + 1)), []);
  const campo = (k, v, si, orden) => (
    <div>
      <dt>{k}</dt>
      <dd>
        <AnimatePresence mode="popLayout" initial={false}>
          <Motion.span key={si ? v : '—'} initial={{ opacity: 0, filter: 'blur(7px)', x: -16 }} animate={{ opacity: 1, filter: 'blur(0px)', x: 0 }} exit={{ opacity: 0 }} transition={{ ...SUAVE, delay: si ? 0.42 + orden * 0.1 : 0, filter: { duration: 0.25, delay: si ? 0.42 + orden * 0.1 : 0 } }}>{si ? v : '—'}</Motion.span>
        </AnimatePresence>
      </dd>
    </div>
  );
  return (
    <Mano guion={FACTURA} className="d-factura" etiqueta="Un ticket que se vuelve factura">
      <p className="d-crm__cabeza"><span>Facturación</span> <span>{enviada ? 'Enviada' : timbrada ? 'Timbrada' : 'Venta del día'}</span></p>
      <div className="d-factura__mesa">
        <Motion.div className="d-factura__ticket mpos mpos--suelto" data-theme={tema} initial={false} animate={armando ? { x: '22%', rotate: 0, scale: 0.94 } : { x: '0%', rotate: -5, scale: 1 }} transition={SUAVE}>
          <div className="s-recibo-sombra"><div className="s-recibo"><PapelImpreso partes={TICKET} suyo /></div></div>
          {armando && <Motion.span key="luz" className="d-luz" initial={{ y: '0%', opacity: 1 }} animate={{ y: '100%', opacity: [1, 1, 0] }} transition={{ duration: quieto() ? 0 : 0.8, ease: 'easeInOut' }} aria-hidden="true" />}
        </Motion.div>
        <Motion.div className="d-cfdi" initial={false} animate={armando ? { x: '0%', opacity: 1, rotate: 0, scale: 1 } : { x: '-34%', opacity: 0, rotate: 3, scale: 0.9 }} transition={{ ...SUAVE, delay: armando ? 0.3 : 0 }} aria-hidden={!armando || undefined}>
          <p className="d-cfdi__cabeza">Factura</p>
          <Monto texto="$1,248" />
          <dl>
            {campo('RFC', 'XAXX010101000', armando, 0)}
            {campo('Folio fiscal', '3f9c…a71e', timbrada, 0)}
          </dl>
          <AnimatePresence>
            {timbrada && <Motion.span className="d-sello" initial={{ opacity: 0, scale: 2.3, rotate: -28 }} animate={{ opacity: 1, scale: 1, rotate: -11 }} exit={{ opacity: 0, scale: 0.8 }} transition={VIVO}>Timbrada</Motion.span>}
          </AnimatePresence>
          <div className="d-archivos">
            {['PDF', 'XML'].map((a, k) => (
              <Motion.span key={a} initial={false} animate={enviada ? { x: '60%', y: '150%', scale: 0.4, opacity: 0, rotate: 12 } : timbrada ? { x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 } : { x: 0, y: -18, scale: 0.8, opacity: 0, rotate: 0 }} transition={{ ...(enviada ? FIRME : VIVO), delay: (enviada ? 0 : 0.35) + k * 0.08 }}>
                <Icono i={File01Icon} t={20} /> {a}
              </Motion.span>
            ))}
          </div>
          <AnimatePresence>
            {enviada && <Motion.span className="d-correo" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ ...VIVO, delay: 0.24 }}><Icono i={Mail01Icon} t={24} /> Enviada</Motion.span>}
          </AnimatePresence>
        </Motion.div>
      </div>
      <Boton flecha={false} className="d-accion" onClick={sigue}>{enviada ? 'Otra venta' : timbrada ? 'Enviar por correo' : armando ? 'Timbrar' : 'Facturar'}</Boton>
    </Mano>
  );
}
