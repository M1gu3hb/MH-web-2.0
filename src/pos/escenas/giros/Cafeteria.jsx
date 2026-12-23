/**
 * CAFÉ ORIGEN, la barra: primero se cobra y luego se prepara. Cada vaso lleva el nombre de quien lo pidió; al terminar, la
 * tapa cae, el vaso pasa a «Para recoger» y entonces cambia la cuenta de los que siguen.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckmarkCircle02Icon } from '@hugeicons/core-free-icons';

import { Ico } from '~/ui/base';
import { Cifra } from '~/ui/cifra';
import { Boton, Segmentado } from '~/ui/controles';
import { Tarjeta } from '~/ui/tarjeta';

import { Cabezal, mxn } from './piezas';

const BEBIDAS = [
  { id: 'latte', nombre: 'Latte', precio: 58, tono: '#c99768' },
  { id: 'americano', nombre: 'Americano', precio: 42, tono: '#4a2a18' },
  { id: 'capuchino', nombre: 'Capuchino', precio: 56, tono: '#d9b48c' },
  { id: 'matcha', nombre: 'Matcha', precio: 68, tono: '#a9c46c' },
];
const TAMANOS = [{ value: 'chico', label: 'Chico', mas: 0 }, { value: 'mediano', label: 'Mediano', mas: 8 }, { value: 'grande', label: 'Grande', mas: 14 }];
const LECHES = [{ value: 'entera', label: 'Entera', mas: 0 }, { value: 'avena', label: 'Avena', mas: 12 }, { value: 'coco', label: 'Coco', mas: 12 }];
const NOMBRES = ['Sofía', 'Emilio', 'Renata', 'Iker', 'Paula', 'Bruno'];
const AL_ABRIR = [
  { id: 1, nombre: 'Dani', bebida: 'latte', fase: 'llena' },
  { id: 2, nombre: 'Luz', bebida: 'matcha', fase: 'espera' },
  { id: 3, nombre: 'Teo', bebida: 'americano', fase: 'espera' },
];

function Vaso({ nombre, bebida, fase }) {
  const { tono } = BEBIDAS.find((b) => b.id === bebida);
  return (
    <svg className="g-vaso" viewBox="0 0 150 214" data-fase={fase} style={{ '--cafe': tono }} aria-hidden="true">
      <defs>
        <linearGradient id="g-papel" x1="0" x2="1"><stop offset="0" stopColor="#fffdf9" /><stop offset=".55" stopColor="#f6efe5" /><stop offset="1" stopColor="#dccfbf" /></linearGradient>
        <linearGradient id="g-faja" x1="0" x2="1"><stop offset="0" stopColor="#dba06a" /><stop offset=".6" stopColor="#c98a55" /><stop offset="1" stopColor="#a56c3c" /></linearGradient>
        <linearGradient id="g-tapa" x1="0" x2="1"><stop offset="0" stopColor="#4b4656" /><stop offset=".5" stopColor="#2b2834" /><stop offset="1" stopColor="#17151d" /></linearGradient>
        <clipPath id="g-boca"><ellipse cx="75" cy="44" rx="55" ry="11" /></clipPath>
      </defs>
      <path d="M17 42 31 196c1 7 7 11 14 11h60c7 0 13-4 14-11l14-154Z" fill="url(#g-papel)" />
      <ellipse cx="75" cy="42" rx="59" ry="13" fill="#fffdf9" />
      <ellipse cx="75" cy="44" rx="55" ry="11" fill="#cfc0ae" />
      <g clipPath="url(#g-boca)"><ellipse className="g-vaso__cafe" cx="75" cy="47" rx="55" ry="11" /></g>
      <path d="M22.6 92 29 160h92l6.4-68Z" fill="url(#g-faja)" />
      <text x="75" y="134" textAnchor="middle" fontSize={nombre.length > 5 ? 24 : 29} fontWeight="500" letterSpacing="-1" fill="#3a2113">{nombre}</text>
      <g className="g-vaso__tapa">
        <path d="M14 42c0-5 27-13 61-13s61 8 61 13v5c0 6-27 12-61 12s-61-6-61-12Z" fill="#17151d" />
        <path d="M24 38c2-10 8-18 15-20 21-5 51-5 72 0 7 2 13 10 15 20-14 8-88 8-102 0Z" fill="url(#g-tapa)" />
        <ellipse cx="75" cy="18" rx="37" ry="6" fill="#4b4656" />
        <rect x="66" y="16" width="18" height="4" rx="2" fill="#0d0c11" />
      </g>
    </svg>
  );
}

export default function Cafeteria() {
  const [cola, setCola] = useState(AL_ABRIR);
  const [siguen, setSiguen] = useState(AL_ABRIR.length);
  const [listos, setListos] = useState(['Ana', 'Rodri']);
  const [bebida, setBebida] = useState('latte');
  const [tamano, setTamano] = useState('mediano');
  const [leche, setLeche] = useState('entera');
  const [cobrado, setCobrado] = useState(false);
  const n = useRef(AL_ABRIR.length);
  const total = BEBIDAS.find((b) => b.id === bebida).precio + TAMANOS.find((t) => t.value === tamano).mas + LECHES.find((l) => l.value === leche).mas;

  /* La barra trabaja sola: se llena, se tapa, se entrega y entonces se cuenta. */
  const primero = cola[0];
  useEffect(() => {
    if (!primero) return undefined;
    const cambia = (fase) => setCola((c) => c.map((v) => (v.id === primero.id ? { ...v, fase } : v)));
    const relojes = [];
    if (primero.fase === 'espera') relojes.push(setTimeout(() => cambia('llena'), 900));
    if (primero.fase === 'llena') relojes.push(setTimeout(() => cambia('tapa'), 3400));
    if (primero.fase === 'tapa') relojes.push(setTimeout(() => cambia('lista'), 1300));
    if (primero.fase === 'lista')
      relojes.push(
        setTimeout(() => {
          setCola((c) => c.slice(1));
          setListos((l) => [primero.nombre, ...l].slice(0, 3));
          setTimeout(() => setSiguen((k) => k - 1), 420);
        }, 640)
      );
    return () => relojes.forEach(clearTimeout);
  }, [primero]);

  const cobrar = useCallback(() => {
    if (cobrado) return;
    setCobrado(true);
    const nombre = NOMBRES[n.current % NOMBRES.length];
    const id = ++n.current;
    setTimeout(() => {
      setCola((c) => [...c, { id, nombre, bebida, fase: 'espera' }].slice(-5));
      setTimeout(() => setSiguen((k) => k + 1), 460);
      setTimeout(() => setCobrado(false), 900);
    }, 520);
  }, [bebida, cobrado]);

  return (
    <div className="g g-cafe">
      <Cabezal rotulo="Barra · 8:24">
        {siguen ? <>Sigue{siguen > 1 ? 'n' : ''} <b key={siguen} className="g-enlinea">{siguen}</b> en la barra</> : 'La barra está al día'}
      </Cabezal>
      <Tarjeta i={1} hueco="g-cafe__barra" destacada>
        <div className="g-cafe__fila">
          {cola.map((v, i) => (
            <div key={v.id} className="g-cafe__lugar" data-primero={i === 0 || undefined} data-fase={v.fase}>
              <Vaso {...v} />
              <strong>{BEBIDAS.find((b) => b.id === v.bebida).nombre}</strong>
              <span>{v.fase === 'espera' ? (i === 0 ? 'Empieza' : `En ${i * 3} min`) : v.fase === 'llena' ? 'Preparando' : 'Listo'}</span>
            </div>
          ))}
        </div>
        <div className="g-cafe__listos">
          <span className="a-etiqueta">Para recoger</span>
          <ul>{listos.map((l, i) => <li key={l + i} data-nuevo={i === 0 || undefined}>{l}</li>)}</ul>
        </div>
      </Tarjeta>
      <Tarjeta i={2} hueco="g-cafe__pedido">
        <h2>Nuevo pedido</h2>
        <div className="g-cafe__carta" role="group" aria-label="Bebida">
          {BEBIDAS.map((b) => (
            <button key={b.id} type="button" aria-pressed={b.id === bebida} onClick={() => setBebida(b.id)} style={{ '--cafe': b.tono }}>
              <span aria-hidden="true" />
              {b.nombre}
              <em>{mxn(b.precio)}</em>
            </button>
          ))}
        </div>
        <p className="a-etiqueta">Tamaño</p>
        <Segmentado etiqueta="Tamaño" opciones={TAMANOS} valor={tamano} alCambiar={setTamano} />
        <p className="a-etiqueta">Leche</p>
        <Segmentado etiqueta="Leche" opciones={LECHES} valor={leche} alCambiar={setLeche} />
        <div className="g-total">
          <span className="a-etiqueta">Total</span>
          <Cifra valor={total} decimales={2} prefijo="$" ya />
        </div>
        <Boton onClick={cobrar} aria-disabled={cobrado || undefined} className="g-ancho">
          {cobrado ? <><Ico icon={CheckmarkCircle02Icon} size={18} /> Cobrado</> : 'Cobrar y mandar a la barra'}
        </Boton>
      </Tarjeta>
    </div>
  );
}
export async function guionCafeteria(m) {
  await m.espera(1500);
  await m.toca('Matcha', { luego: 700 });
  await m.toca('Grande', { luego: 700 });
  await m.toca('Avena', { luego: 900 });
  await m.toca('Cobrar y mandar', { luego: 6000 });
  await m.toca('Americano', { luego: 700 });
  await m.toca('Cobrar y mandar', { luego: 4000 });
}
