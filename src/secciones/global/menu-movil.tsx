'use client'

import { useRef, useState } from 'react'
import { Drawer } from '@/shared/ui/drawer'
import { ContenidoMenuMovil } from './contenido-menu-movil'

/** La versión de `NavPrincipal` + la tira de utilidades para menos de 768px:
 * un botón de tres barras en la banda principal abre los mismos enlaces
 * dentro de un `Drawer` que entra desde la derecha — segundo consumidor real
 * de `shared/ui/drawer.tsx` (docs/ESTADO.md ya lo anotaba como pendiente).
 * El botón de contacto no vive acá: se queda en la banda principal a
 * cualquier ancho, ver `secciones/global/cabecera.tsx`.
 */
export function MenuMovil() {
  const [abierto, setAbierto] = useState(false)
  const disparadorRef = useRef<HTMLButtonElement>(null)

  function cerrar() {
    setAbierto(false)
    // `<dialog>` intenta devolver el foco solo — ver shared/ui/drawer.tsx
    // sobre por qué este botón lo hace explícito igual.
    disparadorRef.current?.focus()
  }

  return (
    <>
      <button
        ref={disparadorRef}
        type="button"
        onClick={() => setAbierto(true)}
        aria-haspopup="dialog"
        aria-expanded={abierto}
        aria-label="Abrir menú"
        className="flex h-10 w-10 flex-col items-center justify-center gap-1 md:hidden"
      >
        <span aria-hidden="true" className="bg-papel block h-0.5 w-4.5" />
        <span aria-hidden="true" className="bg-papel block h-0.5 w-4.5" />
        <span aria-hidden="true" className="bg-papel block h-0.5 w-4.5" />
      </button>
      <Drawer abierto={abierto} onCerrar={cerrar} etiqueta="Menú" direccion="derecha">
        {abierto && <ContenidoMenuMovil onCerrar={cerrar} />}
      </Drawer>
    </>
  )
}
