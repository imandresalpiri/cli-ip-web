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
    etiqueta: 'Precio',
    ariaSort: activaAsc ? 'ascending' : activaDesc ? 'descending' : 'none',
    href: serializar(basePath, { ...estado, orden: siguiente, pagina: null }),
    flecha: activaAsc ? '↑' : activaDesc ? '↓' : null,
  }
}

// Las cinco columnas ordenables mapean a los seis `ORDENES_CATALOGO` que ya
// existen (ver docs/DECISIONES.md): "Lote" no tiene criterio propio, así que
// toma el único que sobra, `recientes`; "Precio" alterna entre sus dos.
export function columnasOrden(estado: EstadoUrlCatalogo, basePath: string) {
  return {
    lote: columnaSimple({
      estado,
      basePath,
      orden: 'recientes',
      etiqueta: 'Lote',
      direccion: 'descending',
      flecha: '↓',
    }),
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

export function EncabezadoTabla({ columnas }: { columnas: ReturnType<typeof columnasOrden> }) {
  return (
    <thead className="bg-noche-media text-papel/78 sticky top-0 z-10 text-[9.5px] uppercase tracking-[0.12em]">
      <tr>
        <th scope="col" className="px-3 py-2">
          <span className="sr-only">Comparar</span>
        </th>
        <EncabezadoOrdenable columna={columnas.lote} />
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
        <EncabezadoOrdenable columna={columnas.precio} />
      </tr>
    </thead>
  )
}
