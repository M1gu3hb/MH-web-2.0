/**
 * El fondo cambia de color al bajar: cada sección trae su paleta y la que cruza la mitad de la ventana es la que manda.
 * El fundido entre una y otra lo hace el fondo del punto de venta (src/pos/real/fondo).
 */
import { useEffect, useRef } from 'react';

import { ponerPaleta } from '~/site/router';
import { prefs, setPrefs } from '~/site/prefs';

import { useTema } from './tema';

const activas = new Map();
let orden = 0;

function decidir() {
  let gana = null;
  for (const s of activas.values()) if (!gana || s.n > gana.n) gana = s;
  if (!gana) return;
  const { paleta, intensidad = 0.74, estilo = 'fluida' } = gana;
  const p = prefs();
  if (p.fondoIntensidad !== intensidad || p.fondoEstilo !== estilo) setPrefs({ fondoIntensidad: intensidad, fondoEstilo: estilo });
  ponerPaleta(paleta);
  /* La malla llega con el fondo; mientras, y sin JavaScript de sobra, el acento y las sombras ya son los de la sección. */
  document.documentElement.setAttribute('data-paleta', paleta);
}

/** Pone la paleta mientras el nodo cruza la mitad de la ventana. */
export function usePaletaDe(pedida, { intensidad, estilo, fija } = {}) {
  const ref = useRef(null);
  /* La noche es carbón y naranja: el azul se queda para el día, salvo que lo haya elegido la persona. */
  const paleta = useTema() === 'dark' && pedida === 'electrico' && !fija ? 'humo' : pedida;
  useEffect(() => {
    const nodo = ref.current;
    if (!nodo || !paleta) return undefined;
    const clave = {};
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) activas.set(clave, { paleta, intensidad, estilo, n: ++orden });
        else activas.delete(clave);
        decidir();
      },
      { rootMargin: '-46% 0px -46% 0px' }
    );
    io.observe(nodo);
    return () => {
      io.disconnect();
      activas.delete(clave);
    };
  }, [paleta, intensidad, estilo]);
  return ref;
}
