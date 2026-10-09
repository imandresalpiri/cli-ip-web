import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { etiquetaCombustible, etiquetaTransmision } from '@/shared/etiquetas-tecnicas'

type Fila = { etiqueta: string; valor: string | null }

function filasComunes(vehiculo: Vehiculo): Fila[] {
  return [
    { etiqueta: 'Marca', valor: vehiculo.marca },
    { etiqueta: 'Modelo', valor: vehiculo.modelo },
    { etiqueta: 'Año', valor: vehiculo.anio?.toString() ?? null },
    { etiqueta: 'Color', valor: vehiculo.color },
    {
      etiqueta: 'Kilometraje',
      valor: vehiculo.km != null ? `${vehiculo.km.toLocaleString('es-BO')} km` : null,
    },
    { etiqueta: 'Transmisión', valor: etiquetaTransmision(vehiculo.transmision) },
    { etiqueta: 'Combustible', valor: etiquetaCombustible(vehiculo.combustible) },
    { etiqueta: 'Carrocería', valor: vehiculo.carroceria },
    { etiqueta: 'Tracción', valor: vehiculo.traccion },
    { etiqueta: 'Motor', valor: vehiculo.motor },
  ]
}

function filasPorOrigen(vehiculo: Vehiculo): Fila[] {
  switch (vehiculo.origen) {
    case 'usa':
      return [
        { etiqueta: 'Daño principal', valor: vehiculo.danoPrincipal },
        { etiqueta: 'Daño secundario', valor: vehiculo.danoSecundario },
        { etiqueta: 'Código de título', valor: vehiculo.codigoTitulo },
        {
          etiqueta: 'Enciende y anda',
          valor: vehiculo.enciendeYAnda == null ? null : vehiculo.enciendeYAnda ? 'Sí' : 'No',
        },
        {
          etiqueta: 'Tiene llave',
          valor: vehiculo.tieneLlave == null ? null : vehiculo.tieneLlave ? 'Sí' : 'No',
        },
      ]
    case 'china':
      return [{ etiqueta: 'Categoría', valor: vehiculo.categoria }]
    case 'oficina':
      return [
        { etiqueta: 'Ubicación', valor: vehiculo.ubicacion },
        {
          etiqueta: 'Negociable',
          valor: vehiculo.negociable == null ? null : vehiculo.negociable ? 'Sí' : 'No',
        },
        {
          etiqueta: 'Acepta permuta',
          valor: vehiculo.aceptaPermuta == null ? null : vehiculo.aceptaPermuta ? 'Sí' : 'No',
        },
      ]
  }
}

export function TablaTecnica({ vehiculo }: { vehiculo: Vehiculo }) {
  const filas = [...filasComunes(vehiculo), ...filasPorOrigen(vehiculo)].filter(
    (fila) => fila.valor != null,
  )

  return (
    <div>
      <p className="etiqueta">Ficha técnica</p>
      <dl className="dato mt-3 grid grid-cols-1 gap-x-8 sm:grid-cols-[repeat(2,minmax(260px,1fr))]">
        {filas.map((fila) => (
          <div
            key={fila.etiqueta}
            className="flex items-center justify-between gap-4 border-b border-(--linea-2) py-2"
          >
            <dt className="text-(--tenue)">{fila.etiqueta}</dt>
            <dd>{fila.valor}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
