import type { Metadata } from 'next'
import { ajustesRepositorio } from '@/infra/repositorios/ajustes'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { ContenidoCookies, SECCIONES_COOKIES } from '@/secciones/legales/contenido-cookies'
import { PlantillaLegal } from '@/secciones/legales/plantilla-legal'
import { construirArticleJsonLd } from '@/shared/articulo'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { idOrganizacion, urlSitio } from '@/shared/config'
import { JsonLd } from '@/shared/ui/jsonld'
import { registrarEvento } from '../../_composicion/acciones'

const TITULO = 'Política de cookies'
const FECHA_ACTUALIZACION = '2026-09-12'

export const metadata: Metadata = {
  title: TITULO,
  description: 'Qué cookies usa este sitio, para qué sirven, y cómo borrarlas.',
}

const breadcrumb = construirBreadcrumbListJsonLd([
  { nombre: 'Inicio', url: `${urlSitio}/` },
  { nombre: TITULO, url: `${urlSitio}/legales/cookies` },
])

const articulo = construirArticleJsonLd({
  titulo: TITULO,
  url: `${urlSitio}/legales/cookies`,
  fechaActualizacion: FECHA_ACTUALIZACION,
  idOrganizacion: idOrganizacion(urlSitio),
})

export default async function Page() {
  const ajustes = await ajustesRepositorio.obtener()
  const accionEvento = registrarEvento.bind(null, {
    tipo: 'page_view',
    rutaOrigen: '/legales/cookies',
  })

  return (
    <>
      <RegistradorEvento accion={accionEvento} />
      <JsonLd data={breadcrumb} />
      <JsonLd data={articulo} />
      <PlantillaLegal
        titulo={TITULO}
        bajada="Qué guarda tu navegador cuando visitás el sitio, y para qué."
        ajustes={ajustes}
        fechaActualizacion={FECHA_ACTUALIZACION}
        slug="cookies"
        secciones={SECCIONES_COOKIES}
      >
        <ContenidoCookies />
      </PlantillaLegal>
    </>
  )
}
