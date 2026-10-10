import { act, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type CierreReloj, RelojFranja } from './reloj-franja'

const AHORA = Date.parse('2026-10-09T22:00:00.000Z')
const SEG = 1000

function cierre(nombre: string, enMs: number): CierreReloj {
  return {
    finMs: AHORA + enMs,
    lote: <p>Lote {nombre}</p>,
    precio: <p>Precio {nombre}</p>,
  }
}

function leerReloj(): string {
  return [...document.querySelectorAll('[data-digito]')].map((d) => d.textContent).join('')
}

function simularMovimientoReducido(reducido: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((consulta: string) => ({ matches: reducido && consulta.includes('reduce') })),
  )
}

function montar(cierres: CierreReloj[], ahoraMs = AHORA) {
  return render(
    <RelojFranja cierres={cierres} ahoraMs={ahoraMs} sinCierres={<p>Listo para entregar</p>} />,
  )
}

function avanzar(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(AHORA)
  simularMovimientoReducido(false)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('RelojFranja: la cuenta', () => {
  it('muestra horas, minutos y segundos hasta el cierre, con el lote y su precio', () => {
    montar([cierre('A', (3 * 3600 + 12 * 60 + 47) * SEG)])
    expect(leerReloj()).toBe('031247')
    expect(screen.getByText('Lote A')).toBeInTheDocument()
    expect(screen.getByText('Precio A')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveAccessibleName('Tiempo para el cierre del lote')
  })

  it('avanza cada segundo contra el instante absoluto de cierre', () => {
    montar([cierre('A', 90 * SEG)])
    expect(leerReloj()).toBe('000130')
    avanzar(SEG)
    expect(leerReloj()).toBe('000129')
    avanzar(29 * SEG)
    expect(leerReloj()).toBe('000100')
    avanzar(SEG)
    expect(leerReloj()).toBe('000059')
  })

  it('más de 99 horas: suma un dígito, no recorta', () => {
    montar([cierre('A', 100 * 3600 * SEG)])
    expect(leerReloj()).toBe('1000000')
  })

  it('el primer render usa el ahora del servidor, no el reloj del visitante', () => {
    // La página se sirvió hace dos minutos: el HTML dice lo que el servidor
    // calculó, y recién al montar se corrige con la hora real.
    const servidor = AHORA - 120 * SEG
    const props = { cierres: [cierre('A', 600 * SEG)], ahoraMs: servidor, sinCierres: null }
    const html = renderToString(<RelojFranja {...props} />)
    expect(
      html
        .match(/data-digito[^>]*>(\d)/gu)
        ?.map((m) => m.at(-1))
        .join(''),
    ).toBe('001200')

    montar(props.cierres, servidor)
    expect(leerReloj()).toBe('001000')
  })
})

describe('RelojFranja: al vencer un cierre', () => {
  it('pasa al siguiente de la lista, con su lote y su precio', () => {
    montar([cierre('A', 2 * SEG), cierre('B', 3600 * SEG)])
    expect(screen.getByText('Lote A')).toBeInTheDocument()
    avanzar(SEG)
    expect(leerReloj()).toBe('000001')
    avanzar(SEG)
    expect(screen.queryByText('Lote A')).not.toBeInTheDocument()
    expect(screen.getByText('Lote B')).toBeInTheDocument()
    expect(screen.getByText('Precio B')).toBeInTheDocument()
    expect(leerReloj()).toBe('005958')
  })

  it('sin más cierres se oculta el reloj y queda la versión sin subastas', () => {
    montar([cierre('A', 2 * SEG)])
    avanzar(2 * SEG)
    expect(screen.queryByRole('timer')).not.toBeInTheDocument()
    expect(screen.queryByText('Lote A')).not.toBeInTheDocument()
    expect(screen.getByText('Listo para entregar')).toBeInTheDocument()
  })

  it('nunca pinta un reloj en cero, tampoco a medio segundo del cierre', () => {
    montar([cierre('A', 1500)])
    const vistos = [leerReloj()]
    for (let i = 0; i < 4; i++) {
      avanzar(500)
      vistos.push(leerReloj())
    }
    expect(vistos).not.toContain('000000')
    expect(vistos.at(-1)).toBe('')
  })

  it('si la página llega con todos los cierres vencidos, arranca sin reloj al montar', () => {
    montar([cierre('A', 60 * SEG)], AHORA - 3600 * SEG)
    expect(screen.queryByRole('timer')).toBeInTheDocument()
    vi.setSystemTime(AHORA + 61 * SEG)
    avanzar(SEG)
    expect(screen.queryByRole('timer')).not.toBeInTheDocument()
    expect(screen.getByText('Listo para entregar')).toBeInTheDocument()
  })
})

describe('RelojFranja: el giro', () => {
  const girando = () =>
    [...document.querySelectorAll('[data-digito]')].map((d) =>
      d.classList.contains('remate-reloj-gira'),
    )

  it('al cargar no gira nada', () => {
    montar([cierre('A', 90 * SEG)])
    expect(girando()).toEqual([false, false, false, false, false, false])
  })

  it('gira solo el dígito que cambia', () => {
    montar([cierre('A', 90 * SEG)])
    avanzar(SEG) // 00:01:30 → 00:01:29: cambian las decenas y las unidades de segundo
    expect(girando()).toEqual([false, false, false, false, true, true])
  })

  it('con prefers-reduced-motion sigue actualizándose, pero sin girar', () => {
    simularMovimientoReducido(true)
    montar([cierre('A', 90 * SEG)])
    avanzar(SEG)
    expect(leerReloj()).toBe('000129')
    avanzar(30 * SEG)
    expect(leerReloj()).toBe('000059')
    expect(girando()).toEqual([false, false, false, false, false, false])
  })
})
