export function CabeceraGuias() {
  return (
    <div className="border-(--regla) relative border-b py-12">
      <div className="guias" aria-hidden="true" />
      <div className="px-margen relative mx-auto max-w-(--ancho-max)">
        <p className="etiqueta">Guías</p>
        <h1 className="display mt-2 text-carbon">Guías para importar</h1>
        <p className="mt-4 max-w-prose text-(--tenue)">
          Proceso, costos y trámites explicados con el mismo detalle que un vehículo.
        </p>
      </div>
    </div>
  )
}
