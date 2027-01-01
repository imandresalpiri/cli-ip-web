import type { Route } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { createSerializer } from 'nuqs/server'
import {
  type EstadoUrlCatalogo,
  parsersFiltrosCatalogo,
  VISTAS_CATALOGO,
  type VistaCatalogo,
} from '../esquemas/filtros'

const serializar = createSerializer(parsersFiltrosCatalogo)

const ETIQUETAS_VISTA: Record<VistaCatalogo, string> = {
  rejilla: 'Rejilla',
  lista: 'Lista',
  tabla: 'Tabla',
}

// Iconos de 16 px, `aria-hidden`: refuerzan el texto, nunca lo reemplazan
// (un icono solo no distingue «Lista» de «Tabla»). SVG en línea para no
// sumar una librería de iconos al presupuesto.
const ICONOS_VISTA: Record<VistaCatalogo, ReactNode> = {
  // 2×2 cuadrados
  rejilla: (
    <>
      <rect x="1" y="1" width="6" height="6" />
      <rect x="9" y="1" width="6" height="6" />
      <rect x="1" y="9" width="6" height="6" />
      <rect x="9" y="9" width="6" height="6" />
    </>
  ),
  // tres renglones con viñeta
  lista: (
    <>
      <rect x="1" y="2" width="2" height="2" />
      <rect x="5" y="2.5" width="10" height="1" />
      <rect x="1" y="7" width="2" height="2" />
      <rect x="5" y="7.5" width="10" height="1" />
      <rect x="1" y="12" width="2" height="2" />
      <rect x="5" y="12.5" width="10" height="1" />
    </>
  ),
  // retícula de 3×3
  tabla: (
    <>
      <rect x="1" y="1" width="4" height="4" />
      <rect x="6" y="1" width="4" height="4" />
      <rect x="11" y="1" width="4" height="4" />
      <rect x="1" y="6" width="4" height="4" />
      <rect x="6" y="6" width="4" height="4" />
      <rect x="11" y="6" width="4" height="4" />
      <rect x="1" y="11" width="4" height="4" />
      <rect x="6" y="11" width="4" height="4" />
      <rect x="11" y="11" width="4" height="4" />
    </>
  ),
}

type Props = { estado: EstadoUrlCatalogo; basePath: string }

// Enlaces, no botones: cambiar de vista es una navegación con URL propia
// (funciona sin JS y se puede compartir). Un `<a role="button" aria-pressed>`
// se anuncia como conmutador pero no responde a la barra espaciadora que el
// rol promete. El activo lleva `aria-current`, nunca rojo (el rojo es para lo
// vivo). `scroll={false}` deja a la persona en la barra de controles. Cambiar
// de vista conserva filtros, orden, página y comparar — no se resetea
// `pagina`, y el serializador omite `vista=rejilla`.
// `design/arquitectura-informacion-catalogo.md`, D.
export function SelectorVista({ estado, basePath }: Props) {
  return (
    <nav
      aria-label="Vista del catálogo"
      className="dato border-(--cota) divide-(--cota) flex w-full divide-x border md:w-auto"
    >
      {VISTAS_CATALOGO.map((vista) => {
        const activa = estado.vista === vista
        return (
          <Link
            key={vista}
            // `as Route`: el href lo arma `nuqs` con la URL y los filtros, y
            // `typedRoutes` no puede verificar un string compuesto en runtime.
            href={serializar(basePath, { ...estado, vista }) as Route}
            rel="nofollow"
            scroll={false}
            aria-current={activa ? 'true' : undefined}
            className={`flex min-h-11 flex-1 items-center justify-center gap-2 px-4 md:flex-none ${
              activa ? 'bg-tinta text-papel font-semibold' : 'text-carbon hover:bg-papel-hondo'
            }`}
          >
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="currentColor"
              className="shrink-0"
            >
              {ICONOS_VISTA[vista]}
            </svg>
            {ETIQUETAS_VISTA[vista]}
          </Link>
        )
      })}
    </nav>
  )
}
