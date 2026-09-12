import type { MetadataRoute } from 'next'
import { urlSitio } from '@/shared/config'

export default function robots(): MetadataRoute.Robots {
  return {
    // El acceso de cliente no tiene nada que indexar y su contenido es de una
    // persona concreta. El `robots: { index: false }` del layout ya lo cubre en
    // los buscadores que sí lo rastrean; esto evita que lo rastreen de entrada.
    rules: { userAgent: '*', allow: '/', disallow: '/mi-vehiculo' },
    sitemap: `${urlSitio}/sitemap.xml`,
  }
}
