/** Lo que comparten las pantallas de cada giro. El cabezal, los avances de la cuenta y el botón son los del punto de venta. */
import { Suelta } from '~/ui/tarjeta';

export const mxn = (n) => n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: n % 1 ? 2 : 0 });
export const centavos = (n) => Math.round(n * 100) / 100;

export function Cabezal({ rotulo, children, lado }) {
  return (
    <Suelta i={0} className="g-cabezal">
      <div>
        <p className="a-etiqueta">{rotulo}</p>
        <h1>{children}</h1>
      </div>
      {lado}
    </Suelta>
  );
}
