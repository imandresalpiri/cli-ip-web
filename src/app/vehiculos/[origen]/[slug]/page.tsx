import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import type { SearchParams } from 'nuqs/server'
import { createSearchParamsCache, createSerializer } from 'nuqs/server'
import {
  alternarComparacion,
  construirIdComparacion,
  TOPE_COMPARACION,
} from '@/entities/vehiculo/comparacion'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { parsersFiltrosCatalogo } from '@/features/catalogo/esquemas/filtros'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { ajustesRepositorio } from '@/infra/repositorios/ajustes'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { DanoCondicion } from '@/secciones/ficha-vehiculo/dano-condicion'
import { DescripcionVehiculo } from '@/secciones/ficha-vehiculo/descripcion-vehiculo'
import { Galeria } from '@/secciones/ficha-vehiculo/galeria'
import { PanelAccion } from '@/secciones/ficha-vehiculo/panel-accion'
import { TablaTecnica } from '@/secciones/ficha-vehiculo/tabla-tecnica'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { urlSitio } from '@/shared/config'
import { ORIGENES_VEHICULO, type OrigenVehiculo } from '@/shared/tipos/dominio'
import { JsonLd } from '@/shared/ui/jsonld'
import { BarraVentaConectada } from '../../../_composicion/barra-venta'
import { registrarEvento, solicitarAsesor } from '../../../_composicion/acciones'
import { LotesParecidosConectada } from '../../../_composicion/lotes-parecidos'

// Sin generateStaticParams (el inventario cambia seguido y hoy puede estar
// vacío): la ruta necesita `params` para el primer fetch, así que se declara
// bloqueante en vez de envolver toda la página en Suspense. La lectura de
// `porSlug` sigue cacheada con cacheLife('hours'), que es lo que evita pegarle
// a la base en cada visita.
export const instant = false

const cacheDeComparar = createSearchParamsCache({ comparar: parsersFiltrosCatalogo.comparar })
const serializarComparar = createSerializer({ comparar: parsersFiltrosCatalogo.comparar })

function esOrigenValido(valor: string): valor is OrigenVehiculo {
  return (ORIGENES_VEHICULO as readonly string[]).includes(valor)
}

type Props = {
  params: Promise<{ origen: string; slug: string }>
  searchParams: Promise<SearchParams>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { origen, slug } = await params
  if (!esOrigenValido(origen)) return {}
  const vehiculo = await vehiculoRepositorio.porSlug(origen, slug)
  if (!vehiculo) return {}
  return {
    title: vehiculo.titulo,
    description:
      vehiculo.descripcion ??
      `${vehiculo.titulo} — daño, título y rango de precio puesto en Bolivia.`,
  }
}

export default async function Page({ params, searchParams }: Props) {
  const { origen, slug } = await params
  if (!esOrigenValido(origen)) notFound()
  const vehiculo = await vehiculoRepositorio.porSlug(origen, slug)
  if (!vehiculo) notFound()
  const ajustes = await ajustesRepositorio.obtener()

  const rutaOrigen = `/vehiculos/${origen}/${slug}`
  const accionContacto = solicitarAsesor.bind(null, {
    fuente: 'ficha_vehiculo',
    rutaOrigen,
    vehiculoId: vehiculo.id,
    origen: vehiculo.origen,
  })
  const accionEvento = registrarEvento.bind(null, {
    tipo: 'vehiculo_view',
    rutaOrigen,
    vehiculoId: vehiculo.id,
  })
  const breadcrumb = construirBreadcrumbListJsonLd([
    { nombre: 'Inicio', url: `${urlSitio}/` },
    { nombre: 'Vehículos', url: `${urlSitio}/vehiculos` },
    { nombre: vehiculo.titulo, url: `${urlSitio}${rutaOrigen}` },
  ])

  const { comparar } = cacheDeComparar.parse(await searchParams)
  const compararActual = comparar ?? []
  const idActual = construirIdComparacion({ origen, slug })
  const enComparador = compararActual.includes(idActual)
  const compararLleno = compararActual.length >= TOPE_COMPARACION && !enComparador
  const siguienteComparar = alternarComparacion(compararActual, idActual)
  const compararHref = serializarComparar(rutaOrigen, {
    comparar: siguienteComparar.length ? siguienteComparar : null,
  })

  return (
    <>
      <Suspense fallback={null}>
        <BarraVentaConectada />
      </Suspense>
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <RegistradorEvento accion={accionEvento} />
        <JsonLd data={breadcrumb} />
        <div className="flex flex-wrap gap-8">
          <div className="flex min-w-0 flex-[5_1_480px] flex-col gap-8">
            <Galeria
              imagenes={vehiculo.imagenes}
              titulo={vehiculo.titulo}
              lote={vehiculo.lote}
              origen={vehiculo.origen}
              finSubastaUtc={vehiculo.finSubastaUtc}
            />
            {vehiculo.origen === 'usa' ? <DanoCondicion vehiculo={vehiculo} /> : null}
            <TablaTecnica vehiculo={vehiculo} />
            <DescripcionVehiculo descripcion={vehiculo.descripcion} />
          </div>
          <PanelAccion
            vehiculo={vehiculo}
            mostrarBob={ajustes?.mostrarBob ?? false}
            botonContacto={<BotonContactar accion={accionContacto} />}
            enComparador={enComparador}
            compararLleno={compararLleno}
            compararHref={compararHref}
          />
        </div>
      </div>
      <Suspense fallback={null}>
        <LotesParecidosConectada vehiculo={vehiculo} />
      </Suspense>
    </>
  )
}
