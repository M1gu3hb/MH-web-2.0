/** Un ícono de Hugeicons (el juego del punto de venta), siempre del mismo trazo. Es adorno: lo que dice va en texto. */
import { HugeiconsIcon } from '@hugeicons/react';

export function Icono({ i, t = 20, trazo = 1.6, className }) {
  return <HugeiconsIcon icon={i} size={t} strokeWidth={trazo} className={className} aria-hidden="true" focusable="false" />;
}
