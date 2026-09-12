import type { ReactNode } from 'react'

/** El grid de tarjetas de `/asesores` (`design/direccion-de-arte.md`): la
 * composición de cada tarjeta con su botón de contacto vive en `app/`
 * (`secciones` no puede importar `features`), así que este componente solo
 * pone la retícula. */
export function ListaAsesores({ children }: { children: ReactNode }) {
  return <ul className="grid grid-cols-[repeat(auto-fill,minmax(285px,1fr))] gap-6">{children}</ul>
}
