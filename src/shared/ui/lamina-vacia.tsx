import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
  className?: string
}

/**
 * La lámina compartida de «Vacíos y 404» (`design/direccion-de-arte.md`):
 * borde punteado en `--velo`, radio de panel, 16px de aire. La usan el
 * catálogo filtrado a cero, sin asesores, sin guías y sin preguntas — cuatro
 * variantes de contenido sobre el mismo shell, nunca una copia del shell.
 */
export function LaminaVacia({ children, className = '' }: Props) {
  return (
    <div
      className={`border-(--velo) rounded-(--radius-panel) flex flex-col items-center gap-4 border border-dashed p-12 text-center ${className}`}
    >
      {children}
    </div>
  )
}
