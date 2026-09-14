import type { Route } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { connection } from 'next/server'
import type { Ajustes } from '@/entities/ajustes/tipos'
import { PAGINAS_LEGALES } from '@/shared/paginas-legales'
import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import logo from '../../../public/logo.png'

// `new Date()` en el shell prerenderizado rompe el build con cacheComponents:
// true. Se aísla en su propio Server Component async detrás de un Suspense.
async function AnioActual() {
  await connection()
  return <>{new Date().getFullYear()}</>
}

const ENLACE_ETIQUETA =
  'etiqueta text-(--sobre-tinta)! hover:text-papel! -my-1.75 inline-block py-1.75'

type Columna = { titulo: string; enlaces: { href: Route; etiqueta: string }[] }

function origenComoRuta(origen: OrigenVehiculo): Route {
  return `/vehiculos?origen=${origen}` as Route
}

const COLUMNA_INVENTARIO: Columna = {
  titulo: 'Inventario',
  enlaces: [
    { href: '/vehiculos', etiqueta: 'Vehículos' },
    { href: origenComoRuta('usa'), etiqueta: 'Subasta EE. UU.' },
    { href: origenComoRuta('china'), etiqueta: 'Catálogo China' },
    { href: origenComoRuta('oficina'), etiqueta: 'Oficina' },
  ],
}

const COLUMNA_EMPRESA: Columna = {
  titulo: 'La empresa',
  enlaces: [
    { href: '/asesores', etiqueta: 'Asesores' },
    { href: '/como-funciona', etiqueta: 'Cómo funciona' },
    { href: '/guias', etiqueta: 'Guías' },
    { href: '/preguntas', etiqueta: 'Preguntas' },
  ],
}

// `as Route`: cada slug es una página estática distinta, y `typedRoutes` no
// genera un patrón `/legales/${string}` para eso. `PAGINAS_LEGALES` solo
// lista páginas que existen de verdad.
const COLUMNA_LEGAL: Columna = {
  titulo: 'Legal',
  enlaces: PAGINAS_LEGALES.map((pagina) => ({
    href: `/legales/${pagina.slug}` as Route,
    etiqueta: pagina.titulo,
  })),
}

function Columna({ columna }: { columna: Columna }) {
  return (
    <div>
      <p className="etiqueta text-(--sobre-tinta)! mb-3">{columna.titulo}</p>
      <ul className="flex flex-col gap-2">
        {columna.enlaces.map((enlace) => (
          <li key={enlace.href}>
            <Link href={enlace.href} className={ENLACE_ETIQUETA}>
              {enlace.etiqueta}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Línea final de identidad legal. `razonSocial`/`nit` arrancan en NULL en
 * `web.ajustes` y hoy siguen así — nunca se imprime `null`, un guion, ni un
 * dato inventado (mismo criterio que `secciones/legales/identidad-legal.tsx`,
 * pero como una sola línea de pie, no la caja de aviso de una página legal).
 */
function IdentidadPie({ razonSocial, nit }: { razonSocial: string | null; nit: string | null }) {
  if (razonSocial == null || nit == null) {
    return <>Razón social y NIT pendientes de carga</>
  }
  return (
    <>
      {razonSocial} · NIT {nit}
    </>
  )
}

function Redes({ facebook, tiktok }: { facebook: string | null; tiktok: string | null }) {
  if (facebook == null && tiktok == null) return null

  return (
    <ul className="dato text-(--sobre-tinta) mt-4 flex gap-4">
      {facebook ? (
        <li>
          <a href={facebook} target="_blank" rel="noreferrer" className="hover:text-papel">
            Facebook
          </a>
        </li>
      ) : null}
      {tiktok ? (
        <li>
          <a href={tiktok} target="_blank" rel="noreferrer" className="hover:text-papel">
            TikTok
          </a>
        </li>
      ) : null}
    </ul>
  )
}

function LogoYDescripcion({ ajustes }: { ajustes: Ajustes | null }) {
  return (
    <div className="max-w-sm min-w-60 flex-1">
      <span className="bg-papel inline-flex items-center rounded-[9px] px-3.75 py-2.25">
        <Image src={logo} alt="El Importador de vehículos" width={125} height={34} />
      </span>
      {ajustes?.lema ? (
        <p className="dato text-(--sobre-tinta) mt-4 max-w-prose">{ajustes.lema}</p>
      ) : null}
      <Redes facebook={ajustes?.facebook ?? null} tiktok={ajustes?.tiktok ?? null} />
    </div>
  )
}

/**
 * Franja propia, ni cuarta columna de enlaces ni ítem de Legal: es una acción,
 * no una categoría de contenido, y mezclarla con cualquiera de las dos naves
 * existentes (la principal de producto, la de las cinco páginas legales) le
 * cuesta al cliente el único momento en que entra al sitio buscando una cosa
 * concreta — el código y la clave que le dictó su asesor por teléfono.
 */
function AccesoClientes() {
  return (
    <div className="border-noche-borde rounded-(--radius-panel) flex flex-col items-start gap-4 border p-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="etiqueta text-(--sobre-tinta)!">Acceso de clientes</p>
        <p className="dato text-(--sobre-tinta) mt-1">
          Con el código y la clave que te dio tu asesor.
        </p>
      </div>
      <Link
        href="/mi-vehiculo"
        className="etiqueta hover:bg-noche-media/40 border-(--cota) flex h-12 shrink-0 items-center justify-center border px-6 text-(--sobre-tinta)!"
      >
        Entrá a ver tu vehículo
      </Link>
    </div>
  )
}

function BarraFinal({ ajustes }: { ajustes: Ajustes | null }) {
  return (
    <div className="border-noche-borde dato text-(--sobre-tinta) flex flex-col gap-2 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
      <span>
        ©{' '}
        <Suspense fallback="2026">
          <AnioActual />
        </Suspense>{' '}
        {ajustes?.nombre ?? 'El Importador de vehículos'}
      </span>
      <span>
        <IdentidadPie razonSocial={ajustes?.razonSocial ?? null} nit={ajustes?.nit ?? null} />
      </span>
    </div>
  )
}

export function Pie({ ajustes }: { ajustes: Ajustes | null }) {
  return (
    <footer className="bg-noche">
      <div className="px-margen py-seccion mx-auto flex max-w-(--ancho-max) flex-col gap-10">
        <div className="flex flex-wrap gap-12">
          <LogoYDescripcion ajustes={ajustes} />
          <div className="flex flex-wrap gap-12">
            <Columna columna={COLUMNA_INVENTARIO} />
            <Columna columna={COLUMNA_EMPRESA} />
            <Columna columna={COLUMNA_LEGAL} />
          </div>
        </div>
        <AccesoClientes />
        <BarraFinal ajustes={ajustes} />
      </div>
    </footer>
  )
}
