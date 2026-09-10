import type { Route } from 'next'
import Link from 'next/link'
import type { Asesor } from '@/entities/asesor/tipos'
import { formatearDesde } from '@/shared/fecha'
import { AvatarAsesor } from './avatar-asesor'

export function BandaAsesor({ asesor }: { asesor: Asesor }) {
  const especialidades = asesor.especialidades?.slice(0, 3).join(' · ') ?? null
  const desde = formatearDesde(asesor.desde)

  return (
    <li className="border-(--regla) border-t">
      <Link
        // `/a/[handle]` es la tarea siguiente: todavía no existe como ruta, así
        // que `typedRoutes` no puede verificar este href. El cast es a propósito.
        href={`/a/${asesor.handle}` as Route}
        className="hover:bg-papel-hondo grid grid-cols-[88px_1fr] items-center gap-x-4 gap-y-2 py-4 transition-colors duration-120 ease-linear min-[761px]:grid-cols-12"
      >
        <AvatarAsesor nombre={asesor.nombre} avatarUrl={asesor.avatar} />
        <div className="min-[761px]:col-span-5">
          <p className="font-display font-semibold text-carbon">{asesor.nombre}</p>
          {asesor.cargo ? <p className="etiqueta mt-1">{asesor.cargo}</p> : null}
        </div>
        {especialidades ? (
          <p className="dato text-(--tenue) col-span-2 min-[761px]:col-span-4">{especialidades}</p>
        ) : null}
        {desde ? (
          <p className="dato col-span-2 min-[761px]:col-start-11 min-[761px]:text-right">
            Desde {desde}
          </p>
        ) : null}
      </Link>
    </li>
  )
}
