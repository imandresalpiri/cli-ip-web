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

// El hero de «Hoja de remate» (`secciones/home/hero.tsx`). El peor fondo no es
// la tinta lisa: es el píxel donde se cruzan una línea de 96 px y una de 24 px
// de la retícula, que lo aclara. El titular (48 px o más) cae encima de la
// retícula y necesita 3:1; el texto chico va sobre `remate-bloque` (tinta
// sólida) y se mide contra tinta, con la retícula solo como referencia.
describe('hero sobre tinta con retícula', () => {
  const tinta = extraerHex('color-tinta')
  const papel = extraerHex('color-papel')
  const gruesa = extraerRgba('reticula')
  const fina = extraerRgba('reticula-fina')
  const cruce = componer(gruesa.rgb, componer(fina.rgb, tinta, fina.alfa), gruesa.alfa)

  it('titular en papel: 4.5:1 incluso sobre el cruce de la retícula', () => {
    expect(contraste(papel, cruce)).toBeGreaterThanOrEqual(4.5)
  })

  it('acento del titular en --color-rojo-claro: 3:1 (texto de 24 px o más) sobre tinta y sobre el cruce', () => {
    const rojoClaro = extraerHex('color-rojo-claro')
    expect(contraste(rojoClaro, tinta)).toBeGreaterThanOrEqual(3)
    expect(contraste(rojoClaro, cruce)).toBeGreaterThanOrEqual(3)
    // Y no alcanza 4.5:1: por eso no se usa en texto chico sobre tinta.
    expect(contraste(rojoClaro, tinta)).toBeLessThan(4.5)
  })

  it('--sobre-tinta todavía pasaría 4.5:1 sobre el cruce (el bloque sólido es la regla, no el parche)', () => {
    const { rgb, alfa } = extraerRgba('sobre-tinta')
    expect(contraste(componer(rgb, cruce, alfa), cruce)).toBeGreaterThanOrEqual(4.5)
  })

  it('botón rojo: papel sobre --color-rojo y sobre su hover --color-rojo-oscuro', () => {
    expect(contraste(papel, extraerHex('color-rojo'))).toBeGreaterThanOrEqual(4.5)
    expect(contraste(papel, extraerHex('color-rojo-oscuro'))).toBeGreaterThanOrEqual(4.5)
  })

  it('borde del botón fantasma (papel al .7) cumple 3:1 sobre tinta (1.4.11)', () => {
    expect(contraste(componer(papel, tinta, 0.7), tinta)).toBeGreaterThanOrEqual(3)
  })
})

// La franja del reloj (`secciones/home/franja-reloj.tsx`), sobre
// --color-noche-media. Las dos mitades de la celda del reloj no son tokens:
// salen del degradado de `.remate-reloj-celda` en este mismo archivo CSS.
describe('franja del reloj sobre noche media', () => {
  const nocheMedia = extraerHex('color-noche-media')
  const papel = extraerHex('color-papel')

  function hexSuelto(hex: string): Rgb {
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ]
  }

  it('antetítulo en papel al .62 y detalle en --sobre-tinta: 4.5:1', () => {
    const { rgb, alfa } = extraerRgba('sobre-tinta')
    expect(contraste(componer(papel, nocheMedia, 0.62), nocheMedia)).toBeGreaterThanOrEqual(4.5)
    expect(contraste(componer(rgb, nocheMedia, alfa), nocheMedia)).toBeGreaterThanOrEqual(4.5)
  })

  it('«Listo para entregar» en --ok-sobre-noche: 4.5:1', () => {
    expect(contraste(extraerHex('ok-sobre-noche'), nocheMedia)).toBeGreaterThanOrEqual(4.5)
  })

  it('dígitos del reloj: papel sobre las dos mitades de la celda', () => {
    const celda = TOKENS_CSS.match(
      /\.remate-reloj-celda \{[^}]*linear-gradient\(#([0-9a-f]{6}) [^,]*, #([0-9a-f]{6}) /u,
    )
    if (!celda?.[1] || !celda[2]) throw new Error('No se encontró el degradado de la celda')
    expect(celda.slice(1, 3)).toEqual(['0f2b44', '0a2136'])
    for (const mitad of [celda[1], celda[2]]) {
      expect(contraste(papel, hexSuelto(mitad))).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('separadores del reloj en --color-rojo-claro: 3:1 sobre noche media (grandes)', () => {
    expect(contraste(extraerHex('color-rojo-claro'), nocheMedia)).toBeGreaterThanOrEqual(3)
  })
})

// El tablero «Subastas abiertas» (`secciones/home/tablero-subastas.tsx`), sobre
// --color-noche. Cada texto se mide contra los cuatro fondos que puede tener
// debajo: la fila normal, la primera (rojizo al 6 %), y las dos con hover
// (papel al 3 % encima). El fondo de cada marca es su propio color al
// porcentaje que declara `globals.css`.
describe('tablero «Subastas abiertas» sobre noche', () => {
  const GLOBALS_CSS = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf-8')
  const noche = extraerHex('color-noche')
  const papel = extraerHex('color-papel')
  const rojoClaro = extraerHex('color-rojo-claro')

  const primera = componer(rojoClaro, noche, 0.06)
  const FONDOS: [string, Rgb][] = [
    ['fila', noche],
    ['fila con hover', componer(papel, noche, 0.03)],
    ['primera fila', primera],
    ['primera fila con hover', componer(papel, primera, 0.03)],
  ]

  function alfaDeMarca(estado: string, token: string): number {
    const patron = new RegExp(
      `\\.tablero-marca\\[data-estado='${estado}'\\] \\{[^}]*color-mix\\(in srgb, var\\(--${token}\\) (\\d+)%`,
      'u',
    )
    const match = GLOBALS_CSS.match(patron)
    if (!match?.[1]) throw new Error(`No se encontró el fondo de la marca «${estado}»`)
    return Number(match[1]) / 100
  }

  it('los fondos de fila son los que pinta el CSS: rojizo al 6 % y hover al 3 %', () => {
    expect(GLOBALS_CSS).toContain('rgb(255 154 159 / 0.06)')
    expect(GLOBALS_CSS).toContain('rgb(251 252 253 / 0.03)')
    expect(rojoClaro).toEqual([255, 154, 159])
  })

  for (const [nombre, fondo] of FONDOS) {
    it(`${nombre}: papel, --sobre-tinta, papel al .62 y la hora rojiza cumplen 4.5:1`, () => {
      const sobreTinta = extraerRgba('sobre-tinta')
      expect(contraste(papel, fondo)).toBeGreaterThanOrEqual(4.5)
      expect(
        contraste(componer(sobreTinta.rgb, fondo, sobreTinta.alfa), fondo),
      ).toBeGreaterThanOrEqual(4.5)
      expect(contraste(componer(papel, fondo, 0.62), fondo)).toBeGreaterThanOrEqual(4.5)
      expect(contraste(rojoClaro, fondo)).toBeGreaterThanOrEqual(4.5)
    })

    for (const [estado, token, rotulo] of [
      ['si', 'ok-sobre-noche', 'SÍ (✓)'],
      ['no', 'color-rojo-claro', 'NO (✕)'],
      ['titulo', 'aviso-sobre-noche', 'código de título'],
    ] as const) {
      it(`${nombre}: la marca ${rotulo} cumple 4.5:1 sobre su propio fondo`, () => {
        const color = extraerHex(token)
        const alfa = alfaDeMarca(estado, token)
        expect(alfa).toBeGreaterThanOrEqual(0.24)
        expect(alfa).toBeLessThanOrEqual(0.28)
        expect(contraste(color, componer(color, fondo, alfa))).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
})

// La hoja de condición (`secciones/home/hoja-condicion.tsx`): un documento de
// papel sobre tinta. Las marcas de las celdas usan los mismos fondos que los
// badges de condición de siempre; el sello va sobre el papel de la hoja.
describe('hoja de condición sobre papel', () => {
  const papel = extraerHex('color-papel')
  const hex = (valor: string): Rgb => [
    parseInt(valor.slice(1, 3), 16),
    parseInt(valor.slice(3, 5), 16),
    parseInt(valor.slice(5, 7), 16),
  ]

  it.each([
    ['sello rojo', 'color-rojo-oscuro'],
    ['sello verde', 'color-ok'],
    ['texto y título de la hoja', 'color-carbon'],
    ['enlace a la ficha', 'color-tinta'],
    ['rótulos, datos secundarios y «Sin dato»', 'tenue'],
  ] as const)('%s: --%s cumple 4.5:1 sobre el papel de la hoja', (_nombre, token) => {
    expect(contraste(extraerHex(token), papel)).toBeGreaterThanOrEqual(4.5)
  })

  it.each([
    ['✓ de condición', 'color-ok', '#E7F3ED'],
    ['✕ de condición', 'color-rojo-oscuro', '#FBEAEC'],
    ['código de título', 'color-aviso', '#FDF7EE'],
  ] as const)('marca %s: --%s cumple 4.5:1 sobre su fondo %s', (_nombre, token, fondo) => {
    expect(contraste(extraerHex(token), hex(fondo))).toBeGreaterThanOrEqual(4.5)
  })

  it('el borde del sello (--color-rojo y --color-ok) cumple 3:1 sobre papel (1.4.11)', () => {
    expect(contraste(extraerHex('color-rojo'), papel)).toBeGreaterThanOrEqual(3)
    expect(contraste(extraerHex('color-ok'), papel)).toBeGreaterThanOrEqual(3)
  })
})
