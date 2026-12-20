import { cacheLife, cacheTag } from 'next/cache'
import { mapearFilaAjustes } from '@/entities/ajustes/mapper'
import type { AjustesRepositorio } from '@/entities/ajustes/repositorio'
import { supabasePublico } from '@/infra/supabase/publico'

export const ajustesRepositorio: AjustesRepositorio = {
  async obtener() {
    'use cache'
    cacheTag('ajustes')
    cacheLife('max')
    const { data, error } = await supabasePublico
      .schema('web')
      .from('ajustes')
      .select('*')
      .maybeSingle()
    if (error || !data) return null

    // A diferencia de `asesorRepositorio` (que solo atrapa errores de red),
    // acá también se atrapa el `throw` de `campoRequerido`: esta lectura
    // alimenta el layout raíz, así que un campo que el CRM todavía no cargó
    // no puede tumbar el sitio entero.
    try {
      return mapearFilaAjustes(data)
    } catch {
      return null
    }
  },
}
