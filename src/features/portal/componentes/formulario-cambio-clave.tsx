import type { MotivoCambioRechazado } from '@/entities/portal/tipos'
import { LARGO_MINIMO_CLAVE } from '../esquemas/cambio-clave'
import { CLASE_BOTON, CLASE_CAMPO } from './lamina-portal'

/**
 * Acá los motivos sí se distinguen: la sesión ya está abierta, así que un
 * mensaje preciso no le dice nada a nadie de afuera y le ahorra tres intentos a
 * ciegas a quien sí es el dueño del expediente.
 */
const MENSAJE: Record<MotivoCambioRechazado, string> = {
  clave_actual_incorrecta: 'La clave actual no coincide.',
  clave_nueva_invalida: `La clave nueva necesita al menos ${LARGO_MINIMO_CLAVE} caracteres y tiene que ser distinta de la actual.`,
  no_coinciden: 'Las dos claves nuevas no coinciden.',
}

type Props = {
  motivo: MotivoCambioRechazado | null
  /** En el primer ingreso esta es la única pantalla disponible. */
  obligatorio: boolean
}

export function FormularioCambioClave({ motivo, obligatorio }: Props) {
  return (
    <form method="post" action="/mi-vehiculo/nueva-clave" className="flex flex-col gap-5">
      {obligatorio && (
        <p className="etiqueta border-aviso text-aviso border bg-[#FDF7EE] px-4 py-3">
          Tu asesor eligió esta clave y te la dictó, así que la sabe otra persona. Elegí una nueva
          para seguir.
        </p>
      )}

      {motivo && (
        <p id="error-clave" className="etiqueta text-(--color-rojo)">
          {MENSAJE[motivo]}
        </p>
      )}

      <Campo
        etiqueta="Clave actual"
        nombre="actual"
        autoComplete="current-password"
        error={motivo}
      />
      <Campo etiqueta="Clave nueva" nombre="nueva" autoComplete="new-password" error={motivo} />
      <Campo
        etiqueta="Repetí la clave nueva"
        nombre="repetida"
        autoComplete="new-password"
        error={motivo}
      />

      <button type="submit" className={`${CLASE_BOTON} self-start`}>
        Guardar la clave nueva
      </button>
    </form>
  )
}

function Campo({
  etiqueta,
  nombre,
  autoComplete,
  error,
}: {
  etiqueta: string
  nombre: string
  autoComplete: string
  error: MotivoCambioRechazado | null
}) {
  return (
    <label className="etiqueta flex flex-col gap-2">
      {etiqueta}
      <input
        type="password"
        name={nombre}
        required
        maxLength={200}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'error-clave' : undefined}
        className={CLASE_CAMPO}
      />
    </label>
  )
}
