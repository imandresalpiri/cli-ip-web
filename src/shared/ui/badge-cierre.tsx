import type { BadgeCierre as BadgeCierreValor } from '@/shared/fecha'

/** Pastilla roja con el tiempo restante, o texto suelto en `--tenue` cuando
 * no hay remate (`calcularBadgeCierre` en `shared/fecha.ts`). `null` (el
 * cierre ya pasó) no renderiza nada — nunca un contador en cero. */
export function BadgeCierre({ badge }: { badge: BadgeCierreValor | null }) {
  if (!badge) return null

  if (badge.urgente) {
    return (
      <span className="etiqueta bg-rojo rounded-(--radius-chico) px-1.5 py-0.5 text-papel!">
        {badge.texto}
      </span>
    )
  }

  return <span className="etiqueta text-(--tenue)">{badge.texto}</span>
}
