import type { Metadata } from 'next'
import { ajustesRepositorio } from '@/infra/repositorios/ajustes'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import {
  ContenidoAccesibilidad,
  SECCIONES_ACCESIBILIDAD,
} from '@/secciones/legales/contenido-accesibilidad'
import { PlantillaLegal } from '@/secciones/legales/plantilla-legal'
import { construirArticleJsonLd } from '@/shared/articulo'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { idOrganizacion, urlSitio } from '@/shared/config'
import { JsonLd } from '@/shared/ui/jsonld'
import { registrarEvento } from '../../_composicion/acciones'

const TITULO = 'Accesibilidad'
// Única fecha de la última revisión de accesibilidad en todo el código: de acá
// sale tanto el sello «Actualizado el» como la fecha que cita el cuerpo de la
// página. Actualizarla es lo único que hace falta tocar cuando se corra una
// nueva revisión — ver `docs/ACCESIBILIDAD.md`.
const FECHA_ACTUALIZACION = '2026-09-10'

export const metadata: Metadata = {
  title: TITULO,
  description:
    'El objetivo de accesibilidad de este sitio, qué se revisó, qué se corrigió y cómo reportar una barrera.',
}

const breadcrumb = construirBreadcrumbListJsonLd([
  { nombre: 'Inicio', url: `${urlSitio}/` },
  { nombre: TITULO, url: `${urlSitio}/legales/accesibilidad` },
])

const articulo = construirArticleJsonLd({
  titulo: TITULO,
  url: `${urlSitio}/legales/accesibilidad`,
  fechaActualizacion: FECHA_ACTUALIZACION,
  idOrganizacion: idOrganizacion(urlSitio),
})

export default async function Page() {
  const ajustes = await ajustesRepositorio.obtener()
  const accionEvento = registrarEvento.bind(null, {
    tipo: 'page_view',
    rutaOrigen: '/legales/accesibilidad',
  })

  return (
    <>
      <RegistradorEvento accion={accionEvento} />
      <JsonLd data={breadcrumb} />
      <JsonLd data={articulo} />
      <PlantillaLegal
        titulo={TITULO}
        bajada="El objetivo es WCAG 2.2 nivel AA. Esta página dice qué se revisó, qué se corrigió, y a dónde escribir si algo no te funciona."
        ajustes={ajustes}
        fechaActualizacion={FECHA_ACTUALIZACION}
        slug="accesibilidad"
        secciones={SECCIONES_ACCESIBILIDAD}
      >
        <ContenidoAccesibilidad
          whatsapp={ajustes?.whatsapp ?? null}
          fechaRevision={FECHA_ACTUALIZACION}
        />
      </PlantillaLegal>
    </>
  )
}
