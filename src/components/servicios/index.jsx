/** La demostración de cada servicio. Llega aparte: primero se lee la página. */
import { Suspense, lazy } from 'react';

import '../../estilos/servicios.css';

const ligera = (n) => lazy(() => import('./Ligeras').then((m) => ({ default: m[n] })));
const delPos = (n) => lazy(() => import('./DelPos').then((m) => ({ default: m[n] })));
const DEMOS = { web: ligera('Sitio'), crm: ligera('Seguimiento'), software: ligera('Medida'), facturacion: ligera('Factura'), sistemas: delPos('Punto'), restaurantes: delPos('Restaurante') };

export function DemoServicio({ id }) {
  const Demo = DEMOS[id];
  return (
    <div className={`demo-servicio demo-servicio--${id}`} data-sin-flotante="">
      <Suspense fallback={null}><Demo /></Suspense>
    </div>
  );
}
