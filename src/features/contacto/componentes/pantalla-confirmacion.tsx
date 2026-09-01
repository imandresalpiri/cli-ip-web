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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Contacto confirmado"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[color:var(--color-carbon)]/60 p-(--spacing-margen)"
    >
      <div className="w-full max-w-md border border-[color:var(--regla)] bg-[color:var(--color-papel)] p-8">
        <p className="etiqueta">{resultado.referencia}</p>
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
          <p className="text-[color:var(--color-carbon)]">
            Tu contacto quedó con <strong>{nombre}</strong>.
          </p>
        </div>
        <a
          href={enlace}
          target="_blank"
          rel="noopener"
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
