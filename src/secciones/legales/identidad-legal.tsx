type Props = {
  razonSocial: string | null
  nit: string | null
}

/**
 * `razonSocial` y `nit` arrancan en NULL en `web.ajustes` y hoy siguen así.
 * Nunca se imprime `null`, un guion, ni un dato inventado — se avisa que
 * falta cargarlo (`.claude/rules/legales.md`).
 */
export function IdentidadLegal({ razonSocial, nit }: Props) {
  if (razonSocial == null || nit == null) {
    const faltantes = [
      razonSocial == null ? 'razón social' : null,
      nit == null ? 'NIT' : null,
    ].filter((campo): campo is string => campo != null)

    return (
      <p className="etiqueta border-aviso text-aviso border px-4 py-3">
        Falta cargar {faltantes.join(' y ')} en la configuración. Esta página se completa cuando ese
        dato exista.
      </p>
    )
  }

  return (
    <p className="dato text-(--tenue)">
      {razonSocial} · NIT {nit}
    </p>
  )
}
