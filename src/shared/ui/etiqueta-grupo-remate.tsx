/** El rótulo de un grupo de lotes de la página («Subastas abiertas · 5»), en
 * mono y versales. Va dentro de un `<h2>` en Rejilla y Lista y de un
 * `<th scope="rowgroup">` en la Tabla: quien lo pone elige el elemento.
 *
 * El grupo de subastas abiertas lleva el cuadrado rojo de 7px que ya usan las
 * promesas del hero — bloque, nunca glifo — porque es lo que está vivo; el
 * inventario y las subastas cerradas van en `--tenue`, sin marcador
 * (`design/arquitectura-informacion-catalogo.md`, C.1 y C.2). */
export function EtiquetaGrupoRemate({
  titulo,
  conteo,
  vivo,
}: {
  titulo: string
  conteo: number
  vivo: boolean
}) {
  return (
    <span className="etiqueta inline-flex items-center gap-2 text-(--tenue)!">
      {vivo ? (
        <span aria-hidden="true" className="bg-rojo inline-block size-[7px] shrink-0" />
      ) : null}
      <span>
        {titulo} · {conteo}
      </span>
    </span>
  )
}
