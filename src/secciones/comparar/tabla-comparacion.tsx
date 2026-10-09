import type { ReactNode } from 'react'
import {
  construirIdComparacion,
  hrefCatalogoConSeleccion,
  hrefQuitarDeComparacion,
  TOPE_COMPARACION,
} from '@/entities/vehiculo/comparacion'
import { construirSeccionesComparacion } from '@/entities/vehiculo/filas-comparacion'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { SeccionTabla } from './secciones-tabla-comparacion'

type Props = {
  vehiculos: Vehiculo[]
  ahoraMs: number
  /** El `<BotonContactar>` de un vehículo, ya ligado a su `vehiculoId` en
   * `app/`: `secciones` no puede importar `features`. Uno por columna, para
   * que el asesor sepa cuál es el lote. */
  botonContacto: (vehiculo: Vehiculo) => ReactNode
}

// El recorte de la foto de cabecera (`design/arquitectura-informacion-catalogo.md`,
// E.5): 4:3, 96 px de alto desde el tramo medio (64 en estrecho). Los
// atributos `width`/`height` reservan el lugar; la caja la fija el CSS.
const ANCHO_FOTO = 128
const ALTO_FOTO = 96
// Ancho mínimo de una columna de vehículo y de la de etiquetas en estrecho.
// Con tres lotes en un teléfono la tabla desplaza en vez de apretarlas.
const MINIMO_COLUMNA_PX = 112
// El `<caption>` es el nombre accesible de la región con scroll.
const ID_TITULO = 'titulo-tabla-comparacion'

function FotoCabecera({ vehiculo }: { vehiculo: Vehiculo }) {
  if (!vehiculo.imagen) {
    return (
      <div className="border-(--velo) rounded-(--radius) flex h-16 w-full items-center justify-center border border-dashed @min-[640px]:h-24">
        <span className="text-sm text-papel">Sin foto</span>
      </div>
    )
  }

  return (
    <div className="rounded-(--radius) bg-noche-honda relative h-16 w-full overflow-hidden @min-[640px]:h-24">
      <img
        src={vehiculo.imagen}
        alt={vehiculo.titulo}
        width={ANCHO_FOTO}
        height={ALTO_FOTO}
        loading="eager"
        decoding="auto"
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
  )
}

/** «Quitar»: un enlace de servidor de 44×44 de toque con el aspa chica sobre
 * una placa clara (texto sobre foto, siempre sobre placa). */
function Quitar({ vehiculo, href }: { vehiculo: Vehiculo; href: string }) {
  return (
    <a
      href={href}
      aria-label={`Quitar ${vehiculo.titulo} de la comparación`}
      className="absolute right-0 top-0 z-10 flex size-11 items-center justify-center"
    >
      <span
        aria-hidden="true"
        className="bg-papel/90 flex size-6 items-center justify-center rounded-full text-lg leading-none text-carbon"
      >
        ×
      </span>
    </a>
  )
}

function CabeceraColumna({ vehiculo, ids }: { vehiculo: Vehiculo; ids: string[] }) {
  const ficha = `/vehiculos/${vehiculo.origen}/${vehiculo.slug}`
  const total = vehiculo.imagenes.length
  const hrefQuitar = hrefQuitarDeComparacion(ids, construirIdComparacion(vehiculo))

  return (
    <th
      scope="col"
      className="bg-noche-media relative px-2 py-4 text-left align-top font-normal text-papel @min-[640px]:px-4"
    >
      <Quitar vehiculo={vehiculo} href={hrefQuitar} />
      <FotoCabecera vehiculo={vehiculo} />
      <p className="mt-1 line-clamp-2 font-semibold text-papel">
        <a href={ficha} className="hover:underline">
          {vehiculo.titulo}
        </a>
      </p>
      {/* Las fotos ya no son una fila: no comparan nada que ayude a decidir.
          Son un enlace a donde están (`design/arquitectura-informacion-
          catalogo.md`, E.1). El precio tampoco va acá: vive en la sección
          Precio, una sola vez. */}
      {total > 1 ? (
        <p className="dato mt-1">
          <a href={ficha} className="text-papel underline">
            Ver las {total} fotos en la ficha
          </a>
        </p>
      ) : null}
    </th>
  )
}

/** La columna «Agregar otro vehículo» (E.2): una lámina de borde punteado
 * en la cabecera, y celdas vacías debajo para que la tabla tenga siempre tres
 * columnas de vehículo. En estrecho su `<col>` mide 0 y la lámina no se
 * dibuja: el enlace pasa al pie (`EnlaceAgregarEstrecho`). Es `<td>`, no
 * `<th>` (E.4). */
function CabeceraAgregar({ href }: { href: string }) {
  return (
    <td className="bg-noche-media p-0 align-top @min-[640px]:px-4 @min-[640px]:py-4">
      <a
        href={href}
        className="border-(--velo) rounded-(--radius) hidden min-h-24 items-center justify-center border border-dashed px-2 text-center text-papel @min-[640px]:flex"
      >
        Agregar otro vehículo
      </a>
    </td>
  )
}

function EncabezadoTabla({
  vehiculos,
  ids,
  hrefAgregar,
}: {
  vehiculos: Vehiculo[]
  ids: string[]
  hrefAgregar: string | null
}) {
  return (
    <thead>
      <tr>
        <td className="bg-noche-media sticky left-0 z-20 px-2 py-4 @min-[640px]:px-4" />
        {vehiculos.map((vehiculo) => (
          <CabeceraColumna
            key={`${vehiculo.origen}-${vehiculo.id}`}
            vehiculo={vehiculo}
            ids={ids}
          />
        ))}
        {hrefAgregar ? <CabeceraAgregar href={hrefAgregar} /> : null}
      </tr>
    </thead>
  )
}

/** Una fila al pie con un botón de contacto por vehículo, para que el asesor
 * sepa cuál es el lote (E.2). */
function PieContacto({
  vehiculos,
  conAgregar,
  botonContacto,
}: {
  vehiculos: Vehiculo[]
  conAgregar: boolean
  botonContacto: Props['botonContacto']
}) {
  return (
    <tfoot>
      <tr className="border-t border-(--linea-2)">
        <th
          scope="row"
          className="dato bg-papel sticky left-0 z-10 px-2 py-3 text-left font-semibold text-carbon @min-[640px]:px-4"
        >
          Contacto
        </th>
        {vehiculos.map((vehiculo) => (
          <td
            key={`${vehiculo.origen}-${vehiculo.id}`}
            className="px-2 py-3 align-top @min-[640px]:px-4"
          >
            {botonContacto(vehiculo)}
          </td>
        ))}
        {conAgregar ? <td className="p-0" /> : null}
      </tr>
    </tfoot>
  )
}

/**
 * La tabla de `/comparar` (`design/direccion-de-arte.md`). `table-layout:
 * fixed` para que un nombre de modelo largo no ensanche su columna y
 * desalinee las cabeceras — la portada lleva `height` fija, no
 * `aspect-ratio`, por el mismo motivo. Con `width: auto` el navegador no
 * aplica el algoritmo fijo y la tabla mide la suma de sus `<col>`, no su
 * contenedor: por eso lleva `width: 100%`. El único contraste de esta
 * pantalla es el de `coincide`: fondo y peso de fila, nunca color de texto.
 *
 * Cuatro secciones, cada una en su `<tbody>` con un `<th scope="rowgroup">`
 * (`design/arquitectura-informacion-catalogo.md`, E.1 y E.4). La esquina
 * superior izquierda es un `<td>` vacío: no encabeza nada. Quitar, Agregar y
 * el contacto por vehículo son enlaces y botones de servidor (E.2).
 */
export function TablaComparacion({ vehiculos, ahoraMs, botonContacto }: Props) {
  const secciones = construirSeccionesComparacion(vehiculos, ahoraMs)
  const ids = vehiculos.map((vehiculo) => construirIdComparacion(vehiculo))
  const conAgregar = vehiculos.length < TOPE_COMPARACION
  const hrefAgregar = conAgregar ? hrefCatalogoConSeleccion(ids) : null
  // La columna «Agregar» es una columna más de la tabla.
  const columnas = vehiculos.length + 1 + (conAgregar ? 1 : 0)

  return (
    // El `@container` es el envoltorio, no la región con scroll: así las
    // consultas de contenedor valen también para las líneas de arriba y de
    // abajo de la tabla.
    <div className="comparador @container">
      {conAgregar ? null : (
        <>
          <p className="mb-3 text-(--tenue)">Máximo 3 vehículos. Quitá uno para sumar otro.</p>
          <p className="dato mb-3 text-(--tenue) @min-[640px]:hidden">
            Deslizá para ver los 3 vehículos.
          </p>
        </>
      )}
      <label className="mb-3 inline-flex min-h-11 cursor-pointer items-center gap-3">
        <input type="checkbox" className="solo-cambios size-5 accent-[var(--color-tinta)]" />
        <span className="dato text-carbon">Mostrar solo lo que cambia</span>
      </label>
      <div
        role="region"
        aria-labelledby={ID_TITULO}
        tabIndex={0}
        className="rounded-(--radius-panel) border-(--linea) overflow-x-auto border"
      >
        <table
          className="w-full table-fixed border-collapse"
          style={{ minWidth: (vehiculos.length + 1) * MINIMO_COLUMNA_PX }}
        >
          <caption
            id={ID_TITULO}
            className="etiqueta bg-papel-hondo px-2 py-3 text-left @min-[640px]:px-4"
          >
            Comparación de {vehiculos.length} vehículos
          </caption>
          <colgroup>
            <col className="w-28 @min-[640px]:w-40 @min-[860px]:w-44" />
            {vehiculos.map((vehiculo) => (
              <col key={`${vehiculo.origen}-${vehiculo.id}`} />
            ))}
            {conAgregar ? <col className="w-0 @min-[640px]:w-auto" /> : null}
          </colgroup>
          <EncabezadoTabla vehiculos={vehiculos} ids={ids} hrefAgregar={hrefAgregar} />
          {secciones.map((seccion) => (
            <SeccionTabla
              key={seccion.titulo}
              seccion={seccion}
              vehiculos={vehiculos}
              columnas={columnas}
            />
          ))}
          <PieContacto
            vehiculos={vehiculos}
            conAgregar={conAgregar}
            botonContacto={botonContacto}
          />
        </table>
      </div>
      <p className="sin-diferencias dato mt-3 text-(--tenue)">
        Los vehículos coinciden en todo lo que se compara.
      </p>
      {hrefAgregar ? (
        <p className="mt-4 @min-[640px]:hidden">
          <a
            href={hrefAgregar}
            className="etiqueta border-(--cota) flex h-12 items-center justify-center border px-6"
          >
            Agregar otro vehículo
          </a>
        </p>
      ) : null}
    </div>
  )
}
