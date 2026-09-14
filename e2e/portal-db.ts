import { execFileSync } from 'node:child_process'

/**
 * Acceso directo a la base local por `psql`, mismo mecanismo que ya usa
 * `scripts/verificar-contrato.mjs` contra `SUPABASE_DB_URL`. Existe porque
 * el arnés de Playwright necesita armar y limpiar fixtures que el propio
 * sitio nunca podría pedir: un documento invisible no tiene forma legítima
 * de que su id salga del snapshot (por diseño no aparece ahí), y un acceso
 * bloqueado para el test 3 tiene que volver a su estado inicial entre
 * corridas, no quedar bloqueado 15 minutos para el resto de la suite.
 *
 * Por qué esto no choca con `.claude/rules/superficie-publica.md` ni con la
 * regla de `CLAUDE.md` de no tocar el esquema `public`: las dos gobiernan
 * qué puede hacer EL SITIO — el código bajo `src/`, lo que se compila,
 * despliega y sirve a un visitante anónimo. Este archivo vive bajo `e2e/`,
 * nunca se importa desde `src/`, no se empaqueta en ningún build y no corre
 * nunca contra producción: exige `SUPABASE_DB_URL`, que solo tiene sentido
 * apuntando a la base LOCAL reseteada (igual que `verificar-contrato.mjs`,
 * que ya hace exactamente esto para leer `pg_proc`). La frontera que esas
 * reglas protegen es la superficie del PRODUCTO — qué puede leer o escribir
 * un visitante real a través del sitio desplegado. El arnés de tests no es
 * el producto, no tiene visitantes, y leer o corregir filas de `public` acá
 * para preparar o limpiar un fixture no ensancha esa superficie ni un bit:
 * es lo mismo que ya hace el seed de `../ip` (`08_web_publica.sql`) al
 * escribir esas mismas tablas antes de que exista cualquier test. La
 * pregunta que importa no es «¿lee o escribe?», es «¿esto se despliega
 * alguna vez?» — y esto no.
 */
function consultarValor(sql: string): string {
  const dbUrl = process.env['SUPABASE_DB_URL']
  if (!dbUrl) {
    throw new Error(
      'SUPABASE_DB_URL no está definida. Estos specs necesitan la base local reseteada de ' +
        '../ip (`cd ../ip && npx supabase status` para la connection string) — mismo ' +
        'requisito que `pnpm contrato`.',
    )
  }
  return execFileSync('psql', [dbUrl, '-tA', '-c', sql], { encoding: 'utf8' }).trim()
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
        '¿Corriste `supabase db reset` en ../ip antes de esta corrida?',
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
 * sitio quien escribe, es el arnés contra su propia base local, deshaciendo
 * lo que él mismo hizo.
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
