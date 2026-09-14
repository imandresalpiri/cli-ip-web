import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { Expediente } from '@/features/portal/componentes/expediente'
import { FormularioIngreso } from '@/features/portal/componentes/formulario-ingreso'
import { LaminaPortal } from '@/features/portal/componentes/lamina-portal'
import { leerSesionActual } from '@/infra/supabase/portal/sesion-actual'
import { portalRepositorio } from '@/infra/supabase/portal/repositorio'

// La decisión de qué pantalla mostrar necesita la cookie antes de renderizar
// nada, así que la ruta se declara bloqueante en vez de envolverla en Suspense
// — mismo patrón que `/comparar`.
export const instant = false

export default async function Page({ searchParams }: PageProps<'/mi-vehiculo'>) {
  await connection()
  const sesion = await leerSesionActual()

  // `must_change_password` en true deja esta pantalla fuera de alcance: la única
  // disponible es la de cambio de clave — `.claude/rules/portal.md`.
  if (sesion?.debeCambiarClave) redirect('/mi-vehiculo/clave')

  if (sesion) {
    const expediente = await portalRepositorio.obtenerExpediente(sesion.leadId)
    const { d } = await searchParams
    return (
      <LaminaPortal
        kicker="Acceso de cliente"
        titulo="Tu vehículo"
        bajada="El seguimiento de tu importación, tal como lo carga tu asesor."
        ancho="expediente"
      >
        <Expediente expediente={expediente} descargaFallida={d === '1'} />
      </LaminaPortal>
    )
  }

  const { e } = await searchParams
  return (
    <LaminaPortal
      kicker="Acceso de cliente"
      titulo="Entrá a ver tu vehículo"
      bajada="Con el código y la clave que te dio tu asesor. Es la misma información que él ve, sin tener que preguntarle."
    >
      <FormularioIngreso hayError={e === '1'} />
    </LaminaPortal>
  )
}
