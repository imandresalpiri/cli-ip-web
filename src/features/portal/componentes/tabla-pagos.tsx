import { etiquetaMedioPago } from '@/entities/portal/etiquetas'
import type { PagoExpediente } from '@/entities/portal/tipos'
import { formatearFechaLegal } from '@/shared/fecha'

const FORMATEADOR_MONTO = new Intl.NumberFormat('es-BO')

function formatearMonto(usd: number | null, bob: number | null): string {
  const partes: string[] = []
  if (usd != null) partes.push(`$us ${FORMATEADOR_MONTO.format(usd)}`)
  if (bob != null) partes.push(`Bs ${FORMATEADOR_MONTO.format(bob)}`)
  return partes.join(' · ')
}

/**
 * Recibos de lo que el cliente ya pagó, no una cotización — `.claude/rules/precios.md`
 * (rango, o precio único cuando el CRM lo publica) rige el precio de venta que
 * se le muestra a un comprador potencial, y esto es un hecho histórico puntual, así que el monto
 * exacto es lo correcto acá.
 */
export function TablaPagos({ pagos }: { pagos: PagoExpediente[] }) {
  if (pagos.length === 0) return null

  return (
    <div>
      <p className="etiqueta">Pagos</p>
      <ul className="mt-3 flex flex-col gap-3">
        {pagos.map((pago) => (
          <li
            key={`${pago.concepto}-${pago.fecha}-${pago.referencia ?? ''}`}
            className="flex items-start justify-between gap-4 border-t border-(--linea-2) pt-3"
          >
            <div>
              <p className="font-semibold text-carbon">{pago.concepto}</p>
              <p className="dato mt-0.5 text-(--tenue)">
                {formatearFechaLegal(pago.fecha)} · {etiquetaMedioPago(pago.medio)}
                {pago.referencia ? ` · ${pago.referencia}` : ''}
              </p>
            </div>
            <p className="dato shrink-0 text-carbon">{formatearMonto(pago.usd, pago.bob)}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
