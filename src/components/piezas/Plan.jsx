/**
 * UN PLAN: el precio en grande y todo lo que trae, sin letra chica. Lo que incluye, lo que puede incluir, lo que no y lo que
 * lo encarece van al mismo nivel; nada se esconde detrás de un botón.
 */
import { ArrowUp02Icon, MinusSignIcon, PlusSignIcon, Tick02Icon } from '@hugeicons/core-free-icons';

import { contactoCon } from '../../config/rutas';
import { Boton, Llega, Precio } from './index';
import { Icono } from './Icono';
import '../../estilos/planes.css';

export const SERVICIO_POR_PLAN = {
  'web-esencial': 'pagina-web',
  'web-profesional': 'pagina-web',
  mantenimiento: 'mantenimiento',
  crm: 'crm',
  'punto-de-venta': 'sistema',
  ecosistema: 'otro',
  restaurantes: 'restaurante',
};

function Grupo({ titulo, items, icono, tipo }) {
  if (!items) return null;
  return (
    <div className={`plan__grupo plan__grupo--${tipo}`}>
      <p className="plan__que">{titulo}</p>
      <ul>
        {items.map((x) => (
          <li key={x}>
            <Icono i={icono} t={17} trazo={1.6} />
            <span>{x}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** `detallada`: con lo que puede incluir, lo que no y lo que lo encarece. `forma`: 'alta' (columna) o 'larga' (renglón). */
export function Plan({ plan, detallada = false, servicio, forma = 'alta', i = 0, id }) {
  return (
    <Llega as="article" i={i} id={id} className={`plan plan--${forma}`} data-destacado={plan.destacado || undefined}>
      <header className="plan__cabeza">
        <h3 className="plan__nombre">
          {plan.nombre}
          {plan.destacado && <span className="plan__sello">Más pedido</span>}
        </h3>
        <Precio plan={plan} />
        <p className="plan__resumen">{plan.resumen}</p>
        {plan.paraQuien && (
          <p className="plan__para">
            <strong>Para quién:</strong> {plan.paraQuien}
          </p>
        )}
      </header>
      <div className="plan__cuerpo">
        <Grupo tipo="si" titulo="Incluye siempre" items={plan.incluye} icono={Tick02Icon} />
        {detallada && (
          <>
            <Grupo tipo="puede" titulo="Puede incluir, según el proyecto" items={plan.puedeIncluir} icono={PlusSignIcon} />
            <Grupo tipo="no" titulo="No incluye" items={plan.noIncluye} icono={MinusSignIcon} />
            <Grupo tipo="sube" titulo="Sube de precio si" items={plan.subeSi} icono={ArrowUp02Icon} />
          </>
        )}
      </div>
      <footer className="plan__pie">
        {plan.nota && <p>{plan.nota}</p>}
        {detallada && plan.salida && <p className="plan__salida">{plan.salida}</p>}
        <Boton to={contactoCon(servicio ?? SERVICIO_POR_PLAN[plan.id] ?? 'otro')} tono={plan.destacado ? 'primario' : 'secundario'}>{plan.cta}</Boton>
      </footer>
    </Llega>
  );
}
