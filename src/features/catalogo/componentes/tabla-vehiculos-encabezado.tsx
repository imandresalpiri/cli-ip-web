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

// Dos encabezados ordenables, como el selector de orden y con el mismo
// `?orden=`: ordenar por columna es ordenar el catálogo entero, nunca solo la
// página (`design/arquitectura-informacion-catalogo.md`, C.3). «Puesto en
// Bolivia» alterna ↑/↓; «Estado» ordena por cierre más próximo (↑). Año, km y
// recientes siguen solo en el `<summary>` de `SelectorOrden`.
export function columnasOrden(estado: EstadoUrlCatalogo, basePath: string) {
  return {
    estado: columnaSimple({
      estado,
      basePath,
      orden: 'cierre',
      etiqueta: 'Estado',
      direccion: 'ascending',
      flecha: '↑',
    }),
    precio: columnaPrecio(estado, basePath),
  }
}

const TH = 'px-3 py-2 font-normal'

function EncabezadoOrdenable({
  columna,
  alinear,
  titulo,
}: {
  columna: ColumnaOrden
  alinear: 'left' | 'right'
  titulo: string
}) {
  return (
    <th
      scope="col"
      aria-sort={columna.ariaSort}
      className={`${TH} ${alinear === 'right' ? 'text-right' : 'text-left'}`}
    >
      <a
        href={columna.href}
        rel="nofollow"
        title={titulo}
        className={`hover:text-papel inline-flex min-h-6 items-center gap-1 ${alinear === 'right' ? 'flex-row-reverse' : ''}`}
      >
        {columna.etiqueta}
        {columna.flecha ? <span aria-hidden="true">{columna.flecha}</span> : null}
      </a>
    </th>
  )
}

/** Anchos de la tabla por tramo del contenedor de resultados (no de la
 * ventana: con el panel lateral de 270 px, la columna mide 338 a 375, 403 a
 * 768, 874 a 1280): Vehículo es la única elástica desde amplio. «Puesto en
 * Bolivia» mide 256 px en muy amplio, no los 216 del documento: el rango a
 * `--paso-1` (24 px) ocupa 223 px medidos, sin contar el relleno de la
 * celda. En estrecho
 * y medio la suma pasa del contenedor y la tabla se desplaza, con Vehículo
 * fijo a la izquierda y «Puesto en Bolivia» ya a la vista; desde amplio no
 * desplaza. */
export function ColgroupTabla() {
  return (
    <colgroup>
      <col className="w-41 @min-[640px]:w-60 @min-[860px]:w-auto" />
      <col className="w-30 @min-[640px]:w-46 @min-[860px]:w-50 @min-[1024px]:w-64" />
      <col className="w-28 @min-[860px]:w-30 @min-[1024px]:w-35" />
      <col className="w-50 @min-[860px]:w-54 @min-[1024px]:w-70" />
    </colgroup>
  )
}

export function EncabezadoTabla({ columnas }: { columnas: ReturnType<typeof columnasOrden> }) {
  return (
    <thead className="bg-noche-media text-papel/78 @min-[860px]:sticky @min-[860px]:top-0 z-20 text-[9.5px] uppercase tracking-[0.12em]">
      <tr>
        <th
          scope="col"
          className={`${TH} bg-noche-media sticky left-0 z-10 text-left @min-[860px]:rounded-tl-[11px]`}
        >
          Vehículo
        </th>
        <EncabezadoOrdenable
          columna={columnas.precio}
          alinear="right"
          titulo="Ordenar por precio puesto en Bolivia"
        />
        <EncabezadoOrdenable
          columna={columnas.estado}
          alinear="left"
          titulo="Ordenar por cierre más próximo"
        />
        <th scope="col" className={`${TH} text-left @min-[860px]:rounded-tr-[11px]`}>
          Condición
        </th>
      </tr>
    </thead>
  )
}
