import Image from 'next/image'
import { construirFilasComparacion } from '@/entities/vehiculo/filas-comparacion'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { formatearPrecioUsd } from '@/shared/precio'

type Props = { vehiculos: Vehiculo[]; ahoraMs: number }

function CabeceraColumna({ vehiculo }: { vehiculo: Vehiculo }) {
  const ficha = `/vehiculos/${vehiculo.origen}/${vehiculo.slug}`

  return (
    <th scope="col" className="bg-noche-media px-4 py-4 text-left align-top font-normal text-papel">
      <div className="rounded-(--radius) relative h-32 w-full overflow-hidden bg-noche-honda">
        {vehiculo.imagen ? (
          <Image
            src={vehiculo.imagen}
            alt={vehiculo.titulo}
            fill
            sizes="224px"
            className="object-cover"
          />
        ) : null}
      </div>
      {vehiculo.lote ? (
        <p className="dato mt-2 text-(--sobre-tinta)">Lote {vehiculo.lote}</p>
      ) : null}
      <p className="mt-1 font-semibold text-papel">
        <a href={ficha} className="hover:underline">
          {vehiculo.titulo}
        </a>
      </p>
      <p className="dato mt-1 font-bold text-papel">{formatearPrecioUsd(vehiculo.precioUsd)}</p>
    </th>
  )
}

/**
 * La tabla de `/comparar` (`design/direccion-de-arte.md`). `table-layout:
 * fixed` para que un nombre de modelo largo no ensanche su columna y
 * desalinee las cabeceras — la portada lleva `height` fija, no
 * `aspect-ratio`, por el mismo motivo. El único contraste de esta pantalla es
 * el de `coincide`: fondo y peso de fila, nunca color de texto.
 */
export function TablaComparacion({ vehiculos, ahoraMs }: Props) {
  const filas = construirFilasComparacion(vehiculos, ahoraMs)

  return (
    <div
      tabIndex={0}
      aria-label="Tabla de comparación, desplazable horizontalmente"
      className="rounded-(--radius-panel) border-(--linea) overflow-x-auto border"
    >
      <table className="border-collapse" style={{ tableLayout: 'fixed' }}>
        <colgroup>
          <col className="w-36" />
          {vehiculos.map((vehiculo) => (
            <col key={`${vehiculo.origen}-${vehiculo.id}`} className="w-56" />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className="bg-noche-media sticky left-0 z-20 px-4 py-4">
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
                  className={`dato sticky left-0 z-10 px-4 py-3 text-left font-semibold text-carbon ${fondo}`}
                >
                  {fila.etiqueta}
                </th>
                {fila.valores.map((valor, indice) => (
                  <td key={vehiculos[indice]?.id ?? indice} className={`dato px-4 py-3 ${peso}`}>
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
