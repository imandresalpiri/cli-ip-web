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

// Solo dos columnas propias quedan ordenables por encabezado desde el
// presupuesto de columnas de `design/direccion-de-arte.md`: Año y Km
// perdieron su columna (se funden en la ficha bajo el título) y con ella su
// flecha — se ordenan igual, pero solo desde el `<summary>` de
// `SelectorOrden`, mismo camino que ya tenía `recientes` desde que se retiró
// "Lote" (docs/DECISIONES.md).
export function columnasOrden(estado: EstadoUrlCatalogo, basePath: string) {
  return {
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

// `table-fixed` con anchos explícitos, no `auto`: con `auto` el contenido
// decide (una etiqueta larga de faceta o un badge sin partir ensancha la
// columna) y eso es justo lo que desbordaba la tabla a `min-width: 1320px`.
// Presupuesto completo, decidido junto al ancho fijo del panel, en
// `design/direccion-de-arte.md` (`/vehiculos`, «Tabla»). Vehículo es la única
// columna sin ancho propio: en `table-fixed`, la columna sin `width` se queda
// con lo que sobra del total.
export function ColgroupTabla({ conComparador }: { conComparador: boolean }) {
  return (
    <colgroup>
      {conComparador ? <col className="w-11" /> : null}
      <col className="w-12" />
      <col />
      <col className="w-22" />
      <col className="w-48" />
      <col className="w-21" />
      <col className="w-22" />
      <col className="w-42" />
    </colgroup>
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
          <th scope="col" className="px-2 py-2">
            <span className="sr-only">Comparar</span>
          </th>
        ) : null}
        <th scope="col" className="px-2 py-2 text-left font-normal">
          Foto
        </th>
        <th scope="col" className="px-3 py-2 text-left font-normal">
          Vehículo
        </th>
        <th scope="col" className="px-2 py-2 text-left font-normal">
          Condición
        </th>
        <th scope="col" className="px-3 py-2 text-left font-normal">
          R&amp;A / Llave
        </th>
        <EncabezadoOrdenable columna={columnas.cierra} />
        <th scope="col" className="px-2 py-2 text-right font-normal">
          Valor en origen
        </th>
        <EncabezadoOrdenable columna={columnas.precio} />
      </tr>
    </thead>
  )
}
