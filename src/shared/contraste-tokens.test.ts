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

/** `--control: var(--color-tinta)`: sigue la referencia en vez de asumir a cuál color apunta hoy. */
function extraerReferenciaDirecta(token: string): string {
  const patron = new RegExp(`--${token}:\\s*var\\(--([a-z0-9-]+)\\)`)
  const match = TOKENS_CSS.match(patron)
  if (!match?.[1]) throw new Error(`--${token} no es un var(--otro-token) directo`)
  return match[1]
}

function extraerAlfaDeMezcla(token: string, colorBase: string): number {
  const patron = new RegExp(
    `--${token}:\\s*color-mix\\(in oklab, var\\(--${colorBase}\\) (\\d+)%, transparent\\)`,
  )
  const match = TOKENS_CSS.match(patron)
  if (!match?.[1]) throw new Error(`No se encontró --${token} como color-mix de --${colorBase}`)
  return Number(match[1]) / 100
}

/**
 * `color-mix(in oklab, X %, transparent)` no reescala el color: solo le pone
 * alfa (confirmado leyendo el valor que resuelve Chromium en la auditoría —
 * el mismo L/a/b que el color de origen). Componer ese color translúcido
 * sobre el fondo es un alpha-blend estándar en sRGB, el mismo que pinta un
 * navegador. Esto es una aproximación en JS puro, sin motor de render: puede
 * diferir en centésimas del valor medido con Chromium en
 * docs/ACCESIBILIDAD.md por redondeo de 8 bits — no lo bastante como para
 * cruzar ningún umbral que este archivo verifique.
 */
function componerSobreFondo([cr, cg, cb]: Rgb, alfa: number, [fr, fg, fb]: Rgb): Rgb {
  return [
    Math.round(cr * alfa + fr * (1 - alfa)),
    Math.round(cg * alfa + fg * (1 - alfa)),
    Math.round(cb * alfa + fb * (1 - alfa)),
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
    const carbon = extraerHex('color-carbon')
    const alfa = extraerAlfaDeMezcla('tenue', 'color-carbon')
    const compuesto = componerSobreFondo(carbon, alfa, papel)
    expect(contraste(compuesto, papel)).toBeGreaterThanOrEqual(4.5)
  })

  it('--control cumple 3:1 contra --color-papel (1.4.11 Non-text Contrast)', () => {
    const papel = extraerHex('color-papel')
    const colorDeControl = extraerHex(extraerReferenciaDirecta('control'))
    expect(contraste(colorDeControl, papel)).toBeGreaterThanOrEqual(3)
  })
})
