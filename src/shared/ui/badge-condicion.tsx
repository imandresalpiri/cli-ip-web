// Los tres badges de condición (`design/direccion-de-arte.md`, «Los tres
// badges de condición»): `true`, `false` y `null` son tres estados con la
// misma presencia visual — ninguna condición se comunica bajando el
// contraste. `null` cubre tanto "no se sabe" (subasta) como "no aplica"
// (China/oficina, donde el campo ni existe): el rótulo `—` es honesto para
// los dos casos.
type Props = { valor: boolean | null }

export function BadgeCondicion({ valor }: Props) {
  if (valor == null) {
    return <span className="etiqueta text-(--tenue)">—</span>
  }

  if (valor) {
    return (
      <span
        className="etiqueta rounded-(--radius-chico) px-1.5 py-0.5"
        style={{ background: '#E7F3ED', color: 'var(--color-ok)' }}
      >
        SÍ
      </span>
    )
  }

  return (
    <span
      className="etiqueta rounded-(--radius-chico) px-1.5 py-0.5"
      style={{ background: '#FBEAEC', color: 'var(--color-rojo-oscuro)' }}
    >
      NO
    </span>
  )
}
