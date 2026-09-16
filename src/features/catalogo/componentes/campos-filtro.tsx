import { formatearMiles } from '@/shared/precio'

export type OpcionCasilla = { valor: string; contador: number }

export function conContador(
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

// Cada faceta es su propio acordeón nativo, abierto por defecto. `open` no
// cambia entre renders, así que React nunca lo vuelve a escribir en el DOM:
// si el visitante lo cierra a mano, un re-render por otro campo del panel no
// lo reabre solo.
export function CampoCasillas({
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
    <details className="min-w-0" open>
      <summary className="etiqueta cursor-pointer select-none py-1">{etiqueta}</summary>
      <div className="mt-1.5 flex flex-col gap-1.5">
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
            <span className="min-w-0 flex-1 wrap-break-word">
              {formatearEtiqueta ? formatearEtiqueta(valor) : valor}
            </span>
            <span className="text-(--tenue) shrink-0">({contador})</span>
          </label>
        ))}
      </div>
    </details>
  )
}

type CampoBooleanoProps = {
  etiqueta: string
  contador: number
  valor: boolean
  onCambiar: (valor: boolean | null) => void
}

export function CampoBooleano({ etiqueta, contador, valor, onCambiar }: CampoBooleanoProps) {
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

export function CampoNumero({ etiqueta, valor, onCambiar }: CampoNumeroProps) {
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

type CampoPrecioNumeroProps = {
  etiqueta: string
  valor: number | null
  onCambiar: (valor: number | null) => void
}

// Un monto en dólares necesita el mismo separador de miles que el resto del
// sitio (`shared/precio.ts#formatearMiles`) — `type="number"` no lo permite,
// el navegador exige un string numérico crudo. Por eso es texto, no número.
export function CampoPrecioNumero({ etiqueta, valor, onCambiar }: CampoPrecioNumeroProps) {
  return (
    <label className="etiqueta flex min-w-0 flex-1 flex-col gap-1">
      {etiqueta}
      <input
        type="text"
        inputMode="numeric"
        value={valor != null ? formatearMiles(valor) : ''}
        onChange={(evento) => {
          const digitos = evento.target.value.replace(/\D/g, '')
          onCambiar(digitos ? Number(digitos) : null)
        }}
        className="dato h-10 w-full min-w-0 border border-(--cota) bg-papel px-2"
      />
    </label>
  )
}
