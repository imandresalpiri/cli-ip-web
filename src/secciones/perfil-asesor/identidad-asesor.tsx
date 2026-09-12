import type { Asesor } from '@/entities/asesor/tipos'
import { HojaDatosAsesor } from './hoja-datos-asesor'

export function IdentidadAsesor({ asesor }: { asesor: Asesor }) {
  return (
    <div className="flex-[3_1_440px]">
      <p className="etiqueta">Asesor</p>
      <h1 className="display text-carbon mt-1 text-4xl">{asesor.nombre}</h1>
      {asesor.cargo ? <p className="etiqueta mt-2">{asesor.cargo}</p> : null}
      {asesor.bio ? <p className="mt-4 text-(--tenue)">{asesor.bio}</p> : null}
      <HojaDatosAsesor asesor={asesor} />
    </div>
  )
}
