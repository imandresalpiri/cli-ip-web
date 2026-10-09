import type { ReactNode } from 'react'
import { type ClaveGrupo, tituloGrupo } from '@/entities/vehiculo/agrupar-por-remate'
import { EtiquetaGrupoRemate } from '@/shared/ui/etiqueta-grupo-remate'

/** Un grupo de lotes de Rejilla o Lista: una `<section>` con su encabezado
 * (un `<h2>` real, visualmente chico) cuando la página tiene más de un grupo.
 * Con un solo grupo —o sin agrupar— no hay encabezado ni `<section>`: los
 * lotes van tal cual (`design/arquitectura-informacion-catalogo.md`, C.2). */
export function SeccionGrupo({
  clave,
  conteo,
  conEncabezado,
  children,
}: {
  clave: ClaveGrupo
  conteo: number
  conEncabezado: boolean
  children: ReactNode
}) {
  const titulo = tituloGrupo(clave)
  if (!conEncabezado || titulo == null) return <>{children}</>

  const id = `grupo-${clave}`
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-3">
        <EtiquetaGrupoRemate titulo={titulo} conteo={conteo} vivo={clave === 'subastas-abiertas'} />
      </h2>
      {children}
    </section>
  )
}
