import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { BLOQUEA } from './bloquear-peligrosos.casos'
import {
  DOCKER_EN_UN_CARRIL,
  EN_UN_CARRIL,
} from './bloquear-peligrosos-carril.casos'
import { CON_DEPENDENCIAS, PASA } from './bloquear-peligrosos-pasa.casos'

// `bloquear-peligrosos.sh` es el hook PreToolUse de Bash: lo irreversible, lo remoto (producción es del CRM), la base local del CRM,
// las dependencias y saltarse el candado de la base se rechazan siempre; una etiqueta nueva sí se empuja.
// Se prueba con el hook de verdad: una tabla de comandos → bloquea (exit 2 y el motivo por stderr) / pasa (exit 0), con repos de
// git temporales para la rama del push y para el carril.
const HOOK = resolve('.claude/hooks/bloquear-peligrosos.sh')

let raiz = ''
let enMain = ''
let enOtra = ''
let enCarril = ''

function git(cwd: string, ...args: string[]) {
  execFileSync(
    'git',
    ['-c', 'user.name=t', '-c', 'user.email=t@ejemplo.test', ...args],
    { cwd },
  )
}

function repo(nombre: string, rama: string): string {
  const dir = join(raiz, nombre)
  mkdirSync(dir)
  git(dir, 'init', '-q', '-b', 'main')
  writeFileSync(join(dir, 'README.md'), 'x\n')
  git(dir, 'add', '.')
  git(dir, 'commit', '-q', '-m', 'inicio')
  if (rama !== 'main') {
    git(dir, 'checkout', '-q', '-b', rama)
  }
  return dir
}

// `permite`: el ORQ_PERMITE del entorno del hook, el que el orquestador le da al proceso `claude` de una tarea.
function correr(
  command: string,
  opciones: { cwd?: string; permite?: string } = {},
) {
  const r = spawnSync('bash', [HOOK], {
    input: JSON.stringify({
      tool_name: 'Bash',
      tool_input: { command },
      cwd: opciones.cwd ?? enMain,
    }),
    encoding: 'utf8',
    env: {
      NODE_ENV: 'test',
      PATH: process.env['PATH'] ?? '',
      ...(opciones.permite === undefined
        ? {}
        : { ORQ_PERMITE: opciones.permite }),
    },
  })
  return { estado: r.status, motivo: r.stderr }
}

const enLosRepos = (comando: string) =>
  comando.replace('ENOTRA', enOtra).replace('ENMAIN', enMain)

beforeAll(() => {
  raiz = mkdtempSync(join(tmpdir(), 'bloquear-peligrosos-'))
  enMain = repo('en-main', 'main')
  enOtra = repo('en-otra', 'otra')
  // Un carril: un worktree de en-main con su `.env.carril` (scripts/worktree/preparar.sh).
  enCarril = join(raiz, 'en-carril')
  git(enMain, 'worktree', 'add', '-q', '-b', 'carril-a', enCarril)
  writeFileSync(
    join(enCarril, '.env.carril'),
    'CARRIL=a\nSUPABASE_PROJECT_ID=cli-ip-web-a\nSUPABASE_DB_PORT=56422\n',
  )
})

afterAll(() => {
  rmSync(raiz, { recursive: true, force: true })
})

describe('bloquear-peligrosos.sh', () => {
  it.each(BLOQUEA)('bloquea: %s', (comando: string) => {
    const { estado, motivo } = correr(enLosRepos(comando))
    expect({ estado, motivo: motivo.trim().length > 0 }).toEqual({
      estado: 2,
      motivo: true,
    })
  })

  it.each(PASA)('deja pasar: %s', (comando: string) => {
    const r = correr(enLosRepos(comando))
    expect(r.estado, r.motivo).toBe(0)
  })

  it('sin comando (otra herramienta, JSON raro, nada) no hace nada', () => {
    for (const entrada of ['{}', '{"tool_input":{}}', 'no es json', '']) {
      const r = spawnSync('bash', [HOOK], { input: entrada, encoding: 'utf8' })
      expect(r.status, entrada).toBe(0)
    }
  })

  it('lo remoto dice por qué: producción es del CRM', () => {
    for (const comando of [
      'supabase db push',
      'supabase link',
      'npx supabase db reset --linked',
      'supabase gen types typescript --project-id abcd',
      'supabase migration repair --status applied 1',
    ]) {
      expect(correr(comando).motivo, comando).toMatch(/CRM|remot[ao]/)
    }
    expect(correr('vercel env pull').motivo).toMatch(/vercel/)
  })
})

// En un carril, lo que usa su stack corre con el candado; en la principal (en-main, sin `.env.carril`), nunca.
describe('supabase en un carril', () => {
  it.each(EN_UN_CARRIL.PASA)(
    'deja pasar en el carril: %s',
    (comando: string) => {
      const r = correr(comando, { cwd: enCarril })
      expect(r.estado, r.motivo).toBe(0)
    },
  )

  it.each(EN_UN_CARRIL.BLOQUEA)(
    'bloquea en el carril: %s',
    (comando: string) => {
      const { estado, motivo } = correr(comando, { cwd: enCarril })
      expect({ estado, motivo: motivo.trim().length > 0 }).toEqual({
        estado: 2,
        motivo: true,
      })
    },
  )

  it.each(EN_UN_CARRIL.PASA.filter((c) => c.includes('supabase')))(
    'lo mismo en la principal se bloquea: %s',
    (comando: string) => {
      expect(correr(comando, { cwd: enMain }).estado).toBe(2)
    },
  )

  it('un --db-url a la base del CRM dice que es la de la persona', () => {
    const { motivo } = correr(
      'bash scripts/candado.sh x -- supabase gen types typescript --db-url postgresql://postgres:postgres@127.0.0.1:54342/postgres',
      { cwd: enCarril },
    )
    expect(motivo).toMatch(/56422/)
  })

  it('un `.env.carril` en la principal (no es un worktree) no la vuelve un carril', () => {
    writeFileSync(
      join(enMain, '.env.carril'),
      'SUPABASE_PROJECT_ID=cli-ip-web-a\nSUPABASE_DB_PORT=56422\n',
    )
    try {
      expect(
        correr('bash scripts/candado.sh db -- supabase db reset', {
          cwd: enMain,
        }).estado,
      ).toBe(2)
    } finally {
      rmSync(join(enMain, '.env.carril'))
    }
  })
})

describe('docker sobre los contenedores de otro carril', () => {
  it.each(DOCKER_EN_UN_CARRIL.PASA)(
    'deja pasar en el carril: %s',
    (comando: string) => {
      const r = correr(comando, { cwd: enCarril })
      expect(r.estado, r.motivo).toBe(0)
    },
  )

  it.each(DOCKER_EN_UN_CARRIL.BLOQUEA)(
    'bloquea en el carril: %s',
    (comando: string) => {
      const { estado, motivo } = correr(comando, { cwd: enCarril })
      expect({ estado, motivo: motivo.includes('cli-ip-web-a') }).toEqual({
        estado: 2,
        motivo: true,
      })
    },
  )

  it.each(DOCKER_EN_UN_CARRIL.BLOQUEA)(
    'sin `.env.carril` esta regla no bloquea: %s',
    (comando: string) => {
      expect(correr(comando, { cwd: enOtra }).estado).toBe(0)
    },
  )
})

// La tarea de dependencias corre con ORQ_PERMITE=dependencias: `pnpm update` dentro de los rangos y `pnpm dedupe`, nada más.
describe('con permite: dependencias (ORQ_PERMITE)', () => {
  it.each(CON_DEPENDENCIAS.PASA)('deja pasar: %s', (comando: string) => {
    expect(correr(comando, { permite: 'dependencias' }).estado).toBe(0)
  })

  it.each(CON_DEPENDENCIAS.BLOQUEA)(
    'sigue bloqueando: %s',
    (comando: string) => {
      const { estado, motivo } = correr(comando, { permite: 'dependencias' })
      expect({ estado, motivo: motivo.trim().length > 0 }).toEqual({
        estado: 2,
        motivo: true,
      })
    },
  )

  it('otro permiso, o uno vacío, no lo da; en una lista con comas, sí', () => {
    expect(correr('pnpm update', { permite: 'otra' }).estado).toBe(2)
    expect(correr('pnpm update', { permite: '' }).estado).toBe(2)
    expect(correr('pnpm dedupe', { permite: 'otra' }).estado).toBe(2)
    expect(correr('pnpm update', { permite: 'otra,dependencias' }).estado).toBe(
      0,
    )
  })

  it('el permiso es el del entorno del hook: escrito en el comando no cuenta', () => {
    expect(correr('ORQ_PERMITE=dependencias pnpm update').estado).toBe(2)
    expect(correr('env ORQ_PERMITE=dependencias pnpm dedupe').estado).toBe(2)
  })
})

// Una sesión empuja sólo la rama en la que está; main avanza al integrarse el PR.
describe('la rama del push', () => {
  it('un push sin rama sale de la rama del cwd: otra pasa, main no', () => {
    expect(correr('git push', { cwd: enOtra }).estado).toBe(0)
    expect(correr('git push origin', { cwd: enOtra }).estado).toBe(0)
    expect(correr('git push origin HEAD', { cwd: enOtra }).estado).toBe(0)
    expect(correr('git push', { cwd: enMain }).estado).toBe(2)
    expect(correr('git push origin HEAD', { cwd: enMain }).estado).toBe(2)
  })

  it('`git -C <carpeta>` manda sobre el cwd, también con una carpeta relativa', () => {
    expect(correr(`git -C ${enOtra} push`, { cwd: enMain }).estado).toBe(0)
    expect(correr(`git -C ${enMain} push`, { cwd: enOtra }).estado).toBe(2)
    expect(correr('git -C ../en-otra push', { cwd: enMain }).estado).toBe(0)
    expect(correr('git -C ../en-main push', { cwd: enOtra }).estado).toBe(2)
  })

  it('main nunca, ni nombrada desde otra rama; y sólo la rama propia', () => {
    expect(correr('git push origin main', { cwd: enOtra }).estado).toBe(2)
    expect(correr('git push origin otra', { cwd: enOtra }).estado).toBe(0)
    expect(correr('git push origin tercera', { cwd: enOtra }).estado).toBe(2)
  })

  it('un push junto a un `cd` se rechaza: el hook no ve en qué rama queda', () => {
    expect(correr('cd ../en-otra && git push', { cwd: enMain }).estado).toBe(2)
    expect(
      correr('cd ../en-otra && git push origin otra', { cwd: enOtra }).estado,
    ).toBe(2)
  })
})
