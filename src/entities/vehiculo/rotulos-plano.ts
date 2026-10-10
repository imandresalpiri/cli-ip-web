import { formatearPrecioUsd } from '@/shared/precio'
import type { Vehiculo } from './tipos'

export type ClaveRotulo = 'dano' | 'titulo' | 'condicion' | 'precio'

export type RotuloPlano = {
  clave: ClaveRotulo
  /** «Daño», «Título», «Condición», «Precio». */
  nombre: string
  /** El dato real del lote, ya redactado. */
  texto: string
}

function limpio(valor: string | null): string | null {
  const recortado = valor?.trim()
  return recortado ? recortado : null
}

function dano(vehiculo: Vehiculo): string | null {
  const partes = [limpio(vehiculo.danoPrincipal), limpio(vehiculo.danoSecundario)].filter(
    (parte) => parte != null,
  )
  return partes.length > 0 ? partes.join(' · ') : null
}

function condicion(vehiculo: Vehiculo): string | null {
  if (vehiculo.origen === 'usa') {
    const partes = [
      vehiculo.enciendeYAnda == null
        ? null
        : vehiculo.enciendeYAnda
          ? 'Enciende y anda'
          : 'No enciende',
      vehiculo.tieneLlave == null ? null : vehiculo.tieneLlave ? 'con llave' : 'sin llave',
    ].filter((parte) => parte != null)
    if (partes.length === 0) return null
    const texto = partes.join(' · ')
    return texto.charAt(0).toUpperCase() + texto.slice(1)
  }
  if (vehiculo.km != null) return `${vehiculo.km.toLocaleString('es-BO')} km`
  // Mismo criterio que el chip «0 km» del catálogo y el comparador: una unidad
  // nueva de China no trae kilometraje porque no lo tiene.
  if (vehiculo.origen === 'china' && vehiculo.condicion === 'new') return '0 km'
  return null
}

function precio(vehiculo: Vehiculo): string {
  const texto = formatearPrecioUsd(vehiculo.precioUsd, vehiculo.precioHastaUsd)
  return texto === 'Consultar precio' ? texto : `${texto}, puesto en Bolivia`
}

/**
 * Los cuatro rótulos del plano del hero, en su orden fijo (Daño, Título,
 * Condición, Precio), con el dato real del lote. Un rótulo sin dato **no se
 * devuelve**: el plano no dibuja ese punto ni ese renglón, nunca un guion ni
 * un «Sin dato» sobre la foto.
 *
 * El precio siempre está: sin `precio_usd` es «Consultar precio», que es como
 * el sitio dice que no hay precio (`.claude/rules/precios.md`), no un hueco.
 * Daño y título solo existen en subasta; en oficina y China la condición es
 * el kilometraje.
 */
export function rotulosPlano(vehiculo: Vehiculo): RotuloPlano[] {
  const rotulos: (RotuloPlano | null)[] = [
    textoORotulo('dano', 'Daño', dano(vehiculo)),
    textoORotulo('titulo', 'Título', limpio(vehiculo.codigoTitulo)),
    textoORotulo('condicion', 'Condición', condicion(vehiculo)),
    { clave: 'precio', nombre: 'Precio', texto: precio(vehiculo) },
  ]
  return rotulos.filter((rotulo) => rotulo != null)
}

function textoORotulo(
  clave: ClaveRotulo,
  nombre: string,
  texto: string | null,
): RotuloPlano | null {
  return texto == null ? null : { clave, nombre, texto }
}
