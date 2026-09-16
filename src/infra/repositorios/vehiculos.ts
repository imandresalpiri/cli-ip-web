import { cacheLife, cacheTag } from 'next/cache'
import { filtroBusquedaVehiculo, normalizarBusqueda } from '@/entities/vehiculo/busqueda'
import { calcularContadoresFaceta } from '@/entities/vehiculo/facetas'
import { mapearFilaFaceta, mapearFilaVehiculo } from '@/entities/vehiculo/mapper'
import { criterioDeOrden } from '@/entities/vehiculo/orden'
import { paginaValida, TAMANO_PAGINA_CATALOGO } from '@/entities/vehiculo/paginacion'
import type {
  ConteoPorOrigen,
  FiltrosVehiculo,
  ListaVehiculos,
  OpcionesFiltro,
  OpcionesListado,
  VehiculoRepositorio,
} from '@/entities/vehiculo/repositorio'
import { ORIGENES_VEHICULO } from '@/entities/vehiculo/tipos'
import { supabasePublico } from '@/infra/supabase/publico'

function baseConsulta() {
  return supabasePublico.from('vehiculos').select('*', { count: 'exact' })
}

type Consulta = ReturnType<typeof baseConsulta>

// Facetas de selección múltiple: `.in()` solo cuando el array trae algo.
const FACETAS_MULTIPLES: { clave: keyof FiltrosVehiculo; columna: string }[] = [
  { clave: 'origen', columna: 'origen' },
  { clave: 'marca', columna: 'marca' },
  { clave: 'carroceria', columna: 'carroceria' },
  { clave: 'dano', columna: 'dano_principal' },
  { clave: 'codigoTitulo', columna: 'codigo_titulo' },
]

// Casillas de condición: un checkbox desmarcado no filtra por `false`, solo
// `true` restringe.
const FACETAS_BOOLEANAS: { clave: keyof FiltrosVehiculo; columna: string }[] = [
  { clave: 'enciendeYAnda', columna: 'enciende_y_anda' },
  { clave: 'tieneLlave', columna: 'tiene_llave' },
]

// Campos de un solo valor que ya no tienen control en el panel (deuda en
// docs/DECISIONES.md) pero el filtrado sigue vivo para las URLs viejas.
const CAMPOS_UNICOS: { clave: keyof FiltrosVehiculo; columna: string }[] = [
  { clave: 'anio', columna: 'anio' },
  { clave: 'combustible', columna: 'combustible' },
  { clave: 'transmision', columna: 'transmision' },
]

// Un vehículo con precio_usd NULL ("Consultar precio") nunca se oculta por el
// filtro de rango a menos que el visitante destilde "Incluir lotes sin precio
// publicado" (`incluirSinPrecio === false`): gte/lte puro excluiría los NULL,
// así que el caso por defecto se arma con un OR explícito. Ver
// docs/DECISIONES.md, 2026-09-16.
function aplicarRangoPrecio(consulta: Consulta, filtros: FiltrosVehiculo): Consulta {
  if (filtros.precioMin == null && filtros.precioMax == null) return consulta
  if (filtros.incluirSinPrecio === false) {
    let resultado = consulta
    if (filtros.precioMin != null) resultado = resultado.gte('precio_usd', filtros.precioMin)
    if (filtros.precioMax != null) resultado = resultado.lte('precio_usd', filtros.precioMax)
    return resultado
  }
  const rango: string[] = []
  if (filtros.precioMin != null) rango.push(`precio_usd.gte.${filtros.precioMin}`)
  if (filtros.precioMax != null) rango.push(`precio_usd.lte.${filtros.precioMax}`)
  return consulta.or(`precio_usd.is.null,and(${rango.join(',')})`)
}

// Un segundo `.or()` en la misma consulta: postgrest-js agrega cada uno como
// un parámetro `or` propio (no lo reemplaza), y PostgREST los combina con AND
// entre sí y con el resto de los filtros — igual que si fueran dos `.eq()`
// encadenados. `docs/DECISIONES.md`, 2026-09-16.
function aplicarBusqueda(consulta: Consulta, filtros: FiltrosVehiculo): Consulta {
  const termino = normalizarBusqueda(filtros.q)
  return termino ? consulta.or(filtroBusquedaVehiculo(termino)) : consulta
}

function construirConsulta(filtros: FiltrosVehiculo) {
  let consulta: Consulta = baseConsulta()

  for (const { clave, columna } of FACETAS_MULTIPLES) {
    const valor = filtros[clave]
    if (Array.isArray(valor) && valor.length > 0) consulta = consulta.in(columna, valor)
  }
  for (const { clave, columna } of FACETAS_BOOLEANAS) {
    if (filtros[clave]) consulta = consulta.eq(columna, true)
  }
  for (const { clave, columna } of CAMPOS_UNICOS) {
    const valor = filtros[clave]
    if (valor != null) consulta = consulta.eq(columna, valor as string | number)
  }

  consulta = aplicarRangoPrecio(consulta, filtros)
  consulta = aplicarBusqueda(consulta, filtros)

  return consulta
}

function construirOpciones(
  filas: {
    marca: string | null
    anio: number | null
    carroceria: string | null
    combustible: string | null
    transmision: string | null
    dano_principal: string | null
    codigo_titulo: string | null
  }[],
): OpcionesFiltro {
  const unicos = <T>(valores: (T | null)[]) => [
    ...new Set(valores.filter((v): v is T => v != null)),
  ]
  return {
    marcas: unicos(filas.map((f) => f.marca)).sort(),
    anios: unicos(filas.map((f) => f.anio)).sort((a, b) => b - a),
    carrocerias: unicos(filas.map((f) => f.carroceria)).sort(),
    combustibles: unicos(filas.map((f) => f.combustible)).sort(),
    transmisiones: unicos(filas.map((f) => f.transmision)).sort(),
    danos: unicos(filas.map((f) => f.dano_principal)).sort(),
    codigosTitulo: unicos(filas.map((f) => f.codigo_titulo)).sort(),
  }
}

async function proyeccionFaceta() {
  'use cache'
  cacheTag('catalogo')
  cacheLife('hours')
  // Una sola lectura de las columnas de faceta para TODO el inventario
  // visible, sin filtrar: `opcionesDisponibles()` y `contadoresFaceta()`
  // arman sus listas y sus conteos en memoria a partir de esta misma
  // proyección, sin repetir la consulta ni traer las columnas completas
  // (imágenes, descripción...).
  const { data } = await supabasePublico
    .from('vehiculos')
    .select(
      'origen, titulo, marca, modelo, anio, carroceria, combustible, transmision, dano_principal, codigo_titulo, enciende_y_anda, tiene_llave',
    )
  return data ?? []
}

export const vehiculoRepositorio: VehiculoRepositorio = {
  async listar(filtros = {}, opciones: OpcionesListado = {}) {
    'use cache'
    cacheTag('catalogo')
    cacheLife('hours')

    async function ejecutar(pagina?: number): Promise<ListaVehiculos> {
      let consulta = construirConsulta(filtros)
      const criterio = opciones.orden ? criterioDeOrden(opciones.orden) : null
      consulta = criterio
        ? consulta.order(criterio.columna, {
            ascending: criterio.ascending,
            nullsFirst: criterio.nullsFirst,
          })
        : consulta.order('destacado', { ascending: false }).order('publicado_en', {
            ascending: false,
          })
      if (pagina != null) {
        const desde = (pagina - 1) * TAMANO_PAGINA_CATALOGO
        consulta = consulta.range(desde, desde + TAMANO_PAGINA_CATALOGO - 1)
      }
      const { data, count, error } = await consulta
      // Catálogo vacío no es un error de UI (ver docs/CONVERSION.md): una falla
      // de consulta se trata igual que cero resultados, no se propaga como
      // excepción.
      if (error) return { datos: [], total: 0 }
      return { datos: data.map(mapearFilaVehiculo), total: count ?? 0 }
    }

    const resultado = await ejecutar(opciones.pagina)
    if (opciones.pagina != null) {
      const corregida = paginaValida(opciones.pagina, resultado.total, TAMANO_PAGINA_CATALOGO)
      if (corregida !== opciones.pagina) return ejecutar(corregida)
    }
    return resultado
  },

  async porSlug(origen, slug) {
    'use cache'
    cacheTag('catalogo')
    cacheLife('hours')
    const { data } = await supabasePublico
      .from('vehiculos')
      .select('*')
      .eq('origen', origen)
      .eq('slug', slug)
      .maybeSingle()
    return data ? mapearFilaVehiculo(data) : null
  },

  async destacados(limite = 6) {
    'use cache'
    cacheTag('catalogo')
    cacheLife('hours')
    const { data } = await supabasePublico
      .from('vehiculos')
      .select('*')
      .eq('destacado', true)
      .order('publicado_en', { ascending: false })
      .limit(limite)
    return (data ?? []).map(mapearFilaVehiculo)
  },

  async masReciente() {
    'use cache'
    cacheTag('catalogo')
    cacheLife('hours')
    const { data } = await supabasePublico
      .from('vehiculos')
      .select('*')
      .order('publicado_en', { ascending: false })
      .limit(1)
      .maybeSingle()
    return data ? mapearFilaVehiculo(data) : null
  },

  async proximosCierres(limite = 5) {
    'use cache'
    cacheTag('catalogo')
    cacheLife('hours')
    // `new Date()` es seguro acá: toda la función está detrás de 'use cache',
    // así que el "ahora" que usa el filtro queda fijo en el resultado cacheado
    // hasta la próxima revalidación, no se recalcula por request.
    const { data } = await supabasePublico
      .from('vehiculos')
      .select('*')
      .not('fin_subasta_utc', 'is', null)
      .gt('fin_subasta_utc', new Date().toISOString())
      .order('fin_subasta_utc', { ascending: true })
      .limit(limite)
    return (data ?? []).map(mapearFilaVehiculo)
  },

  async opcionesDisponibles() {
    'use cache'
    cacheTag('catalogo')
    cacheLife('hours')
    const filas = await proyeccionFaceta()
    return construirOpciones(filas)
  },

  async contadoresFaceta(filtros = {}) {
    'use cache'
    cacheTag('catalogo')
    cacheLife('hours')
    const filas = await proyeccionFaceta()
    return calcularContadoresFaceta(filas.map(mapearFilaFaceta), filtros)
  },

  async conteoPorOrigen() {
    'use cache'
    cacheTag('catalogo')
    cacheLife('hours')
    // `{ count: 'exact', head: true }` pide solo el conteo, sin traer filas —
    // el conteo real del hero y de "tres orígenes" no necesita ni una columna.
    const resultados = await Promise.all(
      ORIGENES_VEHICULO.map(async (origen) => {
        const { count } = await supabasePublico
          .from('vehiculos')
          .select('*', { count: 'exact', head: true })
          .eq('origen', origen)
        return [origen, count ?? 0] as const
      }),
    )
    const porOrigen = Object.fromEntries(resultados) as ConteoPorOrigen['porOrigen']
    const total = Object.values(porOrigen).reduce((suma, n) => suma + n, 0)
    return { porOrigen, total }
  },
}
