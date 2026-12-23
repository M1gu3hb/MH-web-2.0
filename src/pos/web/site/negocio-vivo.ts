// El negocio de la demostración: vive en la memoria de la página y nada más. Lo que alguien escribe no se guarda ni sale
// de su navegador.
import { createContext, useContext, useSyncExternalStore } from 'react'

import { negocio, partesDeDomicilio, ponerNegocio, type Negocio } from '~/data/negocio'

export { negocio }
const oyentes = new Set<() => void>()
const suscribir = (o: () => void) => {
  oyentes.add(o)
  return () => void oyentes.delete(o)
}
/** El nombre que lleva un escenario, si no es el de todos. */
export const Letrero = createContext<Partial<Negocio> | null>(null)
const mezclas = new WeakMap<Partial<Negocio>, { base: Negocio; suma: Negocio }>()
export function useNegocio(): Negocio {
  const propio = useContext(Letrero)
  const base = useSyncExternalStore(suscribir, negocio, negocio)
  if (!propio) return base
  const m = mezclas.get(propio)
  if (m?.base === base) return m.suma
  const suma = { ...base, ...propio }
  mezclas.set(propio, { base, suma })
  return suma
}
export const useSucursal = () => {
  const n = useNegocio()
  return partesDeDomicilio(n.domicilio).zona || n.nombre
}
export function cambiarNegocio(cambio: Partial<Negocio>) {
  ponerNegocio({ ...negocio(), ...cambio })
  oyentes.forEach((o) => o())
}
