'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const ENLACES = [
  { href: '/', etiqueta: 'Inicio' },
  { href: '/vehiculos', etiqueta: 'Vehículos' },
  { href: '/asesores', etiqueta: 'Asesores' },
] as const

export function NavPrincipal() {
  const pathname = usePathname()

  return (
    <nav aria-label="Principal">
      <ul className="flex items-center gap-8">
        {ENLACES.map((enlace) => {
          const activo = pathname === enlace.href
          return (
            <li key={enlace.href}>
              <Link
                href={enlace.href}
                aria-current={activo ? 'page' : undefined}
                // -my-1.75/py-1.75: amplía el área táctil a ≥24px sin mover el
                // texto — WCAG 2.5.8, el enlace mide 15px sin esto.
                className={`font-display -my-1.75 inline-block py-1.75 text-[13px] font-semibold ${
                  activo
                    ? 'text-papel border-b-2 border-rojo'
                    : 'text-(--sobre-tinta) hover:text-papel border-b-2 border-transparent'
                }`}
              >
                {enlace.etiqueta}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
