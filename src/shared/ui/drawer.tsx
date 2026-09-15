'use client'

import type { MouseEvent, ReactNode } from 'react'
import { useEffect, useRef } from 'react'

export const DIRECCIONES_DRAWER = ['abajo', 'arriba', 'izquierda', 'derecha'] as const
export type DireccionDrawer = (typeof DIRECCIONES_DRAWER)[number]

type Props = {
  abierto: boolean
  onCerrar: () => void
  etiqueta: string
  direccion?: DireccionDrawer
  children: ReactNode
}

/**
 * `<dialog>` nativo con `showModal()`: trampa de foco, fondo inerte y cierre
 * con Escape salen de fábrica — nada de eso está escrito a mano acá (mismo
 * punto de partida que `features/contacto/componentes/pantalla-
 * confirmacion.tsx`). Lo que sí hay que escribir: cerrar al tocar el fondo
 * (nativo no lo hace) y sincronizar `abierto` con `showModal()`/`close()`,
 * que son imperativos. Devolver el foco al disparador queda afuera a
 * propósito — es responsabilidad de quien renderiza el botón que abre este
 * drawer, no de acá (mismo criterio que `features/contacto/componentes/
 * boton-contactar.tsx`: solo ese botón sabe si sigue siendo enfocable al
 * cerrarse).
 *
 * Excepción documentada al criterio de "a shared/ui recién en el segundo
 * consumidor real" (docs/ESTADO.md): las cuatro direcciones existen desde el
 * primer consumidor — el panel de filtros en móvil usa solo "abajo" — porque
 * el dueño las pidió así de entrada y el segundo consumidor (la cabecera en
 * móvil) ya está anotado como el prompt siguiente.
 */
export function Drawer({ abierto, onCerrar, etiqueta, direccion = 'abajo', children }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (abierto && !dialog.open) dialog.showModal()
    if (!abierto && dialog.open) dialog.close()
  }, [abierto])

  function alTocarFondo(evento: MouseEvent<HTMLDialogElement>) {
    // Un clic en el contenido burbujea hasta acá con `target` igual al hijo
    // que lo originó. Solo un clic en el propio `::backdrop` (o en el hueco
    // del `<dialog>` que no cubre ningún hijo) llega con `target` igual al
    // `<dialog>` mismo.
    if (evento.target === dialogRef.current) onCerrar()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={etiqueta}
      data-direccion={direccion}
      onClose={onCerrar}
      onClick={alTocarFondo}
      className="drawer"
    >
      <div className="h-full overflow-y-auto">{children}</div>
    </dialog>
  )
}
