import type { Metadata } from 'next'
import { Suspense } from 'react'
import type { ReactNode } from 'react'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { preguntaRepositorio } from '@/infra/repositorios/preguntas'
import { CabeceraPreguntas } from '@/secciones/preguntas/cabecera-preguntas'
import { ListaPreguntas } from '@/secciones/preguntas/lista-preguntas'
import { ListaPreguntasCargando } from '@/secciones/preguntas/lista-preguntas-cargando'
import { PreguntasVacio } from '@/secciones/preguntas/preguntas-vacio'
import { construirArticleJsonLd } from '@/shared/articulo'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { idOrganizacion, urlSitio } from '@/shared/config'
import { JsonLd } from '@/shared/ui/jsonld'
import { registrarEvento, solicitarAsesor } from '../_composicion/acciones'

const TITULO = 'Preguntas frecuentes'
const FECHA_ACTUALIZACION = '2026-09-11'

export const metadata: Metadata = {
  title: TITULO,
  description:
    'Lo que un cliente pregunta antes de decidirse a importar un vehículo: plazos, precios, títulos salvage y cómo funciona el pago.',
}

const breadcrumb = construirBreadcrumbListJsonLd([
  { nombre: 'Inicio', url: `${urlSitio}/` },
  { nombre: TITULO, url: `${urlSitio}/preguntas` },
])

const articulo = construirArticleJsonLd({
  titulo: TITULO,
  url: `${urlSitio}/preguntas`,
  fechaActualizacion: FECHA_ACTUALIZACION,
  idOrganizacion: idOrganizacion(urlSitio),
})

async function ResultadoPreguntas({ botonContacto }: { botonContacto: ReactNode }) {
  const preguntas = await preguntaRepositorio.listar()
  if (preguntas.length === 0) {
    return (
      <div className="max-w-prose">
        <PreguntasVacio botonContacto={botonContacto} />
      </div>
    )
  }
  return <ListaPreguntas preguntas={preguntas} />
}

export default function Page() {
  const accionEvento = registrarEvento.bind(null, { tipo: 'page_view', rutaOrigen: '/preguntas' })
  // Sin origen de cola dedicado a esta página: usa la misma fuente genérica
  // que el botón de la home (.proyecto/contratos/web-base.sql, `source` de
  // `web_contact_requests` no tiene un valor 'preguntas').
  const accionContacto = solicitarAsesor.bind(null, {
    fuente: 'boton_general',
    rutaOrigen: '/preguntas',
  })
  const botonContacto = <BotonContactar accion={accionContacto} />

  return (
    <>
      <RegistradorEvento accion={accionEvento} />
      <JsonLd data={breadcrumb} />
      <JsonLd data={articulo} />
      <CabeceraPreguntas />
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <Suspense fallback={<ListaPreguntasCargando />}>
          <ResultadoPreguntas botonContacto={botonContacto} />
        </Suspense>
      </div>
    </>
  )
}
