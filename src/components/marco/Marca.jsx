/**
 * Las dos marcas, con sus archivos originales y nunca mezcladas:
 *   · Morphiq, la empresa: el logo de metal azul y plata, tal cual está dibujado (public/marca). Es el mismo de día y de noche:
 *     no se redibuja, no se aclara y no se le cambia un color.
 *   · MorphiqPOS, el producto: el ticket con la «m» de cristal (public/mpos/marca/, las del punto de venta).
 */
import { LogoMorphiq } from '~/ui/logo';

const ARTE = {
  full: ['lockup-horizontal', 1100, 297],
  stack: ['lockup-apilado', 720, 787],
  icon: ['simbolo-v2-lg', 1000, 1011],
};

export function MarcaMorphiq({ forma = 'full', nombre = 'Morphiq', className = '', prioridad = false }) {
  const [archivo, ancho, alto] = ARTE[forma];
  return (
    <span className={`marca marca--${forma} ${className}`} translate="no" role={nombre ? 'img' : undefined} aria-label={nombre || undefined} aria-hidden={nombre ? undefined : true}>
      <img src={`/marca/${archivo}.webp`} width={ancho} height={alto} alt="" decoding={prioridad ? 'sync' : 'async'} loading={prioridad ? undefined : 'lazy'} draggable="false" />
    </span>
  );
}

/** `alto` es el del dibujo, en px. */
export function MarcaPos({ forma = 'full', alto = 40, className = '' }) {
  return <LogoMorphiq variante={forma} alto={alto} className={className} />;
}
