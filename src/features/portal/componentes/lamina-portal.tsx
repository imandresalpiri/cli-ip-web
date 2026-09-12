import type { ReactNode } from 'react'

type Props = {
  kicker: string
  titulo: string
  bajada: string
  children: ReactNode
  /**
   * `'formulario'` (default) es la columna angosta original, pensada para un
   * único formulario de una columna — login y cambio de clave. `'expediente'`
   * usa 768px, el mismo ancho de columna de lectura que `/guias/[slug]` y
   * `/legales/*`: el expediente muestra foto + datos de vehículo lado a lado
   * y una línea de tiempo, que 500px aprietan; el `--ancho-max` de 1440px del
   * catálogo, en cambio, dejaría vacía una pantalla personal de un cliente.
   */
  ancho?: 'formulario' | 'expediente'
}

const ANCHO_CONTENIDO: Record<NonNullable<Props['ancho']>, string> = {
  formulario: 'max-w-125',
  expediente: 'max-w-3xl',
}

/**
 * El marco de las pantallas del acceso de cliente: la banda de tinta con el
 * bloque rojo que ya usan `/asesores` y el hero de la home, y debajo una
 * columna de contenido. Vive en `features/portal/` y no en `secciones/` porque
 * no es un bloque de la vitrina: nadie llega acá desde el catálogo.
 */
export function LaminaPortal({ kicker, titulo, bajada, children, ancho = 'formulario' }: Props) {
  return (
    <>
      <div className="bg-tinta relative">
        <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
          <div aria-hidden="true" className="bg-rojo mb-6 h-[5px] w-12" />
          <p className="etiqueta text-(--sobre-tinta)!">{kicker}</p>
          <h1 className="display mt-2 text-papel">{titulo}</h1>
          <p className="dato mt-4 max-w-prose text-(--sobre-tinta)">{bajada}</p>
        </div>
      </div>
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <div className={ANCHO_CONTENIDO[ancho]}>{children}</div>
      </div>
    </>
  )
}

/** El mismo control en las tres pantallas: alto de 40px, borde de interacción. */
export const CLASE_CAMPO =
  'dato h-10 w-full min-w-0 rounded-(--radius-chico) border border-(--cota) bg-papel px-3'

export const CLASE_BOTON =
  'etiqueta bg-rojo hover:bg-rojo-oscuro rounded-(--radius) px-5 py-3 text-papel'
