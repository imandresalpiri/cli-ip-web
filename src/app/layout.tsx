import type { Metadata } from 'next'
import { IBM_Plex_Mono, IBM_Plex_Sans_Condensed } from 'next/font/google'
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import { Cabecera } from '@/secciones/global/cabecera'
import { Pie } from '@/secciones/global/pie'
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

const urlSitio = process.env['NEXT_PUBLIC_SITE_URL'] ?? 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(urlSitio),
  title: {
    default: 'El Importador de vehículos',
    template: '%s · El Importador de vehículos',
  },
  description:
    'Vehículos de subasta en EE. UU., catálogo de China y unidades en oficina. El daño, el título y el rango de precio puesto en Bolivia, antes de que pujes.',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es" className={`${fuenteCondensada.variable} ${fuenteMono.variable}`}>
      <body className="min-h-dvh">
        <NuqsAdapter>
          <Cabecera />
          {children}
          <Pie />
        </NuqsAdapter>
      </body>
    </html>
  )
}
