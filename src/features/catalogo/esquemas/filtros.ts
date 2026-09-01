// Los parsers salen de `nuqs/server`, no de `nuqs`: el paquete cliente tiene un
// guard en tiempo de ejecución que lanza si se evalúa desde el servidor (como
// pasa acá, porque `createSearchParamsCache` en `vehiculos/page.tsx` importa
// este mismo objeto). El hook `useQueryStates` del componente cliente sí sigue
// saliendo de `nuqs` — los parsers en sí son isomórficos.
import { parseAsInteger, parseAsString, parseAsStringLiteral } from 'nuqs/server'
import { ORIGENES_VEHICULO } from '@/shared/tipos/dominio'

/** Parsers isomórficos: los mismos en el servidor (nuqs/server) y en el cliente (useQueryStates). */
export const parsersFiltrosCatalogo = {
  origen: parseAsStringLiteral(ORIGENES_VEHICULO),
  marca: parseAsString,
  anio: parseAsInteger,
  carroceria: parseAsString,
  combustible: parseAsString,
  transmision: parseAsString,
  precioMin: parseAsInteger,
  precioMax: parseAsInteger,
}
