import type { Metadata } from 'next'
import { ajustesRepositorio } from '@/infra/repositorios/ajustes'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { ContenidoPrivacidad, SECCIONES_PRIVACIDAD } from '@/secciones/legales/contenido-privacidad'
import { PlantillaLegal } from '@/secciones/legales/plantilla-legal'
import { construirArticleJsonLd } from '@/shared/articulo'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { idOrganizacion, urlSitio } from '@/shared/config'
import { JsonLd } from '@/shared/ui/jsonld'
import { registrarEvento } from '../../_composicion/acciones'

const TITULO = 'Política de privacidad'
const FECHA_ACTUALIZACION = '2026-09-10'

export const metadata: Metadata = {
  title: TITULO,
  description:
    'Qué datos recoge este sitio, para qué, con quién se comparten y cómo ejercer tus derechos.',
}

const breadcrumb = construirBreadcrumbListJsonLd([
  { nombre: 'Inicio', url: `${urlSitio}/` },
  { nombre: TITULO, url: `${urlSitio}/legales/privacidad` },
])

const articulo = construirArticleJsonLd({
  titulo: TITULO,
  url: `${urlSitio}/legales/privacidad`,
  fechaActualizacion: FECHA_ACTUALIZACION,
  idOrganizacion: idOrganizacion(urlSitio),
})

export default async function Page() {
  const ajustes = await ajustesRepositorio.obtener()
  const accionEvento = registrarEvento.bind(null, {
    tipo: 'page_view',
    rutaOrigen: '/legales/privacidad',
  })

  return (
    <>
      <RegistradorEvento accion={accionEvento} />
      <JsonLd data={breadcrumb} />
      <JsonLd data={articulo} />
      <PlantillaLegal
        titulo={TITULO}
        bajada="Qué sabemos de vos cuando visitás el sitio, y cómo ejercer tus derechos sobre eso."
        ajustes={ajustes}
        fechaActualizacion={FECHA_ACTUALIZACION}
        slug="privacidad"
        secciones={SECCIONES_PRIVACIDAD}
      >
        <ContenidoPrivacidad ajustes={ajustes} />
      </PlantillaLegal>
    </>
  )
}
