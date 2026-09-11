import { renderizarMarkdown } from '@/shared/markdown'

/**
 * `cuerpo` es Markdown de `web.guias` (`docs/SUPERFICIE-PUBLICA.md`).
 * `renderizarMarkdown` es la única frontera que lo convierte a HTML — nunca
 * se inyecta el Markdown crudo ni el HTML de otra fuente sin pasar por ahí.
 */
export function ContenidoGuia({ cuerpo }: { cuerpo: string }) {
  return (
    <div className="cuerpo-guia" dangerouslySetInnerHTML={{ __html: renderizarMarkdown(cuerpo) }} />
  )
}
