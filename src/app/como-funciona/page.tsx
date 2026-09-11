import type { Metadata } from 'next'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { CabeceraComoFunciona } from '@/secciones/como-funciona/cabecera-como-funciona'
import { ContenidoComoFunciona } from '@/secciones/como-funciona/contenido-como-funciona'
import { construirArticleJsonLd } from '@/shared/articulo'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { idOrganizacion, urlSitio } from '@/shared/config'
import { JsonLd } from '@/shared/ui/jsonld'
import { registrarEvento } from '../_composicion/acciones'

const TITULO = 'Cómo funciona'
const FECHA_ACTUALIZACION = '2026-09-10'

export const metadata: Metadata = {
  title: TITULO,
  description:
    'Las cuatro etapas de una importación: cómo se elige el vehículo, cómo te asigna un asesor la cola, cómo se importa y cómo te enterás del avance.',
}

const breadcrumb = construirBreadcrumbListJsonLd([
  { nombre: 'Inicio', url: `${urlSitio}/` },
  { nombre: TITULO, url: `${urlSitio}/como-funciona` },
])

const articulo = construirArticleJsonLd({
  titulo: TITULO,
  url: `${urlSitio}/como-funciona`,
  fechaActualizacion: FECHA_ACTUALIZACION,
  idOrganizacion: idOrganizacion(urlSitio),
})

export default function Page() {
  const accionEvento = registrarEvento.bind(null, {
    tipo: 'page_view',
    rutaOrigen: '/como-funciona',
  })

  return (
    <>
      <RegistradorEvento accion={accionEvento} />
      <JsonLd data={breadcrumb} />
      <JsonLd data={articulo} />
      <CabeceraComoFunciona />
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <div className="max-w-prose">
          <ContenidoComoFunciona />
        </div>
      </div>
    </>
  )
}
