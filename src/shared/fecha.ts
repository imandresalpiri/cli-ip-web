// `timeZone: 'UTC'` es obligatorio, no cosmético: una fecha pura ("2019-03-01")
// se ancla a medianoche UTC, y sin fijar la zona del formateador el resultado
// puede caer en el mes anterior según dónde corra el proceso. Con
// `cacheComponents: true` el resultado tiene que ser el mismo sin importar
// dónde se genere el build.
const FORMATEADOR = new Intl.DateTimeFormat('es-BO', {
  year: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})

export function formatearDesde(fecha: string | null): string | null {
  if (fecha == null) return null
  const valor = new Date(fecha)
  if (Number.isNaN(valor.getTime())) return null
  return FORMATEADOR.format(valor)
}
