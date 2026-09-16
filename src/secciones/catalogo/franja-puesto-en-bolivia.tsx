import { PASOS_PUESTO_EN_BOLIVIA } from '@/shared/pasos-puesto-en-bolivia'

/** Al pie de `/vehiculos`, y solo ahí — ni `/a/[handle]` ni home reabren el
 * argumento del precio (`design/direccion-de-arte.md`). `--color-noche-media`
 * en vez de `--color-tinta` para no confundirse con «Cómo funciona» de la
 * home. El marcador del título es el mismo cuadrado de 7px en `--color-rojo`
 * que ya usan las tres promesas del hero: bloque, nunca glifo ni texto,
 * sobre fondo oscuro (`.claude/rules/secciones.md`). */
export function FranjaPuestoEnBolivia() {
  return (
    <section className="bg-noche-media">
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <h2 className="text-papel flex items-center gap-2 text-lg font-semibold">
          <span aria-hidden="true" className="bg-rojo inline-block size-1.75 shrink-0" />
          ¿Qué incluye puesto en Bolivia?
        </h2>
        <ol className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {PASOS_PUESTO_EN_BOLIVIA.map((paso, indice) => (
            <li
              key={paso.titulo}
              className="pt-4"
              style={{ borderTop: '1px solid rgba(251,252,253,.18)' }}
            >
              <p className="dato text-[34px]" style={{ color: 'rgba(251,252,253,.55)' }}>
                {String(indice + 1).padStart(2, '0')}
              </p>
              <h3 className="text-papel mt-2 text-lg font-semibold">{paso.titulo}</h3>
              <p className="mt-2 text-(--sobre-tinta)">{paso.texto}</p>
            </li>
          ))}
        </ol>
        <p
          className="mt-8 pt-4 text-(--sobre-tinta)"
          style={{ borderTop: '1px solid rgba(251,252,253,.18)' }}
        >
          Es un estimado. El asesor confirma el monto final antes de ofertar.
        </p>
      </div>
    </section>
  )
}
