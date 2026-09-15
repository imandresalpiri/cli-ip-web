import sanitizeHtml from 'sanitize-html'

/**
 * `web.guias.cuerpo` llega como HTML ya sanitizado por el CRM al guardar —
 * su allowlist es de EDICIÓN, alineada 1:1 con los botones de su editor.
 * Esta es la allowlist de SEGURIDAD del sitio: "nada que ejecute", no "lo
 * que el editor sabe producir". Por eso es más ancha (superset de la de
 * edición) y mucho más estable: no cambia cuando el CRM agrega un botón
 * nuevo. El sitio no confía en que el HTML guardado sea seguro — la clave de
 * servicio, un `psql` o un bug del CRM no pasan por el sanitizador de
 * escritura— y no tiene CSP (`next.config.ts` no declara `headers()`), así
 * que esta pasada es la única red antes de `dangerouslySetInnerHTML`. Ver
 * `docs/DECISIONES.md`.
 */
const ALLOWED_TAGS = Array.from(new Set([...sanitizeHtml.defaults.allowedTags, 'h1', 'h2', 'img']))

const ALLOWED_ATTRIBUTES: sanitizeHtml.IOptions['allowedAttributes'] = {
  ...sanitizeHtml.defaults.allowedAttributes,
  // `decoding="async"` lo inyecta el CRM junto con `width`/`height` para no
  // comerse el presupuesto de LCP con CLS — no viene en el allowlist de
  // atributos por defecto de la librería.
  img: [...(sanitizeHtml.defaults.allowedAttributes['img'] ?? []), 'decoding'],
  // `rel` para el `transformTags` de abajo: sin sumarlo acá, el filtro de
  // atributos posterior al transform se lo comería igual.
  a: [...(sanitizeHtml.defaults.allowedAttributes['a'] ?? []), 'rel'],
}

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ALLOWED_TAGS,
  // Sin `class` ni `style` en ningún tag, a propósito: la tipografía la
  // manda `.cuerpo-guia` (design/tokens.css), nunca el HTML guardado.
  allowedAttributes: ALLOWED_ATTRIBUTES,
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  // Un esquema no permitido (`javascript:`, `data:`…) tira el atributo
  // entero, no solo lo vacía — cubre `href` de `<a>` y `src` de `<img>`.
  allowProtocolRelative: false,
  disallowedTagsMode: 'discard',
  transformTags: {
    a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer' }),
  },
}

/** Última red antes de imprimir HTML guardado. Ver el comentario de arriba. */
export function sanitizarCuerpoGuia(html: string): string {
  return sanitizeHtml(html, SANITIZE_OPTIONS)
}
