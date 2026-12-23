/**
 * LA CONEXIÓN: un pedido entra por la página, el QR o el portal y recorre el sistema: la caja, la cocina, el inventario y el
 * tablero. El pedido viaja primero; cada lugar cambia cuando le llega.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { CashierIcon, ChartHistogramIcon, ChefHatIcon, Globe02Icon, PackageIcon, QrCodeIcon, UserCircleIcon } from '@hugeicons/core-free-icons';

import { Cifra } from '~/ui/cifra';

import { POS_CONEXION } from '../../content/morphiqpos';
import { Icono, MarcaPos } from '../piezas';
import { useALaVista } from './useVista';

const ICONOS = { web: Globe02Icon, qr: QrCodeIcon, portal: UserCircleIcon, caja: CashierIcon, cocina: ChefHatIcon, inventario: PackageIcon, tablero: ChartHistogramIcon };
const PEDIDOS = { web: 385, qr: 214, portal: 450 };
const quieto = () => document.documentElement.getAttribute('data-movimiento') === 'calma';

export function Conexion() {
  const [caja, viva] = useALaVista(0.35);
  const lienzo = useRef(null);
  const [desde, setDesde] = useState('web');
  const [vuelta, setVuelta] = useState(0);
  const [n, setN] = useState({ folio: 128, caja: 12840, cocina: 4, inventario: 62, tablero: 97 });
  const [late, setLate] = useState(null);
  const tocada = useRef(false);
  const relojes = useRef([]);

  const mandar = useCallback((id) => {
    relojes.current.forEach(clearTimeout);
    setDesde(id);
    setVuelta((v) => v + 1);
    const luego = (f, ms) => relojes.current.push(setTimeout(f, quieto() ? 0 : ms));
    relojes.current = [];
    luego(() => (setLate('pos'), setN((x) => ({ ...x, folio: x.folio + 1 }))), 900);
    ['caja', 'cocina', 'inventario', 'tablero'].forEach((q, i) =>
      luego(() => {
        setLate(q);
        setN((x) => ({ ...x, [q]: { caja: x.caja + PEDIDOS[id], cocina: x.cocina > 6 ? 4 : x.cocina + 1, inventario: x.inventario < 30 ? 62 : x.inventario - 3, tablero: x.tablero + 1 }[q] }));
      }, 1750 + i * 170)
    );
    luego(() => setLate(null), 3200);
  }, []);
  useEffect(() => {
    if (!viva || quieto()) return undefined;
    const orden = ['web', 'qr', 'portal'];
    let i = 0;
    const id = setInterval(() => !tocada.current && mandar(orden[i++ % 3]), 3900);
    const uno = setTimeout(() => !tocada.current && mandar(orden[i++ % 3]), 700);
    return () => {
      clearInterval(id);
      clearTimeout(uno);
    };
  }, [viva, mandar]);
  useEffect(() => () => relojes.current.forEach(clearTimeout), []);

  /* Los cables se tienden entre los lugares de verdad, midan lo que midan. */
  const [cables, setCables] = useState(null);
  useEffect(() => {
    const c = lienzo.current;
    const medir = () => {
      const o = c.getBoundingClientRect();
      const de = (k) => {
        const r = c.querySelector(`[data-nodo="${k}"]`).getBoundingClientRect();
        return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
      };
      const p = de('pos');
      const alto = p.y > de('web').y + de('web').h - 4;
      const une = (a, b) => {
        if (alto) {
          const [x1, y1, x2, y2] = [a.x + a.w / 2, a.y + a.h, b.x + b.w / 2, b.y];
          const m = (y2 - y1) * 0.5;
          return `M${x1} ${y1}C${x1} ${y1 + m} ${x2} ${y2 - m} ${x2} ${y2}`;
        }
        const [x1, y1, x2, y2] = [a.x + a.w, a.y + a.h / 2, b.x, b.y + b.h / 2];
        const m = (x2 - x1) * 0.5;
        return `M${x1} ${y1}C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`;
      };
      setCables({ w: o.width, h: o.height, entradas: POS_CONEXION.entradas.map((e) => [e.id, une(de(e.id), p)]), salidas: POS_CONEXION.salidas.map((e) => [e.id, une(p, de(e.id))]) });
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  const valor = { caja: <Cifra valor={n.caja} prefijo="$" ya />, cocina: <><Cifra valor={n.cocina} ya /><em>comandas</em></>, inventario: <><Cifra valor={n.inventario} ya /><em>insumos</em></>, tablero: <><Cifra valor={n.tablero} ya /><em>tickets</em></> };
  return (
    <div className="conexion" ref={caja}>
      <div className="conexion__lienzo" ref={lienzo}>
        {cables && (
          <svg className="conexion__cables" viewBox={`0 0 ${cables.w} ${cables.h}`} width={cables.w} height={cables.h} aria-hidden="true">
            {[...cables.entradas, ...cables.salidas].map(([id, d]) => <path key={id} d={d} />)}
            {vuelta > 0 && !quieto() && (
              <g key={vuelta}>
                <circle r="13" className="conexion__pedido" style={{ offsetPath: `path('${cables.entradas.find(([id]) => id === desde)[1]}')` }} />
                {cables.salidas.map(([id, d], i) => <circle key={id} r="8" className="conexion__pedido conexion__pedido--sale" style={{ offsetPath: `path('${d}')`, '--i': i }} />)}
              </g>
            )}
          </svg>
        )}
        <ul className="conexion__entradas">
          {POS_CONEXION.entradas.map((e) => (
            <li key={e.id}>
              <button type="button" className="a-cristal" data-nodo={e.id} data-sale={vuelta > 0 && desde === e.id ? vuelta : undefined} aria-label={`Mandar un pedido desde ${e.nombre}`} onClick={() => ((tocada.current = true), mandar(e.id))}>
                <Icono i={ICONOS[e.id]} t={30} trazo={1.3} />
                <span><b>{e.nombre}</b>{e.nota}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="conexion__centro" data-nodo="pos" data-late={late === 'pos' || undefined}>
          <div className="a-cristal" data-destacada="">
            <MarcaPos forma="stack" alto={118} />
            <p><span>Pedido</span> <b>#<Cifra valor={n.folio} ya /></b></p>
          </div>
        </div>
        <ul className="conexion__salidas">
          {POS_CONEXION.salidas.map((s) => (
            <li key={s.id}>
              <div data-nodo={s.id} data-late={late === s.id || undefined}>
                <Icono i={ICONOS[s.id]} t={26} trazo={1.4} />
                <span><b>{s.nombre}</b>{s.nota}</span>
                <span className="conexion__valor">{valor[s.id]}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
