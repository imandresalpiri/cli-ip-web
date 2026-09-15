import { Suspense } from 'react'
import type { SearchParams } from 'nuqs/server'
import { createSearchParamsCache } from 'nuqs/server'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { BandejaComparacion } from '@/features/catalogo/componentes/bandeja-comparacion'
import { CasillaComparar } from '@/features/catalogo/componentes/casilla-comparar'
import { ChipsFiltroActivo } from '@/features/catalogo/componentes/chips-filtro-activo'
import {
  type EstadoUrlCatalogo,
  parsersFiltrosCatalogo,
  type VistaCatalogo,
} from '@/features/catalogo/esquemas/filtros'
import { FiltrosCatalogo } from '@/features/catalogo/componentes/filtros-catalogo'
import { FiltrosCatalogoMovil } from '@/features/catalogo/componentes/filtros-catalogo-movil'
import { PaginacionCatalogo } from '@/features/catalogo/componentes/paginacion-catalogo'
import { SelectorOrden } from '@/features/catalogo/componentes/selector-orden'
import { SelectorVista } from '@/features/catalogo/componentes/selector-vista'
import { TablaVehiculos } from '@/features/catalogo/componentes/tabla-vehiculos'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { CabeceraCatalogo } from '@/secciones/catalogo/cabecera-catalogo'
import { CatalogoVacio } from '@/secciones/catalogo/catalogo-vacio'
import { ListaVehiculos } from '@/secciones/catalogo/lista-vehiculos'
import { RejillaVehiculos } from '@/secciones/catalogo/rejilla-vehiculos'
import { RejillaVehiculosCargando } from '@/secciones/catalogo/rejilla-vehiculos-cargando'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { urlSitio } from '@/shared/config'
import { esDispositivoMovil } from '@/shared/dispositivo'
import { JsonLd } from '@/shared/ui/jsonld'
import { BarraVentaConectada } from '../_composicion/barra-venta'
import { registrarEvento, solicitarAsesor } from '../_composicion/acciones'

const RUTA = '/vehiculos'

const breadcrumb = construirBreadcrumbListJsonLd([
  { nombre: 'Inicio', url: `${urlSitio}/` },
  { nombre: 'Vehículos', url: `${urlSitio}/vehiculos` },
])

const cacheDeFiltros = createSearchParamsCache(parsersFiltrosCatalogo)

type Props = { searchParams: Promise<SearchParams> }

function VistaResultados({
  vista,
  datos,
  estado,
}: {
  vista: VistaCatalogo
  datos: Vehiculo[]
  estado: EstadoUrlCatalogo
}) {
  switch (vista) {
    case 'tabla':
      return <TablaVehiculos vehiculos={datos} estado={estado} basePath={RUTA} />
    case 'lista':
      return <ListaVehiculos vehiculos={datos} />
    case 'rejilla':
      return (
        <RejillaVehiculos
          vehiculos={datos}
          casillaComparar={(idComparacion, etiqueta) => (
            <CasillaComparar
              id={idComparacion}
              comparar={estado.comparar ?? []}
              estado={estado}
              basePath={RUTA}
              etiqueta={etiqueta}
            />
          )}
        />
      )
  }
}

// El servidor no conoce el viewport: sin `?vista=` en la URL, el default
// depende de `esDispositivoMovil()` (heurística de `user-agent`, no un
// hecho — design/direccion-de-arte.md, `/vehiculos`). Un `?vista=` explícito
// siempre gana, en cualquier pantalla — por eso esto solo corre cuando
// `vista` ya es `null`.
async function vistaEfectiva(vista: EstadoUrlCatalogo['vista']): Promise<VistaCatalogo> {
  if (vista) return vista
  return (await esDispositivoMovil()) ? 'rejilla' : 'tabla'
}

async function ResultadosCatalogo({ searchParams }: Props) {
  const estadoBruto = cacheDeFiltros.parse(await searchParams)
  const estado = { ...estadoBruto, vista: await vistaEfectiva(estadoBruto.vista) }
  // `pagina`, `orden`, `comparar` y `vista` no son facetas: se sacan antes de
  // calcular `filtrosActivos`, si no sus valores por defecto (nunca `null`)
  // lo dejarían siempre en `true`.
  const { pagina, orden, comparar: _comparar, vista: _vista, ...filtros } = estado
  const { datos, total } = await vehiculoRepositorio.listar(filtros, { pagina, orden })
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
      <VistaResultados vista={estado.vista} datos={datos} estado={estado} />
      <PaginacionCatalogo estado={estado} total={total} basePath={RUTA} />
      <BandejaComparacion estado={estado} basePath={RUTA} vehiculos={datos} />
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
    </>
  )
}

async function ControlesCatalogo({ searchParams }: Props) {
  const estadoBruto = cacheDeFiltros.parse(await searchParams)
  const estado = { ...estadoBruto, vista: await vistaEfectiva(estadoBruto.vista) }
  return (
    <div className="flex flex-col gap-3">
      <ChipsFiltroActivo estado={estado} basePath={RUTA} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SelectorOrden estado={estado} basePath={RUTA} />
        <SelectorVista estado={estado} basePath={RUTA} />
      </div>
    </div>
  )
}

// Uno u otro, nunca los dos: renderizar el panel de escritorio y el drawer
// de móvil a la vez y esconder uno con CSS paga el HTML y el JS de los dos
// (pedido explícito del dueño). `esDispositivoMovil()` decide cuál.
async function FiltrosCatalogoConOpciones({ searchParams }: Props) {
  const {
    pagina: _pagina,
    orden: _orden,
    comparar: _comparar,
    vista: _vista,
    ...filtros
  } = cacheDeFiltros.parse(await searchParams)
  const [opciones, contadores, movil] = await Promise.all([
    vehiculoRepositorio.opcionesDisponibles(),
    vehiculoRepositorio.contadoresFaceta(filtros),
    esDispositivoMovil(),
  ])
  return movil ? (
    <FiltrosCatalogoMovil opciones={opciones} contadores={contadores} />
  ) : (
    <FiltrosCatalogo opciones={opciones} contadores={contadores} />
  )
}
