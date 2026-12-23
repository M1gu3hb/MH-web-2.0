/** Un objeto 3D ya fotografiado, de día y de noche (scripts/objetos.mjs). Es adorno: lo que es va escrito al lado. */
const V = 'v1';
export function Objeto({ id, className = '', pronto = false }) {
  const comun = { alt: '', width: 720, height: 720, draggable: false, decoding: 'async', loading: pronto ? 'eager' : 'lazy' };
  return (
    <span className={`objeto ${className}`} aria-hidden="true">
      <img className="objeto__dia" src={`/objetos/${id}-dia-${V}.webp`} {...comun} />
      <img className="objeto__noche" src={`/objetos/${id}-noche-${V}.webp`} {...comun} loading="lazy" />
    </span>
  );
}
