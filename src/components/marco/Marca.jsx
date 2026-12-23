/**
 * Las dos marcas, con sus archivos originales y nunca mezcladas:
 *   · Morphiq, la empresa: el logo metálico (public/marca/morphiq-*-v4.svg).
 *   · MorphiqPOS, el producto: el ticket con la «m» de cristal (public/mpos/marca/, las del punto de venta).
 * Se montan las dos pinturas y el CSS enseña la del tema: al hacerse de noche no hay un cuadro con la equivocada.
 */
import { LogoMorphiq } from '~/ui/logo';

const MEDIDAS = { full: [1576, 494], stack: [1121, 900], icon: [494, 494], word: [1056, 278] };

export function MarcaMorphiq({ forma = 'full', nombre = 'Morphiq', className = '', prioridad = false }) {
  const [ancho, alto] = MEDIDAS[forma];
  const comun = { width: ancho, height: alto, alt: '', decoding: prioridad ? 'sync' : 'async', draggable: false };
  return (
    <span className={`marca marca--${forma} ${className}`} translate="no" role={nombre ? 'img' : undefined} aria-label={nombre || undefined} aria-hidden={nombre ? undefined : true}>
      <img className="marca__dia" src={`/marca/morphiq-${forma}-v4.svg`} {...comun} />
      <img className="marca__noche" src={`/marca/morphiq-${forma}-oscuro-v4.svg`} {...comun} loading="lazy" />
    </span>
  );
}

/** `alto` es el del dibujo, en px. */
export function MarcaPos({ forma = 'full', alto = 40, className = '' }) {
  return <LogoMorphiq variante={forma} alto={alto} className={className} />;
}
