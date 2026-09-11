import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// `picsum.photos` volvió a `images.remotePatterns` dos veces después de
// revertirse a mano, y `bloquear-peligrosos.sh` (PreToolUse sobre Bash) no
// cubre una edición de archivo. Este test es la defensa que no depende de un
// hook local: falla en `pnpm test` si alguien reintroduce el host en una
// línea activa. Una línea comentada (la que documenta por qué no va ahí)
// sigue siendo válida.
const NEXT_CONFIG = readFileSync(join(process.cwd(), 'next.config.ts'), 'utf-8')

const LINEAS_ACTIVAS = NEXT_CONFIG.split('\n').filter((linea) => !linea.trim().startsWith('//'))

describe('images.remotePatterns de next.config.ts', () => {
  it('nunca tiene picsum.photos en una línea activa', () => {
    const lineaConPicsum = LINEAS_ACTIVAS.find((linea) => linea.includes('picsum.photos'))

    expect(
      lineaConPicsum,
      'picsum.photos volvió a images.remotePatterns. El seed local lo usa para ' +
        'avatares de asesores, pero en producción las fotos salen del bucket de ' +
        'Supabase — un host acá vuelve al optimizador de next/image un proxy ' +
        'abierto hacia ese dominio. Si hace falta para mirar algo en local, ' +
        'agregalo temporalmente y revertilo antes de cerrar la tarea; no lo dejes ' +
        'commiteado, ni siquiera descomentado.',
    ).toBeUndefined()
  })

  it('sigue permitiendo el bucket de Supabase (control: el test no pasa con el archivo vacío)', () => {
    const lineaConSupabase = LINEAS_ACTIVAS.find((linea) => linea.includes('**.supabase.co'))
    expect(lineaConSupabase).toBeDefined()
  })
})
