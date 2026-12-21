import type { MetadataRoute } from 'next'
import { asesorRepositorio } from '@/infra/repositorios/asesores'
import { guiaRepositorio } from '@/infra/repositorios/guias'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { urlSitio } from '@/shared/config'
import { PAGINAS_LEGALES } from '@/shared/paginas-legales'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ datos: vehiculos }, asesores, guias] = await Promise.all([
    vehiculoRepositorio.listar(),
    asesorRepositorio.listar(),
    guiaRepositorio.listar(),
  ])

  const estaticas: MetadataRoute.Sitemap = [
    { url: urlSitio, changeFrequency: 'daily', priority: 1 },
    { url: `${urlSitio}/vehiculos`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${urlSitio}/asesores`, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${urlSitio}/como-funciona`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${urlSitio}/guias`, changeFrequency: 'weekly', priority: 0.5 },
    { url: `${urlSitio}/preguntas`, changeFrequency: 'weekly', priority: 0.4 },
  ]

  // Sin `lastModified` inventado con `new Date()`: rompería el shell
  // prerenderizado, mismo criterio que ya usan las rutas de asesores más abajo.
  const deLegales: MetadataRoute.Sitemap = PAGINAS_LEGALES.map((pagina) => ({
    url: `${urlSitio}/legales/${pagina.slug}`,
    changeFrequency: 'yearly',
    priority: 0.3,
  }))

  const deVehiculos: MetadataRoute.Sitemap = vehiculos.map((vehiculo) => ({
    url: `${urlSitio}/vehiculos/${vehiculo.origen}/${vehiculo.slug}`,
    lastModified: vehiculo.actualizadoEn,
    changeFrequency: 'daily',
    priority: 0.7,
  }))

  // `web.asesores` no tiene ninguna columna de fecha (.proyecto/contratos/web@1.json):
  // sin `lastModified`, no inventado con `new Date()`, que rompería el shell
  // prerenderizado con cacheComponents.
  const deAsesores: MetadataRoute.Sitemap = asesores.map((asesor) => ({
    url: `${urlSitio}/a/${asesor.handle}`,
    changeFrequency: 'weekly',
    priority: 0.5,
  }))

  const deGuias: MetadataRoute.Sitemap = guias.map((guia) => ({
    url: `${urlSitio}/guias/${guia.slug}`,
    lastModified: guia.publicadoEn,
    changeFrequency: 'monthly',
    priority: 0.5,
  }))

  return [...estaticas, ...deVehiculos, ...deAsesores, ...deGuias, ...deLegales]
}
