import type { MetadataRoute } from 'next'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urlSitio = process.env['NEXT_PUBLIC_SITE_URL'] ?? 'http://localhost:3000'
  const vehiculos = await vehiculoRepositorio.listar()

  const estaticas: MetadataRoute.Sitemap = [
    { url: urlSitio, changeFrequency: 'daily', priority: 1 },
    { url: `${urlSitio}/vehiculos`, changeFrequency: 'daily', priority: 0.9 },
  ]

  const deVehiculos: MetadataRoute.Sitemap = vehiculos.map((vehiculo) => ({
    url: `${urlSitio}/vehiculos/${vehiculo.origen}/${vehiculo.slug}`,
    lastModified: vehiculo.actualizadoEn,
    changeFrequency: 'daily',
    priority: 0.7,
  }))

  return [...estaticas, ...deVehiculos]
}
