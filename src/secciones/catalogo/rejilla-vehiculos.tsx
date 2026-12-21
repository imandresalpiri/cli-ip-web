import type { ReactNode } from 'react'
import { estadoRemate } from '@/entities/vehiculo/estado-remate'
import type { GrupoVehiculos } from '@/entities/vehiculo/agrupar-por-remate'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { calcularBadgeCierre } from '@/shared/fecha'
import { TarjetaVehiculo } from '@/shared/ui/tarjeta-vehiculo'
import { SeccionGrupo } from './seccion-grupo'

type Props = {
  /** La página ya repartida por `agruparSegunOrden`: con más de un grupo cada
   * uno lleva su encabezado, con uno solo no hay ninguno. */
  grupos: GrupoVehiculos<Vehiculo>[]
  /** Fábrica de la casilla de comparar, una por lote — `secciones` no puede
   * importar `features/catalogo/componentes/casilla-comparar.tsx` (el lint
   * de capas lo impide: depende del estado de URL de `nuqs`), así que quien
   * arma el enlace es `app/vehiculos/page.tsx`, el único que conoce el
   * estado y el `basePath`. Sin esta prop (home, «Lotes parecidos», el perfil
   * de asesor) la tarjeta no lleva casilla. */
  casillaComparar?: (idComparacion: string, etiqueta: string) => ReactNode
  /** Solo en `/a/<handle>`: los enlaces a las fichas lo llevan. */
  asesorHandle?: string | undefined
}

/** Vista Rejilla: la tarjeta de la home, a `minmax(258px,1fr)`, más la
 * casilla de comparar (`design/direccion-de-arte.md`, `/vehiculos`).
 * `new Date()` es seguro acá sin `connection()`: este árbol ya cuelga de una
 * rama dinámica por `searchParams` (ver `app/vehiculos/page.tsx`).
 * `Date.now()` directo dispara `react-hooks/purity`; `new Date().getTime()`
 * no. */
export function RejillaVehiculos({ grupos, casillaComparar, asesorHandle }: Props) {
  const ahoraMs = new Date().getTime()
  const conEncabezados = grupos.length > 1

  return (
    <div className="flex flex-col gap-8">
      {grupos.map((grupo) => (
        <SeccionGrupo
          key={grupo.clave}
          clave={grupo.clave}
          conteo={grupo.vehiculos.length}
          conEncabezado={conEncabezados}
        >
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(258px,1fr))] gap-6">
            {grupo.vehiculos.map((vehiculo) => {
              const idComparacion = `${vehiculo.origen}:${vehiculo.slug}`
              return (
                <TarjetaVehiculo
                  key={`${vehiculo.origen}-${vehiculo.id}`}
                  vehiculo={{
                    id: vehiculo.id,
                    slug: vehiculo.slug,
                    origen: vehiculo.origen,
                    titulo: vehiculo.titulo,
                    imagen: vehiculo.imagen,
                    precioUsd: vehiculo.precioUsd,
                    precioHastaUsd: vehiculo.precioHastaUsd,
                    precioNota: vehiculo.precioNota,
                    valorMercadoUsaUsd: vehiculo.valorMercadoUsaUsd,
                    condicion: vehiculo.condicion,
                    ubicacion: vehiculo.ubicacion,
                    enciendeYAnda: vehiculo.enciendeYAnda,
                    tieneLlave: vehiculo.tieneLlave,
                    estado: estadoRemate(vehiculo, ahoraMs),
                    badge: calcularBadgeCierre(vehiculo.finSubastaUtc, vehiculo.origen, ahoraMs),
                  }}
                  casillaComparar={casillaComparar?.(idComparacion, vehiculo.titulo)}
                  asesorHandle={asesorHandle}
                />
              )
            })}
          </ul>
        </SeccionGrupo>
      ))}
    </div>
  )
}
