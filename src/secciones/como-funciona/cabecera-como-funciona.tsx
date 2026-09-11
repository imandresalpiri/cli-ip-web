export function CabeceraComoFunciona() {
  return (
    <div className="border-(--regla) relative border-b py-12">
      <div className="guias" aria-hidden="true" />
      <div className="px-margen relative mx-auto max-w-(--ancho-max)">
        <p className="etiqueta">Proceso</p>
        <h1 className="display mt-2 text-carbon">Cómo funciona</h1>
        <p className="mt-4 max-w-prose text-(--tenue)">
          Las cuatro etapas de una importación, explicadas con lo que el sitio y el equipo hacen de
          verdad.
        </p>
      </div>
    </div>
  )
}
