// El enrutador del punto de venta, para la página: las pantallas de una demostración cambian sin tocar la dirección.
import { useSyncExternalStore, type AnchorHTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode, type Ref } from 'react'

import type { PaletaId } from '~/tokens'

import { RUTAS, type RutaId } from './routes'

const oyentes = new Set<() => void>()
const avisar = () => oyentes.forEach((o) => o())
const suscribir = (cb: () => void) => {
  oyentes.add(cb)
  return () => void oyentes.delete(cb)
}

let clave: RutaId = 'mesas'
/** La paleta del fondo del sitio: la pone la sección que está a la vista. */
let paleta: PaletaId = 'lima'

export const rutaActual = () => clave
export const useRuta = () => useSyncExternalStore(suscribir, rutaActual, rutaActual)
export const useRumbo = useRuta
export const hrefDe = (k: RutaId) => `#${k}`

/** Quien monta la demostración puede escuchar a dónde quiso ir la persona. */
let alNavegar: ((k: RutaId) => void) | null = null
export const escucharNavegacion = (f: ((k: RutaId) => void) | null) => {
  alNavegar = f
}
export function ponerRuta(k: RutaId) {
  if (k === clave) return
  clave = k
  avisar()
}
export function navegar(k: RutaId, _desde?: Element | null) {
  ponerRuta(k)
  alNavegar?.(k)
}

const paletaAhora = () => paleta
export const usePaletaPantalla = () => useSyncExternalStore(suscribir, paletaAhora, paletaAhora)
export const usePaletaRuta = usePaletaPantalla
export function ponerPaleta(p: PaletaId) {
  if (p === paleta) return
  paleta = p
  avisar()
}
export const asomar = (_p: PaletaId | null) => {}

type EnlaceProps = { a: RutaId; children: ReactNode; ref?: Ref<HTMLAnchorElement> } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>
/** Un enlace a otra pantalla: aquí es un control de la demostración, no una dirección. */
export function Enlace({ a, children, onClick, ...resto }: EnlaceProps) {
  const actual = useRuta() === a
  const va = (e: MouseEvent<HTMLAnchorElement> | KeyboardEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    navegar(a, e.currentTarget)
  }
  return (
    <a
      role="link"
      tabIndex={0}
      aria-current={actual ? 'page' : undefined}
      data-ruta={a}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) va(e)
      }}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && va(e)}
      {...resto}
    >
      {children}
    </a>
  )
}
void RUTAS
