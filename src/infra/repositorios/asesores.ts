import { cacheLife, cacheTag } from 'next/cache'
import { mapearFilaAsesor } from '@/entities/asesor/mapper'
import type { AsesorRepositorio } from '@/entities/asesor/repositorio'
import { supabasePublico } from '@/infra/supabase/publico'

export const asesorRepositorio: AsesorRepositorio = {
  async listar() {
    'use cache'
    cacheTag('asesores')
    cacheLife('hours')
    // Un asesor sin `whatsapp` no se lista: es la misma condición que hará 404
    // su perfil en /a/<handle>, y vive acá para que quede en un solo lugar.
    // Ver docs/DECISIONES.md.
    const { data, error } = await supabasePublico
      .from('asesores')
      .select('*')
      .not('whatsapp', 'is', null)
      .order('orden', { ascending: true, nullsFirst: false })
      .order('nombre', { ascending: true })
    if (error) return []
    return data.map(mapearFilaAsesor)
  },
}
