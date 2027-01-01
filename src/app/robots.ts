import type { MetadataRoute } from 'next'
import { urlSitio } from '@/shared/config'

// Robots de IA (entrenamiento, búsqueda y asistentes): no entran a ninguna
// página. Acá no van nunca `Googlebot`, `Bingbot`, `Applebot` ni
// `facebookexternalhit` (la vista previa al compartir un enlace).
export const ROBOTS_DE_IA = [
  // OpenAI
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  // Anthropic
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  // Perplexity
  'PerplexityBot',
  'Perplexity-User',
  // Google: entrenamiento de sus modelos, aparte de la búsqueda
  'Google-Extended',
  // Apple: lo mismo, aparte de `Applebot`
  'Applebot-Extended',
  // Common Crawl
  'CCBot',
  // ByteDance
  'Bytespider',
  // Amazon
  'Amazonbot',
  // Meta
  'meta-externalagent',
]

// Se comparan como prefijo de la ruta más la consulta. El `?` es literal: se
// cierra cualquier parámetro, sin nombrarlos, y la ruta a secas queda abierta.
const CERRADO_A_TODOS = [
  // El acceso de cliente no tiene nada que indexar y su contenido es de una
  // persona concreta. El `robots: { index: false }` del layout ya lo cubre en
  // los buscadores que sí lo rastrean; esto evita que lo rastreen de entrada.
  '/mi-vehiculo',
  // Combinaciones de comparación, filtros, orden, vista y página: son casi
  // infinitas y cada visita consulta la base.
  '/comparar',
  '/vehiculos?',
  '/a/*?',
]

export default function robots(): MetadataRoute.Robots {
  return {
    // Un robot con grupo propio ignora el grupo `*`: el de IA se cierra solo.
    rules: [
      { userAgent: ROBOTS_DE_IA, disallow: '/' },
      { userAgent: '*', allow: '/', disallow: CERRADO_A_TODOS },
    ],
    sitemap: `${urlSitio}/sitemap.xml`,
  }
}
