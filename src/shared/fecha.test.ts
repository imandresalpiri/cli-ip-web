import { describe, expect, it } from 'vitest'
import {
  calcularBadgeCierre,
  finDeHoyEnLaPaz,
  formatearDesde,
  formatearFechaLegal,
  formatearTiempoRestante,
  horaCierreEnLaPaz,
  seleccionarCierreVigente,
} from './fecha'

describe('formatearDesde', () => {
  it('da null cuando no viene fecha', () => {
    expect(formatearDesde(null)).toBeNull()
  })

  it('formatea mes y año en español', () => {
    expect(formatearDesde('2019-03-15')).toBe('marzo de 2019')
  })

  it('da null ante un string no parseable', () => {
    expect(formatearDesde('no es una fecha')).toBeNull()
  })

  it('no corre el mes hacia atrás en el día 1, por la zona horaria', () => {
    expect(formatearDesde('2019-03-01')).toBe('marzo de 2019')
  })
})

describe('formatearFechaLegal', () => {
  it('formatea día, mes y año en español', () => {
    expect(formatearFechaLegal('2026-09-10')).toBe('10 de septiembre de 2026')
  })

  it('no corre el día hacia atrás por la zona horaria', () => {
    expect(formatearFechaLegal('2026-01-01')).toBe('1 de enero de 2026')
  })
})

describe('finDeHoyEnLaPaz', () => {
  it('cae al día siguiente en UTC, porque La Paz va cuatro horas atrás', () => {
    // 10:00 UTC del 11/09 es 06:00 en La Paz — mismo día, cierra a las 23:59:59.999
    // local, que en UTC es 03:59:59.999 del 12/09.
    const ahora = new Date('2026-09-11T10:00:00.000Z')
    expect(finDeHoyEnLaPaz(ahora).toISOString()).toBe('2026-09-12T03:59:59.999Z')
  })

  it('no adelanta el día cuando UTC ya cruzó medianoche pero La Paz sigue en el día anterior', () => {
    // 02:00 UTC del 12/09 es 22:00 del 11/09 en La Paz: todavía es "hoy" 11/09 allá.
    const ahora = new Date('2026-09-12T02:00:00.000Z')
    expect(finDeHoyEnLaPaz(ahora).toISOString()).toBe('2026-09-12T03:59:59.999Z')
  })

  it('funciona igual cruzando fin de mes', () => {
    const ahora = new Date('2026-09-30T23:30:00.000Z') // 19:30 del 30/09 en La Paz
    expect(finDeHoyEnLaPaz(ahora).toISOString()).toBe('2026-10-01T03:59:59.999Z')
  })
})

describe('formatearTiempoRestante', () => {
  it('da null cuando ya venció', () => {
    expect(formatearTiempoRestante(0)).toBeNull()
    expect(formatearTiempoRestante(-1)).toBeNull()
  })

  it('formatea días y horas', () => {
    expect(formatearTiempoRestante(2 * 86_400_000 + 3 * 3_600_000)).toBe('2d 3h')
  })

  it('formatea horas y minutos por debajo de un día', () => {
    expect(formatearTiempoRestante(4 * 3_600_000 + 15 * 60_000)).toBe('4h 15m')
  })

  it('formatea solo minutos por debajo de una hora', () => {
    expect(formatearTiempoRestante(9 * 60_000)).toBe('9m')
  })
})

describe('calcularBadgeCierre', () => {
  const ahoraMs = new Date('2026-09-11T12:00:00.000Z').getTime()

  it('dice "Sin fecha" para subasta sin finSubastaUtc', () => {
    expect(calcularBadgeCierre(null, 'usa', ahoraMs)).toEqual({
      urgente: false,
      texto: 'Sin fecha',
    })
  })

  it('dice "Stock" para China sin finSubastaUtc', () => {
    expect(calcularBadgeCierre(null, 'china', ahoraMs)).toEqual({ urgente: false, texto: 'Stock' })
  })

  it('dice "Stock" para oficina sin finSubastaUtc', () => {
    expect(calcularBadgeCierre(null, 'oficina', ahoraMs)).toEqual({
      urgente: false,
      texto: 'Stock',
    })
  })

  it('da el tiempo restante urgente cuando el cierre es futuro', () => {
    expect(calcularBadgeCierre('2026-09-11T21:12:00.000Z', 'usa', ahoraMs)).toEqual({
      urgente: true,
      texto: '9h 12m',
    })
  })

  it('da null cuando el cierre ya pasó, nunca un contador en cero', () => {
    expect(calcularBadgeCierre('2026-09-11T10:00:00.000Z', 'usa', ahoraMs)).toBeNull()
  })
})

describe('seleccionarCierreVigente', () => {
  const ahoraMs = new Date('2026-09-11T12:00:00.000Z').getTime()

  it('elige el primero que sigue en el futuro', () => {
    const cierres = [
      { finSubastaUtc: '2026-09-11T10:00:00.000Z' }, // vencido
      { finSubastaUtc: '2026-09-11T14:00:00.000Z' }, // vigente
      { finSubastaUtc: '2026-09-11T18:00:00.000Z' },
    ]
    expect(seleccionarCierreVigente(cierres, ahoraMs)).toEqual(cierres[1])
  })

  it('da null cuando todos vencieron', () => {
    const cierres = [
      { finSubastaUtc: '2026-09-11T08:00:00.000Z' },
      { finSubastaUtc: '2026-09-11T10:00:00.000Z' },
    ]
    expect(seleccionarCierreVigente(cierres, ahoraMs)).toBeNull()
  })

  it('da null con la lista vacía', () => {
    expect(seleccionarCierreVigente([], ahoraMs)).toBeNull()
  })
})

describe('horaCierreEnLaPaz', () => {
  // 18:00 del viernes 9 de octubre en La Paz.
  const ahoraMs = Date.parse('2026-10-09T22:00:00.000Z')
  const en = (iso: string) => horaCierreEnLaPaz(Date.parse(iso), ahoraMs)

  it('un cierre de hoy dice «Hoy» y la hora de La Paz, no la de UTC', () => {
    expect(en('2026-10-09T23:30:00.000Z')).toEqual({ hora: '19:30', dia: 'Hoy', cierraHoy: true })
  })

  it('las 23:00 de La Paz siguen siendo hoy aunque en UTC ya sea mañana', () => {
    expect(en('2026-10-10T03:00:00.000Z')).toEqual({ hora: '23:00', dia: 'Hoy', cierraHoy: true })
  })

  it('la medianoche de La Paz ya es «Mañana»', () => {
    expect(en('2026-10-10T04:00:00.000Z')).toEqual({
      hora: '00:00',
      dia: 'Mañana',
      cierraHoy: false,
    })
  })

  it('más allá de mañana dice el día corto y la fecha', () => {
    expect(en('2026-10-11T04:09:00.000Z')).toEqual({
      hora: '00:09',
      dia: 'dom 11 oct',
      cierraHoy: false,
    })
    expect(en('2026-11-03T13:05:00.000Z').dia).toBe('mar 3 nov')
  })

  it('coincide con la zona America/La_Paz del sistema', () => {
    const iso = '2026-10-12T17:45:00.000Z'
    const referencia = new Intl.DateTimeFormat('es-BO', {
      timeZone: 'America/La_Paz',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(new Date(iso))
    expect(en(iso).hora).toBe(referencia)
  })
})
