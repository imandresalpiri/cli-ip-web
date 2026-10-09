// Los parsers salen de `nuqs/server`, no de `nuqs`: el paquete cliente tiene un
// guard en tiempo de ejecución que lanza si se evalúa desde el servidor (como
// pasa acá, porque `createSearchParamsCache` en `vehiculos/page.tsx` importa
// este mismo objeto). El hook `useQueryStates` del componente cliente sí sigue
// saliendo de `nuqs` — los parsers en sí son isomórficos.
import {
  createParser,
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  type inferParserType,
} from 'nuqs/server'
import { normalizarBusqueda } from '@/entities/vehiculo/busqueda'
import { ORDENES_CATALOGO } from '@/entities/vehiculo/orden'
import { ORIGENES_VEHICULO } from '@/shared/tipos/dominio'

// `null` en vez de una cadena vacía o de solo espacios apenas se parsea la
// URL: así ningún consumidor (filtrosActivos, el chip, la consulta al
// repositorio) tiene que recordar normalizar `q` por su cuenta —
// `docs/DECISIONES.md`, 2026-09-16.
const parseAsBusqueda = createParser({
  parse: (valor: string) => normalizarBusqueda(valor),
  serialize: (valor: string) => valor,
})

/** Parsers isomórficos: los mismos en el servidor (nuqs/server) y en el cliente (useQueryStates).
 * `parseAsArrayOf` resuelve gratis la compatibilidad con una URL vieja de un
 * solo valor (`?marca=Toyota`): sin separador en el valor, `split(',')` da un
 * array de uno. `anio`, `combustible` y `transmision` ya no tienen control en
 * el panel (docs/DECISIONES.md) pero el parser sigue vivo para esas URLs. */
/** Las tres vistas de los mismos datos ya paginados/ordenados
 * (`design/direccion-de-arte.md`, `/vehiculos`). Puramente de presentación: a
 * diferencia de `orden`, nunca cambia la consulta al repositorio. */
// El orden es el del selector: el default primero, y de menos a más denso.
export const VISTAS_CATALOGO = ['rejilla', 'lista', 'tabla'] as const
export type VistaCatalogo = (typeof VISTAS_CATALOGO)[number]

export const parsersFiltrosCatalogo = {
  origen: parseAsArrayOf(parseAsStringLiteral(ORIGENES_VEHICULO)),
  marca: parseAsArrayOf(parseAsString),
  carroceria: parseAsArrayOf(parseAsString),
  dano: parseAsArrayOf(parseAsString),
  codigoTitulo: parseAsArrayOf(parseAsString),
  enciendeYAnda: parseAsBoolean,
  tieneLlave: parseAsBoolean,
  anio: parseAsInteger,
  combustible: parseAsString,
  transmision: parseAsString,
  precioMin: parseAsInteger,
  precioMax: parseAsInteger,
  // `null` (ausente de la URL) es el default "incluir": los lotes sin
  // `precio_usd` nunca desaparecen del catálogo por un rango
  // (`.claude/rules/precios.md`). Solo `false` (el visitante destildó la
  // casilla) los excluye. `docs/DECISIONES.md`, 2026-09-16.
  incluirSinPrecio: parseAsBoolean,
  q: parseAsBusqueda,
  pagina: parseAsInteger.withDefault(1),
  orden: parseAsStringLiteral(ORDENES_CATALOGO).withDefault('cierre'),
  comparar: parseAsArrayOf(parseAsString),
  // Rejilla en todas las pantallas: el servidor no mira el `user-agent` para
  // elegir vista, así que la misma URL da el mismo HTML a cualquier
  // navegador. Con el default en el parser, `createSerializer` omite
  // `vista=rejilla` de cada enlace que genera el sitio (`clearOnDefault`),
  // y una URL vieja que sí lo trae se acepta y se pinta igual.
  vista: parseAsStringLiteral(VISTAS_CATALOGO).withDefault('rejilla'),
}

/** El estado completo parseado de la URL del catálogo — filtros, orden,
 * paginación y comparación — para armar hrefs con `createSerializer`. */
export type EstadoUrlCatalogo = inferParserType<typeof parsersFiltrosCatalogo>
