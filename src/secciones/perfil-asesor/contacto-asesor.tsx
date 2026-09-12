import type { ReactNode } from 'react'
import type { Asesor } from '@/entities/asesor/tipos'

type Props = {
  asesor: Asesor
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
}

export function ContactoAsesor({ asesor, botonContacto }: Props) {
  const tieneRedes = asesor.facebook != null || asesor.tiktok != null

  return (
    <div className="bg-papel-hondo rounded-(--radius-panel) flex-[1_1_290px] p-6">
      <p className="etiqueta">Contacto directo</p>
      <p className="dato mt-3 text-(--tenue)">
        Le escribís directo a {asesor.nombre}, no a quien esté de turno.
      </p>
      <div className="mt-4">{botonContacto}</div>
      {tieneRedes ? (
        <div className="dato border-(--linea) mt-4 flex gap-4 border-t pt-4 text-(--tenue)">
          {asesor.facebook ? <span>Facebook</span> : null}
          {asesor.tiktok ? <span>TikTok</span> : null}
        </div>
      ) : null}
    </div>
  )
}
