/**
 * UNA LISTA QUE NACE DE SU BOTÓN: el mismo cristal se estira hacia abajo y adentro están las opciones. Con teclado: flechas,
 * inicio, fin, la primera letra, Enter y Escape.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { ArrowDown01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { AnimatePresence, motion as Motion } from 'motion/react';

import { SUAVE } from '../../lib/resortes';
import { Icono } from './Icono';

export function Elige({ id, name, opciones, valor, alCambiar, vacio }) {
  const lista = useId();
  const caja = useRef(null);
  const boton = useRef(null);
  const [abierta, setAbierta] = useState(false);
  const [va, setVa] = useState(0);
  const puesta = opciones.findIndex((o) => o.valor === valor);

  const abrir = () => {
    setVa(Math.max(0, puesta));
    setAbierta(true);
  };
  const cerrar = (foco = true) => {
    setAbierta(false);
    if (foco) boton.current?.focus({ preventScroll: true });
  };
  const elegir = (o) => {
    alCambiar(o.valor);
    cerrar();
  };
  useEffect(() => {
    if (!abierta) return undefined;
    const fuera = (e) => !caja.current?.contains(e.target) && cerrar(false);
    document.addEventListener('pointerdown', fuera);
    return () => document.removeEventListener('pointerdown', fuera);
  }, [abierta]);
  useEffect(() => {
    if (abierta) caja.current?.querySelector(`[data-n="${va}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [abierta, va]);

  const tecla = (e) => {
    if (!abierta) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        abrir();
      }
      return;
    }
    const n = opciones.length;
    const a = { ArrowDown: (va + 1) % n, ArrowUp: (va - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (a !== undefined) {
      e.preventDefault();
      setVa(a);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      elegir(opciones[va]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cerrar();
    } else if (e.key === 'Tab') cerrar(false);
    else if (e.key.length === 1) {
      const k = opciones.findIndex((o, i) => i > va && o.etiqueta.toLowerCase().startsWith(e.key.toLowerCase()));
      const j = k < 0 ? opciones.findIndex((o) => o.etiqueta.toLowerCase().startsWith(e.key.toLowerCase())) : k;
      if (j >= 0) setVa(j);
    }
  };

  return (
    <div ref={caja} className="elige" data-abierta={abierta || undefined}>
      <input type="hidden" name={name} value={valor} />
      <button ref={boton} id={id} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={abierta} aria-controls={lista} aria-activedescendant={abierta ? `${lista}-${va}` : undefined} aria-labelledby={`${id}-r ${id}`} onClick={() => (abierta ? cerrar() : abrir())} onKeyDown={tecla}>
        <span data-vacio={(puesta < 0) || undefined}>{puesta < 0 ? vacio : opciones[puesta].etiqueta}</span>
        <Icono i={ArrowDown01Icon} t={20} className="elige__flecha" />
      </button>
      <AnimatePresence>
        {abierta && (
          <Motion.div className="elige__hoja" initial={{ height: 58, opacity: 0.4 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 58, opacity: 0, transition: { duration: 0.16 } }} transition={{ ...SUAVE, opacity: { duration: 0.12 } }}>
            <ul id={lista} role="listbox" aria-labelledby={`${id}-r`}>
              {opciones.map((o, i) => (
                <li key={o.etiqueta} id={`${lista}-${i}`} data-n={i} role="option" aria-selected={o.valor === valor} data-va={i === va || undefined} onPointerMove={() => setVa(i)} onClick={() => elegir(o)}>
                  {o.etiqueta}
                  {o.valor === valor && <Icono i={Tick02Icon} t={18} trazo={1.8} />}
                </li>
              ))}
            </ul>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
