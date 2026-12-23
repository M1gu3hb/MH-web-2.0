/**
 * FERRETERÍA: se vende por medida. La cinta se jala hasta el metro que pide el cliente; con ella corre la cifra y el precio.
 * La nota se cobra o se carga a la cuenta de una obra.
 */
import { useCallback, useRef, useState } from 'react';

import { Cifra } from '~/ui/cifra';
import { Boton, Segmentado } from '~/ui/controles';
import { Tarjeta } from '~/ui/tarjeta';

import { Cabezal, centavos, mxn } from './piezas';

const MATERIALES = [
  { id: 'cable', nombre: 'Cable cal. 12', precio: 18.5, color: '#e8553a' },
  { id: 'manguera', nombre: 'Manguera ½"', precio: 26, color: '#4f9a4a' },
  { id: 'cadena', nombre: 'Cadena ¼"', precio: 94, color: '#8f8c99' },
];
const OBRAS = [{ value: 'mostrador', label: 'Mostrador' }, { value: 'obra', label: 'Obra Pino 14' }];
const LARGO = 6;

export default function Ferreteria() {
  const [mat, setMat] = useState(MATERIALES[0]);
  const [m, setM] = useState(1.2);
  const [nota, setNota] = useState([{ id: 0, nombre: 'Tornillo 2", ½ kg', detalle: '0.500 kg × $96', total: 48 }]);
  const [a, setA] = useState('mostrador');
  const [hecho, setHecho] = useState(false);
  const [suelta, setSuelta] = useState(true);
  const n = useRef(1);
  const pista = useRef(null);
  const total = centavos(nota.reduce((t, l) => t + l.total, 0));
  const importe = centavos(m * mat.precio);
  const poner = (v) => setM(Math.min(LARGO, Math.max(0.1, Math.round(v * 20) / 20)));
  const jala = useCallback((e) => {
    const r = pista.current.getBoundingClientRect();
    poner(((e.clientX - r.left) / r.width) * LARGO);
  }, []);
  const agregar = () => {
    setHecho(false);
    setNota((l) => [...l, { id: n.current++, nombre: mat.nombre, detalle: `${m.toFixed(2)} m × ${mxn(mat.precio)}`, total: importe }].slice(-5));
  };
  const cerrar = () => {
    setHecho(true);
    setTimeout(() => {
      setNota([]);
      setHecho(false);
    }, 2600);
  };
  const tecla = (e) => {
    const paso = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05, PageUp: 0.5, PageDown: -0.5 }[e.key];
    if (!paso) return;
    e.preventDefault();
    poner(m + paso);
  };
  return (
    <div className="g g-ferre">
      <Cabezal rotulo="Venta por medida">Jala <b>la cinta</b></Cabezal>
      <Tarjeta i={1} hueco="g-ferre__medida" destacada>
        <div className="g-ferre__cifras">
          <div>
            <p className="a-etiqueta">{mat.nombre}</p>
            <p className="g-ferre__metros"><Cifra valor={m} decimales={2} chico={1} lectura={`${m.toFixed(2)} metros`} ya /><span aria-hidden="true">m</span></p>
          </div>
          <div className="g-ferre__importe">
            <p className="a-etiqueta">{mxn(mat.precio)} el metro</p>
            <Cifra valor={importe} decimales={2} prefijo="$" ya />
          </div>
        </div>
        <div className="g-cinta" style={{ '--m': m / LARGO, '--c': mat.color }} data-suelta={suelta || undefined}>
          <span className="g-cinta__caja" aria-hidden="true"><i /></span>
          <div
            ref={pista}
            className="g-cinta__pista"
            role="slider"
            tabIndex={0}
            aria-label="Metros"
            aria-valuemin={0.1}
            aria-valuemax={LARGO}
            aria-valuenow={m}
            aria-valuetext={`${m.toFixed(2)} metros`}
            onKeyDown={tecla}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setSuelta(false);
              jala(e);
            }}
            onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && jala(e)}
            onPointerUp={() => setSuelta(true)}
            onPointerCancel={() => setSuelta(true)}
          >
            <span className="g-cinta__tira" aria-hidden="true">
              <svg viewBox="0 0 1200 62" preserveAspectRatio="none">
                {Array.from({ length: 121 }, (_, i) => <line key={i} x1={i * 10} x2={i * 10} y1="0" y2={i % 20 === 0 ? 40 : i % 10 === 0 ? 30 : i % 2 ? 11 : 18} stroke="#23202b" strokeWidth={i % 20 === 0 ? 2.4 : 1.3} />)}
              </svg>
              {[1, 2, 3, 4, 5].map((k) => <b key={k} style={{ left: `${(k / LARGO) * 100}%` }}>{k}</b>)}
            </span>
            <span className="g-cinta__gancho" aria-hidden="true" />
          </div>
          {[1.2, 3.4, 4.8].map((v) => <button key={v} type="button" className="g-cinta__marca" aria-label={`Cortar a ${v.toFixed(2)} m`} style={{ '--v': v / LARGO }} onClick={() => poner(v)} />)}
        </div>
        <div className="g-chips" role="group" aria-label="Material">
          {MATERIALES.map((x) => (
            <button key={x.id} type="button" className="a-boton" data-tono={x.id === mat.id ? 'primario' : 'secundario'} data-talla="chico" aria-pressed={x.id === mat.id} onClick={() => setMat(x)}>
              <i className="g-rollo" style={{ '--c': x.color }} aria-hidden="true" />
              {x.nombre}
            </button>
          ))}
          <Boton talla="chico" tono="acento" className="g-agrega" onClick={agregar}>Agregar a la nota</Boton>
        </div>
      </Tarjeta>
      <Tarjeta i={2} hueco="g-ferre__nota">
        <h2>Nota</h2>
        <Segmentado etiqueta="A nombre de" opciones={OBRAS} valor={a} alCambiar={setA} />
        <ul className="g-lineas">
          {nota.map((l) => <li key={l.id}><span>{l.nombre}<em>{l.detalle}</em></span><b>{mxn(l.total)}</b></li>)}
        </ul>
        {hecho && <p className="g-hecho" role="status">{a === 'obra' ? <>Cargado a <b>Obra Pino 14</b></> : <b>Cobrado</b>} · {mxn(total)}</p>}
        {a === 'obra' && !hecho && <p className="g-credito">Crédito de la obra<span><i style={{ '--p': Math.min(1, (6200 + total) / 10000) }} /></span><b>{mxn(6200 + total)}</b> de $10,000</p>}
        <div className="g-total">
          <span className="a-etiqueta">Total</span>
          <Cifra valor={total} decimales={2} prefijo="$" ya />
        </div>
        <Boton className="g-ancho" onClick={cerrar} disabled={!nota.length || hecho}>{a === 'obra' ? 'Cargar a la obra' : 'Cobrar'}</Boton>
      </Tarjeta>
    </div>
  );
}
export async function guionFerreteria(m) {
  await m.espera(1300);
  await m.toca('Cortar a 3.40', { luego: 1300 });
  await m.toca('Agregar a la nota', { luego: 1000 });
  await m.toca('Manguera', { luego: 800 });
  await m.toca('Cortar a 4.80', { luego: 1200 });
  await m.toca('Agregar a la nota', { luego: 1000 });
  await m.toca('Obra Pino', { luego: 1300 });
  await m.toca('Cargar a la obra', { luego: 3600 });
}
