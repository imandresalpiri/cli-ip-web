import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import logo from '../../../public/logo.png'
import { ENLACES_UTILIDAD, ORIGENES_CABECERA } from './enlaces-cabecera'
import { MenuMovil } from './menu-movil'
import { NavPrincipal } from './nav-principal'

type Props = {
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
}

export function Cabecera({ botonContacto }: Props) {
  return (
    <header>
      {/* Oculta bajo `md`: mismo umbral que el nav de la banda principal —
       * bajo ese ancho los seis enlaces viven en el drawer de `MenuMovil`, y
       * siguen alcanzables desde el pie (columnas Inventario/La empresa). */}
      <div className="bg-noche-honda hidden h-8.5 md:block">
        <div className="px-margen mx-auto flex h-full max-w-(--ancho-max) items-center justify-between">
          <ul className="dato flex items-center gap-4 text-[11px]">
            {ORIGENES_CABECERA.map(({ origen, etiqueta }) => (
              <li key={origen}>
                <Link
                  href={`/vehiculos?origen=${origen}`}
                  className="text-[rgba(251,252,253,.62)] hover:text-papel"
                >
                  {etiqueta}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="dato flex items-center gap-4 text-[11px]">
            {ENLACES_UTILIDAD.map((enlace) => (
              <li key={enlace.href}>
                <Link href={enlace.href} className="text-[rgba(251,252,253,.62)] hover:text-papel">
                  {enlace.etiqueta}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-noche">
        <div className="px-margen mx-auto flex max-w-(--ancho-max) items-center justify-between gap-4 py-3">
          <Link href="/" aria-label="El Importador de vehículos — inicio" className="shrink-0">
            <span className="bg-papel inline-flex items-center rounded-[9px] px-3.75 py-2.25">
              {/* 92px bajo `md`: a 320px de ancho, el logo a 125px no deja
                  lugar al botón de contacto y al de menú en la misma fila. */}
              <Image
                src={logo}
                alt="El Importador de vehículos"
                width={125}
                height={34}
                priority
                className="h-auto w-23 md:w-31.25"
              />
            </span>
          </Link>
          {/* Bajo `md`, `MenuMovil` reemplaza esto por un botón de menú —
              nunca los dos a la vez (ver `menu-movil.tsx`). */}
          <div className="hidden md:block">
            <NavPrincipal />
          </div>
          <div className="flex items-center gap-2">
            <div className="relative inline-flex">
              {botonContacto}
              <span
                aria-hidden="true"
                className="bg-papel motion-safe:animate-[latir_1.9s_infinite] absolute -top-1 -right-1 inline-block size-1.75 rounded-full"
              />
            </div>
            <MenuMovil />
          </div>
        </div>
      </div>
    </header>
  )
}
