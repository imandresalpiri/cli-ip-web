import { cacheLife, cacheTag } from 'next/cache'
import { mapearFilaGuia } from '@/entities/guia/mapper'
import type { GuiaRepositorio } from '@/entities/guia/repositorio'
import { supabasePublico } from '@/infra/supabase/publico'

export const guiaRepositorio: GuiaRepositorio = {
  async listar() {
    'use cache'
    cacheTag('guias')
    cacheLife('days')
    const { data, error } = await supabasePublico
      .schema('web')
      .from('guias')
      .select('*')
      .order('orden', { ascending: true, nullsFirst: false })
      .order('publicado_en', { ascending: false })
    if (error) return []
    return data.map(mapearFilaGuia)
  },

  async porSlug(slug) {
    'use cache'
    cacheTag('guias')
    cacheLife('days')
    const { data } = await supabasePublico
      .schema('web')
      .from('guias')
      .select('*')
      .eq('slug', slug)
      .maybeSingle()
    return data ? mapearFilaGuia(data) : null
  },
}
