export function CabeceraGuias() {
  return (
    <div className="bg-tinta relative">
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <div aria-hidden="true" className="bg-rojo mb-6 h-[5px] w-12" />
        <p className="etiqueta text-(--sobre-tinta)!">Guías</p>
        <h1 className="display mt-2 text-papel">Guías para importar</h1>
        <p className="dato mt-4 max-w-prose text-(--sobre-tinta)">
          Proceso, costos y trámites explicados con el mismo detalle que un vehículo.
        </p>
      </div>
    </div>
  )
}
