import { useContext } from 'react'

import { cumple, Escena } from '../escena'

export type FormaNav = 'abajo' | 'lateral'
/** De lado en la computadora y en la tableta acostada; abajo en el teléfono. Como en el punto de venta. */
export const useNav = (): { forma: FormaNav; plegada: boolean } => {
  const m = useContext(Escena)
  return { forma: cumple('(min-width: 1024px) and (orientation: landscape)', m) ? 'lateral' : 'abajo', plegada: true }
}
export const formaNav = (): FormaNav => (cumple('(min-width: 1024px)') ? 'lateral' : 'abajo')
