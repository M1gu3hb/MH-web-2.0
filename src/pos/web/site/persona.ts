// En la página no hay puerta: siempre está dentro la dueña del negocio inventado.
import { PERSONAS } from '~/data/personal'

const yo = PERSONAS[0]
const dentro = { persona: yo, fase: 'dentro' as const, sitios: null, repite: null }
export const usePuerta = () => dentro
export const usePersona = () => yo
export const personaActual = () => yo
export const salir = () => {}
