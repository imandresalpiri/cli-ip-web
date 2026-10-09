import type { OrigenVehiculo } from '@/shared/tipos/dominio'
import { promesaOrigen } from '@/shared/promesa-origen'
import { BadgesCondicionUsa } from './badges-condicion-usa'

export type DatosCondicionLote = {
  origen: OrigenVehiculo
  danoPrincipal: string | null
  codigoTitulo: string | null
  enciendeYAnda: boolean | null
  tieneLlave: boolean | null
  negociable: boolean | null
  aceptaPermuta: boolean | null
}

function textoSiNo(valor: boolean | null, si: string, no: string): string | null {
  if (valor == null) return null
  return valor ? si : no
}

/** La condición de un lote, una sola redacción para la Tabla y la Lista
 * (`design/arquitectura-informacion-catalogo.md`, C.3 y C.4): `usa` dice
 * daño principal, código de título y los dos badges declarativos; `china`
 * su promesa de origen; `oficina` negociable y permuta cuando vienen, y si
 * no, nada.
 *
 * `disposicion` es cosa de quien la pone: `columna` es la celda de la Tabla
 * (el daño en su renglón, truncado; debajo el código y los badges, apilados
 * y en una fila desde el tramo muy amplio del contenedor) y `linea` es la
 * Lista (todo en una línea que envuelve). */
export function CondicionLote({
  vehiculo,
  disposicion,
}: {
  vehiculo: DatosCondicionLote
  disposicion: 'columna' | 'linea'
}) {
  if (vehiculo.origen === 'usa') {
    const dano = (
      <span
        className={
          disposicion === 'columna' ? 'block w-full min-w-0 truncate' : 'min-w-0 break-words'
        }
        title={vehiculo.danoPrincipal ?? undefined}
      >
        {vehiculo.danoPrincipal ?? <span className="text-tenue">—</span>}
      </span>
    )
    const marcas = (
      <>
        {vehiculo.codigoTitulo ? (
          <span
            className="etiqueta rounded-chico px-1.5 py-0.5"
            style={{ background: '#FDF7EE', color: 'var(--color-aviso)' }}
          >
            {vehiculo.codigoTitulo}
          </span>
        ) : null}
        <BadgesCondicionUsa
          enciendeYAnda={vehiculo.enciendeYAnda}
          tieneLlave={vehiculo.tieneLlave}
        />
      </>
    )

    if (disposicion === 'linea') {
      return (
        <div className="dato flex flex-wrap items-center gap-x-2 gap-y-1">
          {dano}
          {marcas}
        </div>
      )
    }

    return (
      <div className="dato flex min-w-0 flex-col items-start gap-1">
        {dano}
        <div className="flex flex-col items-start gap-1 @min-[1024px]:flex-row @min-[1024px]:flex-wrap @min-[1024px]:items-center">
          {marcas}
        </div>
      </div>
    )
  }

  if (vehiculo.origen === 'china') {
    const promesa = promesaOrigen('china')
    return promesa ? <p className="dato text-tenue">{promesa}</p> : null
  }

  const atributos = [
    textoSiNo(vehiculo.negociable, 'Negociable', 'No negociable'),
    textoSiNo(vehiculo.aceptaPermuta, 'Acepta permuta', 'No acepta permuta'),
  ].filter((atributo) => atributo != null)
  if (atributos.length === 0) return null

  return (
    <p className="dato text-tenue">
      {atributos.map((atributo) => (
        <span key={atributo} className={disposicion === 'columna' ? 'block' : 'mr-3 inline-block'}>
          {atributo}
        </span>
      ))}
    </p>
  )
}
