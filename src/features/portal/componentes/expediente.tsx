import type { Expediente as ExpedienteTipo } from '@/entities/portal/tipos'
import { formatearDesde } from '@/shared/fecha'
import { AvisoDescargaFallida } from './aviso-descarga-fallida'
import { PanelAsesor } from './panel-asesor'
import { SinVehiculos } from './sin-vehiculos'
import { TarjetaVehiculoExpediente } from './tarjeta-vehiculo-expediente'

function Saludo({ cliente }: { cliente: ExpedienteTipo['cliente'] }) {
  const desde = formatearDesde(cliente.desde)
  const detalle = [cliente.ciudad, desde ? `cliente desde ${desde}` : null]
    .filter(Boolean)
    .join(' · ')

  return (
    <div>
      <p className="etiqueta">Sesión abierta</p>
      <p className="display mt-1 text-carbon">Hola, {cliente.nombre}</p>
      {detalle ? <p className="dato mt-1 text-(--tenue)">{detalle}</p> : null}
    </div>
  )
}

export function Expediente({
  expediente,
  descargaFallida = false,
}: {
  expediente: ExpedienteTipo
  descargaFallida?: boolean
}) {
  return (
    <div className="flex flex-col gap-6">
      {descargaFallida ? <AvisoDescargaFallida /> : null}
      <Saludo cliente={expediente.cliente} />
      <PanelAsesor asesor={expediente.asesor} />

      {expediente.vehiculos.length === 0 ? (
        <SinVehiculos />
      ) : (
        <div className="flex flex-col gap-6">
          {expediente.vehiculos.length > 1 ? (
            <p className="etiqueta">Tus vehículos ({expediente.vehiculos.length})</p>
          ) : null}
          {expediente.vehiculos.map((vehiculo) => (
            <TarjetaVehiculoExpediente key={vehiculo.id} vehiculo={vehiculo} />
          ))}
        </div>
      )}

      <form method="post" action="/mi-vehiculo/salida">
        <button
          type="submit"
          className="etiqueta rounded-(--radius) border border-(--cota) px-5 py-3 text-carbon"
        >
          Cerrar sesión
        </button>
      </form>
    </div>
  )
}
