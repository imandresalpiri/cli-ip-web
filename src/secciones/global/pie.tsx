import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { connection } from 'next/server'
import marca from '../../../public/marca.png'

// `new Date()` en el shell prerenderizado rompe el build con cacheComponents:
// true. Se aísla en su propio Server Component async detrás de un Suspense.
async function AnioActual() {
  await connection()
  return <>{new Date().getFullYear()}</>
}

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
        <nav aria-label="Pie de página">
          <ul className="flex items-center gap-6">
            <li>
              <Link href="/vehiculos" className="etiqueta hover:text-tinta-oscura">
                Vehículos
              </Link>
            </li>
            <li>
              <Link href="/asesores" className="etiqueta hover:text-tinta-oscura">
                Asesores
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}
