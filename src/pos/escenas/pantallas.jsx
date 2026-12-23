/** Las seis pantallas de verdad, cada una con su paleta y en su propio trozo de JavaScript. */
import { lazy } from 'react';

import { ORDEN_RUTAS, RUTAS } from '~/site/routes';

export const PANTALLAS = Object.fromEntries(ORDEN_RUTAS.map((id) => [id, { id, paleta: RUTAS[id].paleta, nombre: RUTAS[id].titulo, Pantalla: lazy(RUTAS[id].carga), traer: RUTAS[id].carga }]));
