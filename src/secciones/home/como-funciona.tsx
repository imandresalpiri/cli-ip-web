import { ETAPAS_PROCESO } from '@/shared/etapas-proceso'

export function ComoFunciona() {
  return (
    <section className="bg-tinta">
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <h2 className="etiqueta text-(--sobre-tinta)!">Cómo funciona</h2>
        <ol className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {ETAPAS_PROCESO.map((etapa) => (
            <li
              key={etapa.numero}
              className="pt-4"
              style={{ borderTop: '1px solid rgba(251,252,253,.18)' }}
            >
              <p className="dato text-[34px]" style={{ color: 'rgba(251,252,253,.55)' }}>
                {etapa.numero}
              </p>
              <h3 className="text-papel mt-2 text-lg font-semibold">{etapa.titulo}</h3>
              <p className="mt-2 text-(--sobre-tinta)">{etapa.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
