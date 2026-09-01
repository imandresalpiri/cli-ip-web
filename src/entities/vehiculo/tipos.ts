export { ORIGENES_VEHICULO, type OrigenVehiculo } from '@/shared/tipos/dominio'

type VehiculoBase = {
  id: string
  slug: string
  titulo: string
  anio: number | null
  color: string | null
  km: number | null
  transmision: string | null
  combustible: string | null
  carroceria: string | null
  traccion: string | null
  motor: string | null
  cilindros: string | null
  tipo: string | null
  marca: string | null
  modelo: string | null
  precioUsd: number | null
  precioNota: string | null
  destacado: boolean
  imagen: string | null
  imagenes: string[]
  descripcion: string | null
  condicion: string | null
  publicadoEn: string
  actualizadoEn: string
}

export type VehiculoUsa = VehiculoBase & {
  origen: 'usa'
  precioBob: null
  categoria: null
  negociable: null
  aceptaPermuta: null
  compraInmediataUsd: number | null
  valorMercadoUsaUsd: number | null
  lote: string | null
  ubicacion: string | null
  fechaSubasta: string | null
  finSubastaUtc: string | null
  estadoSubasta: string | null
  banderasSubasta: string[] | null
  danoPrincipal: string | null
  danoSecundario: string | null
  codigoTitulo: string | null
  enciendeYAnda: boolean | null
  tieneLlave: boolean | null
  notaSubasta: string | null
  vinParcial: string | null
}

export type VehiculoChina = VehiculoBase & {
  origen: 'china'
  precioBob: null
  categoria: string | null
  negociable: null
  aceptaPermuta: null
  compraInmediataUsd: null
  valorMercadoUsaUsd: null
  lote: null
  ubicacion: null
  fechaSubasta: null
  finSubastaUtc: null
  estadoSubasta: null
  banderasSubasta: null
  danoPrincipal: null
  danoSecundario: null
  codigoTitulo: null
  enciendeYAnda: null
  tieneLlave: null
  notaSubasta: null
  vinParcial: null
}

export type VehiculoOficina = VehiculoBase & {
  origen: 'oficina'
  precioBob: number | null
  categoria: null
  negociable: boolean | null
  aceptaPermuta: boolean | null
  compraInmediataUsd: null
  valorMercadoUsaUsd: null
  lote: null
  ubicacion: string | null
  fechaSubasta: null
  finSubastaUtc: null
  estadoSubasta: null
  banderasSubasta: null
  danoPrincipal: null
  danoSecundario: null
  codigoTitulo: null
  enciendeYAnda: null
  tieneLlave: null
  notaSubasta: null
  vinParcial: string | null
}

export type Vehiculo = VehiculoUsa | VehiculoChina | VehiculoOficina
