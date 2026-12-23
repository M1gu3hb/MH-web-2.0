/**
 * El punto de venta funcionando dentro de la página: una de sus pantallas de verdad, con su barra, su cocina simulada y una
 * mano que la usa hasta que la persona la toma. Se carga aparte (trae el sistema consigo).
 */
import { Suspense, useEffect } from 'react';

import { arrancarCocinaSimulada } from '~/site/cocina-simulada';
import { escucharNavegacion, ponerRuta } from '~/site/router';
import { reiniciarSesion } from '~/site/sesion';

import { BarraPos } from './BarraPos';
import { Escenario, TELEFONO, TABLETA } from './Escenario';
import { GUIONES } from './guiones';
import { PANTALLAS } from './pantallas';

let abiertas = 0;
let parar = null;
/** La cocina y el salón de ejemplo sólo trabajan mientras hay una pantalla a la vista. */
function useServicio(enMarcha) {
  useEffect(() => {
    if (!enMarcha) return undefined;
    if (!abiertas++) parar = arrancarCocinaSimulada();
    return () => {
      if (--abiertas) return;
      parar?.();
      parar = null;
    };
  }, [enMarcha]);
}

export default function Viva({ id = 'mesas', telefono = false, enMarcha = true, demuestra = true, alNavegar, conBarra = true, guion, limpia = false, ...resto }) {
  const { Pantalla, paleta, nombre } = PANTALLAS[id];
  useServicio(enMarcha);
  useEffect(() => {
    if (limpia) reiniciarSesion();
    // Sólo al montarse: cambiar de pantalla no borra lo que ya se hizo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!enMarcha) return undefined;
    ponerRuta(id);
    escucharNavegacion(alNavegar ?? null);
    return () => escucharNavegacion(null);
  }, [id, enMarcha, alNavegar]);
  return (
    <Escenario
      medida={telefono ? TELEFONO : TABLETA}
      marco={telefono ? 'telefono' : 'tableta'}
      paleta={paleta}
      nav={conBarra ? <BarraPos aqui={id} /> : null}
      guion={demuestra ? (guion ?? GUIONES[id]) : null}
      enMarcha={enMarcha}
      clave={id}
      etiqueta={`MorphiqPOS: ${nombre}`}
      {...resto}
    >
      <Suspense fallback={null} key={id}>
        <Pantalla />
      </Suspense>
    </Escenario>
  );
}
