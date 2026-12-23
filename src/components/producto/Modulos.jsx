/**
 * LOS MÓDULOS: ocho piezas del sistema trabajando, cada una con su propia forma. Las que ya tienen pantalla usan sus
 * controles; inventario, compras y sucursales se arman con las mismas piezas. Todas se pueden tocar.
 */
import { useEffect, useRef, useState } from 'react';
import { CheckmarkCircle02Icon, ChefHatIcon, KitchenUtensilsIcon, Store01Icon, WarehouseIcon } from '@hugeicons/core-free-icons';

import { Ico } from '~/ui/base';
import { Cifra, Matriz } from '~/ui/cifra';
import { Boton as BotonPos, Segmentado } from '~/ui/controles';
import { FilaInterruptor } from '~/ui/entradas';
import { GraficaHoras } from '~/ui/graficas';
import { Recorrido } from '~/ui/idavuelta';

import { POS_MODULOS } from '../../content/morphiqpos';
import { Llega } from '../piezas';
import { useALaVista } from './useVista';

const quieto = () => document.documentElement.getAttribute('data-movimiento') === 'calma';
/** Repite `f` mientras la pieza esté a la vista y nadie la haya tocado. */
function useDemo(activa, f, cada) {
  const tocada = useRef(false);
  const fn = useRef(f);
  fn.current = f;
  useEffect(() => {
    if (!activa || quieto()) return undefined;
    const id = setInterval(() => !tocada.current && fn.current(), cada);
    return () => clearInterval(id);
  }, [activa, cada]);
  return () => {
    tocada.current = true;
  };
}

/* ── Inventario: se vende un platillo y baja lo que lleva ── */
const INSUMOS = [
  { id: 'tortilla', nombre: 'Tortilla de maíz', de: 90, hay: 74, min: 20, u: 'pza' },
  { id: 'queso', nombre: 'Queso Oaxaca', de: 8, hay: 2.6, min: 2, u: 'kg' },
  { id: 'arrachera', nombre: 'Arrachera', de: 14, hay: 9.4, min: 3, u: 'kg' },
  { id: 'jamaica', nombre: 'Jamaica', de: 6, hay: 4.4, min: 1, u: 'kg' },
];
const PLATILLOS = [
  { nombre: 'Tacos de arrachera', lleva: { tortilla: 6, arrachera: 0.9 } },
  { nombre: 'Enchiladas', lleva: { tortilla: 4, queso: 0.4 } },
  { nombre: 'Agua de jamaica', lleva: { jamaica: 0.3 } },
];
function Inventario({ viva }) {
  const [hay, setHay] = useState(() => Object.fromEntries(INSUMOS.map((i) => [i.id, i.hay])));
  const [vende, setVende] = useState(null);
  const n = useRef(1);
  const vender = (p) => {
    setVende({ ...p, k: n.current++ });
    setTimeout(() => setHay((h) => Object.fromEntries(INSUMOS.map((i) => [i.id, Math.max(0, Math.round((h[i.id] - (p.lleva[i.id] ?? 0)) * 100) / 100)]))), 420);
  };
  const surtir = (i) => setHay((h) => ({ ...h, [i.id]: i.de }));
  const toco = useDemo(viva, () => {
    const seco = INSUMOS.find((i) => hay[i.id] < i.min);
    if (seco && n.current % 4 === 0) return n.current++, surtir(seco);
    return vender(PLATILLOS[n.current % 3]);
  }, 2600);
  return (
    <div className="m-inv">
      <div className="m-inv__tanques">
        {INSUMOS.map((i) => {
          const bajo = hay[i.id] < i.min;
          const toca = vende?.lleva[i.id];
          return (
            <button key={i.id} type="button" className="m-tanque" data-bajo={bajo || undefined} onClick={() => (toco(), surtir(i))} aria-label={`${i.nombre}: ${hay[i.id]} ${i.u}${bajo ? '. Pedir' : ''}. Surtir`}>
              <span className="m-tanque__vaso" style={{ '--v': hay[i.id] / i.de, '--min': i.min / i.de }}>
                <i />
                {toca && <b key={vende.k}>−{toca}</b>}
              </span>
              <span className="m-tanque__cifra"><Cifra valor={hay[i.id]} decimales={i.u === 'kg' ? 2 : 0} chico={0.55} ya /><em>{i.u}</em></span>
              <span className="m-tanque__nombre">{i.nombre}{bajo && <strong>Pedir</strong>}</span>
            </button>
          );
        })}
      </div>
      <div className="m-inv__vende" role="group" aria-label="Vender">
        {PLATILLOS.map((p) => (
          <BotonPos key={p.nombre} tono="secundario" talla="chico" onClick={() => (toco(), vender(p))} data-late={vende?.nombre === p.nombre ? vende.k : undefined}>{p.nombre}</BotonPos>
        ))}
      </div>
    </div>
  );
}

/* ── Citas: la semana; una cita nueva cae en su lugar ── */
const SEMANA = ['L', 'M', 'X', 'J', 'V'];
const OCUPADO = [[0, 1, 2], [0, 4, 1], [1, 0, 1], [1, 2, 2], [2, 1, 1], [2, 3, 2], [3, 0, 1], [3, 4, 1], [4, 0, 2], [4, 3, 1]];
function Citas({ viva }) {
  const [nueva, setNueva] = useState([3, 2]);
  const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
  const libres = [[3, 2], [0, 3], [4, 2], [1, 1], [2, 0]];
  const n = useRef(0);
  const toco = useDemo(viva, () => setNueva(libres[++n.current % libres.length]), 3000);
  return (
    <div className="m-citas">
      <div className="m-citas__semana">
        {SEMANA.map((d, c) => (
          <div key={d} data-hoy={c === nueva[0] || undefined}>
            <span>{d}</span>
            <div>
              {Array.from({ length: 5 }, (_, f) => (OCUPADO.some(([a, b, l]) => a === c && f >= b && f < b + l) ? null : <button key={f} type="button" aria-label={`${dias[c]} ${10 + f}:00`} style={{ gridRow: f + 1 }} onClick={() => (toco(), setNueva([c, f]))} />))}
              {OCUPADO.filter(([a]) => a === c).map(([, f, l]) => <i key={f} style={{ gridRow: `${f + 1} / span ${l}` }} />)}
              {c === nueva[0] && <b key={nueva.join()} style={{ gridRow: nueva[1] + 1 }} />}
            </div>
          </div>
        ))}
      </div>
      <p className="m-dice" key={nueva.join()}><b>{dias[nueva[0]]} {10 + nueva[1]}:00</b> confirmada</p>
    </div>
  );
}

/* ── Clientes: la ficha de quien siempre viene ── */
const VISITAS = '0010010001101001011010110111011'.split('').map(Number);
function Clientes({ viva }) {
  const [v, setV] = useState(12);
  const toco = useDemo(viva && v < 16, () => setV((n) => n + 1), 3400);
  return (
    <button type="button" className="m-cliente" onClick={() => (toco(), setV((n) => (n > 19 ? 12 : n + 1)))} aria-label="Apuntar una visita de Mariana R.">
      <span className="m-cliente__quien"><b>Mariana R.</b>Cliente desde marzo</span>
      <span className="m-cliente__visitas"><Matriz texto={String(v)} alto={62} /><em>Visitas</em></span>
      <span className="m-cliente__mes" aria-hidden="true">{VISITAS.map((d, i) => <i key={i} data-vino={d || (i > 30 - (v - 12) * 2 ? 1 : undefined) || undefined} />)}</span>
      <span className="m-cliente__fila"><span>Lo de siempre</span><b>Latte · concha</b></span>
      <span className="m-cliente__fila"><span>Saldo</span><b>$0</b></span>
    </button>
  );
}

/* ── Portal: el teléfono del cliente, del pedido a la cocina ── */
function Portal({ viva }) {
  const [fase, setFase] = useState('nada');
  const n = useRef(0);
  const pedir = () => {
    if (fase !== 'nada') return;
    const vez = ++n.current;
    const sigue = (f, ms) => setTimeout(() => n.current === vez && setFase(f), ms);
    setFase('enviando');
    sigue('recibido', 1500);
    sigue('encurso', 3000);
    sigue('listo', 5200);
    sigue('nada', 8000);
  };
  const toco = useDemo(viva, pedir, 2200);
  const dice = { nada: 'Menú de hoy', enviando: 'Mandando tu pedido', recibido: 'Pedido recibido', encurso: 'En preparación', listo: 'Ya va a tu mesa' }[fase];
  return (
    <div className="m-portal">
      <p className="m-portal__mesa"><span>Mesa</span><b>7</b></p>
      <p className="m-portal__dice" key={fase}>{dice}</p>
      <Recorrido fase={fase === 'nada' ? 'espera' : fase} avance={fase === 'encurso' ? 0.6 : 0} receptor={ChefHatIcon} final={KitchenUtensilsIcon} dice={`Mesa 7: ${dice}`} />
      <p className="m-portal__nota">Te avisamos cuando salga</p>
      <BotonPos onClick={() => (toco(), pedir())} aria-disabled={fase !== 'nada' || undefined}>Pedir</BotonPos>
    </div>
  );
}

/* ── Usuarios: cada puesto ve lo suyo ── */
const PERMISOS = ['Cobrar', 'Abrir caja', 'Dar descuentos', 'Ver utilidad'];
const DE_FABRICA = { mesero: [0, 0, 0, 0], caja: [1, 1, 0, 0], dueno: [1, 1, 1, 1] };
function Usuarios({ viva }) {
  const [rol, setRol] = useState('caja');
  const [puede, setPuede] = useState(DE_FABRICA);
  const orden = ['caja', 'mesero', 'dueno'];
  const toco = useDemo(viva, () => setRol((r) => orden[(orden.indexOf(r) + 1) % 3]), 3000);
  return (
    <div className="m-usuarios" onPointerDown={toco}>
      <Segmentado etiqueta="Puesto" opciones={[{ value: 'mesero', label: 'Mesero' }, { value: 'caja', label: 'Caja' }, { value: 'dueno', label: 'Dueño' }]} valor={rol} alCambiar={(r) => (toco(), setRol(r))} />
      <div>
        {PERMISOS.map((p, i) => <FilaInterruptor key={p} titulo={p} activo={!!puede[rol][i]} alCambiar={(v) => (toco(), setPuede((x) => ({ ...x, [rol]: x[rol].map((y, j) => (j === i ? Number(v) : y)) })))} />)}
      </div>
    </div>
  );
}

/* ── Compras: la caja llega al almacén y entonces sube la existencia ── */
/** La caja que llega: cartón de tres caras con su cinta. */
function Caja() {
  return (
    <svg viewBox="0 0 72 62" width="72" height="62">
      <path d="M36 1 70 14 36 28 2 14Z" fill="#ecc899" />
      <path d="M2 14 36 28V61L2 46Z" fill="#d6a670" />
      <path d="M70 14 36 28V61L70 46Z" fill="#b98350" />
      <path d="M17.5 7.9 24 5.4 58 18.9 51.5 21.6Z" fill="#fff3df" opacity=".78" />
      <path d="M51.5 21.6 58 18.9V29l-6.5 2.7Z" fill="#fff3df" opacity=".5" />
      <path d="m8 34 11 4.7v6.6L8 40.6Z" fill="#7d5228" opacity=".32" />
    </svg>
  );
}

function Compras({ viva }) {
  const [fase, setFase] = useState('viene');
  const [hay, setHay] = useState(4);
  const recibir = () => {
    if (fase !== 'viene') return;
    setFase('entra');
    setTimeout(() => setHay(16), 900);
    setTimeout(() => {
      setFase('viene');
      setHay(4);
    }, 4600);
  };
  const toco = useDemo(viva, recibir, 1800);
  return (
    <div className="m-compras" data-fase={fase}>
      <div className="m-compras__via">
        <span className="m-compras__de"><b>Compra #37</b>Lácteos del Valle · 12 kg</span>
        <span className="m-compras__linea" aria-hidden="true"><i><Caja /></i></span>
        <span className="m-compras__a"><Ico icon={WarehouseIcon} size={40} stroke={1.2} /><Cifra valor={hay} sufijo=" kg" ya /><em>Almacén</em></span>
      </div>
      <div className="m-compras__pie">
        <span>Por pagar <b>$1,980</b></span>
        <BotonPos tono="secundario" talla="chico" onClick={() => (toco(), recibir())} aria-disabled={fase !== 'viene' || undefined}>{fase === 'viene' ? 'Recibir la compra' : <><Ico icon={CheckmarkCircle02Icon} size={17} /> Recibida</>}</BotonPos>
      </div>
    </div>
  );
}

/* ── Reportes: treinta días con la gráfica del tablero ── */
const DIAS = [18, 21, 19, 24, 31, 38, 27, 19, 22, 20, 25, 33, 41, 29, 20, 21, 23, 26, 34, 43, 30, 21, 24, 22, 28, 36, 45, 32, 24, 29];
const mil = (n) => `$${n.toLocaleString('es-MX')}`;
function Reportes() {
  const [rango, setRango] = useState('mes');
  const lista = (rango === 'mes' ? DIAS : DIAS.slice(-7)).map((v, i, l) => ({ clave: String(30 - l.length + i + 1), valor: v * 420, antes: (l[Math.max(0, i - 7)] ?? v) * 390, ahora: i === l.length - 1, texto: `Día ${30 - l.length + i + 1} · ${mil(v * 420)}` }));
  const total = lista.reduce((t, d) => t + d.valor, 0);
  return (
    <div className="m-reportes">
      <div className="m-reportes__alto">
        <div>
          <p className="a-etiqueta">Últimos {rango === 'mes' ? 30 : 7} días</p>
          <Cifra valor={total} prefijo="$" ya className="m-reportes__total" />
        </div>
        <Segmentado etiqueta="Rango" opciones={[{ value: 'mes', label: '30 días' }, { value: 'semana', label: '7 días' }]} valor={rango} alCambiar={setRango} />
      </div>
      <GraficaHoras key={rango} barras={lista} etiqueta="Venta de cada día" paso="día por día" rotulo="Hoy" alto={150} />
      <p className="m-reportes__saca"><span>CSV</span><span>PDF</span></p>
    </div>
  );
}

/* ── Sucursales: tres cajas, un tablero ── */
const SUCURSALES = [['Centro', 18420, 96], ['Norte', 12760, 71], ['Sur', 15310, 83]];
function Sucursales({ viva }) {
  const [s, setS] = useState(SUCURSALES);
  const [suma, setSuma] = useState(SUCURSALES.reduce((t, x) => t + x[1], 0));
  const [ultima, setUltima] = useState(null);
  const n = useRef(0);
  const vender = (i) => {
    const cuanto = [145, 262, 318, 96, 410][n.current++ % 5];
    setUltima({ i, k: n.current, cuanto });
    setS((l) => l.map((x, j) => (j === i ? [x[0], x[1] + cuanto, x[2] + 1] : x)));
    setTimeout(() => setSuma((t) => t + cuanto), 760);
  };
  const toco = useDemo(viva, () => vender((n.current * 2) % 3), 2200);
  return (
    <div className="m-sucursales">
      <div className="m-sucursales__cajas">
        {s.map(([nombre, venta, tickets], i) => (
          <button key={nombre} type="button" onClick={() => (toco(), vender(i))} aria-label={`${nombre}: una venta más`}>
            <Ico icon={Store01Icon} size={26} stroke={1.3} />
            <span><b>{nombre}</b>{tickets} tickets</span>
            <Cifra valor={venta} prefijo="$" ya />
            {ultima?.i === i && <i key={ultima.k}>+${ultima.cuanto}</i>}
          </button>
        ))}
      </div>
      <div className="m-sucursales__suma">
        <p className="a-etiqueta">Las tres, hoy</p>
        <Cifra valor={suma} prefijo="$" ya />
      </div>
    </div>
  );
}

const PIEZAS = { inventario: Inventario, citas: Citas, clientes: Clientes, portal: Portal, usuarios: Usuarios, compras: Compras, reportes: Reportes, sucursales: Sucursales };

function Modulo({ m, i }) {
  const [ref, viva] = useALaVista(0.4);
  const Pieza = PIEZAS[m.id];
  return (
    <Llega as="article" i={i % 3} className={`modulo modulo--${m.id}`}>
      <div className="a-cristal" data-destacada={m.id === 'inventario' || m.id === 'sucursales' ? '' : undefined}>
        <header>
          <h3 className="t3">{m.nombre}</h3>
          <p>{m.cuerpo}</p>
        </header>
        <div ref={ref} className="mpos mpos--suelto modulo__pieza"><Pieza viva={viva} /></div>
      </div>
    </Llega>
  );
}
export function Modulos() {
  return <div className="modulos">{POS_MODULOS.map((m, i) => <Modulo key={m.id} m={m} i={i} />)}</div>;
}
