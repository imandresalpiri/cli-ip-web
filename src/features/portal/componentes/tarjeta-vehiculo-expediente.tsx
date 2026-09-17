import type { VehiculoExpediente } from '@/entities/portal/tipos'
import { BloqueEmbarqueAduana } from './bloque-embarque-aduana'
import { FaseActual } from './fase-actual'
import { LineaTiempo } from './linea-tiempo'
import { ListaDocumentos } from './lista-documentos'
import { ListaNotas } from './lista-notas'
import { TablaPagos } from './tabla-pagos'

function CabeceraVehiculo({ vehiculo }: { vehiculo: VehiculoExpediente }) {
  const identidad = [vehiculo.anio, vehiculo.titulo].filter(Boolean).join(' ')
  const detalle = [vehiculo.color, vehiculo.vinParcial, vehiculo.ubicacion]
    .filter(Boolean)
    .join(' · ')

  return (
    <div
      className="flex flex-col gap-4 rounded-t-(--radius-panel) p-4 text-papel sm:flex-row sm:items-center"
      style={{ background: 'var(--color-noche-media)' }}
    >
      {vehiculo.imagenes[0] ? (
        <img
          src={vehiculo.imagenes[0]}
          alt=""
          width={120}
          height={90}
          loading="lazy"
          decoding="async"
          className="h-[90px] w-[120px] shrink-0 rounded-(--radius) object-cover"
        />
      ) : null}
      <div className="min-w-0">
        <p className="etiqueta text-(--sobre-tinta)">Lote {vehiculo.lote}</p>
        <h2 className="display mt-1 text-xl font-extrabold text-papel">{identidad}</h2>
        {detalle ? <p className="dato mt-1 text-(--sobre-tinta)">{detalle}</p> : null}
      </div>
    </div>
  )
}

export function TarjetaVehiculoExpediente({ vehiculo }: { vehiculo: VehiculoExpediente }) {
  return (
    <article className="rounded-(--radius-panel) border border-(--linea) bg-papel shadow-(--shadow-carta)">
      <CabeceraVehiculo vehiculo={vehiculo} />
      <div className="flex flex-col gap-6 p-4">
        <FaseActual vehiculo={vehiculo} />
        <BloqueEmbarqueAduana embarque={vehiculo.embarque} aduana={vehiculo.aduana} />
        <ListaDocumentos documentos={vehiculo.documentos} />
        <LineaTiempo hitos={vehiculo.lineaTiempo} />
        <ListaNotas notas={vehiculo.notas} />
        <TablaPagos pagos={vehiculo.pagos} />
      </div>
    </article>
  )
}
