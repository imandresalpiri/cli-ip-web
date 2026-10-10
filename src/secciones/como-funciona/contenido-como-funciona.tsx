import Link from 'next/link'
import type { ReactNode } from 'react'
import { ETAPAS_PROCESO } from '@/shared/etapas-proceso'

/**
 * La prosa que expande cada etapa de `ETAPAS_PROCESO`, indexada por su
 * `numero`. Expande la fuente única, nunca la reescribe: el texto corto de
 * `ETAPAS_PROCESO` se muestra primero, tal cual, y esto va debajo.
 */
const EXPANSIONES: Record<string, ReactNode> = {
  '01': (
    <>
      <p>
        En el catálogo ves el origen, la marca, el modelo, el año y el precio puesto en Bolivia de
        cada vehículo: un rango en los lotes que dependen del remate y un solo número cuando ya está
        definido. En los lotes de subasta en EE. UU. además aparecen el daño principal y secundario,
        el código de título tal como figura en el remate, si el motor enciende y anda, si tiene
        llave, y todas las fotos del lote, antes de que le preguntes nada a nadie.
      </p>
      <p>
        <Link href="/vehiculos" className="underline">
          Mirá el catálogo completo
        </Link>
        , con filtros por origen, marca, año, carrocería, combustible, transmisión y precio.
      </p>
    </>
  ),
  '02': (
    <>
      <p>
        No hay formulario ni chatbot: tocás el botón de contacto y entrás a una cola de asesores. La
        cola te asigna la persona con turno disponible, y esa asignación queda pegada a vos por un
        tiempo configurable — si volvés dentro de ese plazo, te sigue atendiendo el mismo asesor.
        Ese vínculo se guarda en una cookie técnica propia, sin identificarte más allá de eso (ver
        la{' '}
        <Link href="/legales/privacidad" className="underline">
          política de privacidad
        </Link>
        ).
      </p>
      <p>
        Si nadie confirma el contacto a tiempo, la solicitud vence y vuelve a la cola: se ofrece al
        siguiente asesor disponible, nunca se queda esperando sola.
      </p>
      <p>
        Si preferís elegir vos a la persona, entrá al{' '}
        <Link href="/asesores" className="underline">
          perfil de un asesor
        </Link>{' '}
        y escribile desde ahí: le escribís directo a esa persona, no a quien esté de turno.
      </p>
    </>
  ),
  '03': (
    <p>
      Antes de ofertar por el lote que elegiste, lo comercial de esa operación — precio final, forma
      de pago, plazos — queda en un contrato que firmás por escrito. No es un mensaje de WhatsApp:
      es un documento, y es el que rige la operación, no lo que diga esta página.
    </p>
  ),
  '04': (
    <p>
      El mismo asesor que te acompañó desde el principio te va contando en qué etapa está tu
      vehículo, por el mismo WhatsApp donde ya hablaron. No hace falta llamar para preguntar dónde
      quedó: es la misma persona, avisando.
    </p>
  ),
}

/**
 * Un dato corto por etapa, para la píldora. Se resume de hechos ya validados
 * en otro lado del sitio (`home/hero.tsx`, `design/marca.md`,
 * `shared/etapas-proceso.ts`) — nunca una condición comercial nueva: la 03
 * no menciona anticipo, garantía, plazo de devolución ni desistimiento
 * (`docs/LEGALES-BRIEF.md` P-03/P-04/P-11/P-12 siguen abiertas).
 */
const DATOS: Record<string, string> = {
  '01': 'Daño, título y precio publicados antes de que preguntes.',
  '02': 'El mismo asesor, con su nombre y su WhatsApp.',
  '03': 'Entre 45 y 70 días desde el remate hasta tu garaje.',
  '04': 'El mismo asesor avisa; no hace falta llamar a preguntar.',
}

export function ContenidoComoFunciona() {
  return (
    <article className="flex flex-col gap-10">
      {ETAPAS_PROCESO.map((etapa, indice) => (
        <section
          key={etapa.numero}
          className={`flex flex-wrap gap-6 ${indice > 0 ? 'border-(--linea) border-t pt-8' : ''}`}
        >
          <p className="font-mono text-(--cota) flex-none text-[clamp(40px,5vw,72px)] leading-none tabular-nums">
            {etapa.numero}
          </p>
          <div className="min-w-0 flex-1 basis-80">
            <h2 className="text-2xl font-semibold text-carbon">{etapa.titulo}</h2>
            <p className="mt-2 text-lg font-medium text-carbon">{etapa.texto}</p>
            <div className="mt-4 flex flex-col gap-3">{EXPANSIONES[etapa.numero]}</div>
            <p className="dato mt-4 inline-flex rounded-pildora bg-[#E8F1F8] px-3 py-1.5 text-carbon">
              {DATOS[etapa.numero]}
            </p>
          </div>
        </section>
      ))}
    </article>
  )
}
