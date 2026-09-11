import type { Pregunta } from '@/entities/pregunta/tipos'

export function ListaPreguntas({ preguntas }: { preguntas: Pregunta[] }) {
  return (
    <div className="flex flex-col gap-8">
      {preguntas.map((item) => (
        <section key={item.pregunta} className="border-(--regla) border-t pt-6">
          <h2 className="text-lg font-semibold text-carbon">{item.pregunta}</h2>
          <p className="mt-2 text-(--tenue)">{item.respuesta}</p>
        </section>
      ))}
    </div>
  )
}
