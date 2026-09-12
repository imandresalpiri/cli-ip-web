import type { Pregunta } from '@/entities/pregunta/tipos'
import { slugificar } from '@/shared/slug'
import { Toc } from '@/shared/ui/toc'

type Grupo = {
  id: string
  categoria: string
  preguntas: { ordinal: number; pregunta: Pregunta }[]
}

/** Agrupa conservando el orden de llegada: ni las categorías ni las
 * preguntas dentro de cada una se reordenan — ambos ya vienen ordenados por
 * `orden` desde `preguntaRepositorio.listar()`. */
function agrupar(preguntas: Pregunta[]): Grupo[] {
  const grupos: Grupo[] = []
  preguntas.forEach((pregunta, indice) => {
    const ordinal = indice + 1
    const grupo = grupos.find((g) => g.categoria === pregunta.categoria)
    if (grupo) {
      grupo.preguntas.push({ ordinal, pregunta })
    } else {
      grupos.push({
        id: slugificar(pregunta.categoria),
        categoria: pregunta.categoria,
        preguntas: [{ ordinal, pregunta }],
      })
    }
  })
  return grupos
}

export function ListaPreguntas({ preguntas }: { preguntas: Pregunta[] }) {
  const grupos = agrupar(preguntas)

  return (
    <div className="flex flex-wrap gap-10">
      <Toc etiqueta="Categorías" items={grupos.map((g) => ({ id: g.id, titulo: g.categoria }))} />
      <div className="min-w-0 flex-[4_1_520px]">
        {grupos.map((grupo) => (
          <section
            key={grupo.id}
            id={grupo.id}
            className="border-(--linea) border-t pt-8 first:border-t-0 first:pt-0"
          >
            <h2 className="etiqueta">{grupo.categoria}</h2>
            <ul className="mt-4 flex flex-col gap-6">
              {grupo.preguntas.map(({ ordinal, pregunta }) => (
                <li key={ordinal} className="flex flex-col gap-2">
                  <p className="font-mono text-(--tenue) text-sm tabular-nums">
                    {String(ordinal).padStart(2, '0')}
                  </p>
                  <h3 className="text-lg font-semibold text-carbon">{pregunta.pregunta}</h3>
                  <p className="text-(--tenue)">{pregunta.respuesta}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
