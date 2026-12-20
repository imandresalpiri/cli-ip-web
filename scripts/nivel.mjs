// El nivel de verificación de un conjunto de archivos: Nivel 2 (la suite e2e completa) si toca algo que comparten todas las pantallas
// (src/shared, src/infra, src/proxy.ts, un layout o los estilos globales de src/app, la composición compartida de src/app/_composicion,
// los bloques globales de src/secciones/global o la copia fijada del contrato en .proyecto/contratos/); Nivel 1 (los specs dirigidos a lo
// tocado) si no. Viene del kit por cli-ip-crm, adaptado a las capas de la web (CLAUDE.md › «Arquitectura»). Lo usa
// scripts/e2e-dirigidos.mjs.
//
// Uso: node scripts/nivel.mjs [--rango <a>..<b>] [archivo…]   → JSON por stdout
//   --rango lee los archivos de `git diff --name-only`; sin él, los que se pasan.
// Se prueba en `e2e-dirigidos.test.ts`.
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

// Un `.md` no es código (el README de una capa, un doc): no es disparador. Lo que el código lee al correr (`scripts/`, `.github/`)
// sí cuenta. La misma regla que `scripts/ci-cambios.sh`.
export const esDocumento = (archivo) =>
  archivo.endsWith('.md') && !/^(scripts|\.github)\//.test(archivo)
const esPrueba = (a) => /\.(test|spec)\.[cm]?[jt]sx?$/.test(a)
const empieza = (archivo, ...prefijos) =>
  prefijos.some((p) => archivo.startsWith(p))

const DISPARADORES = [
  // Lo que importan todas las capas: un cambio aquí lo ve cualquier pantalla.
  { id: 'compartido', aplica: (a) => empieza(a, 'src/shared/') },
  // Las lecturas del backend y los clientes de Supabase: todas las pantallas leen por aquí.
  { id: 'infra', aplica: (a) => empieza(a, 'src/infra/') },
  { id: 'proxy', aplica: (a) => a === 'src/proxy.ts' },
  // Cualquier layout de src/app, los estilos globales, la composición compartida y los bloques globales (cabecera, pie, consentimiento).
  {
    id: 'layout',
    aplica: (a) =>
      /^src\/app\/(.+\/)?layout\.tsx$/.test(a) ||
      a === 'src/app/globals.css' ||
      empieza(a, 'src/app/_composicion/', 'src/secciones/global/'),
  },
  // La copia fijada del contrato con el CRM: la forma de todo lo que se lee.
  { id: 'contrato', aplica: (a) => empieza(a, '.proyecto/contratos/') },
]

/** El nivel de una lista de archivos, con los disparadores que tocó. Puro. */
export function nivelDe(archivos) {
  const codigo = archivos.filter((a) => !esDocumento(a) && !esPrueba(a))
  const disparadores = DISPARADORES.map(({ id, aplica }) => ({
    id,
    archivos: codigo.filter(aplica),
  })).filter((d) => d.archivos.length > 0)
  return { nivel: disparadores.length > 0 ? 2 : 1, disparadores, archivos }
}

function main(argv) {
  const i = argv.indexOf('--rango')
  const rango = i >= 0 ? argv[i + 1] : undefined
  const archivos = i >= 0 ? argv.filter((_, k) => k !== i && k !== i + 1) : argv
  if (rango === undefined) {
    return nivelDe(archivos)
  }
  const cambiados = execFileSync('git', ['diff', '--name-only', rango], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
    .split('\n')
    .filter(Boolean)
  return nivelDe([...cambiados, ...archivos])
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  process.stdout.write(`${JSON.stringify(main(process.argv.slice(2)))}\n`)
}
