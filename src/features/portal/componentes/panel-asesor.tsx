import Link from 'next/link'
import type { AsesorExpediente } from '@/entities/portal/tipos'
import { construirEnlaceWhatsApp } from '@/shared/whatsapp'
import { AvatarPersona } from '@/shared/ui/avatar-persona'

/**
 * `asesor: null` es un estado real (acceso revocado sin reemplazo, ver
 * `docs/DECISIONES.md`), no un error — es justamente el cliente sin nadie a
 * quién preguntarle el que más necesita esta pantalla. En vez de inventar un
 * mecanismo de contacto nuevo, señala los dos que ya están en toda página del
 * sitio: el botón de la cabecera y los datos del pie.
 */
function SinAsesor() {
  return (
    <div className="rounded-(--radius-panel) border border-(--linea) bg-papel p-4">
      <p className="etiqueta">Tu asesor</p>
      <p className="mt-2 text-(--tenue)">
        Ahora mismo no tenés un asesor asignado. Podés escribir con el botón «Contactar asesor» de
        arriba, o encontrar los datos de contacto de la oficina al pie de esta página.
      </p>
    </div>
  )
}

export function PanelAsesor({ asesor }: { asesor: AsesorExpediente | null }) {
  if (!asesor) return <SinAsesor />

  return (
    <div className="flex items-center gap-4 rounded-(--radius-panel) border border-(--linea) bg-papel p-4">
      <AvatarPersona nombre={asesor.nombre} avatarUrl={asesor.avatar} tamano={48} />
      <div className="min-w-0 flex-1">
        <p className="etiqueta">Tu asesor</p>
        <p className="mt-1 font-semibold text-carbon">{asesor.nombre}</p>
        {asesor.cargo ? <p className="text-(--tenue)">{asesor.cargo}</p> : null}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2">
        {asesor.whatsapp ? (
          <a
            href={construirEnlaceWhatsApp(
              asesor.whatsapp,
              `Hola ${asesor.nombre}, te escribo desde mi acceso de cliente.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="etiqueta border-(--cota) rounded-(--radius) border px-3 py-2 hover:bg-papel-hondo"
          >
            WhatsApp
          </a>
        ) : null}
        {asesor.handle ? (
          <Link href={`/a/${asesor.handle}`} className="etiqueta text-(--tenue) underline">
            Ver perfil
          </Link>
        ) : null}
      </div>
    </div>
  )
}
