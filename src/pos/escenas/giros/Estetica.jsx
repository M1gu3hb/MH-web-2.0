/**
 * FILO, la agenda: una columna por persona. La cita que termina se cobra ahí mismo; se va de la agenda y entonces sube la
 * comisión de quien atendió.
 */
import { useState } from 'react';
import { Add01Icon } from '@hugeicons/core-free-icons';

import { Ico } from '~/ui/base';
import { Cifra } from '~/ui/cifra';
import { Boton } from '~/ui/controles';
import { Tarjeta } from '~/ui/tarjeta';

import { Cabezal, mxn } from './piezas';

const EQUIPO = [
  { id: 'vale', nombre: 'Vale', silla: 'Silla 1', cat: 'postres', parte: 0.4 },
  { id: 'ivan', nombre: 'Iván', silla: 'Silla 2', cat: 'mar', parte: 0.4 },
  { id: 'nico', nombre: 'Nico', silla: 'Lavado', cat: 'tacos', parte: 0.35 },
];
/* `de` y `dura`, en medias horas desde las 10:00. */
const CITAS = [
  { id: 1, q: 'vale', de: 0, dura: 3, cliente: 'Marisol', servicio: 'Tinte y corte', precio: 980, fase: 'termino' },
  { id: 2, q: 'vale', de: 3.5, dura: 2, cliente: 'Karen', servicio: 'Peinado', precio: 450 },
  { id: 3, q: 'ivan', de: 0.5, dura: 1.5, cliente: 'Beto', servicio: 'Corte y barba', precio: 320, fase: 'termino' },
  { id: 4, q: 'ivan', de: 2.5, dura: 1.5, cliente: 'Santi', servicio: 'Corte', precio: 220 },
  { id: 5, q: 'ivan', de: 5, dura: 1.5, cliente: 'Omar', servicio: 'Corte y barba', precio: 320 },
  { id: 6, q: 'nico', de: 1, dura: 2, cliente: 'Lidia', servicio: 'Hidratación', precio: 560 },
  { id: 7, q: 'nico', de: 4, dura: 1.5, cliente: 'Fer', servicio: 'Secado', precio: 280 },
];
const HORAS = ['10', '11', '12', '13'];

export default function Estetica() {
  const [citas, setCitas] = useState(CITAS);
  const [elige, setElige] = useState(null);
  const [comision, setComision] = useState({ vale: 620, ivan: 384, nico: 245 });
  const [nueva, setNueva] = useState(false);
  const cita = citas.find((c) => c.id === elige);
  const propina = cita ? Math.round((cita.precio * 0.1) / 5) * 5 : 0;
  const cobrar = () => {
    if (!cita) return;
    const quien = EQUIPO.find((e) => e.id === cita.q);
    setCitas((c) => c.map((x) => (x.id === cita.id ? { ...x, fase: 'pagada' } : x)));
    setElige(null);
    setTimeout(() => setComision((k) => ({ ...k, [quien.id]: k[quien.id] + Math.round(cita.precio * quien.parte) })), 640);
  };
  const agendar = () => {
    if (nueva) return;
    setNueva(true);
    setCitas((c) => [...c, { id: 8, q: 'nico', de: 6, dura: 1.5, cliente: 'Abril', servicio: 'Peinado', precio: 380, fase: 'nueva' }]);
  };
  const espera = citas.filter((c) => c.fase === 'termino').length;
  return (
    <div className="g g-filo">
      <Cabezal rotulo="Agenda · jueves" lado={<Boton tono="secundario" talla="chico" onClick={agendar} disabled={nueva}><Ico icon={Add01Icon} size={17} /> Agendar 13:00</Boton>}>
        {espera ? <><b>{espera}</b> por cobrar</> : <>Todo <b>cobrado</b></>}
      </Cabezal>
      <Tarjeta i={1} hueco="g-filo__agenda" destacada>
        <div className="g-agenda">
          <ol className="g-agenda__horas" aria-hidden="true">{HORAS.map((h) => <li key={h}>{h}:00</li>)}</ol>
          <span className="g-agenda__ahora" aria-hidden="true" />
          {EQUIPO.map((e) => (
            <div key={e.id} className="g-agenda__col" data-categoria={e.cat}>
              <p><b>{e.nombre}</b><span>{e.silla}</span></p>
              <div className="g-agenda__dia">
                {citas.filter((c) => c.q === e.id).map((c) => (
                  <button key={c.id} type="button" className="g-cita" data-fase={c.fase} aria-pressed={c.id === elige} style={{ '--de': c.de, '--dura': c.dura }} disabled={c.fase === 'pagada'} onClick={() => setElige(c.id)} aria-label={`${c.cliente}, ${c.servicio}${c.fase === 'termino' ? ', terminó' : c.fase === 'pagada' ? ', cobrada' : ''}`}>
                    <b>{c.cliente}</b>
                    <span>{c.servicio}</span>
                  </button>
                ))}
              </div>
              <div className="g-agenda__comision">
                <span className="a-etiqueta">Comisión</span>
                <Cifra valor={comision[e.id]} prefijo="$" ya />
              </div>
            </div>
          ))}
        </div>
      </Tarjeta>
      <Tarjeta i={2} hueco="g-filo__cobro">
        {cita ? (
          <div key={cita.id} className="g-filo__cita">
            <p className="a-etiqueta">{cita.servicio} · {EQUIPO.find((e) => e.id === cita.q).nombre}</p>
            <h2>{cita.cliente}</h2>
            <ul className="g-lineas">
              <li><span>{cita.servicio}</span><b>{mxn(cita.precio)}</b></li>
              <li><span>Propina<em>10 %</em></span><b>{mxn(propina)}</b></li>
            </ul>
            <div className="g-total">
              <span className="a-etiqueta">Total</span>
              <Cifra valor={cita.precio + propina} decimales={2} prefijo="$" ya />
            </div>
            <Boton className="g-ancho" onClick={cobrar}>Cobrar la cita</Boton>
          </div>
        ) : (
          <div className="g-filo__vacio">
            <h2>Toca una cita</h2>
            <p>La que terminó se cobra aquí y la comisión queda apuntada.</p>
          </div>
        )}
      </Tarjeta>
    </div>
  );
}
export async function guionEstetica(m) {
  await m.espera(1300);
  await m.toca('Beto', { luego: 1300 });
  await m.toca('Cobrar la cita', { luego: 2200 });
  await m.toca('Agendar', { luego: 1500 });
  await m.toca('Marisol', { luego: 1300 });
  await m.toca('Cobrar la cita', { luego: 3000 });
}
