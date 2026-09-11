import { micromark } from 'micromark'

/**
 * `web.guias.cuerpo` es Markdown (`web_articles.body_md`, confirmado por el
 * comentario de esa tabla en el repositorio del CRM — ver
 * `docs/SUPERFICIE-PUBLICA.md`). `micromark` con sus opciones por defecto
 * (`allowDangerousHtml: false`, la que NO se pasa acá) es la frontera de
 * seguridad: un `<script>` o un `onerror=` escritos a mano en el CRM salen
 * escapados como texto, y el destino de un enlace `javascript:` sale vacío,
 * nunca ejecutable. Verificado a mano contra los tres casos antes de elegir
 * esta librería — ver `docs/DECISIONES.md`.
 */
export function renderizarMarkdown(markdown: string): string {
  return micromark(markdown)
}
