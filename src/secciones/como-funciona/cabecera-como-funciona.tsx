export function CabeceraComoFunciona() {
  return (
    <div className="bg-tinta relative">
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <div aria-hidden="true" className="bg-rojo mb-6 h-[5px] w-12" />
        <p className="etiqueta text-(--sobre-tinta)!">Proceso</p>
        <h1 className="display mt-2 text-papel">Cómo funciona</h1>
        <p className="dato mt-4 max-w-prose text-(--sobre-tinta)">
          Las cuatro etapas de una importación, explicadas con lo que el sitio y el equipo hacen de
          verdad.
        </p>
      </div>
    </div>
  )
}
