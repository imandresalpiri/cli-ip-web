// Los e2e que corre un PR en CI: el completo si el cambio toca algo compartido (Nivel 2, `scripts/nivel.mjs`) o algo que mueve a todos
// los specs; si no, los dirigidos a lo tocado; ninguno si no hay qué. Viene del kit por cli-ip-crm, adaptado a las capas de la web.
//
//   node scripts/e2e-dirigidos.mjs --rango <base>...<head> [--github]   → JSON por stdout, o las líneas de $GITHUB_OUTPUT
//
// Un spec es dirigido si: cambió él; importa una ayuda de `e2e/` que cambió (`./portal-helpers`, `./ayudas-lotes`…); o nombra lo
// tocado: la ruta de `src/app/<ruta>/` (`'/<ruta>`), o la pantalla de un bloque de `src/secciones/<s>/` o de un caso de uso de
// `src/features/<f>/` (PANTALLAS: el prefijo de sus specs y las rutas que les dan pantalla). Un archivo de `src/` o una ayuda de `e2e/`
// que no lleva a ningún spec pide el completo: mejor sobrar que faltar. Se prueba en `e2e-dirigidos.test.ts`.
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { pathToFileURL } from 'node:url'

import { esDocumento, nivelDe } from './nivel.mjs'

// Lo que mueve a todos los specs a la vez: el runner y su servidor, las dependencias, la base del carril (la foto fijada del CRM, el
// seed de la web y config.toml), los expedientes del portal que el seed reproduce, el stack que leen las ayudas y el CI.
export const MUEVE_TODO = [
  /^playwright\.config\.ts$/,
  /^package\.json$/,
  /^pnpm-lock\.yaml$/,
  /^next\.config\.ts$/,
  /^tsconfig\.json$/,
  /^postcss\.config\.[cm]?js$/,
  /^\.nvmrc$/,
  /^supabase\//,
  /^e2e\/fixtures\//,
  /^scripts\/test-e2e\.mjs$/,
  /^scripts\/candado\.sh$/,
  /^scripts\/lib\//,
  /^scripts\/worktree\//,
  /^scripts\/proyecto\//,
  /^\.proyecto\//,
  /^\.github\//,
  /^public\//,
]

// La pantalla de cada bloque de src/secciones y de cada caso de uso de src/features: el prefijo de sus specs y las rutas que la
// muestran. Lo que no está aquí (un bloque nuevo, medicion) no lleva a ningún spec: pide el completo.
export const PANTALLAS = {
  'secciones/home': { prefijos: ['home'], rutas: [] },
  'secciones/catalogo': {
    prefijos: ['vistas-catalogo', 'recorrido-catalogo'],
    rutas: ['vehiculos'],
  },
  'secciones/ficha-vehiculo': {
    prefijos: ['recorrido-catalogo'],
    rutas: ['vehiculos'],
  },
  'secciones/asesores': { prefijos: ['recorrido-asesor'], rutas: ['asesores'] },
  'secciones/perfil-asesor': {
    prefijos: ['recorrido-asesor', 'asesor-handle-falso'],
    rutas: ['a'],
  },
  'secciones/comparar': { prefijos: ['comparador'], rutas: ['comparar'] },
  'secciones/guias': { prefijos: ['guias'], rutas: ['guias'] },
  'secciones/preguntas': { prefijos: [], rutas: ['preguntas'] },
  'secciones/como-funciona': { prefijos: [], rutas: ['como-funciona'] },
  'secciones/legales': { prefijos: [], rutas: ['legales'] },
  'features/catalogo': {
    prefijos: ['vistas-catalogo', 'recorrido-catalogo', 'comparador'],
    rutas: ['vehiculos', 'comparar'],
  },
  'features/contacto': {
    prefijos: ['recorrido-contacto', 'recorrido-asesor'],
    rutas: [],
  },
  'features/portal': { prefijos: ['portal-'], rutas: ['mi-vehiculo'] },
}

export const esSpec = (a) => /^e2e\/[^/]+\.spec\.ts$/.test(a)
const esAyuda = (a) => /^e2e\/[^/]+\.ts$/.test(a) && !esSpec(a)
const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// Donde termina el nombre de una ruta: no sigue una letra, un número, `_` ni `-` (`/a` no es `/asesores`).
const FIN_DE_RUTA = '(?![\\w-])'
const patronDeRutas = (rutas) =>
  rutas.length === 0
    ? null
    : new RegExp(`['"\`]/(${rutas.map(escapar).join('|')})${FIN_DE_RUTA}`)

/** Lo que un archivo tocado busca en los specs, o null si no lleva a ninguno por sí mismo (docs, scripts, pruebas de Vitest…). */
export function claveDe(archivo) {
  const ayuda = /^e2e\/([^/]+)\.ts$/.exec(archivo)?.[1]
  if (ayuda && esAyuda(archivo)) {
    return {
      prefijos: [],
      patron: new RegExp(`from ['"]\\./${escapar(ayuda)}['"]`),
    }
  }
  const capa = /^src\/((?:secciones|features)\/[^/]+)\//.exec(archivo)?.[1]
  if (capa) {
    const pantalla = PANTALLAS[capa]
    return pantalla
      ? { prefijos: pantalla.prefijos, patron: patronDeRutas(pantalla.rutas) }
      : null
  }
  if (archivo === 'src/app/page.tsx') {
    return { prefijos: ['home'], patron: null }
  }
  const ruta = /^src\/app\/([^/_[(][^/]*)\//.exec(archivo)?.[1]
  return ruta ? { prefijos: [], patron: patronDeRutas([ruta]) } : null
}

/** Los specs que nombran una clave de `claveDe`: su nombre empieza con un prefijo o su texto la nombra. */
export function specsQueNombran(clave, specs, leer) {
  return specs.filter(
    (spec) =>
      clave.prefijos.some((p) => basename(spec).startsWith(p)) ||
      (clave.patron?.test(leer(spec) ?? '') ?? false),
  )
}

/** Los specs que nombran lo tocado, y los archivos de `src/` y las ayudas de `e2e/` que no llevan a ninguno. Puro. */
export function dirigidosDe(archivos, specs, leer) {
  const elegidos = new Set(
    archivos.filter((a) => esSpec(a) && specs.includes(a)),
  )
  const huerfanos = []
  for (const archivo of archivos) {
    // Un spec ya está elegido; una prueba de Vitest la cubre `pnpm test`; un `.md` (el README de una capa) no es código.
    if (
      esDocumento(archivo) ||
      esSpec(archivo) ||
      /\.(test|spec)\.[cm]?[jt]sx?$/.test(archivo)
    ) {
      continue
    }
    const importa = archivo.startsWith('src/') || esAyuda(archivo)
    const clave = claveDe(archivo)
    const llega = clave ? specsQueNombran(clave, specs, leer) : []
    if (llega.length === 0 && importa) {
      huerfanos.push(archivo)
    }
    for (const spec of llega) {
      elegidos.add(spec)
    }
  }
  return { elegidos, huerfanos }
}

/**
 * La elección para un conjunto de archivos tocados. `specs`: los `e2e/<x>.spec.ts` que existen en la cabeza del PR; `leer(archivo)`:
 * el contenido en esa cabeza, o null si ya no existe. Puro: sin I/O.
 */
export function e2eDelCambio(archivos, specs, leer) {
  const nivel = nivelDe(archivos)
  if (nivel.nivel === 2) {
    return {
      modo: 'completo',
      motivo: `Nivel 2: ${nivel.disparadores.map((d) => d.id).join(', ')}`,
      specs: [],
    }
  }
  const todo = archivos.filter(
    (a) => MUEVE_TODO.some((p) => p.test(a)) && !esDocumento(a),
  )
  if (todo.length > 0) {
    return {
      modo: 'completo',
      motivo: `mueve a todos: ${todo.join(', ')}`,
      specs: [],
    }
  }
  const { elegidos, huerfanos } = dirigidosDe(archivos, specs, leer)
  if (huerfanos.length > 0) {
    return {
      modo: 'completo',
      motivo: `sin spec que los nombre: ${huerfanos.join(', ')}`,
      specs: [],
    }
  }
  const lista = [...elegidos].sort()
  if (lista.length === 0) {
    return { modo: 'ninguno', motivo: 'nada que toque la app', specs: [] }
  }
  return {
    modo: 'dirigidos',
    motivo: `${String(lista.length)} specs de lo tocado`,
    specs: lista,
  }
}

// Specs dirigidos por bloque: con más, se reparten en bloques paralelos (hasta 3). El completo, en 4.
export const SPECS_POR_BLOQUE = 6
export const BLOQUES_DIRIGIDOS_MAX = 3
export const BLOQUES_DEL_COMPLETO = 4

/** Las líneas de $GITHUB_OUTPUT: el modo, los specs y los bloques de la matriz. */
export function salidaDeGithub(eleccion) {
  const bloques =
    eleccion.modo === 'completo'
      ? BLOQUES_DEL_COMPLETO
      : Math.min(
          BLOQUES_DIRIGIDOS_MAX,
          Math.max(1, Math.ceil(eleccion.specs.length / SPECS_POR_BLOQUE)),
        )
  return [
    `e2e_modo=${eleccion.modo}`,
    `e2e_specs=${eleccion.specs.join(' ')}`,
    `e2e_bloques=[${Array.from({ length: bloques }, (_, i) => i + 1).join(',')}]`,
    `e2e_de=${String(bloques)}`,
  ].join('\n')
}

function principal(argv) {
  const i = argv.indexOf('--rango')
  const rango = argv[i + 1]
  if (i < 0 || !rango) {
    throw new Error(
      'uso: node scripts/e2e-dirigidos.mjs --rango <base>...<head> [--github]',
    )
  }
  const git = (...args) =>
    execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  const cabeza = rango.split(/\.{2,3}/).pop() || 'HEAD'
  let archivos
  try {
    archivos = git('diff', '--name-only', rango).split('\n').filter(Boolean)
  } catch (error) {
    // Nunca en verde sin correr: sin el diff contra la base no se sabe qué specs correr.
    console.error(
      `::error::no se pudo calcular el diff ${rango}: ${String(error)}`,
    )
    process.exit(1)
  }
  const specs = readdirSync('e2e')
    .filter((f) => f.endsWith('.spec.ts'))
    .map((f) => `e2e/${f}`)
  const leer = (a) => {
    try {
      return cabeza === 'HEAD'
        ? readFileSync(a, 'utf8')
        : git('show', `${cabeza}:${a}`)
    } catch {
      return null
    }
  }
  const eleccion = e2eDelCambio(archivos, specs, leer)
  console.error(`e2e: ${eleccion.modo} (${eleccion.motivo})`)
  process.stdout.write(
    `${argv.includes('--github') ? salidaDeGithub(eleccion) : JSON.stringify(eleccion)}\n`,
  )
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  principal(process.argv.slice(2))
}
