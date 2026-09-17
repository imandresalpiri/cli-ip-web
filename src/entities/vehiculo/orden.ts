export const ORDENES_CATALOGO = [
  'cierre',
  'precio_asc',
  'precio_desc',
  'anio',
  'km',
  'recientes',
] as const

export type OrdenCatalogo = (typeof ORDENES_CATALOGO)[number]

export type CriterioOrden = {
  columna: 'fin_subasta_utc' | 'precio_usd' | 'anio' | 'km' | 'publicado_en'
  ascending: boolean
  nullsFirst?: boolean
}

export function criterioDeOrden(orden: OrdenCatalogo): CriterioOrden {
  switch (orden) {
    case 'cierre':
      // Los lotes sin fin_subasta_utc (China, oficina, o usa sin fecha) van al
      // final del orden, no al principio: nullsFirst en false.
      return { columna: 'fin_subasta_utc', ascending: true, nullsFirst: false }
    // `precio_usd` es el piso del rango desde la migración de precio público
    // (`docs/DECISIONES.md`): ordenar por precio ordena por el piso, no por un
    // precio único ni por el techo. El código no cambia, solo el significado.
    case 'precio_asc':
      return { columna: 'precio_usd', ascending: true, nullsFirst: false }
    case 'precio_desc':
      return { columna: 'precio_usd', ascending: false, nullsFirst: false }
    case 'anio':
      return { columna: 'anio', ascending: false }
    case 'km':
      return { columna: 'km', ascending: true }
    case 'recientes':
      return { columna: 'publicado_en', ascending: false }
  }
}
