export type DatosFotoPerfil = {
  imagen: string | null
  imagenes: readonly string[]
}

/**
 * La foto de perfil lateral del lote, la que necesita el plano del hero para
 * dibujar sus puntos y guías (`design/direccion-de-arte.md`, «Home», Datos).
 *
 * Hoy devuelve siempre `null`: `web.vehiculos` publica `imagen` e `imagenes`
 * como URLs sueltas, sin ángulo, etiqueta ni tipo, y el CRM tampoco lo guarda
 * (`catalog_vehicle_images` y `office_vehicle_images` solo tienen
 * `sort_order`; subasta, `image_url…image_url_5` de Copart). Adivinar que la
 * segunda foto es el perfil dibujaría los puntos sobre cualquier ángulo.
 *
 * Es el único lugar donde se conecta esa señal cuando exista: con ella, esta
 * función devuelve la URL de esa foto y el plano pasa solo del modo de
 * respaldo (foto principal sin puntos) al modo con puntos.
 */
export function fotoPerfil(_lote: DatosFotoPerfil): string | null {
  return null
}
