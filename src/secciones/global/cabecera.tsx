import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import logo from '../../../public/logo.png'
import { NavPrincipal } from './nav-principal'

const ORIGENES: { origen: OrigenVehiculo; etiqueta: string }[] = [
  { origen: 'usa', etiqueta: 'Subasta EE. UU.' },
  { origen: 'china', etiqueta: 'Catálogo China' },
  { origen: 'oficina', etiqueta: 'Oficina' },
]

const ENLACES_UTILIDAD = [
  { href: '/como-funciona', etiqueta: 'Cómo funciona' },
  { href: '/guias', etiqueta: 'Guías' },
  { href: '/preguntas', etiqueta: 'Preguntas' },
] as const

type Props = {
  /** `<BotonContactar>` ya compuesto en `app/`: `secciones` no puede importar `features`. */
  botonContacto: ReactNode
}

export function Cabecera({ botonContacto }: Props) {
  return (
    <header>
      {/* Oculta bajo `sm`: seis enlaces cortos no entran en 34px de alto sin
       * partir palabras a la mitad, y los seis siguen alcanzables desde el
       * pie (columnas Inventario/La empresa). */}
      <div className="bg-noche-honda hidden h-8.5 sm:block">
        <div className="px-margen mx-auto flex h-full max-w-(--ancho-max) items-center justify-between">
          <ul className="dato flex items-center gap-4 text-[11px]">
            {ORIGENES.map(({ origen, etiqueta }) => (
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
        <div className="px-margen mx-auto flex max-w-(--ancho-max) flex-wrap items-center justify-between gap-4 py-3">
          <Link href="/" aria-label="El Importador de vehículos — inicio" className="shrink-0">
            <span className="bg-papel inline-flex items-center rounded-[9px] px-3.75 py-2.25">
              <Image src={logo} alt="El Importador de vehículos" width={125} height={34} priority />
            </span>
          </Link>
          <NavPrincipal />
          <div className="relative inline-flex">
            {botonContacto}
            <span
              aria-hidden="true"
              className="bg-papel motion-safe:animate-[latir_1.9s_infinite] absolute -top-1 -right-1 inline-block size-[7px] rounded-full"
            />
          </div>
        </div>
      </div>
    </header>
  )
}
