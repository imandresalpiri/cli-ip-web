import Image from 'next/image'
import Link from 'next/link'
import logo from '../../../public/logo.png'

const ENLACES = [
  { href: '/', etiqueta: 'Inicio' },
  { href: '/vehiculos', etiqueta: 'Vehículos' },
  { href: '/asesores', etiqueta: 'Asesores' },
] as const

export function Cabecera() {
  return (
    <header className="border-(--regla) bg-papel/95 sticky top-0 z-20 border-b backdrop-blur-sm">
      <div className="h-(--alto-header) px-margen relative mx-auto flex max-w-(--ancho-max) items-center justify-between">
        <div className="guias" aria-hidden="true" />
        <Link href="/" aria-label="El Importador de vehículos — inicio">
          <Image src={logo} alt="El Importador de vehículos" width={125} height={34} priority />
        </Link>
        <nav aria-label="Principal">
          <ul className="flex items-center gap-8">
            {ENLACES.map((enlace) => (
              <li key={enlace.href}>
                <Link href={enlace.href} className="etiqueta hover:text-tinta-oscura">
                  {enlace.etiqueta}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
