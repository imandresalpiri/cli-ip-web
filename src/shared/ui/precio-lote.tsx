import { formatearMontoUsd, formatearPrecioUsd } from '@/shared/precio'

export type DatosPrecioLote = {
  precioUsd: number | null
  precioHastaUsd: number | null
  precioNota: string | null
  valorMercadoUsaUsd: number | null
}

function referenciasPrecioLote(vehiculo: DatosPrecioLote): { etiqueta: string; valor: number }[] {
  const referencias: { etiqueta: string; valor: number }[] = []
  if (vehiculo.valorMercadoUsaUsd != null) {
    referencias.push({
      etiqueta: 'Valor de mercado en EE. UU.',
      valor: vehiculo.valorMercadoUsaUsd,
    })
  }
  return referencias
}

/** El nivel de referencia del pie de precio: un renglón cuando hay valor de
 * mercado EE. UU., nunca «el precio del lote» (`.claude/rules/precios.md`) —
 * es un dato de la subasta, etiquetado como tal. `compra_inmediata_usd` llega
 * `null` siempre desde `web.vehiculos` (`docs/DECISIONES.md`), así que ya no
 * tiene renglón propio. `null` cuando no hay ninguno: el llamador nunca
 * reserva el hueco con un guion ni un renglón vacío
 * (`design/direccion-de-arte.md`, «La tarjeta de lote»). */
export function ReferenciaPrecioLote({ vehiculo }: { vehiculo: DatosPrecioLote }) {
  const referencias = referenciasPrecioLote(vehiculo)
  if (referencias.length === 0) return null

  return (
    <>
      {referencias.map((referencia) => (
        <p
          key={referencia.etiqueta}
          className="font-mono text-(length:--paso--2) tabular-nums text-(--tenue)"
        >
          {referencia.etiqueta} {formatearMontoUsd(referencia.valor)}
        </p>
      ))}
    </>
  )
}

/** El ancla del pie de precio: lo que cuesta puesto en Bolivia, o «Consultar
 * precio» sin `precioUsd` — nunca `$0`, nunca oculto
 * (`.claude/rules/precios.md`). Es la cifra más oscura y más grande del
 * bloque: el único lugar que usa `--color-carbon` en vez de `--tenue`. */
export function AnclaPrecioLote({
  vehiculo,
}: {
  vehiculo: Pick<DatosPrecioLote, 'precioUsd' | 'precioHastaUsd' | 'precioNota'>
}) {
  return (
    <>
      <p className="etiqueta text-(--tenue)! mt-1">Puesto en Bolivia</p>
      <p className="text-(length:--paso-1) font-bold tabular-nums">
        {formatearPrecioUsd(vehiculo.precioUsd, vehiculo.precioHastaUsd)}
      </p>
      {vehiculo.precioNota ? (
        <p className="mt-0.5 text-(length:--paso--2) text-(--tenue)">{vehiculo.precioNota}</p>
      ) : null}
    </>
  )
}

/** El pie de precio de dos niveles del sitio entero: la tarjeta de lote, la
 * vista Lista y la columna «Puesto en Bolivia» de la Tabla lo comparten
 * (`design/direccion-de-arte.md`, «La tarjeta de lote») — tres
 * implementaciones del mismo precio es la forma garantizada de que digan
 * cosas distintas. La Tabla usa `ReferenciaPrecioLote`/`AnclaPrecioLote` por
 * separado, una por columna, en vez de este compuesto. */
export function BloquePrecioLote({ vehiculo }: { vehiculo: DatosPrecioLote }) {
  return (
    <>
      <ReferenciaPrecioLote vehiculo={vehiculo} />
      <AnclaPrecioLote vehiculo={vehiculo} />
    </>
  )
}
