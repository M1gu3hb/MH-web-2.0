/**
 * LA CAJA del negocio que se está armando: se tocan los platillos, se cobra en efectivo o con tarjeta y sale el ticket con
 * su nombre. Las cifras, el cobro, la impresora y el papel son los del punto de venta. La cuenta vive en quien la monta
 * (`useVenta`): cambiar de color, de estilo o de luz a media venta no la borra.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Add01Icon, Cash01Icon, CreditCardIcon, MinusSignIcon } from '@hugeicons/core-free-icons';

import { Ico } from '~/ui/base';
import { Cifra } from '~/ui/cifra';
import { EscenaEfectivo } from '~/ui/cobro/efectivo';
import { useGuion } from '~/ui/cobro/guion';
import { EscenaTarjeta } from '~/ui/cobro/tarjeta';
import { Boton, Segmentado } from '~/ui/controles';
import { Impresion } from '~/ui/impresion';
import { impresoraSimulada, msDeImpresion, trabajoNuevo, useImpresora } from '~/ui/impresora';
import { renglonesDe } from '~/ui/papeles';
import { Suelta, Tarjeta } from '~/ui/tarjeta';
import { PapelImpreso } from '~/ui/ticket';

import './caja-propia.css';

export const PLATILLOS = [
  { id: 'tacos', nombre: 'Tacos de sirloin', precio: 145, cat: 'tacos' },
  { id: 'enchiladas', nombre: 'Enchiladas', precio: 132, cat: 'brasa' },
  { id: 'sopa', nombre: 'Sopa de tortilla', precio: 78, cat: 'entradas' },
  { id: 'guacamole', nombre: 'Guacamole', precio: 95, cat: 'mar' },
  { id: 'jamaica', nombre: 'Agua de jamaica', precio: 38, cat: 'bebidas' },
  { id: 'flan', nombre: 'Flan de la casa', precio: 62, cat: 'postres' },
];
const TOPE = 9;
const mxn = (n) => `$${n.toLocaleString('es-MX', { minimumFractionDigits: n % 1 ? 2 : 0 })}`;
const plano = (n) => n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const quieto = () => document.documentElement.getAttribute('data-movimiento') === 'calma';
/** Con qué billetes paga quien paga en efectivo: el siguiente múltiplo de 100 (o de 500, si es mucho). */
const conQue = (t) => (t > 1000 ? Math.ceil(t / 500) * 500 : Math.ceil((t + 1) / 100) * 100);

/** La venta en curso. Vive fuera de la pantalla para que cambiarla de aspecto no la borre. */
export function useVenta(productos = PLATILLOS) {
  const [cuenta, setCuenta] = useState({});
  const [pago, setPago] = useState('efectivo');
  const [ticket, setTicket] = useState(null);
  const folio = useRef(128);
  const lineas = useMemo(() => productos.filter((p) => cuenta[p.id]).map((p) => ({ ...p, n: cuenta[p.id], total: p.precio * cuenta[p.id] })), [productos, cuenta]);
  const total = lineas.reduce((t, l) => t + l.total, 0);
  const piezas = lineas.reduce((t, l) => t + l.n, 0);
  const mover = useCallback(
    (id, d) =>
      setCuenta((c) => {
        const n = Math.max(0, Math.min(TOPE, (c[id] ?? 0) + d));
        const s = { ...c, [id]: n };
        if (!n) delete s[id];
        return s;
      }),
    []
  );
  const cerrar = useCallback(() => {
    const recibido = pago === 'efectivo' ? conQue(total) : total;
    setTicket({ folio: ++folio.current, hora: new Date(), lineas, total, pago, cambio: recibido - total });
  }, [lineas, total, pago]);
  const nueva = useCallback(() => {
    setTicket(null);
    setCuenta({});
  }, []);
  return { productos, cuenta, lineas, total, piezas, pago, setPago, mover, ticket, cerrar, nueva, recibido: conQue(total) };
}

/** La venta que enseña el papel antes de que alguien venda algo. */
export const MUESTRA = { folio: 128, hora: new Date(2026, 11, 21, 14, 8), pago: 'efectivo', total: 328, cambio: 172, lineas: [{ n: 2, nombre: 'Tacos de sirloin', total: 290 }, { n: 1, nombre: 'Agua de jamaica', total: 38 }] };

/** Lo que dice el papel, con la cabeza de este negocio. */
export function partesDe(t, nombre) {
  const f = (o) => new Intl.DateTimeFormat('es-MX', o).format(t.hora);
  const sin = Math.round((t.total / 1.16) * 100) / 100;
  return [
    { tipo: 'nombre', texto: nombre },
    { tipo: 'guiones' },
    { tipo: 'centro', texto: `Venta #${t.folio}` },
    { tipo: 'centro', texto: `${f({ day: '2-digit', month: '2-digit', year: 'numeric' })} ${f({ hour: '2-digit', minute: '2-digit', hour12: false })}` },
    { tipo: 'guiones' },
    ...t.lineas.map((l) => ({ tipo: 'platillo', cant: l.n, nombre: l.nombre, importe: plano(l.total) })),
    { tipo: 'guiones' },
    { tipo: 'suma', nombre: 'Subtotal', valor: plano(sin) },
    { tipo: 'suma', nombre: 'IVA 16 %', valor: plano(Math.round((t.total - sin) * 100) / 100) },
    { tipo: 'total', nombre: 'Total', valor: mxn(t.total) },
    { tipo: 'suma', nombre: 'Pago', valor: t.pago === 'tarjeta' ? 'Tarjeta' : 'Efectivo' },
    ...(t.cambio ? [{ tipo: 'suma', nombre: 'Cambio', valor: plano(t.cambio) }] : []),
    { tipo: 'guiones' },
    { tipo: 'centro', texto: 'Gracias por tu compra' },
  ];
}

export default function CajaPropia({ nombre, venta, nota = 'Caja 1 · 13:41' }) {
  const { productos, cuenta, lineas, total, piezas, pago, setPago, mover, ticket, cerrar, nueva, recibido } = venta;
  const { fase, correr, reiniciar } = useGuion();
  const [contar, setContar] = useState(false);
  const impresora = useImpresora(impresoraSimulada);
  const disco = useRef(null);
  const cobrando = fase !== 'reposo';
  const partes = useMemo(() => (ticket ? partesDe(ticket, nombre) : null), [ticket, nombre]);

  const { imprimir, cerrar: apagar } = impresora;
  const folio = ticket?.folio;
  const alto = partes ? renglonesDe(partes) : 0;
  useEffect(() => {
    if (!folio) return undefined;
    const id = setTimeout(() => imprimir(trabajoNuevo(msDeImpresion(alto))), 260);
    return () => clearTimeout(id);
    // Una vez por venta: cambiar el nombre ya impreso sólo cambia lo que dice el papel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [folio]);

  /* El botón que se tocó desaparece con la cuenta: el teclado sigue en el de al lado, no vuelve al principio de la página. */
  const siguiente = useRef(null);
  const carta = useRef(null);
  const conTeclado = useRef(false);
  const cuando = (e) => (conTeclado.current = e.detail === 0);
  useEffect(() => {
    if (!conTeclado.current) return;
    conTeclado.current = false;
    (folio ? siguiente.current?.querySelector('button.cp-ancho, .cp-ancho') : carta.current?.querySelector('button'))?.focus({ preventScroll: true });
  }, [folio]);

  const cobrar = (e) => {
    if (!total || cobrando) return;
    cuando(e);
    const fin = () => {
      cerrar();
      reiniciar();
      setContar(false);
    };
    if (quieto()) return fin();
    if (pago === 'tarjeta') correr([[0, 'entra'], [1100, 'espera'], [2600, 'pliega'], [3300, 'listo'], [3900, fin]]);
    else correr([[0, 'entra'], [300, () => setContar(true)], [650, 'cambio'], [2100, 'pliega'], [2800, 'listo'], [3300, fin]]);
  };
  const otra = (e) => {
    cuando(e);
    apagar();
    nueva();
  };

  return (
    <div className="cp" data-abre={ticket || cobrando ? '' : undefined}>
      <Suelta i={0} className="cp-cabeza">
        <p className="a-etiqueta">{nota}</p>
        <h3 style={{ '--largo': Math.max(8, nombre.length) }}>{nombre}</h3>
      </Suelta>

      <div ref={carta} className="cp-carta" role="group" aria-label="Productos" inert={ticket || cobrando ? true : undefined}>
        {productos.map((p, i) => {
          const n = cuenta[p.id] ?? 0;
          return (
            <Tarjeta key={p.id} i={i + 1} talla="ficha" className="cp-ficha" silueta={false}>
              <button type="button" className="cp-toque" data-categoria={p.cat} data-con={n || undefined} onClick={() => mover(p.id, 1)} disabled={n >= TOPE} aria-label={`Agregar ${p.nombre}, ${mxn(p.precio)}`}>
                <strong>{p.nombre}</strong>
                <span aria-hidden="true"><Cifra valor={p.precio} prefijo="$" ya /></span>
                <i aria-hidden="true">{n ? <b key={n}>{n}</b> : <Ico icon={Add01Icon} size={18} />}</i>
              </button>
            </Tarjeta>
          );
        })}
      </div>

      <Tarjeta i={4} hueco="cp-venta" destacada>
        {ticket ? (
          <div ref={siguiente} className="cp-papel">
            <Impresion control={impresora} etiqueta={`Ticket de ${nombre}`} nombre="Impresora de la barra" papel={<PapelImpreso partes={partes} suyo />} />
            <Boton onClick={otra} className="cp-ancho">Nueva venta</Boton>
          </div>
        ) : (
          <div className="cp-cuenta" data-cobrando={cobrando || undefined}>
            <p className="cp-titulo"><span>Venta</span><em>{piezas === 1 ? '1 artículo' : `${piezas} artículos`}</em></p>
            <div className="cp-medio">
              {lineas.length ? (
                <ul inert={cobrando || undefined}>
                  {lineas.map((l) => (
                    <li key={l.id}>
                      <span><b key={l.n}>{l.n}</b> {l.nombre}</span>
                      <span>{mxn(l.total)}</span>
                      <button type="button" aria-label={`Quitar uno: ${l.nombre}`} onClick={() => mover(l.id, -1)}><Ico icon={MinusSignIcon} size={15} /></button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="cp-vacia">Aún no hay nada en la cuenta</p>
              )}
              {pago === 'tarjeta' ? <EscenaTarjeta fase={fase} discoRef={disco} /> : <EscenaEfectivo fase={fase} discoRef={disco} recibido={recibido} cambio={recibido - total} contar={contar} />}
            </div>
            <div className="cp-total"><span className="a-etiqueta">Total</span><Cifra valor={total} decimales={2} prefijo="$" lectura={mxn(total)} ya /></div>
            <Segmentado
              etiqueta="Forma de pago"
              deshabilitado={cobrando}
              opciones={[{ value: 'efectivo', label: 'Efectivo', icon: <Ico icon={Cash01Icon} size={16} /> }, { value: 'tarjeta', label: 'Tarjeta', icon: <Ico icon={CreditCardIcon} size={16} /> }]}
              valor={pago}
              alCambiar={setPago}
            />
            <Boton onClick={cobrar} aria-disabled={!total || cobrando || undefined} className="cp-ancho">Cobrar</Boton>
          </div>
        )}
      </Tarjeta>
      <p className="solo-lector" role="status">{ticket ? `Cobrado: ${mxn(ticket.total)}. Sale el ticket de ${nombre}.` : cobrando ? 'Cobrando' : ''}</p>
    </div>
  );
}
