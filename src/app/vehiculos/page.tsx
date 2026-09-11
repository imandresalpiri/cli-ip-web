import { Suspense } from 'react'
import type { SearchParams } from 'nuqs/server'
import { createSearchParamsCache } from 'nuqs/server'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { parsersFiltrosCatalogo } from '@/features/catalogo/esquemas/filtros'
import { FiltrosCatalogo } from '@/features/catalogo/componentes/filtros-catalogo'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { CabeceraCatalogo } from '@/secciones/catalogo/cabecera-catalogo'
import { CatalogoVacio } from '@/secciones/catalogo/catalogo-vacio'
import { RejillaVehiculos } from '@/secciones/catalogo/rejilla-vehiculos'
import { RejillaVehiculosCargando } from '@/secciones/catalogo/rejilla-vehiculos-cargando'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { urlSitio } from '@/shared/config'
import { JsonLd } from '@/shared/ui/jsonld'
import { BarraVentaConectada } from '../_composicion/barra-venta'
import { registrarEvento, solicitarAsesor } from '../_composicion/acciones'

const breadcrumb = construirBreadcrumbListJsonLd([
  { nombre: 'Inicio', url: `${urlSitio}/` },
  { nombre: 'Vehículos', url: `${urlSitio}/vehiculos` },
])

const cacheDeFiltros = createSearchParamsCache(parsersFiltrosCatalogo)

type Props = { searchParams: Promise<SearchParams> }

async function ResultadosCatalogo({ searchParams }: Props) {
  const filtros = cacheDeFiltros.parse(await searchParams)
  const vehiculos = await vehiculoRepositorio.listar(filtros)
  const filtrosActivos = Object.values(filtros).some((valor) => valor != null)

  if (vehiculos.length === 0) {
    const accionContacto = solicitarAsesor.bind(null, {
      fuente: 'listado',
      rutaOrigen: '/vehiculos',
    })
    return (
      <CatalogoVacio
        filtrosActivos={filtrosActivos}
        botonContacto={<BotonContactar accion={accionContacto} />}
      />
    )
  }

  return <RejillaVehiculos vehiculos={vehiculos} />
}

export default function Page({ searchParams }: Props) {
  const accionEvento = registrarEvento.bind(null, { tipo: 'page_view', rutaOrigen: '/vehiculos' })

  return (
    <>
      <Suspense fallback={null}>
        <BarraVentaConectada />
      </Suspense>
      <RegistradorEvento accion={accionEvento} />
      <JsonLd data={breadcrumb} />
      <CabeceraCatalogo />
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        {/* useQueryStates usa useSearchParams(), que siempre necesita Suspense. */}
        <Suspense>
          <FiltrosCatalogoConOpciones />
        </Suspense>
        <Suspense fallback={<RejillaVehiculosCargando />}>
          <ResultadosCatalogo searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  )
}

async function FiltrosCatalogoConOpciones() {
  const opciones = await vehiculoRepositorio.opcionesDisponibles()
  return <FiltrosCatalogo opciones={opciones} />
}
