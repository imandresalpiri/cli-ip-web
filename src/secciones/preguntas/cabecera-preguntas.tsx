export function CabeceraPreguntas() {
  return (
    <div className="bg-tinta relative">
      <div className="px-margen py-seccion mx-auto max-w-(--ancho-max)">
        <div aria-hidden="true" className="bg-rojo mb-6 h-[5px] w-12" />
        <p className="etiqueta text-(--sobre-tinta)!">Preguntas</p>
        <h1 className="display mt-2 text-papel">Preguntas frecuentes</h1>
        <p className="dato mt-4 max-w-prose text-(--sobre-tinta)">
          Lo que un cliente pregunta antes de decidirse, contestado acá, sin tener que escribirle a
          nadie primero.
        </p>
      </div>
    </div>
  )
}
