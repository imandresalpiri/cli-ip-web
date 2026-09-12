import Link from 'next/link'
import type { Guia } from '@/entities/guia/tipos'

export function BandaGuia({ guia }: { guia: Guia }) {
  return (
    <li className="border-(--linea) border-t">
      <Link
        href={`/guias/${guia.slug}`}
        className="grid grid-cols-1 gap-x-4 gap-y-2 py-4 transition-colors duration-120 ease-linear hover:bg-[#F6F9FC] min-[761px]:grid-cols-12 min-[761px]:items-baseline"
      >
        <p className="etiqueta rounded-pildora border-(--velo) min-[761px]:col-span-2 inline-flex w-fit border px-2.5 py-1">
          {guia.categoria}
        </p>
        <div className="min-[761px]:col-span-7">
          <p className="font-display font-semibold text-carbon">{guia.titulo}</p>
          {guia.resumen ? <p className="mt-1 text-(--tenue)">{guia.resumen}</p> : null}
        </div>
        {guia.minutos != null ? (
          <p className="dato min-[761px]:col-span-3 min-[761px]:text-right">
            {guia.minutos} min de lectura
          </p>
        ) : null}
      </Link>
    </li>
  )
}
