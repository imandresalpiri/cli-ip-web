import {
  construirSeccionesComparacion,
  type CeldaComparacion,
  type FilaComparacion,
} from '@/entities/vehiculo/filas-comparacion'
import type { Vehiculo } from '@/entities/vehiculo/tipos'

type Props = { vehiculos: Vehiculo[]; ahoraMs: number }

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

function CabeceraColumna({ vehiculo }: { vehiculo: Vehiculo }) {
  const ficha = `/vehiculos/${vehiculo.origen}/${vehiculo.slug}`
  const total = vehiculo.imagenes.length

  return (
    <th
      scope="col"
      className="bg-noche-media px-2 py-4 text-left align-top font-normal text-papel @min-[640px]:px-4"
    >
      <FotoCabecera vehiculo={vehiculo} />
      <p className="mt-1 font-semibold text-papel">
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

function ValorCelda({ celda, ancla }: { celda: CeldaComparacion; ancla: boolean }) {
  if (celda.tipo !== 'valor') {
    return <span className="text-(--tenue) font-normal">{celda.texto}</span>
  }
  if (celda.urgente) {
    return (
      <span className="text-rojo flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="bg-rojo motion-safe:animate-[latir_1.9s_infinite] inline-block size-[7px] shrink-0 rounded-full"
        />
        {celda.texto}
      </span>
    )
  }
  // `div` y no `p`: la regla global `p { text-wrap: pretty }` de `tokens.css`
  // no tiene capa y le gana a cualquier utilidad de espacio en blanco.
  if (ancla) {
    return <div className="text-(length:--paso-1) font-bold tabular-nums">{celda.texto}</div>
  }
  return <span>{celda.texto}</span>
}

function FilaCampo({ fila, vehiculos }: { fila: FilaComparacion; vehiculos: Vehiculo[] }) {
  const fondo = fila.coincide ? 'bg-papel' : 'bg-[#F6F9FC]'
  const peso = fila.coincide ? 'font-normal text-(--tenue)' : 'font-medium text-carbon'

  return (
    <tr className={`${fondo} border-t border-(--linea-2)`}>
      <th
        scope="row"
        className={`dato sticky left-0 z-10 px-2 py-3 text-left font-semibold text-carbon @min-[640px]:px-4 ${fondo}`}
      >
        {fila.etiqueta}
      </th>
      {fila.celdas.map((celda, indice) => (
        <td
          key={vehiculos[indice]?.id ?? indice}
          className={`${fila.ancla ? '' : 'dato'} px-2 py-3 align-top @min-[640px]:px-4 ${fila.ancla ? 'text-carbon' : peso}`}
        >
          <ValorCelda celda={celda} ancla={fila.ancla} />
        </td>
      ))}
    </tr>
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
 * superior izquierda es un `<td>` vacío: no encabeza nada.
 */
export function TablaComparacion({ vehiculos, ahoraMs }: Props) {
  const secciones = construirSeccionesComparacion(vehiculos, ahoraMs)

  return (
    <div
      role="region"
      aria-labelledby={ID_TITULO}
      tabIndex={0}
      className="rounded-(--radius-panel) border-(--linea) @container overflow-x-auto border"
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
        </colgroup>
        <thead>
          <tr>
            <td className="bg-noche-media sticky left-0 z-20 px-2 py-4 @min-[640px]:px-4" />
            {vehiculos.map((vehiculo) => (
              <CabeceraColumna key={`${vehiculo.origen}-${vehiculo.id}`} vehiculo={vehiculo} />
            ))}
          </tr>
        </thead>
        {secciones.map((seccion) => (
          <tbody key={seccion.titulo}>
            <tr className="border-t border-(--linea-2)">
              <th
                scope="rowgroup"
                colSpan={vehiculos.length + 1}
                className="bg-papel-hondo p-0 text-left"
              >
                {/* El rótulo se ancla a la izquierda para seguir a la vista
                    cuando la tabla desplaza en horizontal. */}
                <span className="etiqueta sticky left-0 inline-block px-2 py-2 @min-[640px]:px-4">
                  {seccion.titulo}
                </span>
              </th>
            </tr>
            {seccion.filas.map((fila) => (
              <FilaCampo key={fila.etiqueta} fila={fila} vehiculos={vehiculos} />
            ))}
          </tbody>
        ))}
      </table>
    </div>
  )
}
