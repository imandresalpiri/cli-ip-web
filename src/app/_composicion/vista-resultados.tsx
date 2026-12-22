import { agruparSegunOrden } from '@/entities/vehiculo/agrupar-por-remate'
import { TAMANO_PAGINA_CATALOGO } from '@/entities/vehiculo/paginacion'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { CasillaComparar } from '@/features/catalogo/componentes/casilla-comparar'
import { TablaVehiculos } from '@/features/catalogo/componentes/tabla-vehiculos'
import type { EstadoUrlCatalogo, VistaCatalogo } from '@/features/catalogo/esquemas/filtros'
import { ListaVehiculos } from '@/secciones/catalogo/lista-vehiculos'
import { RejillaVehiculos } from '@/secciones/catalogo/rejilla-vehiculos'

type Props = {
  vista: VistaCatalogo
  datos: Vehiculo[]
  estado: EstadoUrlCatalogo
  basePath: string
  /** Total de lotes que cumplen los filtros (no solo los de la página): la
   * Tabla lo usa para decir «página 1 de 3» en su título accesible. */
  total?: number
  /** `/vehiculos` la pasa, `/a/[handle]` no: ese perfil nunca tuvo bandeja de
   * comparación y no va a tener (docs/DECISIONES.md, 2026-09-16). Vive acá,
   * no en `secciones/` ni en `features/`, porque necesita `TablaVehiculos`/
   * `CasillaComparar` (de `features/`) **y** `RejillaVehiculos`/
   * `ListaVehiculos` (de `secciones/`) a la vez — ninguna de las dos capas
   * puede importar a la otra, solo `app/`, la raíz de composición. */
  conComparador?: boolean
  /** `/a/[handle]` la pasa: sus fichas recuerdan de qué perfil vino el
   * visitante (`shared/ruta-ficha.ts`). */
  asesorHandle?: string
}

/** El interruptor de vista de los mismos datos ya paginados/ordenados
 * (`design/direccion-de-arte.md`, `/vehiculos`). Compartido entre
 * `/vehiculos` y `/a/[handle]`. */
export function VistaResultados({
  vista,
  datos,
  estado,
  basePath,
  total,
  conComparador = false,
  asesorHandle,
}: Props) {
  const casillaComparar = conComparador
    ? (idComparacion: string, etiqueta: string) => (
        <CasillaComparar
          id={idComparacion}
          comparar={estado.comparar ?? []}
          estado={estado}
          basePath={basePath}
          etiqueta={etiqueta}
        />
      )
    : undefined

  // Solo con el orden por cierre (el default) la página se agrupa en
  // subastas abiertas e inventario sin remate (las cerradas no se muestran)
  // (`design/arquitectura-informacion-catalogo.md`, C.2). El reloj se lee acá:
  // `agruparSegunOrden` es pura y este árbol ya cuelga de `searchParams`.
  const grupos = agruparSegunOrden(datos, estado.orden, new Date().getTime())

  switch (vista) {
    case 'tabla':
      return (
        <TablaVehiculos
          grupos={grupos}
          estado={estado}
          basePath={basePath}
          totalPaginas={total ? Math.ceil(total / TAMANO_PAGINA_CATALOGO) : undefined}
          casillaComparar={casillaComparar}
          asesorHandle={asesorHandle}
        />
      )
    case 'lista':
      return (
        <ListaVehiculos
          grupos={grupos}
          casillaComparar={casillaComparar}
          asesorHandle={asesorHandle}
        />
      )
    case 'rejilla':
      return (
        <RejillaVehiculos
          grupos={grupos}
          casillaComparar={casillaComparar}
          asesorHandle={asesorHandle}
        />
      )
  }
}
