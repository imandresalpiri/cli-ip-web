import type { Route } from 'next'
import Link from 'next/link'
import { PAGINAS_LEGALES } from '@/shared/paginas-legales'

/** Sin otra página que enlazar (la actual es la única que existe), no se renderiza nada. */
export function EnlacesLegales({ actual }: { actual: string }) {
  const otras = PAGINAS_LEGALES.filter((pagina) => pagina.slug !== actual)
  if (otras.length === 0) return null

  return (
    <nav aria-label="Otras páginas legales" className="border-(--linea) border-t pt-6">
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {otras.map((pagina) => (
          <li key={pagina.slug}>
            {/* `as Route`: a diferencia de `/a/${handle}` (ruta dinámica), acá cada
             * slug es una ruta estática distinta y `typedRoutes` no genera un
             * patrón `/legales/${string}` para eso. `pagina.slug` ya sale de
             * `PAGINAS_LEGALES`, que solo lista páginas que existen de verdad. */}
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
  )
}
