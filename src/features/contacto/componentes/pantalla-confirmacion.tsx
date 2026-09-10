import Image from 'next/image'
import type { ResultadoSolicitud } from '@/entities/solicitud/tipos'
import { construirEnlaceWhatsApp } from '@/shared/whatsapp'

type Props = {
  resultado: ResultadoSolicitud
  onCerrar: () => void
}

export function PantallaConfirmacion({ resultado, onCerrar }: Props) {
  const nombre = resultado.asesor?.nombre ?? 'Nuestro equipo'
  const enlace = construirEnlaceWhatsApp(resultado.whatsapp, resultado.mensajePrearmado)
  // Cuenta regresiva solo cuando el turno puede vencer: un contacto directo
  // (es_directo) y el respaldo (es_respaldo) no tienen ese riesgo, y mostrarla
  // ahí sería un dato interno sin sentido para el visitante.
  const mostrarExpiracion = !resultado.esDirecto && !resultado.esRespaldo && resultado.expiraEn

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Contacto confirmado"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[color:var(--color-carbon)]/60 p-(--spacing-margen)"
    >
      <div className="w-full max-w-md border border-[color:var(--regla)] bg-[color:var(--color-papel)] p-8">
        {/* El RPC devuelve el código sin "#" (p. ej. "WEB-684A"); el
            "#WEB-XXXX" de .claude/rules/acciones.md es de presentación. */}
        {resultado.referencia ? <p className="etiqueta">#{resultado.referencia}</p> : null}
        <div className="mt-4 flex items-center gap-4">
          {resultado.asesor?.avatar ? (
            <Image
              src={resultado.asesor.avatar}
              alt=""
              width={56}
              height={56}
              className="rounded-full"
            />
          ) : null}
          <div>
            <p className="text-[color:var(--color-carbon)]">
              Tu contacto quedó con <strong>{nombre}</strong>.
            </p>
            {resultado.asesor?.cargo ? (
              <p className="dato text-[color:var(--color-carbon)]/70">{resultado.asesor.cargo}</p>
            ) : null}
          </div>
        </div>
        {mostrarExpiracion ? (
          <p className="dato mt-2 text-[color:var(--color-rojo)]">
            Turno reservado hasta las{' '}
            {new Date(resultado.expiraEn!).toLocaleTimeString('es-BO', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        ) : null}
        <a
          href={enlace}
          target="_blank"
          rel="noopener noreferrer"
          className="etiqueta mt-6 flex h-12 items-center justify-center bg-[color:var(--color-rojo)] text-[color:var(--color-papel)] hover:bg-[color:var(--color-rojo-oscuro)]"
        >
          Abrir WhatsApp
        </a>
        <button
          type="button"
          onClick={onCerrar}
          className="etiqueta mt-3 flex h-12 w-full items-center justify-center border border-[color:var(--regla)]"
        >
          Cerrar
        </button>
      </div>
    </div>
  )
}
