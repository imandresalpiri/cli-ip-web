export const urlSitio = process.env['NEXT_PUBLIC_SITE_URL'] ?? 'http://localhost:3000'

/**
 * El único lugar que arma el `@id` de la `Organization`: lo usan tanto
 * `entities/ajustes/jsonld.ts` (como `@id` propio) como `entities/asesor/jsonld.ts`
 * (como referencia en `Person.worksFor`), que no se importan entre sí.
 */
export function idOrganizacion(urlSitio: string) {
  return `${urlSitio}#organizacion`
}
