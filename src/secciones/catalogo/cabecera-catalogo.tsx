export function CabeceraCatalogo() {
  return (
    <div className="border-(--regla) relative border-b py-12">
      <div className="guias" aria-hidden="true" />
      <div className="px-margen relative mx-auto max-w-(--ancho-max)">
        <p className="etiqueta">Catálogo</p>
        <h1 className="display mt-2 text-carbon">Todo el inventario</h1>
        <p className="mt-4 max-w-prose text-(--tenue)">
          Subasta de EE. UU., catálogo de China y unidades listas en oficina, en una sola vitrina.
        </p>
      </div>
    </div>
  )
}
