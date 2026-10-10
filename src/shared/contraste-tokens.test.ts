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

function extraerRgba(token: string): { rgb: Rgb; alfa: number } {
  const patron = new RegExp(
    `--${token}:\\s*rgba\\(\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*([0-9.]+)\\s*\\)`,
  )
  const match = TOKENS_CSS.match(patron)
  if (!match) throw new Error(`No se encontró --${token} como rgba(r, g, b, a)`)
  const [, r, g, b, alfa] = match
  return { rgb: [Number(r), Number(g), Number(b)], alfa: Number(alfa) }
}

/** Lo que pinta el navegador al poner `frente` con `alfa` encima de `fondo`:
 * un color opaco, con cada canal redondeado a 8 bits. */
function componer(frente: Rgb, fondo: Rgb, alfa: number): Rgb {
  const canal = (i: 0 | 1 | 2) => Math.round(frente[i] * alfa + fondo[i] * (1 - alfa))
  return [canal(0), canal(1), canal(2)]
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

  it('--sobre-tinta (papel al .86) cumple 4.5:1 compuesto sobre --color-tinta', () => {
    const tinta = extraerHex('color-tinta')
    const { rgb, alfa } = extraerRgba('sobre-tinta')
    expect(alfa).toBe(0.86)
    expect(contraste(componer(rgb, tinta, alfa), tinta)).toBeGreaterThanOrEqual(4.5)
  })

  it('el .62 que se permite sobre noche NO alcanza 4.5:1 sobre tinta (por eso el piso es .86)', () => {
    // No es un token: es el gris de los enlaces de la cabecera. Esta prueba
    // deja por escrito la regla de la ficha («Texto sobre tinta»): si algún
    // día el tinta cambia y el .62 llega a pasar, la regla se puede relajar
    // con conocimiento de causa y esta prueba avisa.
    const papel = extraerHex('color-papel')
    const tinta = extraerHex('color-tinta')
    const noche = extraerHex('color-noche')
    expect(contraste(componer(papel, noche, 0.62), noche)).toBeGreaterThanOrEqual(4.5)
    expect(contraste(componer(papel, tinta, 0.62), tinta)).toBeLessThan(4.5)
  })
})

// Los dos colores de condición de «Hoja de remate» (design/ficha-hoja-de-remate.md).
// El fondo del badge es el mismo color al 24–28 % encima de noche; el peor caso
// es el 28 %, el más claro, pero se miden los dos extremos del rango.
describe('colores de condición sobre noche', () => {
  const noche = extraerHex('color-noche')
  const ALFAS_BADGE = [0.24, 0.28] as const

  for (const token of ['ok-sobre-noche', 'aviso-sobre-noche'] as const) {
    it(`--${token} cumple 4.5:1 como texto sobre --color-noche`, () => {
      expect(contraste(extraerHex(token), noche)).toBeGreaterThanOrEqual(4.5)
    })

    for (const alfa of ALFAS_BADGE) {
      it(`--${token} cumple 4.5:1 sobre su propio color al ${(alfa * 100).toString()} % encima de noche`, () => {
        const color = extraerHex(token)
        const fondoBadge = componer(color, noche, alfa)
        expect(contraste(color, fondoBadge)).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
})

describe('retícula de «Hoja de remate»', () => {
  it('las dos líneas son papel translúcido, y la fina es más tenue que la gruesa', () => {
    const papel = extraerHex('color-papel')
    const gruesa = extraerRgba('reticula')
    const fina = extraerRgba('reticula-fina')
    expect(gruesa.rgb).toEqual(papel)
    expect(fina.rgb).toEqual(papel)
    expect(gruesa.alfa).toBe(0.075)
    expect(fina.alfa).toBe(0.035)
    expect(fina.alfa).toBeLessThan(gruesa.alfa)
  })
})
