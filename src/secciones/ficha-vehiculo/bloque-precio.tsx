import type { ReactNode } from 'react'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { formatearPrecioBob, formatearPrecioUsd } from '@/shared/precio'

type Props = {
  vehiculo: Vehiculo
  /** `web.ajustes.mostrar_bob`: sin esto en `true`, el precio en bolivianos no se publica. */
  mostrarBob: boolean
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
}

export function BloquePrecio({ vehiculo, mostrarBob, botonContacto }: Props) {
  const precioBob = mostrarBob ? formatearPrecioBob(vehiculo.precioBob) : null

  return (
    <div className="border-(--regla) border-t pt-4">
      <p className="etiqueta">Puesto en Bolivia</p>
      <p className="display mt-1 text-3xl text-carbon">{formatearPrecioUsd(vehiculo.precioUsd)}</p>
      {precioBob ? <p className="dato mt-1 text-(--tenue)">{precioBob}</p> : null}
      {vehiculo.precioNota ? (
        <p className="mt-2 text-sm text-(--tenue)">{vehiculo.precioNota}</p>
      ) : null}
      <div className="mt-4">{botonContacto}</div>
    </div>
  )
}
