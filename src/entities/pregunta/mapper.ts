import type { Pregunta } from './tipos'

/**
 * Forma de una fila de `web.faqs`. Coincide con
 * `Database['web']['Views']['faqs']['Row']` (`src/shared/tipos/web.ts`,
 * generado): Postgres no propaga el `NOT NULL` de la tabla base a través de
 * la vista, así que `pregunta` y `respuesta` llegan tipadas como nullable
 * aunque en la práctica nunca lo sean — se validan con `campoRequerido()`,
 * igual que `entities/asesor/mapper.ts`. `categoria` y `orden` no se mapean
 * al dominio: `categoria` organiza la carga en el CRM y no es dato para
 * mostrar, `orden` solo ordena la consulta del repositorio — mismo criterio
 * que `orden` en `entities/asesor/mapper.ts`.
 */
export type FilaPregunta = {
  pregunta: string | null
  respuesta: string | null
  categoria: string | null
  orden: number | null
}

function campoRequerido<T>(valor: T | null, campo: string): T {
  if (valor == null) throw new Error(`fila de pregunta sin ${campo}`)
  return valor
}

export function mapearFilaPregunta(fila: FilaPregunta): Pregunta {
  return {
    pregunta: campoRequerido(fila.pregunta, 'pregunta'),
    respuesta: campoRequerido(fila.respuesta, 'respuesta'),
  }
}
