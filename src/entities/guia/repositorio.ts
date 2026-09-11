import type { Guia } from './tipos'

export interface GuiaRepositorio {
  listar(): Promise<Guia[]>
  porSlug(slug: string): Promise<Guia | null>
}
