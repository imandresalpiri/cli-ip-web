import Link from 'next/link'
import type { Route } from 'next'

type Props = {
  kicker: string
  titulo: string
  copy: string
  href: Route
  textoEnlace: string
}

/**
 * El 404 de «Vacíos y 404» (`design/direccion-de-arte.md`): la única tarjeta
 * en `--color-noche-media`, `404` en Archivo 800/54px al 42 %, botón
 * invertido (papel sobre noche). La usan los tres `not-found.tsx` del sitio
 * — cada uno con su propio copy, nunca reescrito acá.
 */
export function PaginaNoEncontrada({ kicker, titulo, copy, href, textoEnlace }: Props) {
  return (
    <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
      <div className="bg-noche-media rounded-(--radius-panel) mx-auto max-w-150 p-12 text-center">
        <p className="font-display text-papel/42 text-[54px] font-extrabold leading-none">404</p>
        <p className="etiqueta mt-4 text-(--sobre-tinta)!">{kicker}</p>
        <h1 className="display mt-2 text-papel">{titulo}</h1>
        <p className="dato mt-4 text-(--sobre-tinta)">{copy}</p>
        <Link
          href={href}
          className="etiqueta bg-papel hover:bg-papel-hondo mt-6 inline-flex h-12 items-center px-6 text-carbon"
        >
          {textoEnlace}
        </Link>
      </div>
    </div>
  )
}
