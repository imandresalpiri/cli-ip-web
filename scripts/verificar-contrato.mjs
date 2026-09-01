#!/usr/bin/env node
// Los nombres de parámetro de web.solicitar_asesor y web.registrar_evento no
// están definidos en este repositorio (el CRM es el dueño del esquema), y
// ninguno de los dos RPC falla con un valor inválido: solicitar_asesor
// coerciona en silencio, registrar_evento descarta y devuelve 204. Si alguien
// renombra un parámetro del lado del CRM, el sitio sigue compilando, sigue
// desplegando, y la única señal es que la atribución deja de moverse — nadie
// lo nota a tiempo. Esta es la única barandilla que puede ver esa clase de bug,
// así que, a diferencia de scripts/verificar-superficie.sh, NO se omite en
// silencio si falta SUPABASE_DB_URL.
import { execFileSync } from 'node:child_process'

const CONTRATO = {
  'web.solicitar_asesor': [
    'p_visitor_token',
    'p_source',
    'p_source_path',
    'p_origen',
    'p_vehiculo_id',
    'p_asesor_handle',
    'p_utm',
  ],
  'web.registrar_evento': ['p_visitor_token', 'p_event', 'p_path', 'p_origen', 'p_ref_id', 'p_utm'],
}

let fallos = 0
const rojo = (m) => {
  console.error(`\x1b[1;31m✗ ${m}\x1b[0m`)
  fallos = 1
}
const verde = (m) => console.log(`\x1b[1;32m✓ ${m}\x1b[0m`)

const dbUrl = process.env['SUPABASE_DB_URL']
if (!dbUrl) {
  console.error(
    '⚠ SUPABASE_DB_URL no está definida. A diferencia de `pnpm superficie`, este chequeo no se ' +
      'omite: es la única forma de detectar que un RPC del CRM cambió de firma. Exportá ' +
      'SUPABASE_DB_URL y volvé a correr `pnpm contrato`.',
  )
  process.exit(1)
}

// Nombres de parámetro, en el orden real, uno por función — no tipos ni
// valores DEFAULT: son más frágiles de comparar y no es lo que puede romper
// una llamada existente (un parámetro nuevo al final con DEFAULT no rompe
// nada; uno renombrado o reordenado sí).
function nombresDeParametros(textoPgGetFunctionArguments) {
  const segmentos = []
  let profundidad = 0
  let actual = ''
  for (const char of textoPgGetFunctionArguments) {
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

let salida
try {
  salida = execFileSync(
    'psql',
    [
      dbUrl,
      '-tA',
      '-F',
      '|',
      '-c',
      `select n.nspname || '.' || p.proname, pg_get_function_arguments(p.oid)
         from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'web' and p.proname in ('solicitar_asesor','registrar_evento')
        order by p.proname;`,
    ],
    { encoding: 'utf8' },
  )
} catch (error) {
  console.error('⚠ No se pudo consultar la base. ¿SUPABASE_DB_URL es correcta y la base está arriba?')
  console.error(error.message)
  process.exit(1)
}

const encontradas = new Map()
for (const linea of salida.split('\n')) {
  if (!linea.trim()) continue
  const [nombre, args] = linea.split('|')
  encontradas.set(nombre, nombresDeParametros(args ?? ''))
}

for (const [nombre, esperados] of Object.entries(CONTRATO)) {
  const reales = encontradas.get(nombre)
  if (!reales) {
    rojo(`${nombre} no existe en la base (o no está en el esquema web).`)
    continue
  }
  const iguales = esperados.length === reales.length && esperados.every((p, i) => p === reales[i])
  if (iguales) {
    verde(`${nombre} — nombres y orden de parámetros sin cambios`)
  } else {
    rojo(`${nombre} cambió de firma.
  Esperado: ${esperados.join(', ')}
  Real:     ${reales.join(', ')}
  Actualizá src/infra/repositorios/ y esta lista en scripts/verificar-contrato.mjs juntos.`)
  }
}

process.exit(fallos)
