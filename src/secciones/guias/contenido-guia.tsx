import { sanitizarCuerpoGuia } from '@/shared/html-guia'

/**
 * `cuerpo` ya es HTML sanitizado por el CRM al guardar
 * (`.claude/rules/superficie-publica.md`). Este componente no lo renderiza, lo
 * imprime — pero nunca crudo: `sanitizarCuerpoGuia` es la allowlist de
 * seguridad del sitio, la única frontera antes de `dangerouslySetInnerHTML`.
 */
export function ContenidoGuia({ cuerpo }: { cuerpo: string }) {
  return (
    <div
      className="cuerpo-guia"
      dangerouslySetInnerHTML={{ __html: sanitizarCuerpoGuia(cuerpo) }}
    />
  )
}
