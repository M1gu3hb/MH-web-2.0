// La página no vive dentro de las apps de Windows ni de Android: no hay puente.
export type Ajustes = any
export type CodigoDeError = 'ORIGEN' | 'SIN_PERFIL' | 'NO_SOPORTADO' | 'SIN_PERMISO' | 'DESCONECTADA' | 'SIN_PAPEL' | 'TAPA_ABIERTA' | 'TIEMPO' | 'CANCELADO' | 'DESCONOCIDO'
export type DocumentoCrudo = any
export type DocumentoHtml = any
export type Trabajo = any
export type MorphiqApp = any
export const puente = (): MorphiqApp => null
export const mensajeDe = (_e: unknown) => ''
