import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { JetBrains_Mono } from 'next/font/google'
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import { construirOrganizationJsonLd } from '@/entities/ajustes/jsonld'
import { BotonContactar } from '@/features/contacto/componentes/boton-contactar'
import { ajustesRepositorio } from '@/infra/repositorios/ajustes'
import { Cabecera } from '@/secciones/global/cabecera'
import { Pie } from '@/secciones/global/pie'
import { urlSitio } from '@/shared/config'
import { JsonLd } from '@/shared/ui/jsonld'
import { solicitarAsesor } from './_composicion/acciones'
import './globals.css'

// Archivo variable en peso (400..900) y en ancho (62..125), local y recortado a
// los glifos del español: `next/font/google` con `axes: ['wdth']` sirve 90 KB
// y con JetBrains Mono rompe el tope de 110 KB de fuentes de «Hoja de remate»
// (`design/ficha-hoja-de-remate.md`). Procedencia, licencia y cómo
// regenerarlo: `src/app/fonts/LEEME.md`.
//
// `adjustFontFallback: false`: el respaldo que calcula next/font para un
// archivo local salió con `size-adjust: 102.8%` (Archivo mide 98.9 % de Arial)
// y de todos modos serviría a un solo ancho. Los respaldos, uno por ancho, se
// declaran a mano en `design/tokens.css`.
const archivo = localFont({
  src: './fonts/archivo-wdth-wght-es.woff2',
  variable: '--fuente-display',
  weight: '400 900',
  style: 'normal',
  display: 'swap',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
  adjustFontFallback: false,
})

const fuenteMono = JetBrains_Mono({
  variable: '--fuente-mono',
  subsets: ['latin'],
  weight: ['400', '500', '700'],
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
  // La cabecera es global: vive en el layout raíz, sin acceso a la ruta actual
  // (el `src/proxy.ts` del portal no corre en estas rutas, así que no la expone). 'boton_general' ya es el
  // valor que usan otros botones sin contexto de página específico;
  // 'cabecera' como rutaOrigen distingue en la analítica que salió del
  // chrome, no de una página puntual. Ver docs/DECISIONES.md.
  const accionContactoCabecera = solicitarAsesor.bind(null, {
    fuente: 'boton_general',
    rutaOrigen: 'cabecera',
  })

  return (
    <html lang="es" className={`${archivo.variable} ${fuenteMono.variable}`}>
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
          <Cabecera
            botonContacto={
              <BotonContactar
                accion={accionContactoCabecera}
                etiqueta={
                  <>
                    {/* Bajo `md`, el texto corto deja lugar al logo y al
                        botón de menú en la misma fila sin que envuelva. */}
                    <span className="md:hidden">Contactar</span>
                    <span className="hidden md:inline">Contactar asesor</span>
                  </>
                }
              />
            }
          />
          <main id="contenido">{children}</main>
          <Pie ajustes={ajustes} />
        </NuqsAdapter>
      </body>
    </html>
  )
}
