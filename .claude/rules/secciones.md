---
paths:
  - 'src/secciones/**'
  - 'src/app/**/page.tsx'
  - 'src/app/**/layout.tsx'
  - 'src/app/globals.css'
---

# Los bloques de la dirección de arte

Lee `design/direccion-de-arte.md` antes de escribir un bloque nuevo. Si lo que vas a construir no
está descrito ahí, primero decidís cómo se ve y lo anotás, después lo construís. Improvisar un
diseño genérico en la primera sesión tira a la basura todo el trabajo de dirección de arte.

## Reglas duras de esta dirección

- **Radio 0 en todo.** Un `border-radius` es una ruptura del lenguaje, no un detalle. Única
  excepción: el avatar del asesor, circular.
- **Cero sombras.** La profundidad se hace con líneas de 1px en `--color-tinta` y con las marcas de
  esquina de 9px. Una sombra suave rompe el lenguaje entero. La **única excepción declarada** es el
  anillo de foco de `design/tokens.css`, que usa `box-shadow` y 2px de radio por accesibilidad: no
  lo marques como infracción ni lo "corrijas".
- **El rojo (`--color-rojo`) solo para lo que está vivo**: subasta en curso, cuenta regresiva, el
  botón de contacto, las cotas del plano. Nunca como fondo de sección.
- **Los datos van en `--font-mono` con `tabular-nums`.** Es un sitio de números que se comparan en
  columna.
- **La retícula se dibuja** (`.guias` de `design/tokens.css`), en la home y en la ficha. Bajo 760px
  se apaga sola: doce líneas en un teléfono son ruido.
- **Sin signos de exclamación** en la interfaz. Ni uno. La voz está en `design/marca.md`.

## Server Components y movimiento

**Todo el copy sale de Server Components.** `'use client'` solo donde hay interacción real: los
filtros del catálogo, la galería, el botón de contacto, el banner de consentimiento. Un texto
dentro de un componente cliente es texto que llega más tarde y pesa más.

La animación **solo mueve `transform` y `opacity`** sobre HTML que ya está en la respuesta. Animar
`width`, `height`, `top`, `box-shadow` o `border-radius` dispara layout o paint y además cuenta como
CLS.

Todo revelado usa la clase `.revelar` de `design/tokens.css`: estado base `opacity: 1`, y la
animación solo esconde dentro de `@supports (animation-timeline: view())`. **Nunca escribas
`opacity: 0` como estado base.** Es el bug que deja media página en blanco en Firefox y arruina el
LCP en todos lados si el JS tarda.

## El hero

- Es `next/image` con `priority` y `fetchpriority="high"`. **Nunca `loading="lazy"`.**
- El elemento LCP nunca nace con `opacity: 0` ni espera a que hidrate nada.
- Si hay texto sobre una foto, va con velo sólido debajo (`linear-gradient` opaco), no con
  `text-shadow`, que no cumple contraste. Medí contra el píxel **más claro** del área del texto.
- La lámina técnica es **SVG inline**, no imagen: pesa menos de 3 KB y escala sin pérdida.

## Accesibilidad — es donde este sitio puede ser mejor que la competencia

- Foco visible siempre. El anillo doble ya está en `design/tokens.css`; no lo pises con
  `outline: none`.
- Contraste 4.5:1 en cuerpo, 3:1 en titulares de 24px o más. Los tokens ya cumplen; si mezclás
  colores nuevos, medí.
- `prefers-reduced-motion` reduce, no elimina: cada elemento queda en su estado final y sigue siendo
  legible. El punto de «subasta en curso» deja de latir; el arco aparece ya trazado.
- Blancos de toque de 24×24px como mínimo.
- Nada de movimiento automático de más de 5 segundos sin forma de pararlo. El único bucle del sitio
  es el punto que late, y es de 7px.
