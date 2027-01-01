import { createSerializer } from 'nuqs/server'
import { formatearMiles } from '@/shared/precio'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import { type EstadoUrlCatalogo, parsersFiltrosCatalogo } from '../esquemas/filtros'

const serializar = createSerializer(parsersFiltrosCatalogo)

const ETIQUETAS_ORIGEN: Record<OrigenVehiculo, string> = {
  usa: 'Subasta EE. UU.',
  china: 'Catálogo China',
  oficina: 'En oficina',
}

type Chip = { id: string; etiqueta: string; href: string }

function chipsDeLista(
  estado: EstadoUrlCatalogo,
  basePath: string,
  campo: 'origen' | 'marca' | 'carroceria' | 'dano' | 'codigoTitulo',
  formatear: (valor: string) => string = (v) => v,
): Chip[] {
  const valores = estado[campo] ?? []
  return valores.map((valor) => {
    const restantes = valores.filter((actual) => actual !== valor)
    return {
      id: `${campo}:${valor}`,
      etiqueta: formatear(valor),
      href: serializar(basePath, {
        ...estado,
        [campo]: restantes.length ? restantes : null,
        pagina: null,
      }),
    }
  })
}

function chipsBooleanos(estado: EstadoUrlCatalogo, basePath: string): Chip[] {
  const chips: Chip[] = []
  if (estado.enciendeYAnda) {
    chips.push({
      id: 'enciendeYAnda',
      etiqueta: 'Enciende y anda',
      href: serializar(basePath, { ...estado, enciendeYAnda: null, pagina: null }),
    })
  }
  if (estado.tieneLlave) {
    chips.push({
      id: 'tieneLlave',
      etiqueta: 'Tiene llave',
      href: serializar(basePath, { ...estado, tieneLlave: null, pagina: null }),
    })
  }
  return chips
}

function chipDePrecio(estado: EstadoUrlCatalogo, basePath: string): Chip | null {
  if (estado.precioMin == null && estado.precioMax == null) return null
  const desde = estado.precioMin != null ? formatearMiles(estado.precioMin) : ''
  const hasta = estado.precioMax != null ? formatearMiles(estado.precioMax) : ''
  return {
    id: 'precio',
    // Un solo `$us`, como `shared/precio.ts#formatearPrecioUsd` — no uno por
    // extremo, que con los dos puestos leía "$us 20.000 – $us 10.000".
    etiqueta: `Puesto en Bolivia: $us ${[desde, hasta].filter(Boolean).join(' – ')}`,
    // `incluirSinPrecio` es un modificador del rango, no un filtro propio: no
    // tiene chip aparte, y quitar el rango también lo limpia — si no,
    // quedaría "activo" sin ningún chip que lo muestre.
    href: serializar(basePath, {
      ...estado,
      precioMin: null,
      precioMax: null,
      incluirSinPrecio: null,
      pagina: null,
    }),
  }
}

function chipDeBusqueda(estado: EstadoUrlCatalogo, basePath: string): Chip | null {
  if (!estado.q) return null
  return {
    id: 'q',
    etiqueta: `«${estado.q}»`,
    href: serializar(basePath, { ...estado, q: null, pagina: null }),
  }
}

function construirChips(estado: EstadoUrlCatalogo, basePath: string): Chip[] {
  return [
    ...chipsDeLista(estado, basePath, 'origen', (v) => ETIQUETAS_ORIGEN[v as OrigenVehiculo]),
    ...chipsDeLista(estado, basePath, 'marca'),
    ...chipsDeLista(estado, basePath, 'carroceria'),
    ...chipsDeLista(estado, basePath, 'dano'),
    ...chipsDeLista(estado, basePath, 'codigoTitulo'),
    ...chipsBooleanos(estado, basePath),
    ...[chipDePrecio(estado, basePath), chipDeBusqueda(estado, basePath)].filter(
      (chip): chip is Chip => chip != null,
    ),
  ]
}

function hrefLimpiarTodo(estado: EstadoUrlCatalogo, basePath: string): string {
  return serializar(basePath, {
    ...estado,
    origen: null,
    marca: null,
    carroceria: null,
    dano: null,
    codigoTitulo: null,
    enciendeYAnda: null,
    tieneLlave: null,
    anio: null,
    combustible: null,
    transmision: null,
    precioMin: null,
    precioMax: null,
    incluirSinPrecio: null,
    q: null,
    pagina: null,
  })
}

type Props = { estado: EstadoUrlCatalogo; basePath: string }

export function ChipsFiltroActivo({ estado, basePath }: Props) {
  const chips = construirChips(estado, basePath)
  if (chips.length === 0) return null

  return (
    <ul className="flex flex-wrap items-center gap-2" aria-label="Filtros activos">
      {chips.map((chip) => (
        <li key={chip.id}>
          <a
            href={chip.href}
            rel="nofollow"
            className="dato rounded-pildora flex items-center gap-1.5 border border-(--cota) px-3 py-1"
            style={{ background: '#E8F1F8' }}
          >
            {chip.etiqueta}
            <span
              aria-hidden
              className="text-papel flex size-4 items-center justify-center rounded-full"
              style={{ background: 'var(--color-tinta)' }}
            >
              ×
            </span>
          </a>
        </li>
      ))}
      <li>
        <a href={hrefLimpiarTodo(estado, basePath)} rel="nofollow" className="etiqueta text-rojo">
          QUITAR TODOS
        </a>
      </li>
    </ul>
  )
}
