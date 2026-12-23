// Gerencia autoriza sola: en la demostración no se pide el PIN.
import { PERSONAS } from '~/data/personal'

export const pedirAutorizacion = async (..._a: unknown[]) => PERSONAS[0]
export const quienFirma = () => PERSONAS[0].corto
export const Autorizacion = () => null
