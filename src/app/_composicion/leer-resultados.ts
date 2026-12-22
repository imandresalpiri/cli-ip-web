import { sinCerradas } from '@/entities/vehiculo/estado-remate'
import type { OrdenCatalogo } from '@/entities/vehiculo/orden'
import type { FiltrosVehiculo } from '@/entities/vehiculo/repositorio'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { vehiculoRepositorio } from '@/infra/repositorios/vehiculos'

export type ResultadosCatalogo = {
  datos: Vehiculo[]
  total: number
  /** La página que de verdad se muestra: la pedida, o la primera si todo lo de
   * la pedida cerró después de guardarse. */
  pagina: number
}

/**
 * Una página del catálogo lista para dibujar. La lectura está cacheada
 * (minutos) y el paso del tiempo no la avisa: lo que cerró desde que se guardó
 * se descarta acá, con la hora de este momento, y el total baja en lo
 * descartado. Si con eso la página queda vacía y no era la primera, se corrige
 * a la primera (mismo criterio que `paginaValida`).
 *
 * Se llama después de leer `searchParams`: `Date.now()` ya no está en el shell
 * prerenderizado.
 */
export async function leerResultados(
  filtros: FiltrosVehiculo,
  { pagina, orden }: { pagina: number; orden: OrdenCatalogo },
): Promise<ResultadosCatalogo> {
  const ahoraMs = Date.now()

  async function leer(numero: number): Promise<ResultadosCatalogo> {
    const { datos, total } = await vehiculoRepositorio.listar(filtros, { pagina: numero, orden })
    const vigentes = sinCerradas(datos, ahoraMs)
    return {
      datos: vigentes,
      total: Math.max(0, total - (datos.length - vigentes.length)),
      pagina: numero,
    }
  }

  const pedida = await leer(pagina)
  return pedida.datos.length === 0 && pagina > 1 ? leer(1) : pedida
}
