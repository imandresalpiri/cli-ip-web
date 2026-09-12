import type { AduanaVehiculo, EmbarqueVehiculo } from '@/entities/portal/tipos'
import { formatearFechaLegal } from '@/shared/fecha'

/**
 * `embarque.estado` no llega traducido como `client_label` (a diferencia de
 * `fase.nombre`) — en vez de arriesgar una traducción de un enum que este
 * repositorio no controla, la frase se arma con las fechas concretas que sí
 * hay: son un dato más confiable y cuentan la misma historia.
 */
function lineaEmbarque(embarque: EmbarqueVehiculo): string {
  if (embarque.arribo) return `Llegó a destino el ${formatearFechaLegal(embarque.arribo)}.`

  if (embarque.eta) {
    const salida = embarque.zarpe ? `Salió el ${formatearFechaLegal(embarque.zarpe)}. ` : ''
    return `${salida}Llegada estimada: ${formatearFechaLegal(embarque.eta)}.`
  }

  if (embarque.zarpe) return `En tránsito desde el ${formatearFechaLegal(embarque.zarpe)}.`

  return 'Envío en preparación.'
}

function FilaAduana({ etiqueta, valor }: { etiqueta: string; valor: string | null }) {
  if (valor == null) return null
  return (
    <div className="dato flex items-center justify-between border-t border-(--linea-2) py-2">
      <span className="text-(--tenue)">{etiqueta}</span>
      <span className="text-carbon">{valor}</span>
    </div>
  )
}

type Props = { embarque: EmbarqueVehiculo | null; aduana: AduanaVehiculo | null }

export function BloqueEmbarqueAduana({ embarque, aduana }: Props) {
  if (!embarque && !aduana) return null

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:gap-8">
      {embarque ? (
        <div className="flex-1">
          <p className="etiqueta">Embarque</p>
          <p className="mt-2 text-(--tenue)">{lineaEmbarque(embarque)}</p>
        </div>
      ) : null}
      {aduana ? (
        <div className="flex-1">
          <p className="etiqueta">Aduana</p>
          <div className="mt-1">
            <FilaAduana etiqueta="DUI" valor={aduana.dui} />
            <FilaAduana
              etiqueta="Aceptada"
              valor={aduana.aceptada ? formatearFechaLegal(aduana.aceptada) : null}
            />
            <FilaAduana
              etiqueta="Vence impuesto"
              valor={aduana.venceImpuesto ? formatearFechaLegal(aduana.venceImpuesto) : null}
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}
