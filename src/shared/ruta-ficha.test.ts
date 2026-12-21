import { describe, expect, it } from 'vitest'
import { rutaFicha } from './ruta-ficha'

describe('rutaFicha', () => {
  it('sin asesor es la URL limpia de la ficha', () => {
    expect(rutaFicha('usa', 'toyota-tacoma-2021')).toBe('/vehiculos/usa/toyota-tacoma-2021')
    expect(rutaFicha('china', 'byd-song', null)).toBe('/vehiculos/china/byd-song')
  })

  it('con asesor lleva su handle en la URL', () => {
    expect(rutaFicha('oficina', 'suzuki-jimny', 'tomas-guzman')).toBe(
      '/vehiculos/oficina/suzuki-jimny?asesor=tomas-guzman',
    )
  })

  it('codifica un handle con caracteres reservados', () => {
    expect(rutaFicha('usa', 'x', 'a&b c')).toBe('/vehiculos/usa/x?asesor=a%26b%20c')
  })
})
