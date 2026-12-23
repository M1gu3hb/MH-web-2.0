/** La hora, enorme y delgada. Cada cifra rueda hasta la suya, como las del punto de venta. */
export function Reloj({ hora, className = '' }) {
  return (
    <span className={`reloj a-cifra ${className}`} role="text" aria-label={hora}>
      {[...hora].map((c, i) =>
        c === ':' ? (
          <span key={i} className="reloj__puntos" aria-hidden="true">:</span>
        ) : (
          <span key={i} className="reloj__cifra" aria-hidden="true" style={{ '--n': c, '--i': i }}>
            <span className="reloj__ancho">0</span>
            <span className="reloj__tira">{Array.from({ length: 10 }, (_, n) => <span key={n}>{n}</span>)}</span>
          </span>
        )
      )}
    </span>
  );
}
