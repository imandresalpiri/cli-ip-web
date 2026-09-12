'use client'

import { useQueryStates } from 'nuqs'
import type { ContadoresFaceta } from '@/entities/vehiculo/facetas'
import type { OpcionesFiltro } from '@/entities/vehiculo/repositorio'
import { ORIGENES_VEHICULO, type OrigenVehiculo } from '@/shared/tipos/dominio'
import { parsersFiltrosCatalogo } from '../esquemas/filtros'

const ETIQUETAS_ORIGEN: Record<OrigenVehiculo, string> = {
  usa: 'Subasta EE. UU.',
  china: 'Catálogo China',
  oficina: 'En oficina',
}

// `pagina: null` en cada cambio de faceta: un filtro nuevo vuelve a la
// página 1, no deja al visitante en una página que puede quedar vacía.
const FILTROS_VACIOS = {
  origen: null,
  marca: null,
  carroceria: null,
  dano: null,
  codigoTitulo: null,
  enciendeYAnda: null,
  tieneLlave: null,
  precioMin: null,
  precioMax: null,
  pagina: null,
}

type OpcionCasilla = { valor: string; contador: number }

function conContador(
  valores: readonly string[],
  contador: Record<string, number | undefined>,
): OpcionCasilla[] {
  return valores.map((valor) => ({ valor, contador: contador[valor] ?? 0 }))
}

type CampoCasillasProps = {
  etiqueta: string
  seleccion: readonly string[]
  opciones: OpcionCasilla[]
  formatearEtiqueta?: (valor: string) => string
  onCambiar: (seleccion: string[]) => void
}

function CampoCasillas({
  etiqueta,
  seleccion,
  opciones,
  formatearEtiqueta,
  onCambiar,
}: CampoCasillasProps) {
  function alternar(valor: string) {
    onCambiar(
      seleccion.includes(valor)
        ? seleccion.filter((actual) => actual !== valor)
        : [...seleccion, valor],
    )
  }

  return (
    <fieldset className="min-w-0 flex flex-col gap-1.5">
      <legend className="etiqueta mb-1">{etiqueta}</legend>
      {opciones.map(({ valor, contador }) => (
        <label
          key={valor}
          className="dato flex items-center gap-2 aria-disabled:opacity-40"
          aria-disabled={contador === 0}
        >
          <input
            type="checkbox"
            checked={seleccion.includes(valor)}
            disabled={contador === 0}
            onChange={() => alternar(valor)}
          />
          {formatearEtiqueta ? formatearEtiqueta(valor) : valor}
          <span className="text-(--tenue)">({contador})</span>
        </label>
      ))}
    </fieldset>
  )
}

type CampoBooleanoProps = {
  etiqueta: string
  contador: number
  valor: boolean
  onCambiar: (valor: boolean | null) => void
}

function CampoBooleano({ etiqueta, contador, valor, onCambiar }: CampoBooleanoProps) {
  return (
    <label className="dato flex items-center gap-2">
      <input
        type="checkbox"
        checked={valor}
        onChange={(evento) => onCambiar(evento.target.checked ? true : null)}
      />
      {etiqueta}
      <span className="text-(--tenue)">({contador})</span>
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
    <label className="etiqueta flex min-w-0 flex-1 flex-col gap-1">
      {etiqueta}
      <input
        type="number"
        inputMode="numeric"
        min={0}
        value={valor ?? ''}
        onChange={(evento) => onCambiar(evento.target.value ? Number(evento.target.value) : null)}
        className="dato h-10 w-full min-w-0 border border-(--cota) bg-papel px-2"
      />
    </label>
  )
}

type EstadoFiltros = ReturnType<typeof useQueryStates<typeof parsersFiltrosCatalogo>>[0]
type CambiarFiltros = ReturnType<typeof useQueryStates<typeof parsersFiltrosCatalogo>>[1]

// Daño principal, código de título y condición solo aplican a `usa`: si el
// filtro de origen ya excluye `usa`, este bloque entero no se renderiza (no
// vacío, no deshabilitado — directamente ausente).
type FacetasUsaProps = {
  opciones: OpcionesFiltro
  contadores: ContadoresFaceta
  filtros: EstadoFiltros
  setFiltros: CambiarFiltros
}

function FacetasUsa({ opciones, contadores, filtros, setFiltros }: FacetasUsaProps) {
  return (
    <>
      {opciones.danos.length > 0 && (
        <CampoCasillas
          etiqueta="Daño principal"
          seleccion={filtros.dano ?? []}
          opciones={conContador(opciones.danos, contadores.dano)}
          onCambiar={(v) => void setFiltros({ dano: v.length ? v : null, pagina: null })}
        />
      )}
      {opciones.codigosTitulo.length > 0 && (
        <CampoCasillas
          etiqueta="Código de título"
          seleccion={filtros.codigoTitulo ?? []}
          opciones={conContador(opciones.codigosTitulo, contadores.codigoTitulo)}
          onCambiar={(v) => void setFiltros({ codigoTitulo: v.length ? v : null, pagina: null })}
        />
      )}
      <fieldset className="min-w-0 flex flex-col gap-1.5">
        <legend className="etiqueta mb-1">Condición</legend>
        <CampoBooleano
          etiqueta="Enciende y anda"
          contador={contadores.enciendeYAnda}
          valor={filtros.enciendeYAnda ?? false}
          onCambiar={(v) => void setFiltros({ enciendeYAnda: v, pagina: null })}
        />
        <CampoBooleano
          etiqueta="Tiene llave"
          contador={contadores.tieneLlave}
          valor={filtros.tieneLlave ?? false}
          onCambiar={(v) => void setFiltros({ tieneLlave: v, pagina: null })}
        />
      </fieldset>
    </>
  )
}

function CampoPrecio({
  filtros,
  setFiltros,
}: {
  filtros: EstadoFiltros
  setFiltros: CambiarFiltros
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="etiqueta">Precio (USD)</span>
      <div className="flex gap-2">
        <CampoNumero
          etiqueta="Desde"
          valor={filtros.precioMin}
          onCambiar={(v) => void setFiltros({ precioMin: v, pagina: null })}
        />
        <CampoNumero
          etiqueta="Hasta"
          valor={filtros.precioMax}
          onCambiar={(v) => void setFiltros({ precioMax: v, pagina: null })}
        />
      </div>
    </div>
  )
}

type Props = { opciones: OpcionesFiltro; contadores: ContadoresFaceta }

export function FiltrosCatalogo({ opciones, contadores }: Props) {
  const [filtros, setFiltros] = useQueryStates(parsersFiltrosCatalogo, { shallow: false })
  const muestraFacetasUsa = !filtros.origen?.length || filtros.origen.includes('usa')

  return (
    <form
      aria-label="Filtrar catálogo"
      className="dato md:sticky md:top-6 flex min-w-0 flex-[1_1_250px] flex-col gap-5 self-start rounded-(--radius-panel) border border-(--cota) bg-papel shadow-(--shadow-carta)"
    >
      <div
        className="etiqueta flex items-center justify-between rounded-t-(--radius-panel) px-4 py-3 text-papel"
        style={{ background: 'var(--color-noche-media)' }}
      >
        Filtros
        <button type="button" onClick={() => void setFiltros(FILTROS_VACIOS)}>
          LIMPIAR
        </button>
      </div>

      <div className="flex flex-col gap-5 px-4 pb-4">
        <CampoCasillas
          etiqueta="Origen"
          seleccion={filtros.origen ?? []}
          opciones={conContador(ORIGENES_VEHICULO, contadores.origen as Record<string, number>)}
          formatearEtiqueta={(o) => ETIQUETAS_ORIGEN[o as OrigenVehiculo]}
          onCambiar={(v) =>
            void setFiltros({ origen: v.length ? (v as OrigenVehiculo[]) : null, pagina: null })
          }
        />
        <CampoCasillas
          etiqueta="Marca"
          seleccion={filtros.marca ?? []}
          opciones={conContador(opciones.marcas, contadores.marca)}
          onCambiar={(v) => void setFiltros({ marca: v.length ? v : null, pagina: null })}
        />
        {muestraFacetasUsa && (
          <FacetasUsa
            opciones={opciones}
            contadores={contadores}
            filtros={filtros}
            setFiltros={setFiltros}
          />
        )}
        <CampoCasillas
          etiqueta="Carrocería"
          seleccion={filtros.carroceria ?? []}
          opciones={conContador(opciones.carrocerias, contadores.carroceria)}
          onCambiar={(v) => void setFiltros({ carroceria: v.length ? v : null, pagina: null })}
        />
        <CampoPrecio filtros={filtros} setFiltros={setFiltros} />
      </div>
    </form>
  )
}
