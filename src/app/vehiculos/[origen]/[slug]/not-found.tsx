import { PaginaNoEncontrada } from '@/shared/ui/pagina-no-encontrada'

export default function NoEncontrado() {
  return (
    <PaginaNoEncontrada
      kicker="Vehículo no disponible"
      titulo="Este vehículo ya no está publicado"
      copy="Puede que se haya vendido o que la subasta haya cerrado. Mirá el resto del catálogo."
      href="/vehiculos"
      textoEnlace="Ver el catálogo"
    />
  )
}
