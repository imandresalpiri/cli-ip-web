import { PaginaNoEncontrada } from '@/shared/ui/pagina-no-encontrada'

export default function NoEncontrado() {
  return (
    <PaginaNoEncontrada
      kicker="Guía no disponible"
      titulo="Esta guía no está disponible"
      copy="Puede que la dirección esté mal escrita o que ya no esté publicada. Mirá el resto de las guías."
      href="/guias"
      textoEnlace="Ver todas las guías"
    />
  )
}
