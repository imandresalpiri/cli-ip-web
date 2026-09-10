import type { Ajustes } from './tipos'

/**
 * Forma de la fila única de `web.ajustes`. Coincide con
 * `Database['web']['Views']['ajustes']['Row']` (`src/shared/tipos/web.ts`,
 * generado): Postgres no propaga el `NOT NULL` de la tabla base a través de
 * una vista, así que hasta `nombre` llega tipado como nullable aunque en la
 * práctica no lo sea — se valida con `campoRequerido()`, igual que
 * `entities/asesor/mapper.ts`. `razon_social` y `nit` sí pueden llegar `null`
 * de verdad: la migración 20260902030000 los agregó y arrancan vacíos hasta
 * que el CRM los cargue.
 */
export type FilaAjustes = {
  nombre: string | null
  lema: string | null
  whatsapp: string | null
  direccion: string | null
  ciudad: string | null
  horario: string | null
  facebook: string | null
  tiktok: string | null
  mostrar_bob: boolean | null
  razon_social: string | null
  nit: string | null
}

function campoRequerido<T>(valor: T | null, campo: string): T {
  if (valor == null) throw new Error(`fila de ajustes sin ${campo}`)
  return valor
}

export function mapearFilaAjustes(fila: FilaAjustes): Ajustes {
  return {
    nombre: campoRequerido(fila.nombre, 'nombre'),
    lema: fila.lema,
    whatsapp: fila.whatsapp,
    direccion: fila.direccion,
    ciudad: fila.ciudad,
    horario: fila.horario,
    facebook: fila.facebook,
    tiktok: fila.tiktok,
    mostrarBob: campoRequerido(fila.mostrar_bob, 'mostrar_bob'),
    razonSocial: fila.razon_social,
    nit: fila.nit,
  }
}
