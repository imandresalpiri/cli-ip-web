import type { FilaFaceta } from './facetas'
import { ORIGENES_VEHICULO, type OrigenVehiculo, type Vehiculo } from './tipos'

/**
 * Forma de una fila de `web.vehiculos`. Coincide con
 * `Database['web']['Views']['vehiculos']['Row']` (`src/shared/tipos/web.ts`,
 * generado): Postgres no propaga el `NOT NULL` de las tablas base a través de
 * una vista, así que hasta `id`, `slug`, `titulo`, `destacado`, `publicado_en`
 * y `actualizado_en` llegan tipados como nullable aunque en la práctica nunca
 * lo sean — `mapearBase` los valida igual que `esOrigenVehiculo` valida el
 * origen, en vez de asumirlo con un `!`.
 */
export type FilaVehiculo = {
  origen: string | null
  id: string | null
  slug: string | null
  titulo: string | null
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
  precio_usd: number | null
  precio_bob: number | null
  precio_nota: string | null
  compra_inmediata_usd: number | null
  valor_mercado_usa_usd: number | null
  destacado: boolean | null
  lote: string | null
  ubicacion: string | null
  fecha_subasta: string | null
  fin_subasta_utc: string | null
  estado_subasta: string | null
  banderas_subasta: string[] | null
  dano_principal: string | null
  dano_secundario: string | null
  codigo_titulo: string | null
  enciende_y_anda: boolean | null
  tiene_llave: boolean | null
  nota_subasta: string | null
  vin_parcial: string | null
  imagen: string | null
  imagenes: string[] | null
  categoria: string | null
  descripcion: string | null
  condicion: string | null
  negociable: boolean | null
  acepta_permuta: boolean | null
  publicado_en: string | null
  actualizado_en: string | null
  marca: string | null
  modelo: string | null
}

function esOrigenVehiculo(valor: string): valor is OrigenVehiculo {
  return (ORIGENES_VEHICULO as readonly string[]).includes(valor)
}

function campoRequerido<T>(valor: T | null, campo: string): T {
  if (valor == null) throw new Error(`fila de vehículo sin ${campo}`)
  return valor
}

function mapearBase(fila: FilaVehiculo) {
  return {
    id: campoRequerido(fila.id, 'id'),
    slug: campoRequerido(fila.slug, 'slug'),
    titulo: campoRequerido(fila.titulo, 'titulo'),
    anio: fila.anio,
    color: fila.color,
    km: fila.km,
    transmision: fila.transmision,
    combustible: fila.combustible,
    carroceria: fila.carroceria,
    traccion: fila.traccion,
    motor: fila.motor,
    cilindros: fila.cilindros,
    tipo: fila.tipo,
    marca: fila.marca,
    modelo: fila.modelo,
    precioUsd: fila.precio_usd,
    precioNota: fila.precio_nota,
    destacado: fila.destacado ?? false,
    imagen: fila.imagen,
    imagenes: fila.imagenes ?? [],
    descripcion: fila.descripcion,
    condicion: fila.condicion,
    publicadoEn: campoRequerido(fila.publicado_en, 'publicado_en'),
    actualizadoEn: campoRequerido(fila.actualizado_en, 'actualizado_en'),
  }
}

export function mapearFilaVehiculo(fila: FilaVehiculo): Vehiculo {
  if (fila.origen == null || !esOrigenVehiculo(fila.origen)) {
    throw new Error(`origen de vehículo desconocido: ${fila.origen}`)
  }
  const base = mapearBase(fila)

  switch (fila.origen) {
    case 'usa':
      return {
        ...base,
        origen: 'usa',
        precioBob: null,
        categoria: null,
        negociable: null,
        aceptaPermuta: null,
        compraInmediataUsd: fila.compra_inmediata_usd,
        valorMercadoUsaUsd: fila.valor_mercado_usa_usd,
        lote: fila.lote,
        ubicacion: fila.ubicacion,
        fechaSubasta: fila.fecha_subasta,
        finSubastaUtc: fila.fin_subasta_utc,
        estadoSubasta: fila.estado_subasta,
        banderasSubasta: fila.banderas_subasta,
        danoPrincipal: fila.dano_principal,
        danoSecundario: fila.dano_secundario,
        codigoTitulo: fila.codigo_titulo,
        enciendeYAnda: fila.enciende_y_anda,
        tieneLlave: fila.tiene_llave,
        notaSubasta: fila.nota_subasta,
        vinParcial: fila.vin_parcial,
      }
    case 'china':
      return {
        ...base,
        origen: 'china',
        precioBob: null,
        categoria: fila.categoria,
        negociable: null,
        aceptaPermuta: null,
        compraInmediataUsd: null,
        valorMercadoUsaUsd: null,
        lote: null,
        ubicacion: null,
        fechaSubasta: null,
        finSubastaUtc: null,
        estadoSubasta: null,
        banderasSubasta: null,
        danoPrincipal: null,
        danoSecundario: null,
        codigoTitulo: null,
        enciendeYAnda: null,
        tieneLlave: null,
        notaSubasta: null,
        vinParcial: null,
      }
    case 'oficina':
      return {
        ...base,
        origen: 'oficina',
        precioBob: fila.precio_bob,
        categoria: null,
        negociable: fila.negociable,
        aceptaPermuta: fila.acepta_permuta,
        compraInmediataUsd: null,
        valorMercadoUsaUsd: null,
        lote: null,
        ubicacion: fila.ubicacion,
        fechaSubasta: null,
        finSubastaUtc: null,
        estadoSubasta: null,
        banderasSubasta: null,
        danoPrincipal: null,
        danoSecundario: null,
        codigoTitulo: null,
        enciendeYAnda: null,
        tieneLlave: null,
        notaSubasta: null,
        vinParcial: fila.vin_parcial,
      }
  }
}

/** Forma cruda de la proyección mínima de columnas de faceta (ver
 * `infra/repositorios/vehiculos.ts#proyeccionFaceta`). */
export type FilaProyeccionFaceta = {
  origen: string | null
  marca: string | null
  carroceria: string | null
  dano_principal: string | null
  codigo_titulo: string | null
  enciende_y_anda: boolean | null
  tiene_llave: boolean | null
}

export function mapearFilaFaceta(fila: FilaProyeccionFaceta): FilaFaceta {
  if (fila.origen == null || !esOrigenVehiculo(fila.origen)) {
    throw new Error(`origen de vehículo desconocido: ${fila.origen}`)
  }
  return {
    origen: fila.origen,
    marca: fila.marca,
    carroceria: fila.carroceria,
    danoPrincipal: fila.dano_principal,
    codigoTitulo: fila.codigo_titulo,
    enciendeYAnda: fila.enciende_y_anda,
    tieneLlave: fila.tiene_llave,
  }
}
