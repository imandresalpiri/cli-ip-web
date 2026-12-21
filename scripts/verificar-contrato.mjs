#!/usr/bin/env node
// Los nombres de parámetro (y, para las que devuelven TABLE, los nombres de
// columna de salida) de estas seis funciones no están definidos en este
// repositorio — el CRM es el dueño del esquema — y ninguna avisa con un error
// claro si cambia de forma: los RPC del portal fallan primero con `undefined`
// al leer una columna que ya no existe, y solicitar_asesor/registrar_evento
// ni siquiera fallan (el primero coerciona en silencio, el segundo descarta y
// devuelve 204). Si alguien renombra un parámetro, una columna de salida, o
// abre un GRANT de más sobre las cuatro del portal, el sitio sigue
// compilando, sigue desplegando, y no hay señal — nadie lo nota a tiempo.
// Esta es la única barandilla que puede ver esa clase de bug.
//
// CONTRA QUÉ BASE. Sólo la del carril (`pnpm contrato` pasa por
// scripts/worktree/solo-carril.sh): la foto del esquema que publica el CRM,
// fijada con el contrato web@1 en .proyecto/contratos/. Nunca producción ni la
// base local del CRM, que es de la persona. Se niega si SUPABASE_DB_URL está
// definida y no apunta a la base del carril: una variable que alguien dejó
// exportada no elige la base. Lee por el `psql` del contenedor de la pila.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { stackLocal } from './lib/stack-local.mjs'

// Los parámetros nunca comparan tipo ni DEFAULT: son más frágiles de comparar
// y no es lo que puede romper una llamada existente (un parámetro nuevo al
// final con DEFAULT no rompe nada; uno renombrado o reordenado sí). El
// `resultado` sí compara tipo — es lo único que hay para comparar en un
// escalar, y es más barato que decidir si vale la pena decodificarlo.
const CONTRATO = {
  'web.solicitar_asesor': {
    parametros: [
      'p_visitor_token',
      'p_source',
      'p_source_path',
      'p_origen',
      'p_vehiculo_id',
      'p_asesor_handle',
      'p_utm',
    ],
    resultado: {
      columnas: [
        'ref',
        'asesor_id',
        'asesor_handle',
        'asesor_nombre',
        'avatar',
        'cargo',
        'whatsapp',
        'mensaje',
        'expira_en',
        'es_directo',
        'es_respaldo',
      ],
    },
  },
  'web.registrar_evento': {
    parametros: ['p_visitor_token', 'p_event', 'p_path', 'p_origen', 'p_ref_id', 'p_utm'],
    resultado: { tipoEscalar: 'void' },
  },
  'web.portal_login': {
    parametros: ['p_access_code', 'p_password'],
    resultado: { columnas: ['lead_id', 'nombre', 'debe_cambiar_clave'] },
    // portal.md: otorgada únicamente a service_role. anon no puede llamarla.
    grants: ['service_role'],
  },
  'web.portal_change_password': {
    parametros: ['p_lead_id', 'p_current', 'p_new'],
    resultado: { tipoEscalar: 'boolean' },
    grants: ['service_role'],
  },
  'web.portal_snapshot': {
    parametros: ['p_lead_id'],
    resultado: { tipoEscalar: 'jsonb' },
    grants: ['service_role'],
  },
  'web.portal_document_path': {
    parametros: ['p_lead_id', 'p_document_id'],
    resultado: { columnas: ['storage_path', 'tipo'] },
    grants: ['service_role'],
  },
}

const NOMBRES = Object.keys(CONTRATO).map((nombre) => nombre.split('.')[1])
const NOMBRES_CON_GRANTS = Object.entries(CONTRATO)
  .filter(([, def]) => def.grants)
  .map(([nombre]) => nombre.split('.')[1])

let fallos = 0
const rojo = (m) => {
  console.error(`\x1b[1;31m✗ ${m}\x1b[0m`)
  fallos = 1
}
const verde = (m) => console.log(`\x1b[1;32m✓ ${m}\x1b[0m`)

function negarse(motivo) {
  console.error(`\x1b[1;31m✗ ${motivo}\x1b[0m`)
  process.exit(64)
}

if (!existsSync('.env.carril') && process.env['GITHUB_ACTIONS'] !== 'true') {
  negarse('`pnpm contrato` corre sólo en un carril (scripts/worktree/preparar.sh) o en el CI.')
}
const stack = stackLocal()
const pedida = process.env['SUPABASE_DB_URL']
if (pedida) {
  let url = null
  try {
    url = new URL(pedida)
  } catch {
    url = null
  }
  const esLaDelCarril =
    url !== null &&
    ['127.0.0.1', 'localhost'].includes(url.hostname) &&
    Number(url.port) === stack.puertoDb
  if (!esLaDelCarril) {
    negarse(
      `SUPABASE_DB_URL no apunta a la base del carril (127.0.0.1:${String(stack.puertoDb)}): ` +
        'me niego. Quitala del entorno; la base sale del carril.',
    )
  }
}
console.log(
  `Contra la base del carril: ${stack.proyecto} (127.0.0.1:${String(stack.puertoDb)}), ` +
    'la foto del esquema del CRM fijada con web@1. No es producción.',
)

// Separa por coma a profundidad cero y se queda con la primera palabra de
// cada segmento — sirve tanto para "p_foo text DEFAULT ..." (parámetros)
// como para "lead_id uuid" (columnas de un TABLE(...) de salida).
function primerasPalabras(texto) {
  const segmentos = []
  let profundidad = 0
  let actual = ''
  for (const char of texto) {
    if (char === '(' || char === '[') profundidad += 1
    if (char === ')' || char === ']') profundidad -= 1
    if (char === ',' && profundidad === 0) {
      segmentos.push(actual)
      actual = ''
    } else {
      actual += char
    }
  }
  if (actual.trim()) segmentos.push(actual)
  return segmentos.map((segmento) => segmento.trim().split(/\s+/)[0])
}

function columnasDeTabla(pgGetFunctionResult) {
  const match = /^TABLE\((.*)\)$/s.exec(pgGetFunctionResult.trim())
  if (!match) return null
  return primerasPalabras(match[1])
}

function ejecutar(sql) {
  try {
    return execFileSync(
      'docker',
      [
        'exec',
        '-i',
        stack.contenedorDb,
        'psql',
        '-U',
        'postgres',
        '-d',
        'postgres',
        '-tA',
        '-F',
        '|',
        '-c',
        sql,
      ],
      { encoding: 'utf8' },
    )
  } catch (error) {
    console.error(
      `⚠ No se pudo consultar la base del carril (${stack.contenedorDb}). ¿Está arriba? bash scripts/worktree/preparar.sh`,
    )
    console.error(error.message)
    process.exit(1)
  }
}

const listaNombres = NOMBRES.map((n) => `'${n}'`).join(',')
const salidaFunciones = ejecutar(
  `select n.nspname || '.' || p.proname,
          pg_get_function_arguments(p.oid),
          pg_get_function_result(p.oid),
          p.proowner::regrole::text
     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'web' and p.proname in (${listaNombres})
    order by p.proname;`,
)

const encontradas = new Map()
for (const linea of salidaFunciones.split('\n')) {
  if (!linea.trim()) continue
  const [nombre, args, resultado, owner] = linea.split('|')
  encontradas.set(nombre, { args, resultado, owner })
}

const grantsPorFuncion = new Map()
if (NOMBRES_CON_GRANTS.length > 0) {
  const listaGrants = NOMBRES_CON_GRANTS.map((n) => `'${n}'`).join(',')
  const salidaGrants = ejecutar(
    `select p.proname, a.grantee::regrole::text
       from pg_proc p
       join pg_namespace n on n.oid = p.pronamespace
       cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
      where n.nspname = 'web' and p.proname in (${listaGrants})
        and a.privilege_type = 'EXECUTE'
        and a.grantee != p.proowner
      order by p.proname, a.grantee::regrole::text;`,
  )
  for (const linea of salidaGrants.split('\n')) {
    if (!linea.trim()) continue
    const [nombre, grantee] = linea.split('|')
    const lista = grantsPorFuncion.get(`web.${nombre}`) ?? []
    lista.push(grantee)
    grantsPorFuncion.set(`web.${nombre}`, lista)
  }
}

for (const [nombre, esperado] of Object.entries(CONTRATO)) {
  const real = encontradas.get(nombre)
  if (!real) {
    rojo(`${nombre} no existe en la base (o no está en el esquema web).`)
    continue
  }

  const parametrosReales = primerasPalabras(real.args ?? '')
  const parametrosIguales =
    esperado.parametros.length === parametrosReales.length &&
    esperado.parametros.every((p, i) => p === parametrosReales[i])

  let resultadoIgual
  let detalleResultado
  if ('columnas' in esperado.resultado) {
    const columnasReales = columnasDeTabla(real.resultado ?? '')
    resultadoIgual =
      columnasReales !== null &&
      esperado.resultado.columnas.length === columnasReales.length &&
      esperado.resultado.columnas.every((c, i) => c === columnasReales[i])
    detalleResultado = `Esperado: TABLE(${esperado.resultado.columnas.join(', ')})
  Real:     ${real.resultado}`
  } else {
    resultadoIgual = real.resultado?.trim() === esperado.resultado.tipoEscalar
    detalleResultado = `Esperado: ${esperado.resultado.tipoEscalar}
  Real:     ${real.resultado}`
  }

  let grantsIguales = true
  let detalleGrants = ''
  if (esperado.grants) {
    const grantsReales = (grantsPorFuncion.get(nombre) ?? []).slice().sort()
    const grantsEsperados = esperado.grants.slice().sort()
    grantsIguales =
      grantsEsperados.length === grantsReales.length &&
      grantsEsperados.every((g, i) => g === grantsReales[i])
    detalleGrants = `Esperado EXECUTE para: ${grantsEsperados.join(', ') || '(nadie más que el dueño)'}
  Real:                 ${grantsReales.join(', ') || '(nadie más que el dueño)'}`
  }

  if (parametrosIguales && resultadoIgual && grantsIguales) {
    verde(`${nombre} — parámetros, resultado${esperado.grants ? ' y grants' : ''} sin cambios`)
    continue
  }

  const detalles = []
  if (!parametrosIguales) {
    detalles.push(`  Parámetros esperados: ${esperado.parametros.join(', ')}
  Parámetros reales:    ${parametrosReales.join(', ')}`)
  }
  if (!resultadoIgual) detalles.push(`  ${detalleResultado}`)
  if (!grantsIguales) detalles.push(`  ${detalleGrants}`)

  rojo(`${nombre} cambió de firma.
${detalles.join('\n')}
  Actualizá src/infra/repositorios/ o src/infra/supabase/portal/, y esta lista en
  scripts/verificar-contrato.mjs, juntos.`)
}

process.exit(fallos)
