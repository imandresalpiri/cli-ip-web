import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// «Si no se gana la subasta, no pagás nada» se retiró de `etapas-proceso.ts`
// (docs/DECISIONES.md, 2026-09-10) porque es falsa: P-04 (docs/LEGALES-BRIEF.md
// §6.1) sigue `[bloqueante]` y sin contestar, y P-03 se respondió con «depende
// del vehículo». `design/marca.md` la seguía listando como ejemplo de voz
// correcta y la reintrodujo tres veces en la práctica — mismo patrón que
// `picsum.photos` en next.config.test.ts. Sin este candado, la próxima sesión
// que busque un ejemplo de voz la vuelve a escribir.
const SRC = join(process.cwd(), 'src')
const ESTE_ARCHIVO = import.meta.filename

const FRASES_PROHIBIDAS = [
  'no pagás nada',
  'sin riesgo',
  '100 % seguro',
  '100% seguro',
  'gratis si no se gana',
]

function archivosDeTexto(dir: string): string[] {
  return (readdirSync(dir, { recursive: true }) as string[])
    .filter((ruta) => /\.(tsx?|css|mdx?)$/.test(ruta))
    .map((ruta) => join(dir, ruta))
    .filter((ruta) => ruta !== ESTE_ARCHIVO)
}

describe('frases retiradas del copy (docs/LEGALES-BRIEF.md P-04)', () => {
  it.each(FRASES_PROHIBIDAS)('"%s" no aparece en ningún archivo de src/', (frase) => {
    const archivos = archivosDeTexto(SRC)
    const archivoConFrase = archivos.find((archivo) =>
      readFileSync(archivo, 'utf-8').toLowerCase().includes(frase.toLowerCase()),
    )

    expect(
      archivoConFrase,
      `"${frase}" reapareció en ${String(archivoConFrase)}. La frase se retiró porque P-04 sigue ` +
        'bloqueante y sin contestar (docs/LEGALES-BRIEF.md §6.1) — ver design/marca.md.',
    ).toBeUndefined()
  })
})
