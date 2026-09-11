import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { RegistradorEvento } from '@/features/medicion/componentes/registrador-evento'
import { ajustesRepositorio } from '@/infra/repositorios/ajustes'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { BloquePrecio } from '@/secciones/ficha-vehiculo/bloque-precio'
import { BloqueSubasta } from '@/secciones/ficha-vehiculo/bloque-subasta'
import { Galeria } from '@/secciones/ficha-vehiculo/galeria'
import { TablaTecnica } from '@/secciones/ficha-vehiculo/tabla-tecnica'
import { construirBreadcrumbListJsonLd } from '@/shared/breadcrumb'
import { urlSitio } from '@/shared/config'
import { ORIGENES_VEHICULO, type OrigenVehiculo } from '@/shared/tipos/dominio'
import { JsonLd } from '@/shared/ui/jsonld'
import { BarraVentaConectada } from '../../../_composicion/barra-venta'
import { registrarEvento, solicitarAsesor } from '../../../_composicion/acciones'

// Sin generateStaticParams (el inventario cambia seguido y hoy puede estar
// vacío): la ruta necesita `params` para el primer fetch, así que se declara
// bloqueante en vez de envolver toda la página en Suspense. La lectura de
// `porSlug` sigue cacheada con cacheLife('hours'), que es lo que evita pegarle
// a la base en cada visita.
export const instant = false

function esOrigenValido(valor: string): valor is OrigenVehiculo {
  return (ORIGENES_VEHICULO as readonly string[]).includes(valor)
}

type Props = { params: Promise<{ origen: string; slug: string }> }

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

export default async function Page({ params }: Props) {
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

  return (
    <>
      <Suspense fallback={null}>
        <BarraVentaConectada />
      </Suspense>
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <RegistradorEvento accion={accionEvento} />
        <JsonLd data={breadcrumb} />
        <div className="grid gap-8 lg:grid-cols-2">
          <Galeria imagenes={vehiculo.imagenes} titulo={vehiculo.titulo} />
          <div>
            <p className="etiqueta">{vehiculo.marca ?? vehiculo.titulo}</p>
            <h1 className="display text-carbon mt-1 text-4xl">{vehiculo.titulo}</h1>
            <TablaTecnica vehiculo={vehiculo} />
            {vehiculo.origen === 'usa' ? <BloqueSubasta vehiculo={vehiculo} /> : null}
            <BloquePrecio
              vehiculo={vehiculo}
              mostrarBob={ajustes?.mostrarBob ?? false}
              botonContacto={<BotonContactar accion={accionContacto} />}
            />
          </div>
        </div>
      </div>
    </>
  )
}
