import type { Guia } from '@/entities/guia/tipos'
import { BandaGuia } from './banda-guia'

export function ListaGuias({ guias }: { guias: Guia[] }) {
  return (
    <ul>
      {guias.map((guia) => (
        <BandaGuia key={guia.slug} guia={guia} />
      ))}
    </ul>
  )
}
