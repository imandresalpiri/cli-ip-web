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

  switch (vista) {
    case 'tabla':
      return (
        <TablaVehiculos
          vehiculos={datos}
          estado={estado}
          basePath={basePath}
          totalPaginas={total ? Math.ceil(total / TAMANO_PAGINA_CATALOGO) : undefined}
          casillaComparar={casillaComparar}
        />
      )
    case 'lista':
      return <ListaVehiculos vehiculos={datos} casillaComparar={casillaComparar} />
    case 'rejilla':
      return <RejillaVehiculos vehiculos={datos} casillaComparar={casillaComparar} />
  }
}
