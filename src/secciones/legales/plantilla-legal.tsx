import type { ReactNode } from 'react'
import type { Ajustes } from '@/entities/ajustes/tipos'
import { formatearFechaLegal } from '@/shared/fecha'
import { CabeceraLegal } from './cabecera-legal'
import { EnlacesLegales } from './enlaces-legales'
import { IdentidadLegal } from './identidad-legal'

type Props = {
  titulo: string
  bajada: string
  ajustes: Ajustes | null
  /** Fecha fija, escrita a mano — ver `shared/fecha.ts`. */
  fechaActualizacion: string
  slug: string
  children: ReactNode
}

/** La plantilla compartida de las cinco páginas legales — hoy solo la usa `/legales/cookies`. */
export function PlantillaLegal({
  titulo,
  bajada,
  ajustes,
  fechaActualizacion,
  slug,
  children,
}: Props) {
  return (
    <>
      <CabeceraLegal titulo={titulo} bajada={bajada} />
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <div className="flex max-w-prose flex-col gap-6">
          <IdentidadLegal razonSocial={ajustes?.razonSocial ?? null} nit={ajustes?.nit ?? null} />
          <p className="dato text-(--tenue)">
            Actualizado el {formatearFechaLegal(fechaActualizacion)}
          </p>
          {children}
          <EnlacesLegales actual={slug} />
        </div>
      </div>
    </>
  )
}
