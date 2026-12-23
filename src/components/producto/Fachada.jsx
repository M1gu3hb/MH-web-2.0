/**
 * LA FACHADA del negocio que se está armando (el mismo código: src/pos/real/maqueta/fachada*). Cada letra se repinta en el
 * letrero; el color cambia muro, puerta y sillas; de noche se prenden las luces. Sin tarjeta de video, la misma fachada ya
 * dibujada con las letras pintadas encima.
 */
import { useEffect, useRef, useState } from 'react';

import { CANTO_CALLE, LETRA_CANTO, LETRERO, PLACA, pintaCanto, pintaLetrero, pintaPlaca } from '~/maqueta/pintado';
import { FRENTE } from '~/maqueta/sitios';
import { pideTarjeta } from '~/maqueta/tarjeta';
import { imagenFachada, TONOS_MAQUETA } from '~/tokens';

import { parecida } from './colorLibre';
import { rotulosDe } from './rotulos';

const TAMANOS = { letrero: LETRERO, canto: CANTO_CALLE, placa: PLACA };

export default function Fachada({ nombre, paleta, noche }) {
  const lienzo = useRef(null);
  const viva = useRef(null);
  const letras = useRef({});
  const [estado, setEstado] = useState('trae');

  useEffect(() => {
    let sigue = true;
    let mia = null;
    const cae = () => sigue && setEstado('plana');
    if (!pideTarjeta(lienzo.current)) {
      cae();
      return undefined;
    }
    import('~/maqueta/fachada-viva')
      .then(({ montarFachada }) => {
        if (!sigue) return;
        mia = montarFachada({ lienzo: lienzo.current, alPerder: cae });
        viva.current = mia;
        setEstado('arma');
      })
      .catch(cae);
    return () => {
      sigue = false;
      viva.current = null;
      mia?.desmontar();
    };
  }, []);

  const armando = estado === 'arma';
  useEffect(() => {
    let sigue = true;
    rotulosDe(nombre).then((r) => {
      if (!sigue) return;
      const v = { ...r, noche, tono: TONOS_MAQUETA[paleta], mesas: 22 };
      if (viva.current) return void viva.current.vestir(v).then(() => sigue && setEstado('viva'), () => sigue && setEstado('plana'));
      const en = (k, pinta) => {
        const c = letras.current[k]?.getContext('2d');
        if (!c) return;
        c.clearRect(0, 0, c.canvas.width, c.canvas.height);
        pinta(c, c.canvas.width, c.canvas.height);
      };
      en('letrero', (c, w, h) => pintaLetrero(c, w, h, v));
      en('canto', (c, w, h) => pintaCanto(c, w, h, v, LETRA_CANTO));
      en('placa', (c, w, h) => pintaPlaca(c, w, h, v.calle));
    });
    return () => {
      sigue = false;
    };
  }, [nombre, paleta, noche, armando]);

  const base = parecida(paleta);
  return (
    <div className="fachada" data-estado={estado} role="img" aria-label={`La fachada de ${nombre}${noche ? ', de noche y con las luces prendidas' : ''}`}>
      <div className="fachada__plana" aria-hidden="true">
        <img key={base + noche} src={imagenFachada(base, noche ? 'dark' : 'light')} alt="" width="1400" height="930" draggable="false" />
        {Object.entries(FRENTE).map(([k, [x0, y0, x1, y1]]) => (
          <canvas key={k} ref={(n) => { letras.current[k] = n; }} width={TAMANOS[k][0]} height={TAMANOS[k][1]} style={{ left: `${x0 * 100}%`, top: `${y0 * 100}%`, width: `${(x1 - x0) * 100}%`, height: `${(y1 - y0) * 100}%` }} />
        ))}
      </div>
      {estado !== 'plana' && <canvas ref={lienzo} className="fachada__viva" aria-hidden="true" />}
    </div>
  );
}
