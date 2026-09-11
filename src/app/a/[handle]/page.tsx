import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import type { SearchParams } from 'nuqs/server'
import { createSearchParamsCache } from 'nuqs/server'
import { construirPersonJsonLd } from '@/entities/asesor/jsonld'
import type { Asesor } from '@/entities/asesor/tipos'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { FiltrosCatalogo } from '@/features/catalogo/componentes/filtros-catalogo'
import { parsersFiltrosCatalogo } from '@/features/catalogo/esquemas/filtros'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { asesorRepositorio } from '@/infra/repositorios/asesores'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { CatalogoVacio } from '@/secciones/catalogo/catalogo-vacio'
import { RejillaVehiculos } from '@/secciones/catalogo/rejilla-vehiculos'
import { RejillaVehiculosCargando } from '@/secciones/catalogo/rejilla-vehiculos-cargando'
import { CabeceraInventarioAsesor } from '@/secciones/perfil-asesor/cabecera-inventario-asesor'
import { ContactoAsesor } from '@/secciones/perfil-asesor/contacto-asesor'
import { IdentidadAsesor } from '@/secciones/perfil-asesor/identidad-asesor'
import { LaminaAsesor } from '@/secciones/perfil-asesor/lamina-asesor'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { idOrganizacion, urlSitio } from '@/shared/config'
import { paramsOValorInexistente } from '@/shared/params-estaticos'
import { JsonLd } from '@/shared/ui/jsonld'
import { registrarEvento, solicitarAsesor } from '../../_composicion/acciones'

const cacheDeFiltros = createSearchParamsCache(parsersFiltrosCatalogo)

type Props = {
  params: Promise<{ handle: string }>
  searchParams: Promise<SearchParams>
}

// `asesorRepositorio.listar()` ya excluye a quien no tiene `whatsapp`
// (docs/DECISIONES.md): un equipo recién publicado, o uno donde a nadie se le
// cargó todavía el WhatsApp público, deja esta lista en `[]`, que es el mismo
// estado que `web.guias` vacía. Ver `paramsOValorInexistente` para por qué
// hace falta y por qué es seguro (`src/shared/params-estaticos.ts`).
export async function generateStaticParams() {
  const asesores = await asesorRepositorio.listar()
  return paramsOValorInexistente(
    asesores,
    (asesor) => asesor.handle,
    'handle',
    'sin-asesores-publicados',
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params
  const asesor = await asesorRepositorio.porHandle(handle)
  if (!asesor) return {}
  return {
    title: asesor.nombre,
    description: `${asesor.nombre} — asesor de El Importador de vehículos. Te acompaña con todo el inventario de la casa.`,
  }
}

async function ResultadoInventario({
  asesor,
  searchParams,
}: {
  asesor: Asesor
  searchParams: Promise<SearchParams>
}) {
  const filtros = cacheDeFiltros.parse(await searchParams)
  const vehiculos = await vehiculoRepositorio.listar(filtros)
  const filtrosActivos = Object.values(filtros).some((valor) => valor != null)

  if (vehiculos.length === 0) {
    const accionContacto = solicitarAsesor.bind(null, {
      fuente: 'perfil_asesor',
      rutaOrigen: `/a/${asesor.handle}`,
      asesorHandle: asesor.handle,
    })
    return (
      <CatalogoVacio
        filtrosActivos={filtrosActivos}
        botonContacto={
          <BotonContactar accion={accionContacto} etiqueta={`Contactar a ${asesor.nombre}`} />
        }
        asesor={{ nombre: asesor.nombre, handle: asesor.handle }}
      />
    )
  }

  return <RejillaVehiculos vehiculos={vehiculos} />
}

async function FiltrosConOpciones() {
  const opciones = await vehiculoRepositorio.opcionesDisponibles()
  return <FiltrosCatalogo opciones={opciones} />
}

// Un handle que no está en `generateStaticParams` (recién publicado, o
// inexistente) fuerza un render bajo demanda. Sin este límite propio, Next
// trata ese acceso a `params` como "runtime data fuera de Suspense" y bloquea
// el prerender de toda la ruta, incluidos los handles que sí son estáticos.
// Envolver el cuerpo en Suspense deja los handles conocidos completamente
// estáticos y solo el que falta cae a streaming. Ver docs/ESTADO.md.
function CargandoPerfil() {
  return (
    <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
      <p className="etiqueta">Cargando…</p>
    </div>
  )
}

export default function Page({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<CargandoPerfil />}>
      <PerfilAsesor params={params} searchParams={searchParams} />
    </Suspense>
  )
}

async function PerfilAsesor({ params, searchParams }: Props) {
  const { handle } = await params
  const asesor = await asesorRepositorio.porHandle(handle)
  if (!asesor) notFound()

  const rutaOrigen = `/a/${asesor.handle}`
  const accionContacto = solicitarAsesor.bind(null, {
    fuente: 'perfil_asesor',
    rutaOrigen,
    asesorHandle: asesor.handle,
  })
  const accionEvento = registrarEvento.bind(null, { tipo: 'asesor_view', rutaOrigen })
  const botonContacto = (
    <BotonContactar accion={accionContacto} etiqueta={`Contactar a ${asesor.nombre}`} />
  )
  const persona = construirPersonJsonLd(asesor, {
    urlSitio,
    urlOrganizacion: idOrganizacion(urlSitio),
  })
  const breadcrumb = construirBreadcrumbListJsonLd([
    { nombre: 'Inicio', url: `${urlSitio}/` },
    { nombre: 'Asesores', url: `${urlSitio}/asesores` },
    { nombre: asesor.nombre, url: `${urlSitio}${rutaOrigen}` },
  ])

  return (
    <>
      <RegistradorEvento accion={accionEvento} />
      <JsonLd data={persona} />
      <JsonLd data={breadcrumb} />
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <div className="grid gap-8 lg:grid-cols-12">
          <LaminaAsesor asesor={asesor} />
          <IdentidadAsesor asesor={asesor} />
          <ContactoAsesor asesor={asesor} botonContacto={botonContacto} />
        </div>
      </div>
      <div className="border-(--regla) border-t">
        <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
          <CabeceraInventarioAsesor nombre={asesor.nombre} />
          {/* useQueryStates usa useSearchParams(), que siempre necesita Suspense. */}
          <Suspense>
            <FiltrosConOpciones />
          </Suspense>
          <Suspense fallback={<RejillaVehiculosCargando />}>
            <ResultadoInventario asesor={asesor} searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </>
  )
}
