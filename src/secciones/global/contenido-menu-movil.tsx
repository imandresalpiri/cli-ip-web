'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ENLACES_PRINCIPAL, ENLACES_UTILIDAD, ORIGENES_CABECERA } from './enlaces-cabecera'

type Props = { onCerrar: () => void }

/** El contenido del `Drawer` de `menu-movil.tsx` — separado para que ese
 * archivo se quede bajo el límite de líneas por función del proyecto. */
export function ContenidoMenuMovil({ onCerrar }: Props) {
  const pathname = usePathname()

  return (
    <div className="dato flex flex-col gap-5 p-4">
      <div className="etiqueta flex items-center justify-between gap-3">
        Menú
        <button type="button" onClick={onCerrar}>
          Cerrar
        </button>
      </div>
      <nav aria-label="Principal">
        <ul className="flex flex-col gap-1">
          {ENLACES_PRINCIPAL.map((enlace) => {
            const activo = pathname === enlace.href
            return (
              <li key={enlace.href}>
                <Link
                  href={enlace.href}
                  onClick={onCerrar}
                  aria-current={activo ? 'page' : undefined}
                  className={`font-display block py-2.5 pl-3 text-[15px] font-semibold ${
                    activo
                      ? 'text-carbon border-rojo border-l-2'
                      : 'text-carbon border-l-2 border-transparent'
                  }`}
                >
                  {enlace.etiqueta}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      <ul className="border-(--linea) flex flex-col gap-1 border-t pt-4">
        {ORIGENES_CABECERA.map(({ origen, etiqueta }) => (
          <li key={origen}>
            <Link
              href={`/vehiculos?origen=${origen}`}
              onClick={onCerrar}
              className="text-tenue hover:text-carbon block py-2 pl-3 text-[13px]"
            >
              {etiqueta}
            </Link>
          </li>
        ))}
        {ENLACES_UTILIDAD.map((enlace) => (
          <li key={enlace.href}>
            <Link
              href={enlace.href}
              onClick={onCerrar}
              className="text-tenue hover:text-carbon block py-2 pl-3 text-[13px]"
            >
              {enlace.etiqueta}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
