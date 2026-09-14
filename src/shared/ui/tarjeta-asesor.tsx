import Link from 'next/link'
import type { ReactNode } from 'react'
import { formatearDesde } from '@/shared/fecha'
import { AvatarPersona } from './avatar-persona'

export type PerfilAsesor = {
  id: string
  handle: string
  nombre: string
  avatar: string | null
  cargo: string | null
  especialidades: string[] | null
  desde: string | null
}

type Props = {
  asesor: PerfilAsesor
  /** `<BotonContactar>` ya compuesto en `app/`: `shared` no puede importar `features`. */
  botonContacto: ReactNode
}

/**
 * La tarjeta de asesor de `/asesores` y de «Equipo» en home
 * (`design/direccion-de-arte.md`). Las reglas de dato faltante son parte de
 * la voz, no un detalle visual: sin especialidades no hay píldoras, y sin
 * `desde` no aparece la línea de `@handle · desde` completa — ninguna de las
 * dos se rellena con `—`.
 */
export function TarjetaAsesor({ asesor, botonContacto }: Props) {
  const especialidades = asesor.especialidades?.length ? asesor.especialidades : null
  const desde = formatearDesde(asesor.desde)

  return (
    <li className="border-(--linea) rounded-(--radius-panel) hover:shadow-(--shadow-alzada) flex flex-col items-center gap-3 border p-6 text-center transition-shadow duration-160">
      <AvatarPersona nombre={asesor.nombre} avatarUrl={asesor.avatar} tamano={74} />
      <div>
        <p className="font-display text-[19px] font-bold text-carbon">{asesor.nombre}</p>
        {asesor.cargo ? <p className="etiqueta mt-1">{asesor.cargo}</p> : null}
        {desde ? (
          <p className="dato mt-1 text-(--tenue)">
            @{asesor.handle} · Desde {desde}
          </p>
        ) : null}
      </div>
      {especialidades ? (
        <ul className="flex flex-wrap justify-center gap-1.5">
          {especialidades.map((especialidad) => (
            <li
              key={especialidad}
              className="dato rounded-pildora border-(--velo) border px-2.5 py-1 text-(--tenue)"
            >
              {especialidad}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-2 flex w-full flex-col gap-2">
        {botonContacto}
        <Link
          href={`/a/${asesor.handle}`}
          className="etiqueta border-(--cota) flex h-12 items-center justify-center border px-6 text-carbon"
        >
          Perfil
        </Link>
      </div>
    </li>
  )
}
