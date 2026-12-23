import { Cancel01Icon } from '@hugeicons/core-free-icons'
import { useContext, useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { momento } from '~/momentos'

import { Capas } from '../escena'
import { cx, Ico } from './base'

// Copia de real/ui/hoja.tsx: la misma hoja, abierta dentro del marco de la pantalla y no encima de toda la página.
//
// La hoja: un <dialog> del marco (no de la ventana), con su telón. Esc y tocar fuera la cierran. En pantallas anchas es un cuadro centrado (o un
// panel a la derecha con `lado`); en el teléfono sube desde abajo.

export function Hoja({
  abierta,
  alCerrar,
  titulo,
  nota,
  lado,
  pie,
  className,
  children,
}: {
  abierta: boolean
  alCerrar: () => void
  titulo: ReactNode
  nota?: ReactNode
  /** En pantallas anchas, pegada a la derecha como un panel en vez de centrada. */
  lado?: 'derecha'
  /** Las acciones, fijas abajo. */
  pie?: ReactNode
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const capas = useContext(Capas)

  useEffect(() => {
    if (!abierta) return
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && alCerrar()
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [abierta, alCerrar])
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (abierta && !d.open) {
      d.show()
      momento('abrir')
    } else if (!abierta && d.open) {
      d.close()
      momento('cerrar')
    }
  }, [abierta, capas])

  const hoja = (
    <>
    <div className="mpos-telon" data-abierto={abierta ? '' : undefined} onClick={alCerrar} aria-hidden />
    <dialog
      ref={ref}
      className={cx('a-dialogo', className)}
      data-lado={lado}
      aria-labelledby={`${id}-t`}
      aria-describedby={nota ? `${id}-n` : undefined}
      onClose={alCerrar}
    >
      <div className="a-dialogo-caja">
        <header className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 sm:px-7">
          <div className="min-w-0">
            <h2 id={`${id}-t`} className="text-[1.5rem] leading-tight font-light tracking-[-0.03em] text-balance">
              {titulo}
            </h2>
            {nota && <p id={`${id}-n`} className="a-etiqueta mt-1.5 text-pretty">{nota}</p>}
          </div>
          <button type="button" className="a-redondo" aria-label="Cerrar" onClick={alCerrar}>
            <Ico icon={Cancel01Icon} size={18} />
          </button>
        </header>
        <div className="a-desliza min-h-0 flex-1 px-6 pb-6 sm:px-7">{children}</div>
        {pie && <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-raya px-6 py-4 sm:px-7">{pie}</footer>}
      </div>
    </dialog>
    </>
  )
  return capas ? createPortal(hoja, capas) : hoja
}
