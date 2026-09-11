import { describe, expect, it } from 'vitest'
import { criterioDeOrden } from './orden'

describe('criterioDeOrden', () => {
  it('ordena por cierre próximo con los lotes sin fecha al final', () => {
    const criterio = criterioDeOrden('cierre')
    expect(criterio.columna).toBe('fin_subasta_utc')
    expect(criterio.ascending).toBe(true)
    expect(criterio.nullsFirst).toBe(false)
  })

  it('ordena por precio ascendente y descendente sobre precio_usd', () => {
    expect(criterioDeOrden('precio_asc')).toMatchObject({ columna: 'precio_usd', ascending: true })
    expect(criterioDeOrden('precio_desc')).toMatchObject({
      columna: 'precio_usd',
      ascending: false,
    })
  })

  it('ordena por año descendente, km ascendente y recientes por publicado_en', () => {
    expect(criterioDeOrden('anio')).toMatchObject({ columna: 'anio', ascending: false })
    expect(criterioDeOrden('km')).toMatchObject({ columna: 'km', ascending: true })
    expect(criterioDeOrden('recientes')).toMatchObject({
      columna: 'publicado_en',
      ascending: false,
    })
  })
})
