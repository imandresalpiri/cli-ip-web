import type { ReactNode } from 'react'

/**
 * La caja de aviso de `design/direccion-de-arte.md` («/legales/*»): borde
 * `--color-aviso` sobre `#FDF7EE`. La comparten el dato faltante
 * (`IdentidadLegal`, `CanalDerechos`, `CanalReporte`) y el aviso de «sin
 * revisión de abogado» (`CabeceraLegal`) — cuatro lugares, una sola caja.
 */
export function CajaAviso({ children }: { children: ReactNode }) {
  return (
    <p className="etiqueta border-aviso text-aviso border bg-[#FDF7EE] px-4 py-3">{children}</p>
  )
}
