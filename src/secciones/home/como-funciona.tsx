import { ETAPAS_PROCESO } from '@/shared/etapas-proceso'

export function ComoFunciona() {
  return (
    <section className="border-(--regla) py-seccion border-t">
      <div className="px-margen mx-auto max-w-(--ancho-max)">
        <h2 className="etiqueta">Cómo funciona</h2>
        <ol className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {ETAPAS_PROCESO.map((etapa) => (
            <li key={etapa.numero} className="border-(--regla) border-t pt-4">
              <p className="dato text-tinta">{etapa.numero}</p>
              <h3 className="mt-2 text-lg font-semibold text-carbon">{etapa.titulo}</h3>
              <p className="mt-2 text-(--tenue)">{etapa.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
