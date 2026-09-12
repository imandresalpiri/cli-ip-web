export function DescripcionVehiculo({ descripcion }: { descripcion: string | null }) {
  if (!descripcion) return null

  return (
    <div>
      <p className="etiqueta">Qué estás comprando</p>
      <p className="mt-3 max-w-[68ch] text-(--tenue)">{descripcion}</p>
    </div>
  )
}
