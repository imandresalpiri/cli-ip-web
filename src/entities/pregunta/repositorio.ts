import type { Pregunta } from './tipos'

export interface PreguntaRepositorio {
  listar(): Promise<Pregunta[]>
}
