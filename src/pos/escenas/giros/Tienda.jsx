/**
 * ABARROTES: lo que trae código se escanea y lo que se vende por peso se pone en la báscula. La aguja llega primero; luego
 * los kilos y el precio. La cuenta se cobra o se apunta al fiado del cliente.
 */
import { useCallback, useRef, useState } from 'react';
import { BarCode02Icon, WeightScale01Icon } from '@hugeicons/core-free-icons';

import { Ico } from '~/ui/base';
import { Cifra } from '~/ui/cifra';
import { Boton } from '~/ui/controles';
import { Tarjeta } from '~/ui/tarjeta';

import { Cabezal, centavos, mxn } from './piezas';

const PESO = [
  { id: 'jitomate', nombre: 'Jitomate', kilo: 34.9, pesa: 0.845, color: '#e2402e', hoja: '#5c8a35' },
  { id: 'aguacate', nombre: 'Aguacate', kilo: 89, pesa: 0.62, color: '#4f7a35', hoja: '#33501f' },
  { id: 'limon', nombre: 'Limón', kilo: 28.5, pesa: 1.25, color: '#9ccb3b', hoja: '#5c8a35' },
];
const CODIGO = [
  { id: 'arroz', nombre: 'Arroz 1 kg', precio: 32.5, codigo: '7 501043 218806' },
  { id: 'leche', nombre: 'Leche entera 1 L', precio: 29, codigo: '7 501020 540666' },
  { id: 'jabon', nombre: 'Jabón de barra', precio: 24, codigo: '7 509546 012421' },
];
const BARRAS = [3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 1];

export default function Tienda() {
  const [cuenta, setCuenta] = useState([{ id: 0, nombre: 'Huevo blanco, 12 pzas', detalle: '1 paquete', total: 52 }]);
  const [enBascula, setEnBascula] = useState(null);
  const [kilos, setKilos] = useState(0);
  const [leyendo, setLeyendo] = useState(CODIGO[0]);
  const [lee, setLee] = useState(0);
  const [hecho, setHecho] = useState(null);
  const n = useRef(1);
  const total = centavos(cuenta.reduce((t, l) => t + l.total, 0));
  const suma = useCallback((l) => {
    setHecho(null);
    setCuenta((c) => [...c, { ...l, id: n.current++ }].slice(-6));
  }, []);
  const pesar = (p) => {
    setEnBascula(p);
    setTimeout(() => setKilos(p.pesa), 620);
    setTimeout(() => suma({ nombre: p.nombre, detalle: `${p.pesa.toFixed(3)} kg × ${mxn(p.kilo)}`, total: centavos(p.pesa * p.kilo) }), 1500);
    setTimeout(() => {
      setEnBascula(null);
      setKilos(0);
    }, 3600);
  };
  const escanear = (p) => {
    setLeyendo(p);
    setLee((k) => k + 1);
    setTimeout(() => suma({ nombre: p.nombre, detalle: '1 pieza', total: p.precio }), 620);
  };
  const cerrar = (como) => {
    setHecho({ como, total });
    setTimeout(() => {
      setCuenta([]);
      setHecho(null);
    }, 2600);
  };
  const precio = enBascula ? centavos(kilos * enBascula.kilo) : 0;
  return (
    <div className="g g-tienda">
      <Cabezal rotulo="Venta · caja 1">Escanea <b>o pesa</b></Cabezal>
      <Tarjeta i={1} hueco="g-tienda__bascula" destacada>
        <div className="g-bascula" style={{ '--k': kilos }} data-con={enBascula ? '' : undefined}>
          <svg viewBox="0 0 520 330" aria-hidden="true">
            <defs>
              <linearGradient id="g-azul" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6f97ff" /><stop offset="1" stopColor="#3b62e6" /></linearGradient>
              <linearGradient id="g-plato" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fbfbfd" /><stop offset="1" stopColor="#c4c3cf" /></linearGradient>
            </defs>
            <g className="g-bascula__sube">
              <g className="g-bascula__carga">
                {enBascula && [[190, 74, 34], [262, 78, 36], [330, 74, 33], [226, 36, 34], [298, 34, 33]].map(([x, y, r], i) => (
                  <g key={enBascula.id + i} style={{ '--i': i }} className="g-bascula__pieza">
                    <ellipse cx={x} cy={y} rx={enBascula.id === 'aguacate' ? r * 0.82 : r} ry={r * 0.94} fill={enBascula.color} />
                    <ellipse cx={x - r * 0.32} cy={y - r * 0.38} rx={r * 0.28} ry={r * 0.18} fill="#fff" opacity=".5" />
                    <path d={`M${x} ${y - r * 0.9}q-9 -3 -14 2m14 -2q9 -3 14 2m-14 -2v-9`} stroke={enBascula.hoja} strokeWidth="5" strokeLinecap="round" fill="none" />
                  </g>
                ))}
              </g>
              <path d="M62 100h396c-6 32-86 46-198 46S68 132 62 100Z" fill="url(#g-plato)" />
              <ellipse cx="260" cy="100" rx="198" ry="15" fill="#eceaf2" />
              <rect x="240" y="142" width="40" height="34" rx="8" fill="#a9a8b4" />
            </g>
            <rect x="96" y="172" width="328" height="150" rx="40" fill="url(#g-azul)" />
            <circle cx="260" cy="246" r="62" fill="#fffdf8" />
            {Array.from({ length: 31 }, (_, i) => {
              const a = ((-225 + i * 9) * Math.PI) / 180;
              const l = i % 5 ? 50 : 45;
              return <line key={i} x1={260 + Math.cos(a) * 56} y1={246 + Math.sin(a) * 56} x2={260 + Math.cos(a) * l} y2={246 + Math.sin(a) * l} stroke="#23202b" strokeWidth={i % 5 ? 1.6 : 3} strokeLinecap="round" />;
            })}
            <g className="g-bascula__aguja"><rect x="257.5" y="198" width="5" height="54" rx="2.5" fill="#e8412f" /></g>
            <circle cx="260" cy="246" r="7" fill="#23202b" />
          </svg>
          <div className="g-bascula__lee">
            <p className="a-etiqueta">{enBascula ? enBascula.nombre : 'Báscula'}</p>
            <Cifra valor={Math.round(kilos * 1000)} sufijo=" g" lectura={`${kilos} kg`} ya />
            <p className="g-precio"><Cifra valor={precio} decimales={2} prefijo="$" ya /></p>
          </div>
        </div>
        <div className="g-chips" role="group" aria-label="Por peso">
          <Ico icon={WeightScale01Icon} size={19} />
          {PESO.map((p) => <button key={p.id} type="button" className="a-boton" data-tono="secundario" data-talla="chico" disabled={!!enBascula} onClick={() => pesar(p)}>{p.nombre}</button>)}
        </div>
      </Tarjeta>
      <Tarjeta i={2} hueco="g-tienda__lector">
        <div className="g-codigo" key={lee} data-lee={lee || undefined}>
          <span className="g-codigo__barras" aria-hidden="true">{BARRAS.map((b, i) => <i key={i} style={{ flexGrow: b, opacity: i % 2 ? 0 : 1 }} />)}</span>
          <span className="g-codigo__luz" aria-hidden="true" />
          <span className="g-codigo__num">{leyendo.codigo}</span>
        </div>
        <div className="g-chips" role="group" aria-label="Con código">
          <Ico icon={BarCode02Icon} size={19} />
          {CODIGO.map((p) => <button key={p.id} type="button" className="a-boton" data-tono="secundario" data-talla="chico" onClick={() => escanear(p)}>{p.nombre}</button>)}
        </div>
      </Tarjeta>
      <Tarjeta i={3} hueco="g-tienda__cuenta">
        <h2>Cuenta</h2>
        <ul className="g-lineas">
          {cuenta.map((l) => (
            <li key={l.id}><span>{l.nombre}<em>{l.detalle}</em></span><b>{mxn(l.total)}</b></li>
          ))}
        </ul>
        {hecho && <p className="g-hecho" role="status">{hecho.como === 'fiado' ? <>Apuntado a <b>doña Lety</b></> : <b>Cobrado</b>} · {mxn(hecho.total)}</p>}
        <div className="g-total">
          <span className="a-etiqueta">Total</span>
          <Cifra valor={total} decimales={2} prefijo="$" ya />
        </div>
        <div className="g-dos">
          <Boton onClick={() => cerrar('cobro')} disabled={!cuenta.length || !!hecho}>Cobrar</Boton>
          <Boton tono="secundario" onClick={() => cerrar('fiado')} disabled={!cuenta.length || !!hecho}>Fiar</Boton>
        </div>
      </Tarjeta>
    </div>
  );
}
export async function guionTienda(m) {
  await m.espera(1300);
  await m.toca('Jitomate', { luego: 3700 });
  await m.toca('Arroz', { luego: 1300 });
  await m.toca('Leche', { luego: 1400 });
  await m.toca('Fiar', { luego: 3600 });
  await m.toca('Limón', { luego: 4200 });
}
