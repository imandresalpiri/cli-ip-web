import { etiquetaEstadoDocumento, type TonoEstadoDocumento } from '@/entities/portal/etiquetas'

const ESTILO_POR_TONO: Record<TonoEstadoDocumento, { background: string; color: string }> = {
  ok: { background: '#E7F3ED', color: 'var(--color-ok)' },
  aviso: { background: '#FDF7EE', color: 'var(--color-aviso)' },
  alerta: { background: '#FBEAEC', color: 'var(--color-rojo-oscuro)' },
  neutro: { background: 'transparent', color: 'var(--tenue)' },
}

/** Mismo peso visual que `BadgeCondicion`, con los cuatro tonos de `etiquetaEstadoDocumento`. */
export function BadgeEstadoDocumento({ estado }: { estado: string }) {
  const { etiqueta, tono } = etiquetaEstadoDocumento(estado)

  return (
    <span className="etiqueta rounded-(--radius-chico) px-1.5 py-0.5" style={ESTILO_POR_TONO[tono]}>
      {etiqueta}
    </span>
  )
}
