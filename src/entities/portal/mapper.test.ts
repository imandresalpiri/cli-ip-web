import { describe, expect, it } from 'vitest'
import expedienteCompleto from '../../../e2e/fixtures/portal/expediente-completo.json'
import expedienteFaseOculta from '../../../e2e/fixtures/portal/expediente-fase-oculta.json'
import expedienteSinAsesor from '../../../e2e/fixtures/portal/expediente-sin-asesor.json'
import expedienteSinVehiculos from '../../../e2e/fixtures/portal/expediente-sin-vehiculos.json'
import { aExpediente } from './mapper'

describe('aExpediente', () => {
  it('mapea un expediente lleno, con dos vehículos y sus listas', () => {
    const expediente = aExpediente(expedienteCompleto)

    expect(expediente.cliente.nombre).toBe('María Elena Mamani')
    expect(expediente.vehiculos).toHaveLength(2)

    const fordF150 = expediente.vehiculos.find((v) => v.titulo === 'Ford F-150')
    expect(fordF150?.fase?.nombre).toBe('Alistamiento final')
    expect(fordF150?.lineaTiempo).toHaveLength(10)
    expect(fordF150?.documentos).toHaveLength(3)
    expect(fordF150?.notas).toHaveLength(1)

    const silverado = expediente.vehiculos.find((v) => v.titulo === 'Chevrolet Silverado')
    expect(silverado?.embarque).toBeNull()
    expect(silverado?.aduana).toBeNull()
  })

  it('mapea un lead sin ningún vehículo a una lista vacía, no a un error', () => {
    const expediente = aExpediente(expedienteSinVehiculos)

    expect(expediente.cliente.nombre).toBe('Rosa María Choque')
    expect(expediente.asesor?.cargo).toBeNull()
    expect(expediente.asesor?.whatsapp).toBeNull()
    expect(expediente.vehiculos).toEqual([])
  })

  it('mapea fase en null cuando la fase actual no está marcada visible', () => {
    const expediente = aExpediente(expedienteFaseOculta)

    expect(expediente.vehiculos).toHaveLength(1)
    expect(expediente.vehiculos[0]?.fase).toBeNull()
    expect(expediente.vehiculos[0]?.titulo).toBe('Jeep Grand Cherokee')
    expect(expediente.vehiculos[0]?.embarque?.arribo).toBeNull()
  })

  it('mapea asesor en null cuando el lead no tiene ningún asesor activo', () => {
    const expediente = aExpediente(expedienteSinAsesor)

    expect(expediente.cliente.nombre).toBe('Freddy Quispe')
    expect(expediente.asesor).toBeNull()
    expect(expediente.vehiculos).toHaveLength(1)
    expect(expediente.vehiculos[0]?.titulo).toBe('Toyota Hilux')
  })

  it('falla fuerte si falta una clave obligatoria, en vez de renderizar undefined', () => {
    const snapshotSinCliente = { asesor: expedienteSinVehiculos.asesor, vehiculos: [] }

    expect(() => aExpediente(snapshotSinCliente)).toThrow()
  })
})
