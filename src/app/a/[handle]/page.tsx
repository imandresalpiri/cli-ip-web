import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import type { SearchParams } from 'nuqs/server'
import { createSearchParamsCache } from 'nuqs/server'
import { construirPersonJsonLd } from '@/entities/asesor/jsonld'
import type { Asesor } from '@/entities/asesor/tipos'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { BuscadorCatalogo } from '@/features/catalogo/componentes/buscador-catalogo'
import { ChipsFiltroActivo } from '@/features/catalogo/componentes/chips-filtro-activo'
import { FiltrosCatalogo } from '@/features/catalogo/componentes/filtros-catalogo'
import { FiltrosCatalogoMovil } from '@/features/catalogo/componentes/filtros-catalogo-movil'
import { PaginacionCatalogo } from '@/features/catalogo/componentes/paginacion-catalogo'
import { SelectorOrden } from '@/features/catalogo/componentes/selector-orden'
import { SelectorVista } from '@/features/catalogo/componentes/selector-vista'
import { parsersFiltrosCatalogo } from '@/features/catalogo/esquemas/filtros'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { asesorRepositorio } from '@/infra/repositorios/asesores'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { CatalogoVacio } from '@/secciones/catalogo/catalogo-vacio'
import { RejillaVehiculosCargando } from '@/secciones/catalogo/rejilla-vehiculos-cargando'
import { CabeceraInventarioAsesor } from '@/secciones/perfil-asesor/cabecera-inventario-asesor'
import { CabeceraPerfilAsesor } from '@/secciones/perfil-asesor/cabecera-perfil-asesor'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { idOrganizacion, urlSitio } from '@/shared/config'
import { esDispositivoMovil } from '@/shared/dispositivo'
import { paramsOValorInexistente } from '@/shared/params-estaticos'
import { JsonLd } from '@/shared/ui/jsonld'
import { registrarEvento, solicitarAsesor } from '../../_composicion/acciones'
import { leerResultados } from '../../_composicion/leer-resultados'
import { VistaResultados } from '../../_composicion/vista-resultados'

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
  // Un error de lectura no puede tumbar el build ni convertirse en un perfil
  // inexistente: sin params conocidos, cada perfil se resuelve a pedido.
  const asesores = await asesorRepositorio.listar().catch(() => [])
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
  const rutaOrigen = `/a/${asesor.handle}`
  const estado = cacheDeFiltros.parse(await searchParams)
  // `pagina`, `orden`, `comparar` y `vista` no son facetas: se sacan antes de
  // calcular `filtrosActivos`, si no sus valores por defecto (nunca `null`)
  // lo dejarían siempre en `true`. `vista` se descarta acá por eso, no porque
  // este perfil carezca de selector de vista — desde esta sesión tiene las
  // mismas tres que `/vehiculos` (`docs/DECISIONES.md`, 2026-09-16).
  const { pagina, orden, comparar: _comparar, vista: _vista, ...filtros } = estado
  const { datos, total, pagina: paginaVisible } = await leerResultados(filtros, { pagina, orden })
  const estadoVisible = { ...estado, pagina: paginaVisible }
  const filtrosActivos = Object.values(filtros).some((valor) => valor != null)

  if (datos.length === 0) {
    const accionContacto = solicitarAsesor.bind(null, {
      fuente: 'perfil_asesor',
      rutaOrigen,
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

  return (
    <>
      <VistaResultados
        vista={estado.vista}
        datos={datos}
        estado={estadoVisible}
        basePath={rutaOrigen}
        total={total}
        asesorHandle={asesor.handle}
      />
      <PaginacionCatalogo estado={estadoVisible} total={total} basePath={rutaOrigen} />
    </>
  )
}

async function ControlesInventario({
  handle,
  searchParams,
}: {
  handle: string
  searchParams: Promise<SearchParams>
}) {
  const estado = cacheDeFiltros.parse(await searchParams)
  const rutaOrigen = `/a/${handle}`
  return (
    <div className="flex flex-col gap-3">
      <ChipsFiltroActivo estado={estado} basePath={rutaOrigen} />
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-40 flex-1">
          <BuscadorCatalogo />
        </div>
        <SelectorOrden estado={estado} basePath={rutaOrigen} />
        <SelectorVista estado={estado} basePath={rutaOrigen} />
      </div>
    </div>
  )
}

// Uno u otro, nunca los dos: renderizar el panel de escritorio y el drawer
// de móvil a la vez y esconder uno con CSS paga el HTML y el JS de los dos
// (mismo criterio que `app/vehiculos/page.tsx`).
async function FiltrosConOpciones({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const {
    pagina: _pagina,
    orden: _orden,
    comparar: _comparar,
    vista: _vista,
    ...filtros
  } = cacheDeFiltros.parse(await searchParams)
  // Después de leer `searchParams`: la hora ya no está en el shell prerenderizado.
  const ahoraMs = new Date().getTime()
  const [opciones, contadores, movil] = await Promise.all([
    vehiculoRepositorio.opcionesDisponibles(ahoraMs),
    vehiculoRepositorio.contadoresFaceta(filtros, ahoraMs),
    esDispositivoMovil(),
  ])
  return movil ? (
    <FiltrosCatalogoMovil opciones={opciones} contadores={contadores} />
  ) : (
    <FiltrosCatalogo opciones={opciones} contadores={contadores} />
  )
}

// Un handle que no está en `generateStaticParams` (recién publicado, o
// inexistente) fuerza un render bajo demanda. Sin este límite propio, Next
// trata ese acceso a `params` como "runtime data fuera de Suspense" y bloquea
// el prerender de toda la ruta, incluidos los handles que sí son estáticos.
// Envolver el cuerpo en Suspense deja los handles conocidos completamente
// estáticos y solo el que falta cae a streaming. Ver docs/LECCIONES.md.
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
      <CabeceraPerfilAsesor asesor={asesor} botonContacto={botonContacto} />
      <div className="border-(--linea) border-t">
        <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
          <CabeceraInventarioAsesor nombre={asesor.nombre} />
          <div className="flex flex-wrap gap-8">
            {/* useQueryStates usa useSearchParams(), que siempre necesita Suspense. */}
            <Suspense>
              <FiltrosConOpciones searchParams={searchParams} />
            </Suspense>
            {/* `pb-16`: deja libre, en móvil, el botón «Filtros» fijo al
                fondo (48px) — este perfil no tiene bandeja de comparación,
                así que no necesita el offset extra de `/vehiculos`. */}
            <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-4 pb-16 md:pb-0">
              <Suspense>
                <ControlesInventario handle={asesor.handle} searchParams={searchParams} />
              </Suspense>
              <Suspense fallback={<RejillaVehiculosCargando />}>
                <ResultadoInventario asesor={asesor} searchParams={searchParams} />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
