import type { BadgeCierre as BadgeCierreValor } from '@/shared/fecha'

/** La pastilla roja con el tiempo restante de una subasta abierta
 * (`calcularBadgeCierre` en `shared/fecha.ts`). Es lo único que dibuja: el
 * texto suelto en `--tenue` («Stock», «Sin fecha») que antes pintaba esta
 * pieza caía directo sobre la foto, sin placa — ilegible sobre una foto
 * clara (`design/arquitectura-informacion-catalogo.md`, hallazgo 9). Esos
 * estados los dice la línea de condición del lote, nunca la foto. Sin
 * `urgente` (sin remate o cierre ya pasado) no renderiza nada, tampoco un
 * contador en cero. */
export function BadgeCierre({ badge }: { badge: BadgeCierreValor | null }) {
  if (!badge?.urgente) return null

  return (
    <span className="etiqueta bg-rojo rounded-(--radius-chico) px-1.5 py-0.5 text-papel!">
      {badge.texto}
    </span>
  )
}
