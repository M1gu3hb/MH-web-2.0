// Lo que el punto de venta le pregunta a la ventana, contestado por su escenario: dónde está algo, cuánto mide la pantalla
// y cuánto se ha bajado. Así una pantalla a escala se mide a sí misma, y nunca mueve la página donde vive.
// (scripts/traer-pos.mjs cambia `window.scrollTo`, `scrollIntoView` y compañía por esto.)

type Caja = { left: number; top: number; right: number; bottom: number; width: number; height: number; x: number; y: number }

let ultima: HTMLElement | null = null
/** La última pantalla que se usó: contesta a quien pregunta sin decir de cuál habla. */
export const ponerPantalla = (el: HTMLElement | null) => {
  ultima = el
}
const pantallaDe = (el?: Element | null) => el?.closest<HTMLElement>('.mpos') ?? ultima
const ruedaDe = (el?: Element | null) => pantallaDe(el)?.querySelector<HTMLElement>('.mpos-rueda') ?? null

/** El recuadro de algo en las medidas de su pantalla (no en las de la página). */
export function recuadroDe(el: Element | null | undefined): Caja | undefined {
  if (!el) return undefined
  const r = el.getBoundingClientRect()
  const p = el.closest<HTMLElement>('.mpos')
  if (!p) return r
  const o = p.getBoundingClientRect()
  const k = o.width / p.offsetWidth || 1
  const [left, top, width, height] = [(r.left - o.left) / k, (r.top - o.top) / k, r.width / k, r.height / k]
  return { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top }
}
export const altoVentana = () => ultima?.offsetHeight ?? window.innerHeight
export const anchoVentana = () => ultima?.offsetWidth ?? window.innerWidth
export const leeRueda = () => ruedaDe()?.scrollTop ?? 0

export function rodar(a: number | ScrollToOptions, y?: number) {
  const r = ruedaDe()
  if (typeof a === 'number') r?.scrollTo(a, y ?? 0)
  else r?.scrollTo(a)
}
/** `scrollIntoView`, pero sólo dentro de la pantalla. */
export function acerca(el: Element | null | undefined, { block = 'nearest', behavior = 'auto' }: ScrollIntoViewOptions = {}) {
  const rueda = ruedaDe(el)
  const r = recuadroDe(el)
  if (!rueda || !r || !el || !rueda.contains(el)) return
  const alto = rueda.clientHeight
  const [arriba, abajo] = [20, 96]
  let d = 0
  if (block === 'center') d = r.top + r.height / 2 - alto / 2
  else if (block === 'start') d = r.top - arriba
  else if (block === 'end') d = r.bottom - (alto - abajo)
  else if (r.bottom > alto - abajo) d = Math.min(r.top - arriba, r.bottom - (alto - abajo))
  else if (r.top < arriba) d = r.top - arriba
  if (Math.abs(d) > 1) rueda.scrollBy({ top: d, behavior })
}
