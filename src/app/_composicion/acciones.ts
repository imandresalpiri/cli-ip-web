'use server'

// Next.js exige que una Server Action sea una función de nivel superior
// estáticamente analizable: una función devuelta por una fábrica (el patrón de
// inyección que usa el resto del repositorio) no se compila en una referencia
// de acción válida y falla en build con «Functions cannot be passed directly
// to Client Components». Por eso la acción real —la que toca infra— vive acá,
// en el composition root, y no en `features/**/acciones/**` como en el resto
// de los casos de uso. La validación con Zod sigue en `features/*/esquemas/`.
// Razonado en docs/DECISIONES.md.
import {
  ContextoServidor as ContextoSolicitud,
  EntradaCliente as EntradaSolicitud,
} from '@/features/contacto/esquemas/solicitar-asesor'
import {
  ContextoServidor as ContextoEvento,
  EntradaCliente as EntradaEvento,
} from '@/features/medicion/esquemas/registrar-evento'
import type { ResultadoSolicitud } from '@/entities/solicitud/tipos'
import { eventoRepositorio } from '@/infra/repositorios/eventos'
import { solicitudRepositorio } from '@/infra/repositorios/solicitudes'

export async function solicitarAsesor(
  contextoCrudo: unknown,
  entradaCruda: unknown,
): Promise<ResultadoSolicitud> {
  const contexto = ContextoSolicitud.parse(contextoCrudo)
  const { visitorToken } = EntradaSolicitud.parse(entradaCruda)
  return solicitudRepositorio.solicitar({ ...contexto, visitorToken })
}

export async function registrarEvento(
  contextoCrudo: unknown,
  entradaCruda: unknown,
): Promise<void> {
  const contexto = ContextoEvento.parse(contextoCrudo)
  const { visitorToken } = EntradaEvento.parse(entradaCruda)
  await eventoRepositorio.registrar({ ...contexto, visitorToken })
}
