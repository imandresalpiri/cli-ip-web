import type { MetadataRoute } from 'next'
import { asesorRepositorio } from '@/infra/repositorios/asesores'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'
import { urlSitio } from '@/shared/config'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [vehiculos, asesores] = await Promise.all([
    vehiculoRepositorio.listar(),
    asesorRepositorio.listar(),
  ])

  const estaticas: MetadataRoute.Sitemap = [
    { url: urlSitio, changeFrequency: 'daily', priority: 1 },
    { url: `${urlSitio}/vehiculos`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${urlSitio}/asesores`, changeFrequency: 'weekly', priority: 0.6 },
  ]

  const deVehiculos: MetadataRoute.Sitemap = vehiculos.map((vehiculo) => ({
    url: `${urlSitio}/vehiculos/${vehiculo.origen}/${vehiculo.slug}`,
    lastModified: vehiculo.actualizadoEn,
    changeFrequency: 'daily',
    priority: 0.7,
  }))

  // `web.asesores` no tiene ninguna columna de fecha (docs/SUPERFICIE-PUBLICA.md):
  // sin `lastModified`, no inventado con `new Date()`, que rompería el shell
  // prerenderizado con cacheComponents.
  const deAsesores: MetadataRoute.Sitemap = asesores.map((asesor) => ({
    url: `${urlSitio}/a/${asesor.handle}`,
    changeFrequency: 'weekly',
    priority: 0.5,
  }))

  return [...estaticas, ...deVehiculos, ...deAsesores]
}
