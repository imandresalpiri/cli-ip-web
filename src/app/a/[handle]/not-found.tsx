import { PaginaNoEncontrada } from '@/shared/ui/pagina-no-encontrada'

export default function NoEncontrado() {
  return (
    <PaginaNoEncontrada
      kicker="Perfil no disponible"
      titulo="Este perfil no está disponible"
      copy="Puede que la dirección esté mal escrita. Mirá el equipo completo."
      href="/asesores"
      textoEnlace="Ver el equipo"
    />
  )
}
