import Link from 'next/link'

export default function NoEncontrado() {
  return (
    <div className="px-margen py-seccion mx-auto max-w-(--ancho-max) text-center">
      <p className="etiqueta">Vehículo no disponible</p>
      <h1 className="display text-carbon mt-2">Este vehículo ya no está publicado</h1>
      <p className="mt-4 text-(--tenue)">
        Puede que se haya vendido o que la subasta haya cerrado. Mirá el resto del catálogo.
      </p>
      <Link
        href="/vehiculos"
        className="etiqueta border-(--control) mt-6 inline-flex h-12 items-center border px-6"
      >
        Ver el catálogo
      </Link>
    </div>
  )
}
