import Link from 'next/link'
import type { ReactNode } from 'react'
import type { LoteVehiculo } from '@/shared/ui/tarjeta-vehiculo'
import { TarjetaVehiculo } from '@/shared/ui/tarjeta-vehiculo'

type Props = {
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
  /** Hasta seis, ya elegidos y ya con su estado. Vacío → sólo el mensaje y los botones. */
  vehiculos: LoteVehiculo[]
  /** El de `?asesor=`, si se publica: las tarjetas lo conservan. */
  asesorHandle?: string | undefined
}

/**
 * A donde llega quien abre un enlace viejo: una ficha cerrada, retirada o que
 * nunca existió. No es un callejón sin salida: ofrece vehículos disponibles y
 * a un asesor (`docs/DECISIONES.md`, 2026-12-22). La tarjeta de mensaje es la
 * misma de «Vacíos y 404» (`PaginaNoEncontrada`), sin el `404`: la página
 * responde bien y no se indexa.
 */
export function FichaNoDisponible({ botonContacto, vehiculos, asesorHandle }: Props) {
  return (
    <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
      <div className="bg-noche-media rounded-(--radius-panel) mx-auto max-w-150 p-12 text-center">
        <p className="etiqueta text-(--sobre-tinta)!">Vehículo no disponible</p>
        <h1 className="display mt-2 text-papel">Este vehículo ya no está disponible</h1>
        <p className="dato mt-4 text-(--sobre-tinta)">
          Puede que se haya vendido o que la subasta haya cerrado.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-4 sm:flex-row">
          {botonContacto}
          <Link
            href="/vehiculos"
            className="etiqueta bg-papel hover:bg-papel-hondo inline-flex h-12 items-center px-6 text-carbon"
          >
            Ver el catálogo
          </Link>
        </div>
      </div>
      {vehiculos.length > 0 ? (
        <section className="mt-16" aria-labelledby="disponibles-titulo">
          <h2 id="disponibles-titulo" className="etiqueta">
            Vehículos disponibles
          </h2>
          <ul className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(258px,1fr))] gap-6">
            {vehiculos.map((vehiculo) => (
              <TarjetaVehiculo
                key={`${vehiculo.origen}-${vehiculo.id}`}
                vehiculo={vehiculo}
                asesorHandle={asesorHandle}
              />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
