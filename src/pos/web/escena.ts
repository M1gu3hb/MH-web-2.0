import { createContext } from 'react'

/** El tamaño del escenario donde vive una pantalla del punto de venta: es su «ventana». */
export type Medida = { ancho: number; alto: number }
export const Escena = createContext<Medida | null>(null)

/** El último escenario a la vista, para el código que pregunta fuera de React. */
let ultima: Medida = { ancho: 1194, alto: 834 }
export const ponerMedida = (m: Medida) => {
  ultima = m
}

/** Contesta una consulta de ancho o alto con la medida del escenario; lo demás (puntero, movimiento) es del aparato. */
export function cumple(consulta: string, m: Medida | null = ultima): boolean {
  const e = m ?? ultima
  return consulta.split(/\s+and\s+/).every((parte) => {
    const n = /\((min|max)-(width|height):\s*([\d.]+)px\)/.exec(parte)
    if (n) {
      const v = n[2] === 'width' ? e.ancho : e.alto
      return n[1] === 'min' ? v >= Number(n[3]) : v <= Number(n[3])
    }
    const o = /\(orientation:\s*(\w+)\)/.exec(parte)
    if (o) return (e.ancho >= e.alto ? 'landscape' : 'portrait') === o[1]
    return typeof matchMedia === 'function' && matchMedia(parte.trim()).matches
  })
}

/** Donde se abren las hojas de esa pantalla: dentro de su marco, encima de todo lo suyo. */
export const Capas = createContext<HTMLElement | null>(null)
