import type { Metadata } from 'next'
import { Suspense } from 'react'
import type { SearchParams } from 'nuqs/server'
import { createSearchParamsCache } from 'nuqs/server'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { BandejaComparacion } from '@/features/catalogo/componentes/bandeja-comparacion'
import { BuscadorCatalogo } from '@/features/catalogo/componentes/buscador-catalogo'
import { ChipsFiltroActivo } from '@/features/catalogo/componentes/chips-filtro-activo'
import { parsersFiltrosCatalogo } from '@/features/catalogo/esquemas/filtros'
import { FiltrosCatalogo } from '@/features/catalogo/componentes/filtros-catalogo'
import { FiltrosCatalogoMovil } from '@/features/catalogo/componentes/filtros-catalogo-movil'
import { PaginacionCatalogo } from '@/features/catalogo/componentes/paginacion-catalogo'
import { SelectorOrden } from '@/features/catalogo/componentes/selector-orden'
import { SelectorVista } from '@/features/catalogo/componentes/selector-vista'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { CabeceraCatalogo } from '@/secciones/catalogo/cabecera-catalogo'
import { CatalogoVacio } from '@/secciones/catalogo/catalogo-vacio'
import { FranjaPuestoEnBolivia } from '@/secciones/catalogo/franja-puesto-en-bolivia'
import { RejillaVehiculosCargando } from '@/secciones/catalogo/rejilla-vehiculos-cargando'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { urlSitio } from '@/shared/config'
import { esDispositivoMovil } from '@/shared/dispositivo'
import { JsonLd } from '@/shared/ui/jsonld'
import { BarraVentaConectada } from '../_composicion/barra-venta'
import { registrarEvento, solicitarAsesor } from '../_composicion/acciones'
import { leerResultados } from '../_composicion/leer-resultados'
import { VistaResultados } from '../_composicion/vista-resultados'

const RUTA = '/vehiculos'

// Una sola canónica para el catálogo y todas sus combinaciones de
// parámetros (`vista`, `pagina`, `orden`, `comparar` y los filtros): mientras
// no existan páginas de aterrizaje por origen o marca, cada URL con query
// muestra el mismo inventario bajo otra forma y no debe indexarse como
// contenido propio (`design/arquitectura-informacion-catalogo.md`, A;
// `docs/DECISIONES.md`, 2026-10-09). Estática a propósito: no lee
// `searchParams`, así que no saca a la ruta del prerender parcial.
export const metadata: Metadata = {
  alternates: { canonical: RUTA },
}

const breadcrumb = construirBreadcrumbListJsonLd([
  { nombre: 'Inicio', url: `${urlSitio}/` },
  { nombre: 'Vehículos', url: `${urlSitio}/vehiculos` },
])

const cacheDeFiltros = createSearchParamsCache(parsersFiltrosCatalogo)

type Props = { searchParams: Promise<SearchParams> }

async function ResultadosCatalogo({ searchParams }: Props) {
  const estado = cacheDeFiltros.parse(await searchParams)
  // `pagina`, `orden`, `comparar` y `vista` no son facetas: se sacan antes de
  // calcular `filtrosActivos`, si no sus valores por defecto (nunca `null`)
  // lo dejarían siempre en `true`.
  const { pagina, orden, comparar: _comparar, vista: _vista, ...filtros } = estado
  const { datos, total, pagina: paginaVisible } = await leerResultados(filtros, { pagina, orden })
  const estadoVisible = { ...estado, pagina: paginaVisible }
  const filtrosActivos = Object.values(filtros).some((valor) => valor != null)

  if (datos.length === 0) {
    const accionContacto = solicitarAsesor.bind(null, {
      fuente: 'listado',
      rutaOrigen: RUTA,
    })
    return (
      <CatalogoVacio
        filtrosActivos={filtrosActivos}
        botonContacto={<BotonContactar accion={accionContacto} etiqueta="Buscalo por mí" />}
      />
    )
  }

  return (
    <>
      <VistaResultados
        vista={estado.vista}
        datos={datos}
        estado={estadoVisible}
        basePath={RUTA}
        total={total}
        conComparador
      />
      <PaginacionCatalogo estado={estadoVisible} total={total} basePath={RUTA} />
      <BandejaComparacion estado={estadoVisible} basePath={RUTA} vehiculos={datos} />
    </>
  )
}

export default function Page({ searchParams }: Props) {
  const accionEvento = registrarEvento.bind(null, { tipo: 'page_view', rutaOrigen: RUTA })

  return (
    <>
      <Suspense fallback={null}>
        <BarraVentaConectada />
      </Suspense>
      <RegistradorEvento accion={accionEvento} />
      <JsonLd data={breadcrumb} />
      <CabeceraCatalogo />
      <div className="px-margen py-seccion mx-auto flex max-w-(--ancho-max) flex-wrap gap-8">
        {/* useQueryStates usa useSearchParams(), que siempre necesita Suspense. */}
        <Suspense>
          <FiltrosCatalogoConOpciones searchParams={searchParams} />
        </Suspense>
        {/* `pb-28`: deja libre, en móvil, el fondo fijo donde conviven el
            botón «Filtros» (48px) y la bandeja de comparación cuando hay 2 o
            3 lotes marcados — design/direccion-de-arte.md, `/vehiculos`. */}
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-4 pb-28 md:pb-0">
          <Suspense>
            <ControlesCatalogo searchParams={searchParams} />
          </Suspense>
          <Suspense fallback={<RejillaVehiculosCargando />}>
            <ResultadosCatalogo searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
      <FranjaPuestoEnBolivia />
    </>
  )
}

async function ControlesCatalogo({ searchParams }: Props) {
  const estado = cacheDeFiltros.parse(await searchParams)
  return (
    <div className="flex flex-col gap-3">
      <ChipsFiltroActivo estado={estado} basePath={RUTA} />
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-40 flex-1">
          <BuscadorCatalogo />
        </div>
        <SelectorOrden estado={estado} basePath={RUTA} />
        <SelectorVista estado={estado} basePath={RUTA} />
      </div>
    </div>
  )
}

// Uno u otro, nunca los dos: renderizar el panel de escritorio y el drawer
// de móvil a la vez y esconder uno con CSS paga el HTML y el JS de los dos
// (pedido explícito del dueño). `esDispositivoMovil()` decide cuál: es el
// único uso que le queda, la vista ya no depende del dispositivo.
async function FiltrosCatalogoConOpciones({ searchParams }: Props) {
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
