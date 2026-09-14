#!/usr/bin/env node
// Corre los cinco Playwright que pide `.claude/rules/portal.md` (tests 1-5) contra una base local
// limpia y reproducible, de punta a punta, en un solo comando: reset + seed de Storage (los dos en
// el CRM) + los cinco specs (acá). Antes era una secuencia manual en dos repositorios que nadie
// dejaba escrita — ver docs/LANZAMIENTO.md §8.
//
// Uso:
//   pnpm test:e2e:portal
//   RUTA_CRM=/otra/ruta/ip pnpm test:e2e:portal   # default: ../ip
//   pnpm test:e2e:portal -- --si                   # salta la confirmación interactiva
//
// ALCANCE: exactamente los cinco specs de SOLO_LOCAL en playwright.config.ts — portal-ingreso,
// portal-ingreso-fallido, portal-cookie-manipulada, portal-bloqueo, portal-documento-oculto. Los
// `recorrido-*.spec.ts` quedan afuera a propósito: `recorrido-contacto.spec.ts` escribe contra el
// proyecto de Supabase REAL, no uno local (no tiene sentido en un runner que resetea la base
// local), y `recorrido-asesor.spec.ts` está roto por una deuda preexistente sin relación con esto
// (docs/ESTADO.md, "Encontrado de paso, sin tocar": el primer test espera un `<select>` que ya es
// un grupo de checkboxes) — un corredor que arranca en rojo no lo usa nadie.
//
// LA BARANDILLA. `supabase db reset` BORRA la base a la que apunte. Si alguna vez corriera contra
// algo que no sea la instancia local, destruiría datos reales. Por eso, antes de tocar nada, este
// script resuelve la base real del CRM con `supabase status` (no confía en ninguna variable que
// alguien pudo dejar mal exportada) y exige que su host sea 127.0.0.1 o localhost — el mismo
// criterio que ya usa `scripts/seed-storage-fixtures.ts` del CRM sobre `NEXT_PUBLIC_SUPABASE_URL`.
// Si no lo es, aborta antes del primer comando destructivo. Ese chequeo NO tiene bypass.
//
// Aparte de eso, el script imprime en voz alta qué va a destruir y pide confirmación interactiva
// (escribir "si", no alcanza con Enter) antes de correr `supabase db reset`. Se eligió una
// confirmación interactiva y no solo una bandera porque una bandera es algo que un alias de shell
// o un dedo apurado repite sin leer el aviso — el mismo riesgo que `CLAUDE.md` ya evita prohibiendo
// `--no-verify`. `--si` existe para quien ya decidió y quiere encadenar esto en otro script propio;
// salta la confirmación, nunca el chequeo de 127.0.0.1.
//
// PRERREQUISITOS, verificados ANTES de la confirmación y ANTES del primer comando destructivo —
// si alguno falta y el chequeo fuera después, el comando ya habría borrado y resembrado la base
// para fallar recién en el paso 3 con la base real destruida por nada:
//   - `psql` en el PATH: lo usa `e2e/portal-db.ts` (tests 3 y 5) para leer/escribir la base local
//     directo. En una máquina sin cliente de Postgres del sistema, se resolvió con libpq por
//     Linuxbrew: `brew install libpq && echo 'export PATH="$(brew --prefix libpq)/bin:$PATH"' >>
//     ~/.profile` — libpq queda keg-only, no se symlinkea solo al PATH. Ese dato no estaba escrito
//     en ningún lado antes de esto.
//   - Los navegadores de Playwright: sin ellos, `pnpm exec playwright test` no puede levantar
//     Chromium para ninguno de los cinco specs. Se verifica lanzándolo de verdad y cerrándolo — es
//     la única forma confiable, `playwright install --dry-run` no distingue instalado de no
//     instalado.

import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import readline from 'node:readline/promises'
import path from 'node:path'
import { chromium } from '@playwright/test'

const RUTA_CRM = path.resolve(process.env['RUTA_CRM'] ?? '../ip')
const OMITIR_CONFIRMACION = process.argv.includes('--si')

const SPECS_PORTAL = [
  'e2e/portal-ingreso.spec.ts',
  'e2e/portal-ingreso-fallido.spec.ts',
  'e2e/portal-cookie-manipulada.spec.ts',
  'e2e/portal-bloqueo.spec.ts',
  'e2e/portal-documento-oculto.spec.ts',
]

function fallar(mensaje) {
  console.error(`✗ ${mensaje}`)
  process.exit(1)
}

function enmascarar(url) {
  return url.replace(/:([^:@]+)@/, ':***@')
}

if (!existsSync(RUTA_CRM)) {
  fallar(
    `No encontré el repositorio del CRM en "${RUTA_CRM}". Buscaba la variable de entorno ` +
      `RUTA_CRM y, a falta de eso, "../ip" relativo a este repositorio. Cloná el CRM ahí, o ` +
      'exportá RUTA_CRM apuntando a dónde vive. No se tocó nada.',
  )
}
if (!existsSync(path.join(RUTA_CRM, 'supabase', 'config.toml'))) {
  fallar(
    `"${RUTA_CRM}" existe pero no tiene supabase/config.toml: no parece el repositorio del CRM. ` +
      'Revisá RUTA_CRM. No se tocó nada.',
  )
}

console.log('→ Verificando prerrequisitos (psql, navegadores de Playwright)...')

if (spawnSync('psql', ['--version']).error?.code === 'ENOENT') {
  fallar(
    'Falta `psql` en el PATH. Lo necesita e2e/portal-db.ts (tests 3 y 5: bloqueo y documento ' +
      'oculto) para leer y escribir la base local directo. Instalalo con el cliente de Postgres ' +
      'de tu sistema (paquete "postgresql-client" en Debian/Ubuntu), o si no tenés permisos de ' +
      "administrador, con Homebrew/Linuxbrew: `brew install libpq && echo 'export " +
      'PATH="$(brew --prefix libpq)/bin:$PATH"\' >> ~/.profile` (libpq queda keg-only, no se ' +
      'symlinkea solo al PATH — así se resolvió la última vez). No se tocó nada.',
  )
}

try {
  const navegador = await chromium.launch()
  await navegador.close()
} catch (error) {
  fallar(
    'No se pudo lanzar Chromium de Playwright. Lo necesitan los cinco specs para correr. ' +
      `Instalá los navegadores con \`npx playwright install chromium\` y volvé a intentar. No se ` +
      `tocó nada.\n${error instanceof Error ? error.message : String(error)}`,
  )
}

console.log(`→ Repositorio del CRM: ${RUTA_CRM}`)
console.log('→ Resolviendo la base local con `supabase status`...')

const status = spawnSync('npx', ['supabase', 'status', '-o', 'env'], {
  cwd: RUTA_CRM,
  encoding: 'utf8',
})
if (status.status !== 0) {
  fallar(
    `No se pudo leer \`supabase status\` en "${RUTA_CRM}". ¿Está levantado el stack local ahí? ` +
      `(cd ${RUTA_CRM} && npx supabase start)\n${status.stderr}`,
  )
}

const match = /^DB_URL="([^"]+)"/m.exec(status.stdout)
if (!match) fallar(`\`supabase status -o env\` no devolvió DB_URL. Salida:\n${status.stdout}`)
const dbUrl = match[1]

if (!/^postgresql:\/\/[^@]+@(127\.0\.0\.1|localhost):/.test(dbUrl)) {
  fallar(
    `La base que resolvió el CRM no es local (${enmascarar(dbUrl)}). Este comando corre ` +
      '`supabase db reset`, que BORRA la base — se aborta antes de tocar nada.',
  )
}

console.log(`✓ Base local confirmada: ${enmascarar(dbUrl)}`)
console.log('')
console.log('Esto va a, en orden:')
console.log(
  `  1. BORRAR y recrear la base local del CRM entera (\`supabase db reset\` en ${RUTA_CRM})`,
)
console.log(`  2. Volver a subir el fixture de Storage (\`pnpm seed:storage\` en ${RUTA_CRM})`)
console.log('  3. Correr los cinco Playwright del portal acá, contra esa base ya limpia')
console.log('')
console.log('Es irreversible para cualquier dato que tengas sin respaldar en esa base LOCAL.')

if (!OMITIR_CONFIRMACION) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  const respuesta = await rl.question('Escribí "si" para continuar: ')
  rl.close()
  if (respuesta.trim().toLowerCase() !== 'si') {
    console.log('Cancelado. No se tocó nada.')
    process.exit(1)
  }
}

function correr(cmd, args, opciones) {
  console.log(`\n$ ${cmd} ${args.join(' ')}`)
  const resultado = spawnSync(cmd, args, { stdio: 'inherit', ...opciones })
  if (resultado.status !== 0) fallar(`Falló: ${cmd} ${args.join(' ')}`)
}

correr('npx', ['supabase', 'db', 'reset'], { cwd: RUTA_CRM })
correr('pnpm', ['seed:storage'], { cwd: RUTA_CRM })
correr('pnpm', ['exec', 'playwright', 'test', ...SPECS_PORTAL], {
  env: { ...process.env, SUPABASE_DB_URL: dbUrl },
})

console.log('\n✓ Los cinco Playwright del portal corrieron contra una base local limpia.')
