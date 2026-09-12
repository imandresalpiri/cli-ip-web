import type { ReactNode } from 'react'
import type { Asesor } from '@/entities/asesor/tipos'
import { AvatarPersona } from '@/shared/ui/avatar-persona'
import { ContactoAsesor } from './contacto-asesor'
import { IdentidadAsesor } from './identidad-asesor'

type Props = {
  asesor: Asesor
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
}

/**
 * La banda de `/a/[handle]` (`design/direccion-de-arte.md`): banda oscura con
 * un patrón de líneas verticales al 5 %, regla roja de 5px al pie, y el
 * avatar de 128px montado encima con `margin-top:-56px`. Sin
 * `position:relative;z-index:1` en el avatar, la banda lo tapa — es lo único
 * que ese montaje necesitó además de las medidas.
 */
export function CabeceraPerfilAsesor({ asesor, botonContacto }: Props) {
  return (
    <div>
      <div className="bg-noche-media relative h-[clamp(120px,14vw,180px)] overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(251,252,253,.05) 0, rgba(251,252,253,.05) 1px, transparent 1px, transparent 25px)',
          }}
        />
        <div aria-hidden="true" className="bg-rojo absolute inset-x-0 bottom-0 h-[5px]" />
      </div>
      <div className="px-margen mx-auto max-w-(--ancho-max)">
        <div
          className="border-papel relative z-1 inline-block rounded-full border-[5px]"
          style={{ marginTop: '-56px' }}
        >
          <AvatarPersona nombre={asesor.nombre} avatarUrl={asesor.avatar} tamano={128} />
        </div>
        <div className="mt-6 flex flex-wrap gap-8 pb-8">
          <IdentidadAsesor asesor={asesor} />
          <ContactoAsesor asesor={asesor} botonContacto={botonContacto} />
        </div>
      </div>
    </div>
  )
}
