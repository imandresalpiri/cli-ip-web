import type { Metadata } from 'next'
import { Suspense } from 'react'
import type { ReactNode } from 'react'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { guiaRepositorio } from '@/infra/repositorios/guias'
import { CabeceraGuias } from '@/secciones/guias/cabecera-guias'
import { GuiasVacio } from '@/secciones/guias/guias-vacio'
import { ListaGuias } from '@/secciones/guias/lista-guias'
import { ListaGuiasCargando } from '@/secciones/guias/lista-guias-cargando'
import { construirArticleJsonLd } from '@/shared/articulo'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { idOrganizacion, urlSitio } from '@/shared/config'
import { JsonLd } from '@/shared/ui/jsonld'
import { registrarEvento, solicitarAsesor } from '../_composicion/acciones'

const TITULO = 'Guías para importar'
const FECHA_ACTUALIZACION = '2026-09-11'

export const metadata: Metadata = {
  title: TITULO,
  description:
    'Proceso, costos y trámites de importar un vehículo desde Estados Unidos o China hasta Bolivia, explicados paso a paso.',
}

const breadcrumb = construirBreadcrumbListJsonLd([
  { nombre: 'Inicio', url: `${urlSitio}/` },
  { nombre: 'Guías', url: `${urlSitio}/guias` },
])

const articulo = construirArticleJsonLd({
  titulo: TITULO,
  url: `${urlSitio}/guias`,
  fechaActualizacion: FECHA_ACTUALIZACION,
  idOrganizacion: idOrganizacion(urlSitio),
})

async function ResultadoGuias({ botonContacto }: { botonContacto: ReactNode }) {
  const guias = await guiaRepositorio.listar()
  if (guias.length === 0) return <GuiasVacio botonContacto={botonContacto} />
  return <ListaGuias guias={guias} />
}

export default function Page() {
  const accionEvento = registrarEvento.bind(null, { tipo: 'page_view', rutaOrigen: '/guias' })
  // Sin origen de cola dedicado a esta página, igual que /preguntas
  // (`docs/SUPERFICIE-PUBLICA.md`, `source` de `web_contact_requests` no
  // tiene un valor 'guias').
  const accionContacto = solicitarAsesor.bind(null, {
    fuente: 'boton_general',
    rutaOrigen: '/guias',
  })
  const botonContacto = <BotonContactar accion={accionContacto} />

  return (
    <>
      <RegistradorEvento accion={accionEvento} />
      <JsonLd data={breadcrumb} />
      <JsonLd data={articulo} />
      <CabeceraGuias />
      <div className="px-margen py-seccion relative mx-auto max-w-(--ancho-max)">
        <div className="guias" aria-hidden="true" />
        <Suspense fallback={<ListaGuiasCargando />}>
          <ResultadoGuias botonContacto={botonContacto} />
        </Suspense>
      </div>
    </>
  )
}
