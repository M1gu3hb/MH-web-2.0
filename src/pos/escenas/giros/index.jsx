/** Una pantalla de giro dentro de su escenario, con su barra y su mano. */
import { Suspense, lazy } from 'react';
import { Calendar03Icon, CashierIcon, ChartHistogramIcon, Coffee01Icon, CreditCardIcon, Invoice01Icon, PackageIcon, RulerIcon, UserGroupIcon, WeightScale01Icon } from '@hugeicons/core-free-icons';

import { BarraPos } from '../BarraPos';
import { Escenario, TELEFONO, TABLETA } from '../Escenario';
import { guionCafeteria } from './Cafeteria';
import { guionEstetica } from './Estetica';
import { guionFerreteria } from './Ferreteria';
import { guionTienda } from './Tienda';
import './giros.css';

const p = (id, nombre, icono) => ({ id, nombre, icono });
const COMUNES = [p('corte', 'Corte', Invoice01Icon), p('dia', 'Día', ChartHistogramIcon)];
const GIROS = {
  cafeteria: { Pantalla: lazy(() => import('./Cafeteria')), guion: guionCafeteria, paleta: 'humo', paradas: [p('barra', 'Barra', Coffee01Icon), p('caja', 'Caja', CreditCardIcon), p('gente', 'Clientes', UserGroupIcon), ...COMUNES] },
  tienda: { Pantalla: lazy(() => import('./Tienda')), guion: guionTienda, paleta: 'lima', paradas: [p('venta', 'Venta', WeightScale01Icon), p('existencias', 'Existencias', PackageIcon), p('gente', 'Fiado', UserGroupIcon), ...COMUNES] },
  ferreteria: { Pantalla: lazy(() => import('./Ferreteria')), guion: guionFerreteria, paleta: 'cielo', paradas: [p('medida', 'Medida', RulerIcon), p('existencias', 'Existencias', PackageIcon), p('gente', 'Obras', UserGroupIcon), ...COMUNES] },
  estetica: { Pantalla: lazy(() => import('./Estetica')), guion: guionEstetica, paleta: 'uva', paradas: [p('agenda', 'Agenda', Calendar03Icon), p('caja', 'Caja', CashierIcon), p('gente', 'Clientes', UserGroupIcon), ...COMUNES] },
};

export default function Giro({ id, telefono = false, enMarcha = true, demuestra = true, ...resto }) {
  const { Pantalla, guion, paleta, paradas } = GIROS[id];
  return (
    <Escenario medida={telefono ? TELEFONO : TABLETA} marco={telefono ? 'telefono' : 'tableta'} paleta={paleta} nav={<BarraPos aqui={paradas[0].id} paradas={paradas} />} guion={demuestra ? guion : null} enMarcha={enMarcha} clave={id} {...resto}>
      <Suspense fallback={null} key={id}>
        <Pantalla />
      </Suspense>
    </Escenario>
  );
}
