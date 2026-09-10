import type { Asesor } from '@/entities/asesor/tipos'
import { BandaAsesor } from './banda-asesor'

export function ListaAsesores({ asesores }: { asesores: Asesor[] }) {
  return (
    <ul>
      {asesores.map((asesor) => (
        <BandaAsesor key={asesor.id} asesor={asesor} />
      ))}
    </ul>
  )
}
