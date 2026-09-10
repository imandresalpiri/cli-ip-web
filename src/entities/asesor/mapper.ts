import type { Asesor } from './tipos'

/**
 * Forma de una fila de `web.asesores`. Coincide con
 * `Database['web']['Views']['asesores']['Row']` (`src/shared/tipos/web.ts`,
 * generado): Postgres no propaga el `NOT NULL` de las tablas base a través de
 * una vista, así que hasta `id`, `handle` y `nombre` llegan tipados como
 * nullable aunque en la práctica nunca lo sean — se validan con
 * `campoRequerido()`, igual que `entities/vehiculo/mapper.ts`, en vez de
 * asumirlos con un `!`. `orden` no se mapea al dominio: solo ordena la
 * consulta del repositorio y la dirección de arte prohíbe mostrarlo.
 */
export type FilaAsesor = {
  id: string | null
  handle: string | null
  nombre: string | null
  whatsapp: string | null
  avatar: string | null
  cargo: string | null
  bio: string | null
  especialidades: string[] | null
  desde: string | null
  facebook: string | null
  tiktok: string | null
  orden: number | null
}

function campoRequerido<T>(valor: T | null, campo: string): T {
  if (valor == null) throw new Error(`fila de asesor sin ${campo}`)
  return valor
}

export function mapearFilaAsesor(fila: FilaAsesor): Asesor {
  return {
    id: campoRequerido(fila.id, 'id'),
    handle: campoRequerido(fila.handle, 'handle'),
    nombre: campoRequerido(fila.nombre, 'nombre'),
    whatsapp: campoRequerido(fila.whatsapp, 'whatsapp'),
    avatar: fila.avatar,
    cargo: fila.cargo,
    bio: fila.bio,
    especialidades: fila.especialidades,
    desde: fila.desde,
    facebook: fila.facebook,
    tiktok: fila.tiktok,
  }
}
