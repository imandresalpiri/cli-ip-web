import type { Metadata } from 'next'
import { IBM_Plex_Mono, IBM_Plex_Sans_Condensed } from 'next/font/google'
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import { construirOrganizationJsonLd } from '@/entities/ajustes/jsonld'
import { ajustesRepositorio } from '@/infra/repositorios/ajustes'
import { Cabecera } from '@/secciones/global/cabecera'
import { Pie } from '@/secciones/global/pie'
import { urlSitio } from '@/shared/config'
import { JsonLd } from '@/shared/ui/jsonld'
import './globals.css'

const fuenteCondensada = IBM_Plex_Sans_Condensed({
  variable: '--fuente-condensada',
  subsets: ['latin'],
  weight: ['600', '700'],
  display: 'swap',
})

const fuenteMono = IBM_Plex_Mono({
  variable: '--fuente-mono',
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(urlSitio),
  title: {
    default: 'El Importador de vehículos',
    template: '%s · El Importador de vehículos',
  },
  description:
    'Vehículos de subasta en EE. UU., catálogo de China y unidades en oficina. El daño, el título y el rango de precio puesto en Bolivia, antes de que pujes.',
}

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const ajustes = await ajustesRepositorio.obtener()
  const organizacion = ajustes ? construirOrganizationJsonLd(ajustes, urlSitio) : null

  return (
    <html lang="es" className={`${fuenteCondensada.variable} ${fuenteMono.variable}`}>
      <body className="min-h-dvh">
        {organizacion && <JsonLd data={organizacion} />}
        {/* --color-carbon, no --color-rojo: el rojo es del anillo de foco del sitio
            (design/tokens.css) y también queda reservado a "lo que está vivo"
            (design/direccion-de-arte.md) — un enlace de salto no es ninguna de las dos. */}
        <a
          href="#contenido"
          className="etiqueta bg-carbon text-papel! focus-visible:px-margen fixed left-0 top-0 z-50 -translate-y-full px-4 py-3 focus-visible:translate-y-0"
        >
          Saltar al contenido
        </a>
        <NuqsAdapter>
          <Cabecera />
          <main id="contenido">{children}</main>
          <Pie nombre={ajustes?.nombre ?? 'El Importador de vehículos'} />
        </NuqsAdapter>
      </body>
    </html>
  )
}
