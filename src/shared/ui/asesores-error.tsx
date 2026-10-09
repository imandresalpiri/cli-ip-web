import { LaminaVacia } from './lamina-vacia'

type Props = {
  /** Ruta que se vuelve a pedir al reintentar. Enlace nativo: recarga de verdad. */
  href: string
}

/** «Vacíos y 404» (`design/direccion-de-arte.md`): la lectura del equipo
 * falló. Es otro estado que «Sin asesores» — acá hay equipo, no se pudo
 * leer — y por eso no lleva el botón de contacto: el turno tampoco se
 * podría asignar con la misma base caída. */
export function AsesoresError({ href }: Props) {
  return (
    <LaminaVacia className="min-h-64 justify-center">
      <p role="alert" className="etiqueta max-w-prose">
        No pudimos cargar al equipo en este momento.
      </p>
      {/* Enlace nativo y no `next/link`: tiene que pedir la ruta de nuevo al servidor. */}
      <a href={href} className="etiqueta underline underline-offset-4 hover:text-tinta-oscura">
        Reintentar
      </a>
    </LaminaVacia>
  )
}
