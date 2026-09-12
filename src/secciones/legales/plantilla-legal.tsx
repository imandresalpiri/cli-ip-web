import type { ReactNode } from 'react'
import type { Ajustes } from '@/entities/ajustes/tipos'
import { Toc } from '@/shared/ui/toc'
import { CabeceraLegal } from './cabecera-legal'
import { EnlacesLegales } from './enlaces-legales'

type Props = {
  titulo: string
  bajada: string
  ajustes: Ajustes | null
  /** Fecha fija, escrita a mano — ver `shared/fecha.ts`. */
  fechaActualizacion: string
  slug: string
  /** Para el TOC pegajoso — una entrada por `<section id>` del contenido. */
  secciones: { id: string; titulo: string }[]
  children: ReactNode
}

/** La plantilla compartida de las cinco páginas legales. */
export function PlantillaLegal({
  titulo,
  bajada,
  ajustes,
  fechaActualizacion,
  slug,
  secciones,
  children,
}: Props) {
  return (
    <>
      <CabeceraLegal
        titulo={titulo}
        bajada={bajada}
        razonSocial={ajustes?.razonSocial ?? null}
        nit={ajustes?.nit ?? null}
        fechaActualizacion={fechaActualizacion}
      />
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <div className="flex flex-wrap gap-10">
          <Toc etiqueta="Contenidos" items={secciones} />
          <div className="min-w-0 flex-[3_1_520px]">
            <div className="flex max-w-190 flex-col gap-6">
              {children}
              <EnlacesLegales actual={slug} />
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
