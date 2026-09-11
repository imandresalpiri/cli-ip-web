import type { Route } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { PAGINAS_LEGALES } from '@/shared/paginas-legales'
import marca from '../../../public/marca.png'

// `new Date()` en el shell prerenderizado rompe el build con cacheComponents:
// true. Se aísla en su propio Server Component async detrás de un Suspense.
async function AnioActual() {
  await connection()
  return <>{new Date().getFullYear()}</>
}

const PAGINAS_PRODUCTO: Array<{ href: Route; etiqueta: string }> = [
  { href: '/vehiculos', etiqueta: 'Vehículos' },
  { href: '/asesores', etiqueta: 'Asesores' },
  { href: '/como-funciona', etiqueta: 'Cómo funciona' },
  { href: '/guias', etiqueta: 'Guías' },
  { href: '/preguntas', etiqueta: 'Preguntas' },
]

export function Pie({ nombre }: { nombre: string }) {
  return (
    <footer className="border-(--regla) bg-papel border-t">
      <div className="px-margen mx-auto flex max-w-(--ancho-max) flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Image src={marca} alt="" width={28} height={28} aria-hidden="true" />
          <span className="dato text-(--tenue)">
            ©{' '}
            <Suspense fallback="2026">
              <AnioActual />
            </Suspense>{' '}
            {nombre}
          </span>
        </div>
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
          <nav aria-label="Pie de página">
            <ul className="flex items-center gap-6">
              {PAGINAS_PRODUCTO.map((pagina) => (
                <li key={pagina.href}>
                  {/* -my-1.75/py-1.75: amplía el área táctil a ≥24px sin mover el texto —
                   * WCAG 2.5.8, el enlace mide 15px sin esto. */}
                  <Link
                    href={pagina.href}
                    className="etiqueta hover:text-tinta-oscura -my-1.75 inline-block py-1.75"
                  >
                    {pagina.etiqueta}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {/* Lista aparte de la navegación de producto: son de otra naturaleza y
           * mezclarlas las esconde (docs/LEGALES-BRIEF.md §8). Solo lo que existe
           * de verdad — hoy, una sola página. */}
          <nav aria-label="Legal">
            <ul className="flex items-center gap-6">
              {PAGINAS_LEGALES.map((pagina) => (
                <li key={pagina.slug}>
                  {/* `as Route`: cada slug es una página estática distinta, y
                   * `typedRoutes` no genera un patrón `/legales/${string}` para
                   * eso. `PAGINAS_LEGALES` solo lista páginas que existen. */}
                  <Link
                    href={`/legales/${pagina.slug}` as Route}
                    className="etiqueta hover:text-tinta-oscura -my-1.75 inline-block py-1.75"
                  >
                    {pagina.titulo}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  )
}
