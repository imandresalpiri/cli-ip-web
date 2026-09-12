import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import type { MotivoCambioRechazado } from '@/entities/portal/tipos'
import { FormularioCambioClave } from '@/features/portal/componentes/formulario-cambio-clave'
import { LaminaPortal } from '@/features/portal/componentes/lamina-portal'
import { leerSesionActual } from '@/infra/supabase/portal/sesion-actual'

export const instant = false

const MOTIVOS: MotivoCambioRechazado[] = [
  'clave_actual_incorrecta',
  'clave_nueva_invalida',
  'no_coinciden',
]

function motivoDeLaUrl(valor: string | string[] | undefined): MotivoCambioRechazado | null {
  return MOTIVOS.find((motivo) => motivo === valor) ?? null
}

export default async function Page({ searchParams }: PageProps<'/mi-vehiculo/clave'>) {
  await connection()
  const sesion = await leerSesionActual()
  if (!sesion) redirect('/mi-vehiculo')

  const { e } = await searchParams
  return (
    <LaminaPortal
      kicker="Acceso de cliente"
      titulo="Elegí tu clave"
      bajada="Desde ahora entrás con una clave que sabés solo vos."
    >
      <FormularioCambioClave motivo={motivoDeLaUrl(e)} obligatorio={sesion.debeCambiarClave} />
    </LaminaPortal>
  )
}
