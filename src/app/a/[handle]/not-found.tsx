import Link from 'next/link'

export default function NoEncontrado() {
  return (
    <div className="px-margen py-seccion mx-auto max-w-(--ancho-max) text-center">
      <p className="etiqueta">Perfil no disponible</p>
      <h1 className="display text-carbon mt-2">Este perfil no está disponible</h1>
      <p className="mt-4 text-(--tenue)">
        Puede que la dirección esté mal escrita. Mirá el equipo completo.
      </p>
      <Link
        href="/asesores"
        className="etiqueta border-(--control) mt-6 inline-flex h-12 items-center border px-6"
      >
        Ver el equipo
      </Link>
    </div>
  )
}
