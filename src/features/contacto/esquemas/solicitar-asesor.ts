import { z } from 'zod'
import { FUENTES_SOLICITUD } from '@/entities/solicitud/tipos'
import { ORIGENES_VEHICULO } from '@/shared/tipos/dominio'
import { REGEX_VISITOR_TOKEN } from '@/shared/visitante'

/** El handle público de un asesor: la misma regla en `.bind()` y en `?asesor=`. */
const AsesorHandle = z.string().min(1).max(40)

/**
 * El `?asesor=` de una ficha, que escribe cualquiera: en minúsculas (así
 * compara el RPC) y `null` si no tiene forma de handle. Que exista, esté
 * publicado y tenga WhatsApp lo dice después `asesorRepositorio.porHandle`.
 */
export function handleDeParametro(valor: string | string[] | undefined): string | null {
  const handle = AsesorHandle.safeParse(valor)
  return handle.success ? handle.data.toLowerCase() : null
}

/** Lo que decide el servidor y liga con `.bind()`. Nunca sale de un formulario. */
export const ContextoServidor = z.object({
  fuente: z.enum(FUENTES_SOLICITUD),
  rutaOrigen: z.string().min(1),
  // z.guid(), no z.uuid(): Postgres acepta cualquier valor de 128 bits como
  // `uuid`, no exige el versionado RFC 4122 que z.uuid() sí valida. Razonado
  // en docs/DECISIONES.md.
  vehiculoId: z.guid().optional(),
  origen: z.enum(ORIGENES_VEHICULO).optional(),
  asesorHandle: AsesorHandle.optional(),
})

/** Lo único que aporta el cliente. */
export const EntradaCliente = z.object({
  visitorToken: z.string().regex(REGEX_VISITOR_TOKEN),
})
