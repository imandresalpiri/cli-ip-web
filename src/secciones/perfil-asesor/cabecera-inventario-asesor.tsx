export function CabeceraInventarioAsesor({ nombre }: { nombre: string }) {
  return (
    <div className="py-6">
      <p className="etiqueta">Inventario</p>
      <h2 className="display text-carbon mt-1 text-3xl">Todo el inventario</h2>
      <p className="mt-2 max-w-prose text-(--tenue)">
        Es el catálogo completo de la casa, no una selección personal. {nombre} te acompaña con
        cualquiera de estos vehículos.
      </p>
    </div>
  )
}
