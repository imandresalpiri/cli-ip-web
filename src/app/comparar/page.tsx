import type { Metadata, Route } from 'next'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import type { SearchParams } from 'nuqs/server'
import { createSearchParamsCache } from 'nuqs/server'
import {
  construirIdComparacion,
  descomponerIdComparacion,
  hrefCatalogoConSeleccion,
  MINIMO_COMPARACION,
  TOPE_COMPARACION,
} from '@/entities/vehiculo/comparacion'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { parsersFiltrosCatalogo } from '@/features/catalogo/esquemas/filtros'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { AccionesComparacion } from '@/secciones/comparar/acciones-comparacion'
import { TablaComparacion } from '@/secciones/comparar/tabla-comparacion'
import { registrarEvento, solicitarAsesor } from '../_composicion/acciones'

const RUTA = '/comparar'

// Vista de sesión armada desde `?comparar=`, no contenido: no hay nada que
// indexar y la URL cambia con cada selección del visitante.
export const metadata: Metadata = {
  title: 'Comparar vehículos',
  robots: { index: false, follow: false },
}

// Sin generateStaticParams posible (la ruta no tiene params, y qué lotes
// compara depende de `?comparar=`): la decisión de redirigir a `/vehiculos`
// necesita leer `searchParams` antes de renderizar nada, así que se declara
// bloqueante en vez de envolver la página entera en Suspense — mismo patrón
// que `vehiculos/[origen]/[slug]/page.tsx`.
export const instant = false

const cacheDeComparar = createSearchParamsCache({ comparar: parsersFiltrosCatalogo.comparar })

async function resolverVehiculos(ids: string[]): Promise<Vehiculo[]> {
  const resueltos = await Promise.all(
    ids.map(async (id) => {
      const descompuesto = descomponerIdComparacion(id)
      if (!descompuesto) return null
      return vehiculoRepositorio.porSlug(descompuesto.origen, descompuesto.slug)
    }),
  )
  return resueltos.filter((vehiculo): vehiculo is Vehiculo => vehiculo != null)
}

type Props = { searchParams: Promise<SearchParams> }

export default async function Page({ searchParams }: Props) {
  const { comparar } = cacheDeComparar.parse(await searchParams)
  const ids = (comparar ?? []).slice(0, TOPE_COMPARACION)
  const vehiculos = await resolverVehiculos(ids)
  // Con menos de 2 lotes que resuelvan no hay nada que comparar: al catálogo,
  // con lo que sí resolvió todavía marcado (no se pierde la selección).
  const idsResueltos = vehiculos.map((vehiculo) => construirIdComparacion(vehiculo))
  if (vehiculos.length < MINIMO_COMPARACION)
    redirect(hrefCatalogoConSeleccion(idsResueltos) as Route)

  // `await connection()` antes de `new Date()`: aunque la ruta ya es
  // bloqueante (`instant = false`), `cacheComponents` sigue marcando
  // `new Date()` como valor inestable si no hay una API dinámica explícita
  // antes — mismo patrón que `app/_composicion/barra-venta.tsx`.
  await connection()
  const ahoraMs = new Date().getTime()
  const accionEvento = registrarEvento.bind(null, { tipo: 'page_view', rutaOrigen: RUTA })
  // Un contacto por vehículo: el origen es `listado` (el CHECK de la base y
  // `FUENTES_SOLICITUD` son una lista cerrada) y el lote viaja en
  // `vehiculoId` + `origen`, que es lo que el RPC usa para armar el mensaje.
  const botonContacto = (vehiculo: Vehiculo) => (
    <BotonContactar
      ancho="columna"
      accion={solicitarAsesor.bind(null, {
        fuente: 'listado',
        rutaOrigen: RUTA,
        vehiculoId: vehiculo.id,
        origen: vehiculo.origen,
      })}
    />
  )

  return (
    <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
      <RegistradorEvento accion={accionEvento} />
      <h1 className="display text-carbon">Comparar vehículos</h1>
      <div className="mt-6">
        <TablaComparacion vehiculos={vehiculos} ahoraMs={ahoraMs} botonContacto={botonContacto} />
      </div>
      <AccionesComparacion hrefCatalogo={hrefCatalogoConSeleccion(idsResueltos)} />
    </div>
  )
}
