import { describe, expect, it } from 'vitest'
import { type Reloj, conPisoDeTiempo } from './piso-de-tiempo'

/** Reloj falso: avanza solo cuando alguien pide esperar, y anota cuánto. */
function relojFalso(avanceDeLaTarea = 0) {
  const esperas: number[] = []
  let t = 1_000
  const reloj: Reloj = {
    ahora: () => t,
    esperar: (ms) => {
      esperas.push(ms)
      t += ms
      return Promise.resolve()
    },
  }
  return {
    reloj,
    esperas,
    correr: () => {
      t += avanceDeLaTarea
      return Promise.resolve('listo')
    },
  }
}

describe('conPisoDeTiempo', () => {
  it('espera lo que le falta al piso cuando la tarea fue rápida', async () => {
    const { reloj, esperas, correr } = relojFalso(30)
    await expect(conPisoDeTiempo(700, correr, reloj)).resolves.toBe('listo')
    expect(esperas).toEqual([670])
  })

  it('no espera nada cuando la tarea ya tardó más que el piso', async () => {
    const { reloj, esperas, correr } = relojFalso(900)
    await conPisoDeTiempo(700, correr, reloj)
    expect(esperas).toEqual([])
  })

  it('dos tareas de duración distinta terminan en el mismo instante', async () => {
    const rapida = relojFalso(1)
    const lenta = relojFalso(300)
    await conPisoDeTiempo(700, rapida.correr, rapida.reloj)
    await conPisoDeTiempo(700, lenta.correr, lenta.reloj)
    expect(rapida.reloj.ahora()).toBe(lenta.reloj.ahora())
  })

  it('también paga el piso cuando la tarea lanza', async () => {
    const { reloj, esperas } = relojFalso()
    await expect(
      conPisoDeTiempo(700, () => Promise.reject(new Error('se cayó la base')), reloj),
    ).rejects.toThrow('se cayó la base')
    expect(esperas).toEqual([700])
  })
})
