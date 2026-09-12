import { z } from 'zod'

// z.guid(), no z.uuid(): Postgres acepta cualquier valor de 128 bits como
// `uuid`, no exige el versionado RFC 4122 que z.uuid() sí valida. Mismo
// criterio que `contacto/esquemas/solicitar-asesor.ts`.
export const EntradaDescargaDocumento = z.object({
  documentoId: z.guid(),
})
