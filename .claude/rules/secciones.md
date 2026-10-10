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

- **Radios de la escala de cuatro, nada fuera de ella.** `--radius-chico` (5px, badges/inputs/
  botones de barra), `--radius` (7px, botones de acción/miniaturas), `--radius-panel` (12px,
  tarjetas/paneles/tablas), `--radius-pildora` (999px, chips/banderas). El avatar ya no es una
  excepción: usa la escala de diámetros de `design/direccion-de-arte.md`, no un radio propio.
- **Excepción declarada: los documentos de «Hoja de remate».** El plano del hero y la hoja de
  condición van casi rectos, de **0 a 4 px** de radio, con **marcas de esquina** de 18 px y 2 px de
  trazo en `--color-papel` (dos esquinas opuestas, con pseudo-elementos). Las tarjetas compactas del
  inventario sin remate llevan marcas de 16 px sobre la foto. Solo esos tres casos: un panel, una
  tarjeta o un botón siguen en la escala de cuatro.
- **Tres sombras y ninguna más.** `--sombra-carta` (reposo de tarjeta), `--sombra-alzada` (hover de
  tarjeta y panel pegajoso) y `--shadow-hoja` (`0 30px 60px -30px rgba(4,16,28,.8)`), **solo** para
  la hoja de condición sobre tinta. Ninguna otra sombra se inventa. El anillo de foco de
  `design/tokens.css`, que usa `box-shadow` y 2px de radio por accesibilidad, sigue siendo
  intocable: no lo marques como infracción ni lo "corrijas".
- **El rojo (`--color-rojo`) solo para lo que está vivo**: subasta en curso, cuenta regresiva, el
  botón de contacto. Nunca como fondo de sección. Sobre fondo oscuro (`--color-noche*`,
  `--color-tinta`) va **solo como bloque o como fondo de badge**, nunca como glifo ni como texto —
  `--color-rojo` sobre `--color-tinta` da 1.43:1, muy por debajo de cualquier mínimo de contraste.
- **Los datos van en `--font-mono` con `tabular-nums`.** Es un sitio de números que se comparan en
  columna. **Una excepción:** el precio ancla (la cifra grande «Puesto en Bolivia» de la franja del
  reloj y de la hoja) va en Archivo con la clase `remate-precio-ancla` (800, `font-stretch: 108%`,
  `tabular-nums`). Los precios de filas, tarjetas y tablas siguen en mono.
- **Los tres badges de condición (`SÍ`/`NO`/`—`) tienen la misma presencia visual.** `true`, `false`
  y `null` son tres estados con el mismo peso de fondo y texto — ninguna condición se comunica
  bajando el contraste. Ver la tabla de `design/direccion-de-arte.md`.
- **Sin signos de exclamación** en la interfaz. Ni uno. La voz está en `design/marca.md`.

## Server Components y movimiento

**Todo el copy sale de Server Components.** `'use client'` solo donde hay interacción real: los
filtros del catálogo, la galería, el botón de contacto, el banner de consentimiento. Un texto
dentro de un componente cliente es texto que llega más tarde y pesa más.

La animación **solo mueve `transform` y `opacity`** sobre HTML que ya está en la respuesta. Animar
`width`, `height`, `top` o `border-radius` dispara layout o paint y además cuenta como CLS.

**Excepción: `box-shadow` puede transicionar en `:hover` y `:focus`, 160 ms, y en ningún otro
caso** — nunca scroll-driven, nunca en bucle, nunca de entrada. El motivo de la regla de arriba es
CLS y jank continuo; un hover no los causa. Si aparece un `transition: box-shadow` fuera de
`:hover`/`:focus`, es infracción.

**Nunca escribas `opacity: 0` como estado base** de un elemento que nace en el HTML servido. Es el
bug que deja media página en blanco en Firefox y arruina el LCP en todos lados si el JS tarda.

## El hero

- La foto del plano es un **`<img>` nativo** con `loading="eager"`, `fetchPriority="high"`,
  `decoding="async"` y `width`/`height` declarados. **Nunca `loading="lazy"`.** No es `next/image`:
  desde el 2026-09-17 las fotos de lote se sirven con la URL del backend tal cual
  (`docs/DECISIONES.md`), así que no hay `priority` ni variantes de tamaño.
- El elemento LCP nunca nace con `opacity: 0` ni espera a que hidrate nada. En escritorio es la foto
  del plano; en el teléfono, donde el plano es una ficha compacta, es la bajada (texto).
- **La franja del reloj entra en la primera pantalla de un portátil.** El hero cede con el alto de la
  ventana (titular, aire y alto de la foto en `svh`): si agregás algo al hero, medí el fin de la
  franja a 1280 × 720. `e2e/home-pagina.spec.ts` lo verifica.
- Toda otra foto de la home va `lazy`, con `width` y `height`, y lejos de la primera pantalla. La
  sección del inventario lleva además `content-visibility: auto` para que no se pidan antes de tiempo.
- Si hay texto sobre una foto, va con velo sólido debajo (`linear-gradient` opaco), no con
  `text-shadow`, que no cumple contraste. Medí contra el píxel **más claro** del área del texto.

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
