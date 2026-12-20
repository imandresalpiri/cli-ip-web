import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { stackLocal } from '../scripts/lib/stack-local.mjs'

/**
 * Acceso directo a la base del carril (o a la del CI), por `psql` dentro de su
 * contenedor de Supabase. Existe porque el arnés de Playwright necesita armar y
 * limpiar fixtures que el propio sitio nunca podría pedir: un documento
 * invisible no tiene forma legítima de que su id salga del snapshot (por diseño
 * no aparece ahí), y un acceso bloqueado para el test 3 tiene que volver a su
 * estado inicial entre corridas, no quedar bloqueado 15 minutos para el resto
 * de la suite.
 *
 * Por qué esto no choca con `.claude/rules/superficie-publica.md` ni con la
 * regla de `CLAUDE.md` de no tocar el esquema `public`: las dos gobiernan qué
 * puede hacer EL SITIO — el código bajo `src/`, lo que se compila, despliega y
 * sirve a un visitante anónimo. Este archivo vive bajo `e2e/`, nunca se importa
 * desde `src/`, no se empaqueta en ningún build y no corre nunca contra
 * producción ni contra la base local del CRM (la de la persona): sólo contra
 * la del carril, que se arma con la foto del esquema del CRM y
 * `supabase/seed.sql` y se tira con `pnpm db:reset`.
 *
 * LA BARANDILLA. Se niega si este árbol no es un carril (ni el CI), y si
 * `SUPABASE_DB_URL` está definida y no apunta a la base del carril: una
 * variable que alguien dejó exportada no elige la base. La base sale del stack
 * de este árbol (`.env.carril`, o `supabase/config.toml` en el CI).
 */
function baseDelCarril(): string {
  const stack = stackLocal()
  if (!existsSync('.env.carril') && !process.env['CI']) {
    throw new Error(
      'e2e/portal-db.ts corre sólo en un carril (scripts/worktree/preparar.sh) o en el CI: en la ' +
        'principal no se escribe ninguna base (ni la local del CRM, que es de la persona).',
    )
  }
  const pedida = process.env['SUPABASE_DB_URL']
  if (pedida) {
    let url: URL | null = null
    try {
      url = new URL(pedida)
    } catch {
      url = null
    }
    const local = url !== null && ['127.0.0.1', 'localhost'].includes(url.hostname)
    if (!local || Number(url?.port) !== stack.puertoDb) {
      throw new Error(
        `SUPABASE_DB_URL no apunta a la base de este carril (127.0.0.1:${String(stack.puertoDb)}): ` +
          'e2e/portal-db.ts se niega. Quitala del entorno; la base sale del carril.',
      )
    }
  }
  return stack.contenedorDb
}

function consultarValor(sql: string): string {
  const contenedor = baseDelCarril()
  return execFileSync(
    'docker',
    [
      'exec',
      '-i',
      contenedor,
      'psql',
      '-U',
      'postgres',
      '-d',
      'postgres',
      '-v',
      'ON_ERROR_STOP=1',
      '-tA',
      '-c',
      sql,
    ],
    { encoding: 'utf8' },
  ).trim()
}

/**
 * Los valores interpolados acá siempre son literales fijos del propio test
 * —nombres de tipo de documento, uuids de vehículos del seed—, nunca
 * entrada de un usuario ni de una respuesta HTTP. Si algún día reciben algo
 * externo, esto necesita parametrizar de verdad en vez de interpolar texto.
 */
export function idDocumentoPorTipo(vehicleId: string, nombreTipo: string): string {
  const id = consultarValor(`
    select vd.id
      from public.vehicle_documents vd
      join public.document_types dt on dt.id = vd.document_type_id
     where vd.vehicle_id = '${vehicleId}'
       and dt.name = '${nombreTipo}'
       and vd.deleted_at is null
     limit 1
  `)
  if (!id) {
    throw new Error(
      `No se encontró el documento "${nombreTipo}" del vehículo ${vehicleId}. ` +
        '¿La base del carril está reseteada (`pnpm db:reset`)?',
    )
  }
  return id
}

export function storagePathDeDocumento(documentoId: string): string {
  const path = consultarValor(
    `select storage_path from public.vehicle_documents where id = '${documentoId}'`,
  )
  if (!path) throw new Error(`No se encontró storage_path para el documento ${documentoId}.`)
  return path
}

/**
 * Primera función de ESCRITURA de este archivo (`docs/DECISIONES.md`,
 * 2026-09-14, "Consecuencia"): el test 3 de `.claude/rules/portal.md`
 * bloquea `IPV-TRABA` con cinco intentos fallidos reales y tiene que
 * devolverlo a su estado sembrado entre corridas, o la segunda corrida (o un
 * reintento de CI) lo encontraría todavía bloqueado 15 minutos. El mismo
 * razonamiento del comentario de arriba aplica sin cambios: sigue sin ser el
 * sitio quien escribe, es el arnés contra la base de su carril, deshaciendo lo
 * que él mismo hizo.
 *
 * `codigoAcceso` es siempre un literal fijo del propio test, igual que en
 * las funciones de lectura de arriba.
 */
export function resetearAccesoPortal(codigoAcceso: string): void {
  consultarValor(`
    update public.lead_portal_access
       set failed_attempts = 0, locked_until = null
     where access_code = '${codigoAcceso}'
  `)
}
