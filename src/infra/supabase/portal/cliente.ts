import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/shared/tipos/web'

/**
 * El único cliente con clave de servicio de todo el repositorio, y el único
 * lector de esa variable de entorno.
 *
 * Existe porque `web.portal_login`, `web.portal_change_password` y
 * `web.portal_snapshot` están otorgadas solo a `service_role`: `portal_snapshot`
 * recibe el `lead_id` por parámetro, así que dársela a `anon` sería publicar el
 * expediente de cualquiera con un uuid. Razonado en `docs/DECISIONES.md`
 * (2026-09-01) y en `.claude/rules/portal.md`.
 *
 * Cuatro verificaciones independientes fallan si el nombre de esa variable
 * aparece fuera de este directorio: el hook de `Stop`, `lefthook.yml`, el job
 * `superficie` de CI y `scripts/verificar-superficie.sh`.
 *
 * **Se construye perezosamente, a diferencia de `supabasePublico`.** `next build`
 * evalúa cada módulo de ruta para recolectar su configuración, así que un
 * `createClient` en el cuerpo del módulo obliga a tener la clave de servicio
 * presente para compilar — y la vitrina se construye y despliega sin ella. Acá
 * la clave hace falta recién cuando alguien intenta entrar al portal.
 */
function crear() {
  const url = process.env['NEXT_PUBLIC_SUPABASE_URL']
  const clave = process.env['SUPABASE_SERVICE_ROLE_KEY']
  if (!url || !clave) {
    throw new Error(
      'Falta la URL de Supabase o la clave de servicio del acceso de cliente. ' +
        'Las dos se configuran solo para el portal; ver `.env.example`.',
    )
  }

  return createClient<Database>(url, clave, {
    db: { schema: 'web' },
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

let cliente: ReturnType<typeof crear> | null = null

export function clientePortal(): ReturnType<typeof crear> {
  cliente ??= crear()
  return cliente
}
