import { useEffect, useRef } from 'react'
import type { ResultadoSolicitud } from '@/entities/solicitud/tipos'
import { construirEnlaceWhatsApp } from '@/shared/whatsapp'

type Props = {
  resultado: ResultadoSolicitud
  onCerrar: () => void
}

export function PantallaConfirmacion({ resultado, onCerrar }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const nombre = resultado.asesor?.nombre ?? 'Nuestro equipo'
  const enlace = construirEnlaceWhatsApp(resultado.whatsapp, resultado.mensajePrearmado)
  // Cuenta regresiva solo cuando el turno puede vencer: un contacto directo
  // (es_directo) y el respaldo (es_respaldo) no tienen ese riesgo, y mostrarla
  // ahí sería un dato interno sin sentido para el visitante.
  const mostrarExpiracion = !resultado.esDirecto && !resultado.esRespaldo && resultado.expiraEn

  // `showModal()` da trampa de foco, fondo inerte (todo detrás deja de ser
  // enfocable y desaparece del árbol de accesibilidad) y cierre con Escape de
  // fábrica — nada de eso está escrito a mano acá. El evento nativo `close`
  // dispara tanto por Escape como por el botón «Cerrar» (que solo llama a
  // `.close()`), así que `onCerrar` tiene un único punto de entrada.
  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-label="Contacto confirmado"
      onClose={onCerrar}
      className="fixed inset-0 m-auto h-fit w-full max-w-md border border-(--linea) bg-[color:var(--color-papel)] p-8 backdrop:bg-[color:var(--color-carbon)]/60"
    >
      {/* El RPC devuelve el código sin "#" (p. ej. "WEB-684A"); el
          "#WEB-XXXX" de .claude/rules/acciones.md es de presentación. */}
      {resultado.referencia ? <p className="etiqueta">#{resultado.referencia}</p> : null}
      <div className="mt-4 flex items-center gap-4">
        {resultado.asesor?.avatar ? (
          <img
            src={resultado.asesor.avatar}
            alt=""
            width={56}
            height={56}
            loading="lazy"
            decoding="async"
            className="rounded-full object-cover"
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
        className="etiqueta mt-6 flex h-12 items-center justify-center bg-[color:var(--color-rojo)] text-papel! hover:bg-[color:var(--color-rojo-oscuro)]"
      >
        Abrir WhatsApp
      </a>
      <button
        type="button"
        onClick={() => dialogRef.current?.close()}
        className="etiqueta mt-3 flex h-12 w-full items-center justify-center border border-(--cota)"
      >
        Cerrar
      </button>
    </dialog>
  )
}
