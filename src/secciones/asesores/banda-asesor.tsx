import Link from 'next/link'
import type { Asesor } from '@/entities/asesor/tipos'
import { formatearDesde } from '@/shared/fecha'
import { AvatarPersona } from '@/shared/ui/avatar-persona'

export function BandaAsesor({ asesor }: { asesor: Asesor }) {
  const especialidades = asesor.especialidades?.slice(0, 3).join(' · ') ?? null
  const desde = formatearDesde(asesor.desde)

  return (
    <li className="border-(--regla) border-t">
      <Link
        href={`/a/${asesor.handle}`}
        className="hover:bg-papel-hondo grid grid-cols-[88px_1fr] items-center gap-x-4 gap-y-2 py-4 transition-colors duration-120 ease-linear min-[761px]:grid-cols-12"
      >
        <AvatarPersona nombre={asesor.nombre} avatarUrl={asesor.avatar} />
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
