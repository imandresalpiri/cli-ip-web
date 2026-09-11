type Entorno = { NEXT_PUBLIC_SITE_URL?: string | undefined; NODE_ENV?: string | undefined }

/**
 * Sin `NEXT_PUBLIC_SITE_URL`, un build de producción compila igual y deja el
 * sitemap, cada enlace canónico (`metadataBase`) y cada `@id` de JSON-LD del
 * sitio entero apuntando a `localhost` — sin ningún síntoma hasta que alguien
 * audita el sitemap a mano (ver `docs/LANZAMIENTO.md`). Un build que no
 * arranca es mucho más barato de detectar que uno que despliega bien y no se
 * indexa, así que fuera de un build de producción real esto lanza en vez de
 * degradar en silencio. Fuera de producción (`pnpm dev`, `pnpm test`) el
 * respaldo a `localhost` es intencional: nadie completa esa variable solo
 * para levantar el sitio en su máquina.
 */
export function resolverUrlSitio(env: Entorno): string {
  if (env.NEXT_PUBLIC_SITE_URL) return env.NEXT_PUBLIC_SITE_URL
  if (env.NODE_ENV === 'production') {
    throw new Error(
      'NEXT_PUBLIC_SITE_URL no está definida en un build de producción. De ella dependen el ' +
        'sitemap, los enlaces canónicos y todos los @id del JSON-LD del sitio.',
    )
  }
  return 'http://localhost:3000'
}

export const urlSitio = resolverUrlSitio(process.env)

/**
 * El único lugar que arma el `@id` de la `Organization`: lo usan tanto
 * `entities/ajustes/jsonld.ts` (como `@id` propio) como `entities/asesor/jsonld.ts`
 * (como referencia en `Person.worksFor`), que no se importan entre sí.
 */
export function idOrganizacion(urlSitio: string) {
  return `${urlSitio}#organizacion`
}
