import { describe, expect, it } from 'vitest'
import expedienteCompleto from '../../../e2e/fixtures/portal/expediente-completo.json'
import expedienteFaseOculta from '../../../e2e/fixtures/portal/expediente-fase-oculta.json'
import { estadoActualVehiculo } from './estado-actual'
import { aExpediente } from './mapper'

describe('estadoActualVehiculo', () => {
  it('usa la fase actual cuando está marcada visible', () => {
    const [fordF150] = aExpediente(expedienteCompleto).vehiculos.filter(
      (v) => v.titulo === 'Ford F-150',
    )

    expect(estadoActualVehiculo(fordF150!)).toEqual({
      tipo: 'fase_visible',
      nombre: 'Alistamiento final',
      descripcion: 'Limpieza, detalles y revisión final antes de entregártelo.',
    })
  })

  it('recurre al hito más reciente de la línea de tiempo cuando la fase está en null', () => {
    const [vehiculo] = aExpediente(expedienteFaseOculta).vehiculos

    expect(estadoActualVehiculo(vehiculo!)).toEqual({
      tipo: 'ultima_del_historial',
      nombre: 'Alistamiento final',
      descripcion: 'Limpieza, detalles y revisión final antes de entregártelo.',
      fecha: '2026-09-04T18:36:13.47729+00:00',
    })
  })

  it('no asume que la línea de tiempo viene ordenada: elige la fecha más reciente, no la última del arreglo', () => {
    const vehiculo = {
      ...aExpediente(expedienteFaseOculta).vehiculos[0]!,
      lineaTiempo: [
        { fase: 'Más nueva', descripcion: null, color: '#000', fecha: '2026-09-10' },
        { fase: 'Más vieja', descripcion: null, color: '#000', fecha: '2026-01-01' },
      ],
    }

    expect(estadoActualVehiculo(vehiculo)).toMatchObject({ nombre: 'Más nueva' })
  })

  it('devuelve sin_informacion cuando no hay fase ni historial', () => {
    const vehiculo = { ...aExpediente(expedienteFaseOculta).vehiculos[0]!, lineaTiempo: [] }

    expect(estadoActualVehiculo(vehiculo)).toEqual({ tipo: 'sin_informacion' })
  })
})
