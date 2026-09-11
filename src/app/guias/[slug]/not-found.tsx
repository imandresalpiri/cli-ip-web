import Link from 'next/link'

export default function NoEncontrado() {
  return (
    <div className="px-margen py-seccion mx-auto max-w-(--ancho-max) text-center">
      <p className="etiqueta">Guía no disponible</p>
      <h1 className="display text-carbon mt-2">Esta guía no está disponible</h1>
      <p className="mt-4 text-(--tenue)">
        Puede que la dirección esté mal escrita o que ya no esté publicada. Mirá el resto de las
        guías.
      </p>
      <Link
        href="/guias"
        className="etiqueta border-(--control) mt-6 inline-flex h-12 items-center border px-6"
      >
        Ver todas las guías
      </Link>
    </div>
  )
}
