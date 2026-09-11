import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// No hay un `contraste.ts`: esto no es una utilidad que use el sitio, es un
// test que vuelve a calcular el contraste real desde `design/tokens.css` en
// cada corrida, para que un número documentado no vuelva a desincronizarse
// del código sin que el build se entere — ya pasó tres veces en este
// proyecto (docs/ACCESIBILIDAD.md, docs/DECISIONES.md 2026-09-10).
const TOKENS_CSS = readFileSync(join(process.cwd(), 'design/tokens.css'), 'utf-8')

type Rgb = [number, number, number]

function extraerHex(token: string): Rgb {
  const patron = new RegExp(`--${token}:\\s*#([0-9a-fA-F]{6})`)
  const match = TOKENS_CSS.match(patron)
  if (!match?.[1]) throw new Error(`No se encontró --${token} como color hexadecimal`)
  const hex = match[1]
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ]
}

function luminanciaRelativa([r, g, b]: Rgb): number {
  const linealizar = (canal: number) => {
    const n = canal / 255
    return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * linealizar(r) + 0.7152 * linealizar(g) + 0.0722 * linealizar(b)
}

function contraste(a: Rgb, b: Rgb): number {
  const la = luminanciaRelativa(a)
  const lb = luminanciaRelativa(b)
  const [alta, baja]: [number, number] = la > lb ? [la, lb] : [lb, la]
  return (alta + 0.05) / (baja + 0.05)
}

describe('contraste real de los tokens derivados', () => {
  it('sanidad: negro sobre blanco da 21:1 (fórmula de referencia de WCAG)', () => {
    expect(contraste([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5)
  })

  it('--tenue cumple 4.5:1 contra --color-papel (1.4.3 Contrast Minimum)', () => {
    const papel = extraerHex('color-papel')
    const tenue = extraerHex('tenue')
    expect(contraste(tenue, papel)).toBeGreaterThanOrEqual(4.5)
  })

  it('--cota cumple 3:1 contra --color-papel (1.4.11 Non-text Contrast)', () => {
    const papel = extraerHex('color-papel')
    const cota = extraerHex('cota')
    expect(contraste(cota, papel)).toBeGreaterThanOrEqual(3)
  })

  it('--color-papel cumple 4.5:1 contra --color-noche (chrome oscuro)', () => {
    const papel = extraerHex('color-papel')
    const noche = extraerHex('color-noche')
    expect(contraste(papel, noche)).toBeGreaterThanOrEqual(4.5)
  })

  it('--color-papel cumple 4.5:1 contra --color-tinta (bandas y botones sólidos)', () => {
    const papel = extraerHex('color-papel')
    const tinta = extraerHex('color-tinta')
    expect(contraste(papel, tinta)).toBeGreaterThanOrEqual(4.5)
  })

  it('--color-rojo-claro cumple 4.5:1 contra --color-noche-media (único rojizo como texto sobre fondo oscuro)', () => {
    const rojoClaro = extraerHex('color-rojo-claro')
    const nocheMedia = extraerHex('color-noche-media')
    expect(contraste(rojoClaro, nocheMedia)).toBeGreaterThanOrEqual(4.5)
  })
})
