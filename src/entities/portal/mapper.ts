import { z } from 'zod'
import type { Expediente, VehiculoExpediente } from './tipos'

/**
 * La forma cruda de `web.portal_snapshot`, en español y snake_case tal como
 * la devuelve el SQL (`vin_parcial`, `linea_tiempo`, `vence_impuesto`...).
 * Objetos sin `.strict()`: una clave declarada que el CRM renombre o borre
 * hace fallar `.parse()` (es la forma de la superficie que este repositorio
 * sí depende), pero una clave nueva que agregue sin que nadie la use todavía
 * no rompe nada — el esquema lo manda el CRM y ya cambió tres veces en una
 * semana.
 */
const EsquemaCliente = z.object({
  nombre: z.string(),
  ciudad: z.string().nullable(),
  desde: z.string(),
})

const EsquemaAsesor = z.object({
  nombre: z.string(),
  avatar: z.string().nullable(),
  cargo: z.string().nullable(),
  whatsapp: z.string().nullable(),
  handle: z.string().nullable(),
})

const EsquemaFase = z.object({
  nombre: z.string(),
  descripcion: z.string().nullable(),
  color: z.string(),
  orden: z.number(),
  final: z.boolean(),
})

const EsquemaHito = z.object({
  fase: z.string(),
  descripcion: z.string().nullable(),
  color: z.string(),
  fecha: z.string(),
})

const EsquemaEmbarque = z.object({
  estado: z.string(),
  zarpe: z.string().nullable(),
  eta: z.string().nullable(),
  arribo: z.string().nullable(),
})

const EsquemaAduana = z.object({
  dui: z.string().nullable(),
  aceptada: z.string().nullable(),
  vence_impuesto: z.string().nullable(),
})

/**
 * Nunca `url` ni `storage_path` — `portal_snapshot` ya los omite, este esquema
 * no los espera. Tampoco `nombre`: es texto libre que eligió quien subió el
 * archivo (a veces el nombre de un proveedor) y `tipo` ya dice qué es —
 * `docs/DECISIONES.md`. Sin `.strict()`, así que si el CRM lo sigue mandando
 * no rompe nada, simplemente deja de leerse.
 */
const EsquemaDocumento = z.object({
  id: z.string(),
  tipo: z.string(),
  estado: z.string(),
  emitido: z.string().nullable(),
  recibido: z.string().nullable(),
})

const EsquemaNota = z.object({
  resumen: z.string(),
  detalle: z.string().nullable(),
  fecha: z.string(),
})

const EsquemaPago = z.object({
  concepto: z.string(),
  usd: z.number().nullable(),
  bob: z.number().nullable(),
  fecha: z.string(),
  medio: z.string(),
  referencia: z.string().nullable(),
})

const EsquemaVehiculo = z.object({
  id: z.string(),
  titulo: z.string(),
  anio: z.number().nullable(),
  lote: z.string(),
  color: z.string().nullable(),
  vin_parcial: z.string().nullable(),
  imagenes: z.array(z.string()),
  ubicacion: z.string().nullable(),
  fase: EsquemaFase.nullable(),
  linea_tiempo: z.array(EsquemaHito),
  embarque: EsquemaEmbarque.nullable(),
  aduana: EsquemaAduana.nullable(),
  documentos: z.array(EsquemaDocumento),
  notas: z.array(EsquemaNota),
  pagos: z.array(EsquemaPago),
})

/**
 * `cliente` obligatorio a propósito: solo faltaría si el lead se borrara con
 * la sesión ya abierta, un estado que no debería llegar hasta acá. Si ocurre,
 * `.parse()` falla fuerte en vez de disimularlo — ver `docs/DECISIONES.md`.
 * `asesor` en cambio es `.nullable()`: sale en `null` cuando el lead se quedó
 * sin ningún `lead_advisors` con `revoked_at is null` (acceso revocado sin
 * reemplazo), un estado real de negocio, no una forma inesperada.
 */
const EsquemaExpediente = z.object({
  cliente: EsquemaCliente,
  asesor: EsquemaAsesor.nullable(),
  vehiculos: z.array(EsquemaVehiculo),
})

function aVehiculo(vehiculo: z.infer<typeof EsquemaVehiculo>): VehiculoExpediente {
  return {
    id: vehiculo.id,
    titulo: vehiculo.titulo,
    anio: vehiculo.anio,
    lote: vehiculo.lote,
    color: vehiculo.color,
    vinParcial: vehiculo.vin_parcial,
    imagenes: vehiculo.imagenes,
    ubicacion: vehiculo.ubicacion,
    fase: vehiculo.fase,
    lineaTiempo: vehiculo.linea_tiempo,
    embarque: vehiculo.embarque,
    aduana: vehiculo.aduana && {
      dui: vehiculo.aduana.dui,
      aceptada: vehiculo.aduana.aceptada,
      venceImpuesto: vehiculo.aduana.vence_impuesto,
    },
    documentos: vehiculo.documentos,
    notas: vehiculo.notas,
    pagos: vehiculo.pagos,
  }
}

/** Lanza si `json` no cumple la forma esperada — nunca devuelve un `Expediente` a medias. */
export function aExpediente(json: unknown): Expediente {
  const snapshot = EsquemaExpediente.parse(json)

  return {
    cliente: snapshot.cliente,
    asesor: snapshot.asesor,
    vehiculos: snapshot.vehiculos.map(aVehiculo),
  }
}
