import Link from 'next/link'
import type { ReactNode } from 'react'
import { AsesoresError } from '@/shared/ui/asesores-error'

/** El bloque «Equipo» de home: la retícula y el enlace a `/asesores`. Cada
 * tarjeta ya viene compuesta desde `app/page.tsx` (`secciones` no puede
 * importar `features`, y el lint de capas tampoco deja que `secciones`
 * se importen entre sí — `<TarjetaAsesor>` vive en `shared/ui/`). */
export function Equipo({ children }: { children: ReactNode[] }) {
  if (children.length === 0) return null

  return (
    <section className="border-(--linea) border-t">
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <div className="flex items-baseline justify-between">
          <h2 className="etiqueta">Equipo</h2>
          <Link href="/asesores" className="etiqueta hover:text-tinta-oscura">
            Ver todos los asesores
          </Link>
        </div>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{children}</ul>
      </div>
    </section>
  )
}

/** El mismo bloque cuando la lectura del equipo falló: sigue habiendo equipo,
 * solo que no se pudo cargar. Distinto de `<Equipo>` vacío, que se oculta. */
export function EquipoNoDisponible() {
  return (
    <section className="border-(--linea) border-t">
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <h2 className="etiqueta">Equipo</h2>
        <AsesoresError href="/" />
      </div>
    </section>
  )
}
