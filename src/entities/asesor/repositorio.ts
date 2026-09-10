import type { Asesor } from './tipos'

export interface AsesorRepositorio {
  listar(): Promise<Asesor[]>
  porHandle(handle: string): Promise<Asesor | null>
}
