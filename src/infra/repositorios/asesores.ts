import { cacheLife, cacheTag } from 'next/cache'
import { mapearFilaAsesor } from '@/entities/asesor/mapper'
import type { AsesorRepositorio } from '@/entities/asesor/repositorio'
import { supabasePublico } from '@/infra/supabase/publico'

// Un asesor sin `whatsapp` no se lista ni tiene perfil: es la misma condición
// que hará 404 su /a/<handle>, y vive acá para que quede en un solo lugar.
// Ver docs/DECISIONES.md.
function construirConsulta() {
  return supabasePublico.from('asesores').select('*').not('whatsapp', 'is', null)
}

export const asesorRepositorio: AsesorRepositorio = {
  async listar() {
    'use cache'
    cacheTag('asesores')
    cacheLife('hours')
    const { data, error } = await construirConsulta()
      .order('orden', { ascending: true, nullsFirst: false })
      .order('nombre', { ascending: true })
    if (error) return []
    return data.map(mapearFilaAsesor)
  },

  async porHandle(handle) {
    'use cache'
    cacheTag('asesores')
    cacheLife('hours')
    const { data } = await construirConsulta().eq('handle', handle).maybeSingle()
    return data ? mapearFilaAsesor(data) : null
  },
}
