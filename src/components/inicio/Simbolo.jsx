/**
 * EL SÍMBOLO de la portada. Primero su imagen (de día o de noche); el metal vivo llega cuando la página ya se leyó y sólo si
 * el aparato tiene con qué. El puntero lo ladea y bajar lo gira.
 */
import { useEffect, useRef, useState } from 'react';

import { pideTarjeta } from '~/maqueta/tarjeta';

import { useTema } from '../../lib/tema';

const quieto = () => document.documentElement.getAttribute('data-movimiento') === 'calma';

export default function Simbolo({ paleta = 'electrico' }) {
  const noche = useTema() === 'dark';
  const caja = useRef(null);
  const lienzo = useRef(null);
  const vivo = useRef(null);
  const [listo, setListo] = useState(false);
  const [plano, setPlano] = useState(false);

  useEffect(() => {
    if (plano) return undefined;
    let sigue = true;
    let fuera = () => {};
    const cae = () => sigue && setPlano(true);
    const trae = () => {
      if (!sigue) return;
      if (!pideTarjeta(lienzo.current)) return void cae();
      import('./simbolo-3d')
        .then(({ montarSimbolo }) => {
          if (!sigue) return;
          const s = montarSimbolo({ lienzo: lienzo.current, alPerder: cae });
          vivo.current = s;
          setListo('armado');
          const io = new IntersectionObserver(([e]) => s.andar(e.isIntersecting));
          const mira = (e) => e.pointerType !== 'touch' && s.mira((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
          const gira = () => s.gira(Math.min(1.4, scrollY / innerHeight) * 1.15);
          if (quieto()) s.quieta(true);
          else {
            io.observe(caja.current);
            addEventListener('pointermove', mira, { passive: true });
            addEventListener('scroll', gira, { passive: true });
            gira();
          }
          fuera = () => {
            io.disconnect();
            removeEventListener('pointermove', mira);
            removeEventListener('scroll', gira);
            s.desmontar();
            vivo.current = null;
          };
        })
        .catch(cae);
    };
    const pide = window.requestIdleCallback ?? ((f) => setTimeout(f, 200));
    const id = setTimeout(() => pide(trae, { timeout: 1200 }), 500);
    return () => {
      sigue = false;
      clearTimeout(id);
      fuera();
    };
  }, [plano]);

  useEffect(() => {
    if (!vivo.current) return;
    vivo.current.vestir(paleta, noche);
    if (listo !== true) requestAnimationFrame(() => setListo(true));
  }, [paleta, noche, listo]);

  return (
    <div ref={caja} className="simbolo" data-vivo={(listo === true && !plano) || undefined} aria-hidden="true">
      <img className="simbolo__dia" src="/objetos/simbolo-dia-v1.webp" alt="" width="1100" height="1100" fetchPriority={noche ? 'low' : 'high'} draggable="false" />
      <img className="simbolo__noche" src="/objetos/simbolo-noche-v1.webp" alt="" width="1100" height="1100" loading="lazy" draggable="false" />
      {!plano && <canvas ref={lienzo} />}
    </div>
  );
}
