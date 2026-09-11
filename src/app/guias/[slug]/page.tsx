import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { guiaRepositorio } from '@/infra/repositorios/guias'
import { CabeceraGuia } from '@/secciones/guias/cabecera-guia'
import { ContenidoGuia } from '@/secciones/guias/contenido-guia'
import { PortadaGuia } from '@/secciones/guias/portada-guia'
import { construirArticleJsonLd } from '@/shared/articulo'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { idOrganizacion, urlSitio } from '@/shared/config'
import { paramsOValorInexistente } from '@/shared/params-estaticos'
import { JsonLd } from '@/shared/ui/jsonld'
import { registrarEvento, solicitarAsesor } from '../../_composicion/acciones'

type Props = {
  params: Promise<{ slug: string }>
}

// `web.guias` arranca vacía — es el estado normal de lanzamiento
// (`docs/SUPERFICIE-PUBLICA.md`). Ver `paramsOValorInexistente` para por qué
// hace falta y por qué es seguro (`src/shared/params-estaticos.ts`).
export async function generateStaticParams() {
  const guias = await guiaRepositorio.listar()
  return paramsOValorInexistente(guias, (guia) => guia.slug, 'slug', 'sin-guias-publicadas')
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const guia = await guiaRepositorio.porSlug(slug)
  if (!guia) return {}
  return {
    title: guia.seoTitulo ?? guia.titulo,
    description: guia.seoDescripcion ?? guia.resumen ?? undefined,
  }
}

// Mismo límite que `/a/[handle]`: un slug que no está en `generateStaticParams`
// (recién publicado, o inexistente) fuerza un render bajo demanda, y ese
// acceso a `params` fuera de un `<Suspense>` bloquea el prerender de toda la
// ruta. Envolver el cuerpo en Suspense deja los slugs conocidos
// completamente estáticos y solo el que falta cae a streaming. Ver
// docs/ESTADO.md.
function CargandoGuia() {
  return (
    <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
      <p className="etiqueta">Cargando…</p>
    </div>
  )
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<CargandoGuia />}>
      <DetalleGuia params={params} />
    </Suspense>
  )
}

async function DetalleGuia({ params }: Props) {
  const { slug } = await params
  const guia = await guiaRepositorio.porSlug(slug)
  if (!guia) notFound()

  const rutaOrigen = `/guias/${guia.slug}`
  const accionContacto = solicitarAsesor.bind(null, { fuente: 'guia', rutaOrigen })
  const accionEvento = registrarEvento.bind(null, { tipo: 'guia_view', rutaOrigen })
  const botonContacto = <BotonContactar accion={accionContacto} />

  const articulo = construirArticleJsonLd({
    titulo: guia.titulo,
    url: `${urlSitio}${rutaOrigen}`,
    fechaActualizacion: guia.publicadoEn,
    idOrganizacion: idOrganizacion(urlSitio),
  })
  const breadcrumb = construirBreadcrumbListJsonLd([
    { nombre: 'Inicio', url: `${urlSitio}/` },
    { nombre: 'Guías', url: `${urlSitio}/guias` },
    { nombre: guia.titulo, url: `${urlSitio}${rutaOrigen}` },
  ])

  return (
    <>
      <RegistradorEvento accion={accionEvento} />
      <JsonLd data={articulo} />
      <JsonLd data={breadcrumb} />
      <CabeceraGuia guia={guia} />
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <div className="flex max-w-prose flex-col gap-8">
          {guia.portada ? <PortadaGuia portada={guia.portada} /> : null}
          <ContenidoGuia cuerpo={guia.cuerpo} />
          <div className="border-(--linea) border-t pt-6">{botonContacto}</div>
        </div>
      </div>
    </>
  )
}
