import { cacheLife, cacheTag } from 'next/cache'
import { ErrorDeAsesores } from '@/entities/asesor/errores'
import { mapearFilaAsesor } from '@/entities/asesor/mapper'
import type { AsesorRepositorio } from '@/entities/asesor/repositorio'
import { supabasePublico } from '@/infra/supabase/publico'

// Un asesor sin `whatsapp` no se lista ni tiene perfil: es la misma condición
// que hará 404 su /a/<handle>, y vive acá para que quede en un solo lugar.
// Ver docs/DECISIONES.md.
//
// Un error de Supabase se LANZA, no se devuelve como `[]`/`null`: lo que sale
// de una función con 'use cache' se guarda horas, y una excepción no (Next
// descarta la entrada). Atraparlo acá lo volvería a convertir en «no hay
// asesores» cacheado. Ver docs/DECISIONES.md, 2026-10-09.
function construirConsulta() {
  return supabasePublico.schema('web').from('asesores').select('*').not('whatsapp', 'is', null)
}

export const asesorRepositorio: AsesorRepositorio = {
  async listar() {
    'use cache'
    cacheTag('asesores')
    cacheLife('hours')
    const { data, error } = await construirConsulta()
      .order('orden', { ascending: true, nullsFirst: false })
      .order('nombre', { ascending: true })
    if (error) throw new ErrorDeAsesores(error.message)
    return data.map(mapearFilaAsesor)
  },

  async porHandle(handle) {
    'use cache'
    cacheTag('asesores')
    cacheLife('hours')
    const { data, error } = await construirConsulta().eq('handle', handle).maybeSingle()
    if (error) throw new ErrorDeAsesores(error.message)
    return data ? mapearFilaAsesor(data) : null
  },
}
