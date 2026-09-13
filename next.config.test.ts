import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// `picsum.photos` volvió a `images.remotePatterns` dos veces después de
// revertirse a mano, siempre sin el gate de entorno — de ahí que oscilara.
// Este test ya no exige que el host desaparezca del archivo: exige que, si
// está, viva únicamente dentro de `if (process.env.NODE_ENV === 'development')`,
// que es lo único que lo mantiene fuera del build de producción. Fuera de ese
// bloque (o en una versión sin el `if`) sigue siendo el mismo proxy abierto de
// siempre, y ahí sí falla.
const NEXT_CONFIG = readFileSync(join(process.cwd(), 'next.config.ts'), 'utf-8')

const LINEAS_ACTIVAS = NEXT_CONFIG.split('\n').filter((linea) => !linea.trim().startsWith('//'))

const BLOQUE_DESARROLLO = NEXT_CONFIG.match(
  /if\s*\(\s*process\.env\.NODE_ENV\s*===\s*'development'\s*\)\s*\{([\s\S]*?)\n\}/,
)

describe('images.remotePatterns de next.config.ts', () => {
  it('picsum.photos, si aparece, vive únicamente dentro del bloque de desarrollo', () => {
    const fueraDelBloque = BLOQUE_DESARROLLO
      ? NEXT_CONFIG.replace(BLOQUE_DESARROLLO[0], '')
      : NEXT_CONFIG
    const lineaFueraDelBloque = fueraDelBloque
      .split('\n')
      .filter((linea) => !linea.trim().startsWith('//'))
      .find((linea) => linea.includes('picsum.photos'))

    expect(
      lineaFueraDelBloque,
      "picsum.photos apareció fuera de `if (process.env.NODE_ENV === 'development')`. " +
        'El seed local lo usa para avatares de asesores, pero en producción las fotos ' +
        'salen del bucket de Supabase — sin ese gate, un host acá vuelve al optimizador ' +
        'de next/image un proxy abierto hacia ese dominio.',
    ).toBeUndefined()

    if (LINEAS_ACTIVAS.some((linea) => linea.includes('picsum.photos'))) {
      expect(
        BLOQUE_DESARROLLO?.[1]?.includes('picsum.photos') ?? false,
        'picsum.photos está commiteado pero no dentro del bloque de desarrollo esperado.',
      ).toBe(true)
    }
  })

  it('sigue permitiendo el bucket de Supabase (control: el test no pasa con el archivo vacío)', () => {
    const lineaConSupabase = LINEAS_ACTIVAS.find((linea) => linea.includes('**.supabase.co'))
    expect(lineaConSupabase).toBeDefined()
  })
})
