import { createSerializer } from 'nuqs/server'
import type { OrdenCatalogo } from '@/entities/vehiculo/orden'
import { type EstadoUrlCatalogo, parsersFiltrosCatalogo } from '../esquemas/filtros'

const serializar = createSerializer(parsersFiltrosCatalogo)

type ColumnaOrden = {
  etiqueta: string
  ariaSort: 'ascending' | 'descending' | 'none'
  href: string
  flecha: '↑' | '↓' | null
}

function columnaSimple(opciones: {
  estado: EstadoUrlCatalogo
  basePath: string
  orden: OrdenCatalogo
  etiqueta: string
  direccion: 'ascending' | 'descending'
  flecha: '↑' | '↓'
}): ColumnaOrden {
  const { estado, basePath, orden, etiqueta, direccion, flecha } = opciones
  const activa = estado.orden === orden
  return {
    etiqueta,
    ariaSort: activa ? direccion : 'none',
    href: serializar(basePath, { ...estado, orden, pagina: null }),
    flecha: activa ? flecha : null,
  }
}

// Precio es la única columna con dos direcciones: el mismo enlace alterna
// entre las dos, en vez de tener un criterio fijo como las otras cuatro.
function columnaPrecio(estado: EstadoUrlCatalogo, basePath: string): ColumnaOrden {
  const activaAsc = estado.orden === 'precio_asc'
  const activaDesc = estado.orden === 'precio_desc'
  const siguiente: OrdenCatalogo = activaAsc ? 'precio_desc' : 'precio_asc'
  return {
    etiqueta: 'Puesto en Bolivia',
    ariaSort: activaAsc ? 'ascending' : activaDesc ? 'descending' : 'none',
    href: serializar(basePath, { ...estado, orden: siguiente, pagina: null }),
    flecha: activaAsc ? '↑' : activaDesc ? '↓' : null,
  }
}

// Las cuatro columnas ordenables mapean a cinco de los seis `ORDENES_CATALOGO`
// que ya existen (ver docs/DECISIONES.md): "Precio" alterna entre sus dos. El
// sexto criterio, `recientes` ("Recién publicados"), ya no tiene un encabezado
// de tabla propio desde que se retiró la columna "Lote" — sigue alcanzable
// desde `SelectorOrden`, el `<select>` de orden que ya lista los seis.
export function columnasOrden(estado: EstadoUrlCatalogo, basePath: string) {
  return {
    anio: columnaSimple({
      estado,
      basePath,
      orden: 'anio',
      etiqueta: 'Año',
      direccion: 'descending',
      flecha: '↓',
    }),
    km: columnaSimple({
      estado,
      basePath,
      orden: 'km',
      etiqueta: 'Km',
      direccion: 'ascending',
      flecha: '↑',
    }),
    cierra: columnaSimple({
      estado,
      basePath,
      orden: 'cierre',
      etiqueta: 'Cierra',
      direccion: 'ascending',
      flecha: '↑',
    }),
    precio: columnaPrecio(estado, basePath),
  }
}

function EncabezadoOrdenable({ columna }: { columna: ColumnaOrden }) {
  return (
    <th scope="col" aria-sort={columna.ariaSort} className="px-3 py-2 text-left font-normal">
      <a href={columna.href} className="hover:text-papel inline-flex items-center gap-1">
        {columna.etiqueta}
        {columna.flecha ? <span aria-hidden="true">{columna.flecha}</span> : null}
      </a>
    </th>
  )
}

export function EncabezadoTabla({
  columnas,
  conComparador,
}: {
  columnas: ReturnType<typeof columnasOrden>
  conComparador: boolean
}) {
  return (
    <thead className="bg-noche-media text-papel/78 sticky top-0 z-10 text-[9.5px] uppercase tracking-[0.12em]">
      <tr>
        {conComparador ? (
          <th scope="col" className="px-3 py-2">
            <span className="sr-only">Comparar</span>
          </th>
        ) : null}
        <th scope="col" className="px-3 py-2 text-left font-normal">
          Foto
        </th>
        <th scope="col" className="px-3 py-2 text-left font-normal">
          Vehículo
        </th>
        <EncabezadoOrdenable columna={columnas.anio} />
        <EncabezadoOrdenable columna={columnas.km} />
        <th scope="col" className="px-3 py-2 text-left font-normal">
          Daño
        </th>
        <th scope="col" className="px-3 py-2 text-left font-normal">
          Título
        </th>
        <th scope="col" className="px-3 py-2 text-left font-normal">
          R&amp;A
        </th>
        <th scope="col" className="px-3 py-2 text-left font-normal">
          Llave
        </th>
        <th scope="col" className="px-3 py-2 text-left font-normal">
          Ubicación
        </th>
        <EncabezadoOrdenable columna={columnas.cierra} />
        <th scope="col" className="px-3 py-2 text-right font-normal">
          Valor en origen
        </th>
        <EncabezadoOrdenable columna={columnas.precio} />
      </tr>
    </thead>
  )
}
