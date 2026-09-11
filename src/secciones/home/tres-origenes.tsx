import Link from 'next/link'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import { ETIQUETAS_ORIGEN } from './etiquetas-origen'

type Props = { porOrigen: Record<OrigenVehiculo, number> }

const ORDEN: OrigenVehiculo[] = ['usa', 'china', 'oficina']

/** Las tres tarjetas son fijas (no una lista de datos variable), así que se
 * muestran siempre las tres, incluida una con conteo 0 — ocultarla dejaría
 * un grid de dos o una tarjeta suelta. Si las tres dan 0, no hay catálogo
 * publicado y el bloque entero se omite. */
export function TresOrigenes({ porOrigen }: Props) {
  const total = ORDEN.reduce((suma, origen) => suma + porOrigen[origen], 0)
  if (total === 0) return null

  return (
    <section className="border-(--linea) border-t">
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <h2 className="etiqueta">Tres orígenes</h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-3">
          {ORDEN.map((origen) => (
            <li key={origen} className="border-tinta border-l-4 pl-4">
              <Link href={`/vehiculos?origen=${origen}`} className="block">
                <p className="font-display text-carbon text-[30px] font-bold">
                  {porOrigen[origen]}
                </p>
                <p className="etiqueta mt-1">{ETIQUETAS_ORIGEN[origen]}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
