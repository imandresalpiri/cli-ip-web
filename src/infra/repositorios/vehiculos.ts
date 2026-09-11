import { cacheLife, cacheTag } from 'next/cache'
import { mapearFilaVehiculo } from '@/entities/vehiculo/mapper'
import type {
  ConteoPorOrigen,
  FiltrosVehiculo,
  OpcionesFiltro,
  VehiculoRepositorio,
} from '@/entities/vehiculo/repositorio'
import { ORIGENES_VEHICULO } from '@/entities/vehiculo/tipos'
import { supabasePublico } from '@/infra/supabase/publico'

function construirConsulta(filtros: FiltrosVehiculo) {
  let consulta = supabasePublico.from('vehiculos').select('*')
  if (filtros.origen) consulta = consulta.eq('origen', filtros.origen)
  if (filtros.marca) consulta = consulta.eq('marca', filtros.marca)
  if (filtros.anio) consulta = consulta.eq('anio', filtros.anio)
  if (filtros.carroceria) consulta = consulta.eq('carroceria', filtros.carroceria)
  if (filtros.combustible) consulta = consulta.eq('combustible', filtros.combustible)
  if (filtros.transmision) consulta = consulta.eq('transmision', filtros.transmision)

  // Un vehículo con precio_usd NULL ("Consultar precio") nunca se oculta por el
  // filtro de rango: gte/lte puro excluiría los NULL, así que se agrega con un
  // OR explícito. Ver docs/DECISIONES.md.
  if (filtros.precioMin != null || filtros.precioMax != null) {
    const rango: string[] = []
    if (filtros.precioMin != null) rango.push(`precio_usd.gte.${filtros.precioMin}`)
    if (filtros.precioMax != null) rango.push(`precio_usd.lte.${filtros.precioMax}`)
    consulta = consulta.or(`precio_usd.is.null,and(${rango.join(',')})`)
  }

  return consulta
}

function construirOpciones(
  filas: {
    marca: string | null
    anio: number | null
    carroceria: string | null
    combustible: string | null
    transmision: string | null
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
  }
}

export const vehiculoRepositorio: VehiculoRepositorio = {
  async listar(filtros = {}) {
    'use cache'
    cacheTag('catalogo')
    cacheLife('hours')
    const { data, error } = await construirConsulta(filtros)
      .order('destacado', { ascending: false })
      .order('publicado_en', { ascending: false })
    // Catálogo vacío no es un error de UI (ver docs/CONVERSION.md): una falla de
    // consulta se trata igual que cero resultados, no se propaga como excepción.
    if (error) return []
    return data.map(mapearFilaVehiculo)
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
    // Solo las cinco columnas que alimentan los <select> de filtro, no la vista
    // entera con imágenes y descripciones — es la única lectura del catálogo
    // que no necesita ninguna otra columna.
    const { data } = await supabasePublico
      .from('vehiculos')
      .select('marca, anio, carroceria, combustible, transmision')
    return construirOpciones(data ?? [])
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
