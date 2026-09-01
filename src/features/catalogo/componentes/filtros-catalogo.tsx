'use client'

import { useQueryStates } from 'nuqs'
import type { OpcionesFiltro } from '@/entities/vehiculo/repositorio'
import { ORIGENES_VEHICULO, type OrigenVehiculo } from '@/shared/tipos/dominio'
import { parsersFiltrosCatalogo } from '../esquemas/filtros'

const ETIQUETAS_ORIGEN: Record<OrigenVehiculo, string> = {
  usa: 'Subasta EE. UU.',
  china: 'Catálogo China',
  oficina: 'En oficina',
}

const FILTROS_VACIOS = {
  origen: null,
  marca: null,
  anio: null,
  carroceria: null,
  combustible: null,
  transmision: null,
  precioMin: null,
  precioMax: null,
}

type CampoSelectProps = {
  etiqueta: string
  valor: string
  opciones: readonly string[]
  formatearEtiqueta?: (valor: string) => string
  onCambiar: (valor: string) => void
}

function CampoSelect({
  etiqueta,
  valor,
  opciones,
  formatearEtiqueta,
  onCambiar,
}: CampoSelectProps) {
  return (
    <label className="etiqueta flex flex-col gap-1">
      {etiqueta}
      <select
        value={valor}
        onChange={(evento) => onCambiar(evento.target.value)}
        className="dato h-10 border border-[color:var(--regla)] bg-[color:var(--color-papel)] px-2"
      >
        <option value="">Todos</option>
        {opciones.map((opcion) => (
          <option key={opcion} value={opcion}>
            {formatearEtiqueta ? formatearEtiqueta(opcion) : opcion}
          </option>
        ))}
      </select>
    </label>
  )
}

type CampoNumeroProps = {
  etiqueta: string
  valor: number | null
  onCambiar: (valor: number | null) => void
}

function CampoNumero({ etiqueta, valor, onCambiar }: CampoNumeroProps) {
  return (
    <label className="etiqueta flex flex-col gap-1">
      {etiqueta}
      <input
        type="number"
        inputMode="numeric"
        min={0}
        value={valor ?? ''}
        onChange={(evento) => onCambiar(evento.target.value ? Number(evento.target.value) : null)}
        className="dato h-10 border border-[color:var(--regla)] bg-[color:var(--color-papel)] px-2"
      />
    </label>
  )
}

type Props = { opciones: OpcionesFiltro }

export function FiltrosCatalogo({ opciones }: Props) {
  const [filtros, setFiltros] = useQueryStates(parsersFiltrosCatalogo, { shallow: false })

  return (
    <form
      aria-label="Filtrar catálogo"
      className="grid grid-cols-2 gap-4 py-6 sm:grid-cols-4 lg:grid-cols-8"
    >
      <CampoSelect
        etiqueta="Origen"
        valor={filtros.origen ?? ''}
        opciones={ORIGENES_VEHICULO}
        formatearEtiqueta={(o) => ETIQUETAS_ORIGEN[o as OrigenVehiculo]}
        onCambiar={(v) => void setFiltros({ origen: (v || null) as OrigenVehiculo | null })}
      />
      <CampoSelect
        etiqueta="Marca"
        valor={filtros.marca ?? ''}
        opciones={opciones.marcas}
        onCambiar={(v) => void setFiltros({ marca: v || null })}
      />
      <CampoSelect
        etiqueta="Año"
        valor={filtros.anio?.toString() ?? ''}
        opciones={opciones.anios.map(String)}
        onCambiar={(v) => void setFiltros({ anio: v ? Number(v) : null })}
      />
      <CampoSelect
        etiqueta="Carrocería"
        valor={filtros.carroceria ?? ''}
        opciones={opciones.carrocerias}
        onCambiar={(v) => void setFiltros({ carroceria: v || null })}
      />
      <CampoSelect
        etiqueta="Combustible"
        valor={filtros.combustible ?? ''}
        opciones={opciones.combustibles}
        onCambiar={(v) => void setFiltros({ combustible: v || null })}
      />
      <CampoSelect
        etiqueta="Transmisión"
        valor={filtros.transmision ?? ''}
        opciones={opciones.transmisiones}
        onCambiar={(v) => void setFiltros({ transmision: v || null })}
      />
      <CampoNumero
        etiqueta="Precio desde"
        valor={filtros.precioMin}
        onCambiar={(v) => void setFiltros({ precioMin: v })}
      />
      <CampoNumero
        etiqueta="Precio hasta"
        valor={filtros.precioMax}
        onCambiar={(v) => void setFiltros({ precioMax: v })}
      />
      <button
        type="button"
        onClick={() => void setFiltros(FILTROS_VACIOS)}
        className="etiqueta col-span-2 h-10 border border-[color:var(--regla)] sm:col-span-4 lg:col-span-8"
      >
        Quitar filtros
      </button>
    </form>
  )
}
