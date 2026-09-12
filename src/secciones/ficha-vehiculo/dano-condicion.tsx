import type { ReactNode } from 'react'
import type { VehiculoUsa } from '@/entities/vehiculo/tipos'
import { BadgeCondicion } from '@/shared/ui/badge-condicion'

type Celda = { etiqueta: string; valor: ReactNode }

function celdas(vehiculo: VehiculoUsa): Celda[] {
  return [
    { etiqueta: 'Daño principal', valor: vehiculo.danoPrincipal },
    { etiqueta: 'Daño secundario', valor: vehiculo.danoSecundario },
    { etiqueta: 'Código de título', valor: vehiculo.codigoTitulo },
    { etiqueta: 'Enciende y anda', valor: <BadgeCondicion valor={vehiculo.enciendeYAnda} /> },
    { etiqueta: 'Tiene llave', valor: <BadgeCondicion valor={vehiculo.tieneLlave} /> },
  ].filter((celda) => celda.valor != null)
}

/** «Daño y condición» — solo `usa`. Sin celda de airbags: el dato no existe en
 * `web.vehiculos` (ver docs/DECISIONES.md). */
export function DanoCondicion({ vehiculo }: { vehiculo: VehiculoUsa }) {
  const filas = celdas(vehiculo)
  const banderas = vehiculo.banderasSubasta ?? []

  if (filas.length === 0 && banderas.length === 0) return null

  return (
    <div>
      <p className="etiqueta">Daño y condición</p>
      {filas.length > 0 ? (
        <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
          {filas.map((celda) => (
            <div key={celda.etiqueta}>
              <p className="etiqueta">{celda.etiqueta}</p>
              <p className="mt-1 text-[15px] font-semibold text-carbon">{celda.valor}</p>
            </div>
          ))}
        </div>
      ) : null}
      {banderas.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {banderas.map((bandera) => (
            <li key={bandera} className="etiqueta rounded-pildora border border-(--velo) px-2 py-1">
              {bandera}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
