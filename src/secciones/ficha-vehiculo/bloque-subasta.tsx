import type { VehiculoUsa } from '@/entities/vehiculo/tipos'
import { CuentaRegresivaSubasta } from './cuenta-regresiva-subasta'

export function BloqueSubasta({ vehiculo }: { vehiculo: VehiculoUsa }) {
  const sinDatosDeSubasta =
    !vehiculo.estadoSubasta &&
    !vehiculo.fechaSubasta &&
    !vehiculo.finSubastaUtc &&
    !vehiculo.banderasSubasta?.length

  if (sinDatosDeSubasta) return null

  return (
    <div className="border-(--regla) border-t pt-4">
      <p className="etiqueta">Subasta</p>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        {vehiculo.estadoSubasta ? <span className="dato">{vehiculo.estadoSubasta}</span> : null}
        {vehiculo.finSubastaUtc ? (
          <CuentaRegresivaSubasta finSubastaUtc={vehiculo.finSubastaUtc} />
        ) : null}
      </div>
      {vehiculo.banderasSubasta?.length ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {vehiculo.banderasSubasta.map((bandera) => (
            <li key={bandera} className="etiqueta border-(--regla) border px-2 py-1">
              {bandera}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
