type ItemToc = {
  id: string
  titulo: string
}

type Props = {
  etiqueta: string
  items: ItemToc[]
}

/**
 * TOC pegajoso de `/preguntas` y `/legales/*` (`design/direccion-de-arte.md`).
 * Vive en `shared/ui/` porque las dos secciones que lo usan no pueden
 * importarse entre sí (`.claude/rules/secciones.md`). El resaltado de la
 * sección activa es CSS puro, sin cliente: cada item apunta a `#id`, y la
 * regla `:has()` de abajo detecta qué `id` es el `:target` actual de la
 * página y pinta el enlace correspondiente — ningún JS de scroll-spy.
 */
export function Toc({ etiqueta, items }: Props) {
  return (
    <nav aria-label={etiqueta} className="min-w-0 flex-[1_1_200px]">
      <style>
        {items
          .map((item) => `html:has(#${item.id}:target) [data-toc="${item.id}"]{background:#E8F1F8}`)
          .join('')}
      </style>
      <ul className="sticky top-6 flex flex-col gap-1">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              data-toc={item.id}
              className="etiqueta hover:bg-papel-hondo block rounded-(--radius-chico) px-3 py-2"
            >
              {item.titulo}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
