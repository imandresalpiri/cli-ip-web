import { slugificar } from '@/shared/slug'

const EXTENSION_POR_CONTENT_TYPE: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

/**
 * `"<tipo>-<fecha>.<extension>"` — nunca el `nombre` original del archivo, que
 * es texto libre de quien lo subió. `tipo` ya es un dato visible en la
 * pantalla (`documento.tipo`), y `fecha` es la de descarga: la función de la
 * base solo devuelve `storage_path` y `tipo`, no `emitido`/`recibido`.
 */
export function nombreArchivoDescarga(tipo: string, fecha: Date, contentType: string): string {
  const extension = EXTENSION_POR_CONTENT_TYPE[contentType.split(';')[0]?.trim() ?? ''] ?? 'bin'
  const fechaIso = fecha.toISOString().slice(0, 10)
  return `${slugificar(tipo)}-${fechaIso}.${extension}`
}
