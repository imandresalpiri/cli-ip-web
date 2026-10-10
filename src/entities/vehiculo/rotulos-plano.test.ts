import { describe, expect, it } from 'vitest'
import { vehiculoChina, vehiculoOficina, vehiculoUsa } from './filas-comparacion.fixtures'
import { rotulosPlano } from './rotulos-plano'

describe('rotulosPlano', () => {
  it('subasta completa: los cuatro, en orden, con el dato real', () => {
    expect(rotulosPlano(vehiculoUsa())).toEqual([
      { clave: 'dano', nombre: 'Daño', texto: 'Frontal · Lateral' },
      { clave: 'titulo', nombre: 'Título', texto: 'Salvage' },
      { clave: 'condicion', nombre: 'Condición', texto: 'Enciende y anda · sin llave' },
      { clave: 'precio', nombre: 'Precio', texto: '$us 19.300 – 24.000, puesto en Bolivia' },
    ])
  })

  it('sin daño secundario, solo el principal', () => {
    const [dano] = rotulosPlano(vehiculoUsa({ danoSecundario: null }))
    expect(dano?.texto).toBe('Frontal')
  })

  it('un dato que falta no se devuelve: ni guion ni «Sin dato»', () => {
    const rotulos = rotulosPlano(
      vehiculoUsa({
        danoPrincipal: null,
        danoSecundario: '  ',
        codigoTitulo: null,
        enciendeYAnda: null,
        tieneLlave: null,
      }),
    )
    expect(rotulos.map((rotulo) => rotulo.clave)).toEqual(['precio'])
  })

  it('condición con un solo dato: «No enciende» o «Con llave», con mayúscula inicial', () => {
    const noEnciende = rotulosPlano(vehiculoUsa({ enciendeYAnda: false, tieneLlave: null }))
    expect(noEnciende.find((r) => r.clave === 'condicion')?.texto).toBe('No enciende')
    const conLlave = rotulosPlano(vehiculoUsa({ enciendeYAnda: null, tieneLlave: true }))
    expect(conLlave.find((r) => r.clave === 'condicion')?.texto).toBe('Con llave')
  })

  it('sin precio es «Consultar precio», nunca se omite', () => {
    const precio = rotulosPlano(vehiculoUsa({ precioUsd: null })).at(-1)
    expect(precio).toEqual({ clave: 'precio', nombre: 'Precio', texto: 'Consultar precio' })
  })

  it('con techo del CRM usa el rango real', () => {
    const precio = rotulosPlano(vehiculoUsa({ precioUsd: 20000, precioHastaUsd: 23500 })).at(-1)
    expect(precio?.texto).toBe('$us 20.000 – 23.500, puesto en Bolivia')
  })

  it('oficina: sin daño ni título; la condición es el kilometraje', () => {
    const rotulos = rotulosPlano(vehiculoOficina({ km: 45000 }))
    expect(rotulos.map((rotulo) => rotulo.clave)).toEqual(['condicion', 'precio'])
    expect(rotulos[0]?.texto).toBe('45.000 km')
  })

  it('China nueva sin km dice «0 km»', () => {
    const rotulos = rotulosPlano(vehiculoChina({ km: null, condicion: 'new' }))
    expect(rotulos.find((r) => r.clave === 'condicion')?.texto).toBe('0 km')
  })

  it('oficina sin km: solo el precio', () => {
    const rotulos = rotulosPlano(vehiculoOficina({ km: null }))
    expect(rotulos.map((rotulo) => rotulo.clave)).toEqual(['precio'])
  })
})
