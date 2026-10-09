import { construirFilasComparacion } from '@/entities/vehiculo/filas-comparacion'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { formatearPrecioUsd } from '@/shared/precio'

type Props = { vehiculos: Vehiculo[]; ahoraMs: number }

// El recorte de la foto de cabecera (`design/arquitectura-informacion-catalogo.md`,
// E.5): 4:3, 96 px de alto desde el tramo medio (64 en estrecho). Los
// atributos `width`/`height` reservan el lugar; la caja la fija el CSS.
const ANCHO_FOTO = 128
const ALTO_FOTO = 96
// Ancho mínimo de una columna de vehículo y de la de etiquetas en estrecho.
// Con tres lotes en un teléfono la tabla desplaza en vez de apretarlas.
const MINIMO_COLUMNA_PX = 112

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
      <p className="dato mt-1 font-bold text-papel">
        {formatearPrecioUsd(vehiculo.precioUsd, vehiculo.precioHastaUsd)}
      </p>
    </th>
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
 */
export function TablaComparacion({ vehiculos, ahoraMs }: Props) {
  const filas = construirFilasComparacion(vehiculos, ahoraMs)

  return (
    <div
      tabIndex={0}
      aria-label="Tabla de comparación, desplazable horizontalmente"
      className="rounded-(--radius-panel) border-(--linea) @container overflow-x-auto border"
    >
      <table
        className="w-full table-fixed border-collapse"
        style={{ minWidth: (vehiculos.length + 1) * MINIMO_COLUMNA_PX }}
      >
        <colgroup>
          <col className="w-28 @min-[640px]:w-40 @min-[860px]:w-44" />
          {vehiculos.map((vehiculo) => (
            <col key={`${vehiculo.origen}-${vehiculo.id}`} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th
              scope="col"
              className="bg-noche-media sticky left-0 z-20 px-2 py-4 @min-[640px]:px-4"
            >
              <span className="sr-only">Campo</span>
            </th>
            {vehiculos.map((vehiculo) => (
              <CabeceraColumna key={`${vehiculo.origen}-${vehiculo.id}`} vehiculo={vehiculo} />
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => {
            const fondo = fila.coincide ? 'bg-papel' : 'bg-[#F6F9FC]'
            const peso = fila.coincide ? 'font-normal text-(--tenue)' : 'font-medium text-carbon'
            return (
              <tr key={fila.etiqueta} className={`${fondo} border-t border-(--linea-2)`}>
                <th
                  scope="row"
                  className={`dato sticky left-0 z-10 px-2 py-3 text-left font-semibold text-carbon @min-[640px]:px-4 ${fondo}`}
                >
                  {fila.etiqueta}
                </th>
                {fila.valores.map((valor, indice) => (
                  <td
                    key={vehiculos[indice]?.id ?? indice}
                    className={`dato px-2 py-3 @min-[640px]:px-4 ${peso}`}
                  >
                    {valor}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
