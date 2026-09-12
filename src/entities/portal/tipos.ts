/**
 * Lo único que el sitio sabe de un cliente con sesión abierta. Sale de
 * `web.portal_login` y viaja dentro de la cookie firmada: el `leadId` nunca
 * llega de la URL, del formulario ni de un campo oculto — `.claude/rules/portal.md`.
 */
export type SesionPortal = {
  leadId: string
  nombre: string
  debeCambiarClave: boolean
}

/**
 * Una sola forma de fallar, a propósito. Código inexistente, acceso revocado,
 * clave incorrecta y acceso bloqueado colapsan acá en el mismo valor: cualquier
 * diferencia visible convierte seis intentos contra cada código en un oráculo
 * de qué códigos existen, y el espacio de códigos es chico para poder dictarlo
 * por teléfono.
 */
export type ResultadoIngreso = { ok: true; sesion: SesionPortal } | { ok: false }

/**
 * Acá sí se distinguen los motivos: la sesión ya está abierta y quien cambia la
 * clave es el dueño del expediente, así que un mensaje preciso no le confirma
 * nada a nadie de afuera.
 */
export type MotivoCambioRechazado =
  'clave_actual_incorrecta' | 'clave_nueva_invalida' | 'no_coinciden'

export type ResultadoCambioClave = { ok: true } | { ok: false; motivo: MotivoCambioRechazado }

/**
 * El expediente completo que devuelve `web.portal_snapshot`, ya mapeado a
 * camelCase (`entities/portal/mapper.ts` es quien conoce las claves crudas).
 * `cliente` se modela obligatorio: solo faltaría si el lead se borrara con la
 * sesión ya abierta, un estado que no debería llegar hasta acá — si ocurre,
 * el mapper falla fuerte en vez de disimularlo, ver `docs/DECISIONES.md`.
 * `asesor` en cambio es `null` en un caso real de negocio: el lead se quedó
 * sin ningún `lead_advisors` con `revoked_at is null` (acceso revocado sin
 * reemplazo). La pantalla lo trata como uno de sus estados de diseño, no
 * como un error — ver `docs/DECISIONES.md`.
 */
export type ClienteExpediente = {
  nombre: string
  ciudad: string | null
  desde: string
}

/** Distinto de `entities/asesor/tipos.ts` — ese es el perfil público, este es el recorte del portal. */
export type AsesorExpediente = {
  nombre: string
  avatar: string | null
  cargo: string | null
  whatsapp: string | null
  handle: string | null
}

/**
 * `null` cuando la fase actual del vehículo no tiene `client_label` cargado o
 * no está marcada `is_client_visible` — nunca cae al nombre interno.
 */
export type FaseVehiculo = {
  nombre: string
  descripcion: string | null
  color: string
  orden: number
  final: boolean
}

export type HitoLineaTiempo = {
  fase: string
  descripcion: string | null
  color: string
  fecha: string
}

/** `null` sin embarque vigente. Sin referencia ni puertos — son datos de proveedor. */
export type EmbarqueVehiculo = {
  estado: string
  zarpe: string | null
  eta: string | null
  arribo: string | null
}

/** `null` sin declaración de aduana vigente. Sin despachante, canal ni almacén. */
export type AduanaVehiculo = {
  dui: string | null
  aceptada: string | null
  venceImpuesto: string | null
}

/** Nunca `url` ni `storage_path` — `.claude/rules/portal.md`. */
export type DocumentoExpediente = {
  id: string
  tipo: string
  estado: string
  emitido: string | null
  recibido: string | null
}

/**
 * Lo que `infra/supabase/portal/documentos.ts` arma después de firmar y leer
 * el archivo del bucket — nunca el `storage_path` en sí, que no sale de ese
 * módulo. `cuerpo` es el stream que la ruta de descarga reenvía tal cual.
 */
export type ArchivoDocumento = {
  tipo: string
  contentType: string
  cuerpo: ReadableStream<Uint8Array>
}

export type NotaExpediente = {
  resumen: string
  detalle: string | null
  fecha: string
}

export type PagoExpediente = {
  concepto: string
  usd: number | null
  bob: number | null
  fecha: string
  medio: string
  referencia: string | null
}

export type VehiculoExpediente = {
  id: string
  titulo: string
  anio: number | null
  lote: string
  color: string | null
  vinParcial: string | null
  imagenes: string[]
  ubicacion: string | null
  fase: FaseVehiculo | null
  lineaTiempo: HitoLineaTiempo[]
  embarque: EmbarqueVehiculo | null
  aduana: AduanaVehiculo | null
  documentos: DocumentoExpediente[]
  notas: NotaExpediente[]
  pagos: PagoExpediente[]
}

export type Expediente = {
  cliente: ClienteExpediente
  asesor: AsesorExpediente | null
  vehiculos: VehiculoExpediente[]
}
