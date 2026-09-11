import type { Guia } from '@/entities/guia/tipos'
import { formatearFechaLegal } from '@/shared/fecha'
import { AvatarPersona } from '@/shared/ui/avatar-persona'

export function CabeceraGuia({ guia }: { guia: Guia }) {
  return (
    <div className="border-(--regla) relative border-b py-12">
      <div className="guias" aria-hidden="true" />
      <div className="px-margen relative mx-auto max-w-(--ancho-max)">
        <p className="etiqueta">{guia.categoria}</p>
        <h1 className="display mt-2 text-carbon">{guia.titulo}</h1>
        {guia.resumen ? <p className="mt-4 max-w-prose text-(--tenue)">{guia.resumen}</p> : null}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {guia.autor ? (
            <AvatarPersona nombre={guia.autor} avatarUrl={guia.autorAvatar} tamano={32} />
          ) : null}
          <p className="dato text-(--tenue)">
            {guia.autor ? <>{guia.autor} · </> : null}
            {formatearFechaLegal(guia.publicadoEn)}
            {guia.minutos != null ? <> · {guia.minutos} min de lectura</> : null}
          </p>
        </div>
      </div>
    </div>
  )
}
