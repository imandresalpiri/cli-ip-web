import { z } from 'zod'
import { FUENTES_SOLICITUD } from '@/entities/solicitud/tipos'
import { ORIGENES_VEHICULO } from '@/shared/tipos/dominio'
import { REGEX_VISITOR_TOKEN } from '@/shared/visitante'

/** Lo que decide el servidor y liga con `.bind()`. Nunca sale de un formulario. */
export const ContextoServidor = z.object({
  fuente: z.enum(FUENTES_SOLICITUD),
  rutaOrigen: z.string().min(1),
  // z.guid(), no z.uuid(): Postgres acepta cualquier valor de 128 bits como
  // `uuid`, no exige el versionado RFC 4122 que z.uuid() sí valida. Razonado
  // en docs/DECISIONES.md.
  vehiculoId: z.guid().optional(),
  origen: z.enum(ORIGENES_VEHICULO).optional(),
  asesorHandle: z.string().min(1).max(40).optional(),
})

/** Lo único que aporta el cliente. */
export const EntradaCliente = z.object({
  visitorToken: z.string().regex(REGEX_VISITOR_TOKEN),
})
