import type { Asesor } from '@/entities/asesor/tipos'
import { AvatarAsesor } from '@/shared/ui/avatar-asesor'
import { LaminaTecnica } from '@/shared/ui/lamina-tecnica'

export function LaminaAsesor({ asesor }: { asesor: Asesor }) {
  return (
    <div className="border-(--regla) relative flex aspect-square flex-col items-center justify-center gap-4 border p-6 lg:col-span-3">
      <LaminaTecnica />
      <AvatarAsesor nombre={asesor.nombre} avatarUrl={asesor.avatar} tamano={160} />
      <p className="etiqueta">@{asesor.handle}</p>
    </div>
  )
}
