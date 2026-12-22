import type { Metadata } from 'next'
import { Suspense } from 'react'
import type { SearchParams } from 'nuqs/server'
import { createSearchParamsCache, createSerializer } from 'nuqs/server'
import {
  alternarComparacion,
  construirIdComparacion,
  TOPE_COMPARACION,
} from '@/entities/vehiculo/comparacion'
import { resolverAsesorDeFicha } from '@/features/contacto/acciones/resolver-asesor-de-ficha'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { parsersFiltrosCatalogo } from '@/features/catalogo/esquemas/filtros'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { ajustesRepositorio } from '@/infra/repositorios/ajustes'
import { asesorRepositorio } from '@/infra/repositorios/asesores'
import { DanoCondicion } from '@/secciones/ficha-vehiculo/dano-condicion'
import { DescripcionVehiculo } from '@/secciones/ficha-vehiculo/descripcion-vehiculo'
import { Galeria } from '@/secciones/ficha-vehiculo/galeria'
import { PanelAccion } from '@/secciones/ficha-vehiculo/panel-accion'
import { TablaTecnica } from '@/secciones/ficha-vehiculo/tabla-tecnica'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { urlSitio } from '@/shared/config'
import { rutaFicha } from '@/shared/ruta-ficha'
import { JsonLd } from '@/shared/ui/jsonld'
import { BarraVentaConectada } from '../../../_composicion/barra-venta'
import { registrarEvento, solicitarAsesor } from '../../../_composicion/acciones'
import {
  FichaNoDisponibleConectada,
  leerFichaDisponible,
} from '../../../_composicion/ficha-no-disponible'
import { LotesParecidosConectada } from '../../../_composicion/lotes-parecidos'

// Sin generateStaticParams (el inventario cambia seguido y hoy puede estar
// vacío): la ruta necesita `params` para el primer fetch, así que se declara
// bloqueante en vez de envolver toda la página en Suspense. La lectura de
// `porSlug` sigue cacheada con cacheLife('minutes'), que es lo que evita pegarle
// a la base en cada visita.
export const instant = false

const cacheDeComparar = createSearchParamsCache({ comparar: parsersFiltrosCatalogo.comparar })
const serializarComparar = createSerializer({ comparar: parsersFiltrosCatalogo.comparar })

/** El enlace que suma o quita esta ficha del comparador y vuelve a ella. */
function estadoComparador(consulta: SearchParams, idActual: string, ruta: string) {
  const actual = cacheDeComparar.parse(consulta).comparar ?? []
  const enComparador = actual.includes(idActual)
  const siguiente = alternarComparacion(actual, idActual)
  return {
    enComparador,
    compararLleno: actual.length >= TOPE_COMPARACION && !enComparador,
    compararHref: serializarComparar(ruta, { comparar: siguiente.length ? siguiente : null }),
  }
}

type Props = {
  params: Promise<{ origen: string; slug: string }>
  searchParams: Promise<SearchParams>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { origen, slug } = await params
  const vehiculo = await leerFichaDisponible(origen, slug)
  // Una ficha cerrada, retirada o que nunca existió muestra la página de
  // «ya no está disponible»: no se indexa.
  if (!vehiculo) return { title: 'Vehículo no disponible', robots: { index: false, follow: true } }
  return {
    title: vehiculo.titulo,
    description:
      vehiculo.descripcion ?? `${vehiculo.titulo} — daño, título y precio puesto en Bolivia.`,
    // `?asesor=` y `?comparar=` son la misma ficha.
    alternates: { canonical: rutaFicha(vehiculo.origen, slug) },
  }
}

export default async function Page({ params, searchParams }: Props) {
  const { origen: origenCrudo, slug } = await params
  const consulta = await searchParams
  const asesor = await resolverAsesorDeFicha(consulta['asesor'], asesorRepositorio)
  const vehiculo = await leerFichaDisponible(origenCrudo, slug)
  // Cerrada, retirada o inexistente: la misma página, que ofrece otros
  // vehículos y a un asesor. No cuenta como `vehiculo_view`.
  if (!vehiculo)
    return (
      <FichaNoDisponibleConectada
        origen={origenCrudo}
        slug={slug}
        asesor={asesor ? { nombre: asesor.nombre, handle: asesor.handle } : null}
      />
    )
  const origen = vehiculo.origen
  const ajustes = await ajustesRepositorio.obtener()
  const rutaOrigen = rutaFicha(origen, slug)
  const accionContacto = solicitarAsesor.bind(null, {
    fuente: 'ficha_vehiculo',
    rutaOrigen,
    vehiculoId: vehiculo.id,
    origen: vehiculo.origen,
    asesorHandle: asesor?.handle,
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

  const comparador = estadoComparador(
    consulta,
    construirIdComparacion({ origen, slug }),
    rutaFicha(origen, slug, asesor?.handle),
  )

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
            botonContacto={
              <BotonContactar
                accion={accionContacto}
                {...(asesor ? { etiqueta: `Contactar a ${asesor.nombre}` } : {})}
              />
            }
            asesor={asesor ? { nombre: asesor.nombre, handle: asesor.handle } : null}
            {...comparador}
          />
        </div>
      </div>
      <Suspense fallback={null}>
        <LotesParecidosConectada vehiculo={vehiculo} asesorHandle={asesor?.handle} />
      </Suspense>
    </>
  )
}
