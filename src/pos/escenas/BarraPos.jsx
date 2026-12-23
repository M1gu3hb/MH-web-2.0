/** La barra del punto de venta dentro de un escenario: las mismas paradas y la misma píldora que viaja (site/navegacion.tsx). */
import { useContext, useLayoutEffect, useRef, useState } from 'react';

import { Ico } from '~/ui/base';
import { LogoMorphiq, SIMBOLO_EN_FULL } from '~/ui/logo';
import { Enlace } from '~/site/router';
import { ORDEN_RUTAS, RUTAS } from '~/site/routes';

import { Escena } from '../web/escena';

const DEL_TELEFONO = ['mesas', 'orden', 'cocina', 'cobrar', 'dashboard'];
const DEL_POS = ORDEN_RUTAS.map((id) => ({ id, nombre: RUTAS[id].corto, icono: RUTAS[id].icono }));

/** `paradas`: las de otro giro (sólo se ven; no cambian de pantalla). */
export function BarraPos({ aqui, forma, conLogo = true, paradas: suyas }) {
  const { ancho } = useContext(Escena) ?? { ancho: 1194 };
  const lateral = (forma ?? (ancho >= 1024 ? 'lateral' : 'abajo')) === 'lateral';
  const paradas = suyas ?? (lateral || ancho >= 640 ? DEL_POS : DEL_POS.filter((p) => DEL_TELEFONO.includes(p.id)));
  const nodos = useRef(new Map());
  const [marca, setMarca] = useState(null);
  useLayoutEffect(() => {
    const el = nodos.current.get(aqui);
    if (!el) return setMarca(null);
    let x = 0;
    let y = 0;
    for (let n = el; n && !n.classList.contains('a-nav-pista'); n = n.offsetParent) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    setMarca((m) => ({ x, y, w: el.offsetWidth, h: el.offsetHeight, viaja: !!m }));
    return undefined;
  }, [aqui, lateral]);
  return (
    <nav aria-label="Pantallas de MorphiqPOS" className={`a-nav ${lateral ? 'a-barra-lateral' : 'a-barra-flotante'}`} data-nav="" data-forma={lateral ? 'lateral' : 'abajo'}>
      <div aria-hidden="true" className="a-nav-vidrio a-flotante" />
      {lateral && conLogo && (
        <div className="a-nav-cabeza">
          <span className="a-nav-logo"><LogoMorphiq variante="icon" alto={48 * SIMBOLO_EN_FULL.alto} /></span>
        </div>
      )}
      <div className={`a-nav-desliza ${lateral ? 'a-desliza' : ''}`}>
        <div className="a-nav-pista">
          <span aria-hidden="true" className="a-barra-marca" style={marca ? { transform: `translate(${marca.x}px, ${marca.y}px)`, width: marca.w, height: marca.h, transition: marca.viaja ? undefined : 'none' } : { opacity: 0 }} />
          {paradas.map(({ id, nombre, icono }) => {
            const props = { ref: (el) => (el ? nodos.current.set(id, el) : nodos.current.delete(id)), className: 'a-nav-parada', 'data-aqui': id === aqui ? '' : undefined };
            const cuerpo = (
              <span className="a-nav-cuerpo">
                <Ico icon={icono} size={19} />
                <span className="a-nav-nombre">{nombre}</span>
              </span>
            );
            return suyas ? <span key={id} {...props}>{cuerpo}</span> : <Enlace key={id} a={id} {...props} aria-label={nombre}>{cuerpo}</Enlace>;
          })}
        </div>
      </div>
    </nav>
  );
}
