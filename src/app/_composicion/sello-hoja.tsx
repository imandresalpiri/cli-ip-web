import { Suspense } from 'react'
import { connection } from 'next/server'
import { selloHoja } from '@/entities/vehiculo/hoja-condicion'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { SelloHoja } from '@/secciones/home/sello-hoja'

async function SelloAlDia({ vehiculo }: { vehiculo: Vehiculo }) {
  await connection()
  // Tras `connection()` esto corre por request, no en el shell prerenderizado
  // (mismo patrón que `lotes-parecidos.tsx`).
  const ahora = new Date()
  return <SelloHoja sello={selloHoja(vehiculo, ahora.getTime())} />
}

/**
 * El sello de la hoja de condición de la home.
 *
 * De una subasta, «Cierra hoy · 3h 12m» depende de "ahora": se calcula por
 * request tras `connection()`, el mismo mecanismo del badge de cierre de las
 * tarjetas (`lotes-parecidos.tsx`), sin JavaScript de cliente. Mientras
 * llega —y si no hay JavaScript— queda el sello calculado con el "ahora" de la
 * página cacheada (`ahoraMs`), que ocupa el mismo lugar: no mueve nada.
 *
 * El de un lote en stock no depende de la hora y va directo en el shell.
 */
export function SelloHojaConectado({ vehiculo, ahoraMs }: { vehiculo: Vehiculo; ahoraMs: number }) {
  const enCache = <SelloHoja sello={selloHoja(vehiculo, ahoraMs)} />
  if (vehiculo.origen !== 'usa') return enCache

  return (
    <Suspense fallback={enCache}>
      <SelloAlDia vehiculo={vehiculo} />
    </Suspense>
  )
}
