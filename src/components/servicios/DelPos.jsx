/** Las dos demostraciones que son el punto de venta: cobrar en un mostrador, y pedir del menú con QR hasta la cocina. */
import { useEffect, useLayoutEffect, useState } from 'react';
import { Add01Icon, KitchenUtensilsIcon } from '@hugeicons/core-free-icons';

import { CARTA_INICIAL, opcionesDe } from '~/data/menu';
import { arrancarCocinaSimulada } from '~/site/cocina-simulada';
import { agregar, enviarACocina, reiniciarSesion, sacarComanda, servirComanda, sesion } from '~/site/sesion';
import { ponerRuta } from '~/site/router';
import { Ico } from '~/ui/base';
import { Cifra } from '~/ui/cifra';
import { Boton } from '~/ui/controles';
import { Suelta, Tarjeta } from '~/ui/tarjeta';

import { BarraPos } from '../../pos/escenas/BarraPos';
import CajaPropia, { useVenta } from '../../pos/escenas/CajaPropia';
import { Escenario, TABLETA, TELEFONO } from '../../pos/escenas/Escenario';
import { PANTALLAS } from '../../pos/escenas/pantallas';
import { useALaVista } from '../producto/useVista';
import '../../pos/pos.css';

const MOSTRADOR = [
  { id: 'cafe', nombre: 'Café', precio: 35, cat: 'tacos' },
  { id: 'concha', nombre: 'Concha', precio: 18, cat: 'postres' },
  { id: 'jugo', nombre: 'Jugo', precio: 28, cat: 'brasa' },
  { id: 'torta', nombre: 'Torta', precio: 52, cat: 'entradas' },
  { id: 'agua', nombre: 'Agua', precio: 15, cat: 'mar' },
  { id: 'pay', nombre: 'Rebanada', precio: 45, cat: 'bebidas' },
];
const VENDE = async (m) => {
  await m.espera(1400);
  await m.toca('Agregar Café', { luego: 420 });
  await m.toca('Agregar Café', { luego: 420, ms: 160 });
  await m.toca('Agregar Concha', { luego: 460 });
  await m.toca('Agregar Jugo', { luego: 800 });
  await m.toca('Cobrar', { luego: 10500 });
  await m.toca('Nueva venta', { luego: 1200 });
};
const useTelefono = () => {
  const [si, setSi] = useState(() => matchMedia('(max-width: 639px)').matches);
  useEffect(() => {
    const m = matchMedia('(max-width: 639px)');
    const oye = () => setSi(m.matches);
    m.addEventListener('change', oye);
    return () => m.removeEventListener('change', oye);
  }, []);
  return si;
};

export function Punto() {
  const [caja, vista] = useALaVista(0.4);
  const venta = useVenta(MOSTRADOR);
  const telefono = useTelefono();
  return (
    <div ref={caja} className="demo-pos" data-telefono={telefono || undefined}>
      <Escenario medida={telefono ? TELEFONO : TABLETA} marco={telefono ? 'telefono' : 'tableta'} paleta="cielo" negocio="Café Origen" guion={VENDE} repite enMarcha={vista} etiqueta="Una venta en MorphiqPOS" nav={telefono ? null : <BarraPos aqui="orden" />}>
        <CajaPropia nombre="Café Origen" venta={venta} nota="Mostrador · 13:41" />
      </Escenario>
    </div>
  );
}

/* ── Del menú con QR a la cocina ───────────────────────────── */
const MESA = 12;
const CARTA = ['guacamole', 'taco-hongos', 'jamaica'].map((id) => CARTA_INICIAL.find((p) => p.id === id));
const PIDE = async (m) => {
  await m.espera(1300);
  await m.toca('Agregar Tacos', { luego: 480 });
  await m.toca('Agregar Agua', { luego: 700 });
  await m.toca('Pedir', { luego: 6500 });
};

function Menu({ alPedir }) {
  const [pedido, setPedido] = useState({});
  const [van, setVan] = useState(false);
  const total = CARTA.reduce((t, p) => t + p.precio * (pedido[p.id] ?? 0), 0);
  const piezas = Object.values(pedido).reduce((t, n) => t + n, 0);
  const pide = () => {
    if (!piezas) return;
    alPedir(pedido);
    setPedido({});
    setVan(true);
    setTimeout(() => setVan(false), 3200);
  };
  return (
    <div className="mq">
      <Suelta i={0}>
        <p className="a-etiqueta">Mesa {MESA}</p>
        <h3>Menú</h3>
      </Suelta>
      {CARTA.map((p, i) => (
        <Tarjeta key={p.id} i={i + 1} talla="ficha" silueta={false}>
          <button type="button" className="mq-platillo" data-categoria={p.categoria} aria-label={`Agregar ${p.nombre}, $${p.precio}`} onClick={() => setPedido((x) => ({ ...x, [p.id]: Math.min(9, (x[p.id] ?? 0) + 1) }))}>
            <strong>{p.nombre}</strong>
            <span>{p.nota}</span>
            <b><Cifra valor={p.precio} prefijo="$" ya /></b>
            <i>{pedido[p.id] ? <em key={pedido[p.id]}>{pedido[p.id]}</em> : <Ico icon={Add01Icon} size={18} />}</i>
          </button>
        </Tarjeta>
      ))}
      <Boton className="mq-pedir" onClick={pide} aria-disabled={!piezas || undefined} antes={van ? KitchenUtensilsIcon : undefined}>
        {van ? 'Ya está en cocina' : piezas ? `Pedir · $${total.toLocaleString('es-MX')}` : 'Pedir'}
      </Boton>
    </div>
  );
}

export function Restaurante() {
  const [caja, vista] = useALaVista(0.4);
  const [lista, setLista] = useState(false);
  const { Pantalla } = PANTALLAS.cocina;
  /* La cocina abre con dos comandas, para que la que llega se vea. */
  useLayoutEffect(() => {
    reiniciarSesion();
    ponerRuta('cocina');
    sesion().cocina.slice(2).forEach((c) => (sacarComanda(c.id), servirComanda(c.id)));
    setLista(true);
  }, []);
  useEffect(() => (vista ? arrancarCocinaSimulada() : undefined), [vista]);
  const pedir = (pedido) => {
    for (const p of CARTA) if (pedido[p.id]) agregar(MESA, p.id, opcionesDe(p), pedido[p.id]);
    enviarACocina(MESA);
  };
  return (
    <div ref={caja} className="demo-qr">
      <div className="demo-qr__cocina">
        <Escenario medida={TABLETA} paleta="brasa" enMarcha={false} etiqueta="La pantalla de cocina" nav={<BarraPos aqui="cocina" />}>
          {lista && <Pantalla />}
        </Escenario>
      </div>
      <div className="demo-qr__menu">
        <Escenario medida={{ ancho: 390, alto: 720 }} marco="telefono" paleta="lima" guion={PIDE} repite enMarcha={vista} etiqueta="El menú con QR en el teléfono del cliente">
          <Menu alPedir={pedir} />
        </Escenario>
      </div>
    </div>
  );
}
