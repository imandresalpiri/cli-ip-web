#!/usr/bin/env node
// `pnpm test:e2e [specs…]`: compila la app y corre Playwright sobre su `next start` en el puerto del e2e de este stack (`E2E_PORT` del
// `.env.carril`), con el candado de la base (`scripts/candado.sh`). Sólo en un carril (`scripts/worktree/solo-carril.sh`): los e2e
// escriben en la base (solicitudes, eventos, intentos del portal) y la principal no tiene base que se pueda escribir. Viene de
// cli-ip-crm (scripts/test-e2e.mjs).
//
// El sitio se compila con NEXT_PUBLIC_SITE_URL en el puerto del e2e: es la URL que la build lleva adentro (canonical, sitemap, OG) y
// la que mira la suite. `pnpm dev` sigue en el puerto de la app del carril.
//
// pnpm agrega los argumentos al final del script: `pnpm test:e2e -- e2e/x.spec.ts` llegaría a Playwright como `-- e2e/x.spec.ts` y
// Playwright descartaría el filtro. Acá se quita el `--` inicial y el resto pasa tal cual.
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { stackLocal, leerEnvCarril } from './lib/stack-local.mjs'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const bin = (nombre) => path.join(raiz, 'node_modules', '.bin', nombre)

const argv = process.argv.slice(2)
const argsDePlaywright = argv[0] === '--' ? argv.slice(1) : argv

function correr(comando, args, extra = {}) {
  const r = spawnSync(comando, args, {
    cwd: raiz,
    stdio: 'inherit',
    env: { ...process.env, ...extra },
  })
  if (r.error) {
    console.error(r.error)
    return 1
  }
  return r.status ?? 1
}

const carril = leerEnvCarril(raiz)
const puerto = Number(process.env['E2E_PORT'] ?? carril['E2E_PORT'] ?? 0)
if (!puerto) {
  console.error(
    '✗ test:e2e corre sólo en un carril (un worktree preparado con scripts/worktree/preparar.sh): aquí no hay E2E_PORT.',
  )
  process.exit(64)
}
// La base del carril y su app: el e2e la lee por stackLocal, nunca por una variable que alguien dejó exportada.
stackLocal(raiz)

const sitio = `http://localhost:${String(puerto)}`
const pasos = [
  [
    'bash',
    [
      path.join(raiz, 'scripts/worktree/solo-carril.sh'),
      'test:e2e',
      '--',
      'true',
    ],
  ],
  [bin('next'), ['build'], { NEXT_PUBLIC_SITE_URL: sitio }],
]
for (const [comando, args, extra] of pasos) {
  const estado = correr(comando, args, extra)
  if (estado !== 0) {
    process.exit(estado)
  }
}

process.exit(
  correr(
    'bash',
    [
      path.join(raiz, 'scripts/candado.sh'),
      'test:e2e',
      '--',
      bin('playwright'),
      'test',
      ...argsDePlaywright,
    ],
    { E2E_PROD: '1', NEXT_PUBLIC_SITE_URL: sitio },
  ),
)
