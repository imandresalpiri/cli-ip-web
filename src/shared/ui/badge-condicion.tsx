// Los tres badges de condición (`design/direccion-de-arte.md`, «Los tres
// badges de condición»): `true`, `false` y `null` son tres estados con la
// misma presencia visual — ninguna condición se comunica bajando el
// contraste. `null` cubre tanto "no se sabe" (subasta) como "no aplica"
// (China/oficina, donde el campo ni existe): el rótulo `—` es honesto para
// los dos casos.
type Props = {
  valor: boolean | null
  /** Cuando vienen, `true`/`false` dicen lo que son (`✓ Enciende y anda`) en
   * vez del «SÍ»/«NO» genérico — hoy solo lo pasa `tarjeta-vehiculo.tsx`; sin
   * estas dos props el resto de los consumidores (tabla, ficha, lista) no
   * cambia. */
  etiquetaVerdadero?: string
  etiquetaFalso?: string
}

export function BadgeCondicion({ valor, etiquetaVerdadero, etiquetaFalso }: Props) {
  if (valor == null) {
    return <span className="etiqueta text-(--tenue)">—</span>
  }

  if (valor) {
    return (
      <span
        className="etiqueta rounded-(--radius-chico) px-1.5 py-0.5"
        style={{ background: '#E7F3ED', color: 'var(--color-ok)' }}
      >
        {etiquetaVerdadero ? `✓ ${etiquetaVerdadero}` : 'SÍ'}
      </span>
    )
  }

  return (
    <span
      className="etiqueta rounded-(--radius-chico) px-1.5 py-0.5"
      style={{ background: '#FBEAEC', color: 'var(--color-rojo-oscuro)' }}
    >
      {etiquetaFalso ? `✕ ${etiquetaFalso}` : 'NO'}
    </span>
  )
}
