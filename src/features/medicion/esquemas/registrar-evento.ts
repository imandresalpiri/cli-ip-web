import { z } from 'zod'
import { EVENTOS_VALIDOS } from '@/entities/evento/tipos'
import { REGEX_VISITOR_TOKEN } from '@/shared/visitante'

/** Lo que decide el servidor y liga con `.bind()`. */
export const ContextoServidor = z.object({
  tipo: z.enum(EVENTOS_VALIDOS),
  rutaOrigen: z.string().min(1),
  // z.guid(), no z.uuid(): Postgres acepta cualquier valor de 128 bits como
  // `uuid`, no exige el versionado RFC 4122 que z.uuid() sí valida. Razonado
  // en docs/DECISIONES.md.
  vehiculoId: z.guid().optional(),
})

/** Lo único que aporta el cliente. */
export const EntradaCliente = z.object({
  visitorToken: z.string().regex(REGEX_VISITOR_TOKEN),
})
