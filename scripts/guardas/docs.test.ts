import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  revisarDoc,
  revisarTope,
  SIN_REVISAR,
  TOPE_POR_DEFECTO_KB,
  TOPES_KB,
} from './docs'

const RAIZ = resolve(import.meta.dirname, '../..')
const reglas = (ruta: string, texto: string) => revisarDoc({ ruta, texto })
const DEC = 'docs/DECISIONES.md'
const EST = 'docs/ESTADO.md'
const PEN = 'docs/PENDIENTES.md'
const LEC = 'docs/LECCIONES.md'

describe('los docs reales cumplen su forma y sus topes', () => {
  const archivos = [
    ...(existsSync(join(RAIZ, 'CLAUDE.md')) ? ['CLAUDE.md'] : []),
    ...(existsSync(join(RAIZ, 'docs'))
      ? readdirSync(join(RAIZ, 'docs'))
          .filter((f) => f.endsWith('.md') && !SIN_REVISAR.includes(f))
          .map((f) => `docs/${f}`)
      : []),
  ]
  // Un doc que no existe no falla: el kit trae esta guarda a repos que no los tienen todos.
  it.each(archivos)('%s', (ruta) => {
    expect(reglas(ruta, readFileSync(join(RAIZ, ruta), 'utf8'))).toEqual([])
  })
})

describe('topes en KB', () => {
  // Los números viven en `docs.ts`; `docs/FLUJO.md` los cita y esto avisa si dejan de coincidir.
  it('docs/FLUJO.md cita los mismos topes', () => {
    const flujo = readFileSync(join(RAIZ, 'docs/FLUJO.md'), 'utf8').replace(
      /\s+/g,
      ' ',
    )
    for (const [nombre, kb] of Object.entries(TOPES_KB)) {
      if (kb !== null) expect(flujo).toContain(`\`${nombre}\` ${kb}`)
    }
    expect(flujo).toContain(`cualquier otro ${TOPE_POR_DEFECTO_KB}`)
  })

  it('cae por pasarse del tope de su doc, con el archivo y la regla', () => {
    const [mensaje] = revisarTope('docs/ESTADO.md', 15 * 1024 + 1)
    expect(mensaje).toContain('docs/ESTADO.md:1')
    expect(mensaje).toContain('15.0 KB')
    expect(mensaje).toContain('docs/FLUJO.md › «Docs: qué se toca»')
    expect(revisarTope('CLAUDE.md', 8 * 1024 + 1)).toHaveLength(1)
  })

  it('exactamente en el tope pasa; un doc sin tope propio usa el de 20', () => {
    expect(revisarTope('docs/ESTADO.md', 15 * 1024)).toEqual([])
    expect(revisarTope('docs/OTRO.md', 20 * 1024)).toEqual([])
    expect(revisarTope('docs/OTRO.md', 20 * 1024 + 1)).toHaveLength(1)
  })

  it('LEGALES-BRIEF.md está exento', () => {
    expect(revisarTope('docs/LEGALES-BRIEF.md', 500 * 1024)).toEqual([])
  })
})

describe('DECISIONES.md', () => {
  it('pasa con secciones por tema y viñetas con una o varias fechas', () => {
    const texto =
      '# T\n\n## Precio\n\n- **2026-09-01 · A.** x\n- **2026-09-01, 2026-12-20 · B.** y\n  sigue la viñeta\n'
    expect(reglas(DEC, texto)).toEqual([])
  })

  it('cae con un `## ` con fecha, y dice la línea', () => {
    const texto = '# T\n\n## 2026-12-21 — Algo\n\n**Contexto.** x\n'
    const [mensaje, ...resto] = reglas(DEC, texto)
    expect(resto).toEqual([])
    expect(mensaje).toContain('docs/DECISIONES.md:3')
    expect(mensaje).toContain('docs/FLUJO.md › «Docs: qué se toca»')
  })

  it('cae con una viñeta sin fecha o con la fecha mal puesta', () => {
    expect(reglas(DEC, '## Tema\n\n- **Sin fecha · A.** x\n')).toHaveLength(1)
    expect(reglas(DEC, '## Tema\n\n- 2026-09-01 · A. x\n')).toHaveLength(1)
    expect(reglas(DEC, '## Tema\n\n- **2026-09-01 A.** x\n')).toHaveLength(1)
    expect(
      reglas(DEC, '## Tema\n\n- **2026-09-01,2026-12-20 · A.** x\n'),
    ).toHaveLength(1)
  })

  it('no mira lo que está dentro de un bloque de código', () => {
    expect(
      reglas(DEC, '## Tema\n\n```md\n## 2026-12-21 — x\n- sin fecha\n```\n'),
    ).toEqual([])
  })
})

describe('ESTADO.md y PENDIENTES.md: sin titulares con fecha', () => {
  it('cae con una línea en negrita con fecha entre paréntesis', () => {
    for (const ruta of [EST, PEN]) {
      const texto =
        '# T\n\nintro\n\n## Uno\n\n- **Catálogo sin subastas cerradas (2026-12-21).** hecho\n'
      const [mensaje] = reglas(ruta, texto)
      expect(mensaje).toContain(`${ruta}:7`)
    }
  })

  it('cae también con el titular suelto y la fecha fuera de la negrita', () => {
    expect(reglas(EST, '# T\n\n**Novedad** (2026-12-21)\n')).toHaveLength(1)
  })

  it('pasa con negrita sin fecha, o con una fecha sin negrita', () => {
    expect(
      reglas(
        EST,
        '# T\n\n**Algo** que rige.\n\n- Corre desde (2026-12-21) y punto.\n',
      ),
    ).toEqual([])
  })

  it('no se aplica a los demás docs', () => {
    expect(reglas('docs/FLUJO.md', '**Algo (2026-12-21)**\n')).toEqual([])
  })
})

describe('PENDIENTES.md: nada antes del primer `## `', () => {
  it('cae con una viñeta entre la introducción y el primer `## `', () => {
    const texto =
      '# Pendientes\n\nIntro.\n\n- Un pendiente suelto\n\n## Fase\n\n- Otro\n'
    const [mensaje, ...resto] = reglas(PEN, texto)
    expect(resto).toEqual([])
    expect(mensaje).toContain('docs/PENDIENTES.md:5')
  })

  it('pasa con viñetas bajo sus secciones', () => {
    expect(
      reglas(PEN, '# Pendientes\n\nIntro.\n\n## Fase\n\n- Otro\n- Uno\n'),
    ).toEqual([])
  })
})

describe('LECCIONES.md: una viñeta por línea lógica, sin repetidas', () => {
  it('pasa con viñetas que siguen en la línea de abajo con sangría', () => {
    const texto =
      '# L\n\nIntro.\n\n- Una trampa que sigue\n  en la otra línea. (kit)\n- Otra\n'
    expect(reglas(LEC, texto)).toEqual([])
  })

  it('cae con una línea suelta entre viñetas', () => {
    const [mensaje] = reglas(LEC, '# L\n\n- Una\nsuelta\n- Otra\n')
    expect(mensaje).toContain('docs/LECCIONES.md:4')
  })

  it('cae con una viñeta repetida, aunque cambie el salto de línea', () => {
    const texto =
      '# L\n\n- La misma trampa de siempre\n- Otra\n- La misma trampa\n  de siempre\n'
    const [mensaje, ...resto] = reglas(LEC, texto)
    expect(resto).toEqual([])
    expect(mensaje).toContain('docs/LECCIONES.md:5')
    expect(mensaje).toContain('línea 3')
  })
})

describe('tablas, en cualquier doc', () => {
  const TABLA = '| A | B |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |\n'

  it('pasa con una tabla completa, con o sin alineación', () => {
    expect(reglas('docs/FLUJO.md', `# T\n\n${TABLA}`)).toEqual([])
    expect(
      reglas('docs/FLUJO.md', '| A | B |\n|:--|--:|\n| 1 | 2 |\n'),
    ).toEqual([])
  })

  it('cae con una fila suelta después de una lista', () => {
    const [mensaje, ...resto] = reglas(
      'docs/SUPERFICIE-PUBLICA.md',
      '# T\n\n- viñeta\n\n| `web.x` | algo | sí |\n',
    )
    expect(resto).toEqual([])
    expect(mensaje).toContain('docs/SUPERFICIE-PUBLICA.md:5')
    expect(mensaje).toContain('docs/FLUJO.md › «Docs: qué se toca»')
  })

  it('cae con una fila separada de su tabla por una línea en blanco', () => {
    const [mensaje] = reglas('docs/FLUJO.md', `${TABLA}\n| 5 | 6 |\n`)
    expect(mensaje).toContain('docs/FLUJO.md:6')
  })

  it('un bloque de código con `|` adentro no cuenta como tabla', () => {
    expect(reglas('docs/FLUJO.md', '# T\n\n```\n| suelta |\n```\n')).toEqual([])
  })
})
