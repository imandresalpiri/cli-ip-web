import { z } from 'zod'
import { EVENTOS_VALIDOS } from '@/entities/evento/tipos'
import { REGEX_VISITOR_TOKEN } from '@/shared/visitante'

/** Lo que decide el servidor y liga con `.bind()`. */
export const ContextoServidor = z.object({
  tipo: z.enum(EVENTOS_VALIDOS),
  rutaOrigen: z.string().min(1),
  vehiculoId: z.uuid().optional(),
})

/** Lo único que aporta el cliente. */
export const EntradaCliente = z.object({
  visitorToken: z.string().regex(REGEX_VISITOR_TOKEN),
})
