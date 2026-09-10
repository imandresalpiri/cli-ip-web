import type { Ajustes } from './tipos'

export interface AjustesRepositorio {
  obtener(): Promise<Ajustes | null>
}
