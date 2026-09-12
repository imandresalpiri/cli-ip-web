import { formatearFechaLegal } from '@/shared/fecha'
import { CajaAviso } from './caja-aviso'

type Props = {
  razonSocial: string | null
  nit: string | null
  /** Fecha fija, escrita a mano — ver `shared/fecha.ts`. */
  fechaActualizacion: string
}

/**
 * `razonSocial` y `nit` arrancan en NULL en `web.ajustes` y hoy siguen así.
 * Nunca se imprime `null`, un guion, ni un dato inventado — se avisa que
 * falta cargarlo (`.claude/rules/legales.md`). La identidad y la fecha van
 * en una sola línea mono cuando el dato está completo
 * (`design/direccion-de-arte.md`: «La identidad legal pasa a la cabecera, en
 * una sola línea mono»); si falta algo, la fecha se muestra aparte — no
 * depende del dato que falta.
 */
export function IdentidadLegal({ razonSocial, nit, fechaActualizacion }: Props) {
  const fecha = formatearFechaLegal(fechaActualizacion)

  if (razonSocial == null || nit == null) {
    const faltantes = [
      razonSocial == null ? 'razón social' : null,
      nit == null ? 'NIT' : null,
    ].filter((campo): campo is string => campo != null)

    return (
      <div className="flex flex-col gap-2">
        <CajaAviso>
          Falta cargar {faltantes.join(' y ')} en la configuración. Esta página se completa cuando
          ese dato exista.
        </CajaAviso>
        <p className="dato text-(--tenue)">Actualizado el {fecha}</p>
      </div>
    )
  }

  return (
    <p className="dato text-(--tenue)">
      {razonSocial} · NIT {nit} · Actualizado el {fecha}
    </p>
  )
}
