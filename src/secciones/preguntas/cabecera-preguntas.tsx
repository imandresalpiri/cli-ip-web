export function CabeceraPreguntas() {
  return (
    <div className="border-(--regla) relative border-b py-12">
      <div className="guias" aria-hidden="true" />
      <div className="px-margen relative mx-auto max-w-(--ancho-max)">
        <p className="etiqueta">Preguntas</p>
        <h1 className="display mt-2 text-carbon">Preguntas frecuentes</h1>
        <p className="mt-4 max-w-prose text-(--tenue)">
          Lo que un cliente pregunta antes de decidirse, contestado acá, sin tener que escribirle a
          nadie primero.
        </p>
      </div>
    </div>
  )
}
