import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// La clave de servicio y el secreto de la sesión del cliente sólo se nombran en el portal (CLAUDE.md › «Nunca»). Antes lo miraba el
// hook Stop viejo; aquí lo corren `pnpm test`, el CI y el hook Stop de hoy.
const RAIZ = resolve(import.meta.dirname, '../..')
const SECRETOS =
  /SERVICE_ROLE|service_role|SERVICE_KEY|CLIENT_SESSION_SECRET|sb_secret/

describe('la clave de servicio no sale del portal', () => {
  it('ningún archivo de src/ fuera de src/infra/supabase/portal/ la nombra', () => {
    const archivos = execFileSync(
      'git',
      ['ls-files', '--cached', '--others', '--exclude-standard', '-z', 'src'],
      { cwd: RAIZ, encoding: 'utf8' },
    )
      .split('\0')
      .filter((f) => /\.tsx?$/.test(f))
      .filter((f) => !f.startsWith('src/infra/supabase/portal/'))
    expect(archivos.length).toBeGreaterThan(0)
    expect(
      archivos.filter((f) =>
        SECRETOS.test(readFileSync(join(RAIZ, f), 'utf8')),
      ),
    ).toEqual([])
  })
})
