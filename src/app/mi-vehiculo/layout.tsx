import type { Metadata } from 'next'

/**
 * Nada del portal se cachea ni se prerenderiza: un `'use cache'` acá serviría el
 * expediente de una persona a otra. El dinamismo lo dan `cookies()` y
 * `await connection()` en cada página.
 *
 * Ninguno de los dos exports que uno esperaría acá es posible: con
 * `cacheComponents: true`, tanto `dynamic` como **`runtime`** son error de
 * build. El segundo tampoco hace falta — en ese modo Next no deja optar por
 * edge en ningún segmento, así que todo corre en Node.js por defecto, que es lo
 * que `.claude/rules/portal.md` quería asegurar al pedir `runtime = 'nodejs'`.
 */
export const metadata: Metadata = {
  title: 'Acceso de cliente',
  robots: { index: false, follow: false },
}

export default function LayoutPortal({ children }: LayoutProps<'/mi-vehiculo'>) {
  return children
}
