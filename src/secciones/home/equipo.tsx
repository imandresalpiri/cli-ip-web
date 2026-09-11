import Link from 'next/link'
import type { Asesor } from '@/entities/asesor/tipos'
import { AvatarPersona } from '@/shared/ui/avatar-persona'

/** Teaser hacia `/asesores`, no un atajo a un perfil: las cuatro tarjetas
 * enlazan al listado completo, no a `/a/<handle>`. */
export function Equipo({ asesores }: { asesores: Asesor[] }) {
  if (asesores.length === 0) return null

  return (
    <section className="border-(--linea) border-t">
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <div className="flex items-baseline justify-between">
          <h2 className="etiqueta">Equipo</h2>
          <Link href="/asesores" className="etiqueta hover:text-tinta-oscura">
            Ver todos los asesores
          </Link>
        </div>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {asesores.map((asesor) => (
            <li key={asesor.id}>
              <Link
                href="/asesores"
                className="bg-papel-hondo rounded-(--radius-panel) hover:shadow-(--shadow-alzada) flex flex-col items-center gap-3 p-6 text-center transition-shadow duration-160"
              >
                <AvatarPersona nombre={asesor.nombre} avatarUrl={asesor.avatar} tamano={62} />
                <div>
                  <p className="font-display font-semibold text-carbon">{asesor.nombre}</p>
                  {asesor.cargo ? <p className="etiqueta mt-1">{asesor.cargo}</p> : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
