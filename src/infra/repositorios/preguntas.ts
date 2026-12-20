import { cacheLife, cacheTag } from 'next/cache'
import { mapearFilaPregunta } from '@/entities/pregunta/mapper'
import type { PreguntaRepositorio } from '@/entities/pregunta/repositorio'
import { supabasePublico } from '@/infra/supabase/publico'

export const preguntaRepositorio: PreguntaRepositorio = {
  async listar() {
    'use cache'
    cacheTag('preguntas')
    cacheLife('days')
    const { data, error } = await supabasePublico
      .schema('web')
      .from('faqs')
      .select('*')
      .order('orden', { ascending: true, nullsFirst: false })
      .order('pregunta', { ascending: true })
    if (error) return []
    return data.map(mapearFilaPregunta)
  },
}
