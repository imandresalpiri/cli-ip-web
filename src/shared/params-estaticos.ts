/**
 * Con `cacheComponents: true`, un `generateStaticParams` que devuelve `[]`
 * rompe el build entero (`E898`, "all generateStaticParams functions must
 * return at least one result") — no es una advertencia, Next no puede
 * validar en build time que la ruta no tiene accesos dinámicos fuera de un
 * `Suspense` si no tiene ninguna combinación de params para renderizar.
 *
 * Cuando la lista real viene vacía —el estado normal de un catálogo o de un
 * equipo de asesores recién lanzado, no un caso raro— se devuelve un único
 * valor que no existe de verdad. Esa combinación se prerrenderiza y cae
 * directo a `notFound()` dentro de la página (la búsqueda por el campo real
 * no encuentra nada), sin publicarse en ningún lado: el sitemap y los
 * listados leen el repositorio directo, nunca esta función, así que el
 * valor inexistente nunca aparece como enlace. En cuanto haya al menos una
 * fila real, deja de usarse solo.
 *
 * Ver `docs/ESTADO.md` («Descubierto sobre la marcha») y `docs/LANZAMIENTO.md`.
 */
export function paramsOValorInexistente<Fila, Campo extends string>(
  filas: Fila[],
  obtenerValor: (fila: Fila) => string,
  campo: Campo,
  valorInexistente: string,
): Record<Campo, string>[] {
  if (filas.length === 0) return [{ [campo]: valorInexistente } as Record<Campo, string>]
  return filas.map((fila) => ({ [campo]: obtenerValor(fila) }) as Record<Campo, string>)
}
