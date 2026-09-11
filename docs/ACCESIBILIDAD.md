# Auditoría de accesibilidad

> Este documento es el insumo real de `/legales/accesibilidad` (todavía no escrita — bloqueada por
> P-25/P-26 del brief legal, ambas respondidas en esta sesión). No declara conformidad: reporta lo
> que se auditó, con qué método, qué se corrigió y qué sigue incumplido, con su criterio y su
> medición. Quien redacte esa página parte de acá, no audita de nuevo.

**Fecha:** 2026-09-10. **Alcance:** siete rutas — `/`, `/vehiculos`, una ficha de vehículo
(`/vehiculos/usa/chevrolet-silverado-2021-lote-56008357`), `/asesores`, un perfil de asesor
(`/a/diego-vargas`), `/legales/cookies`, `/legales/privacidad` — contra la base local (`../ip`) con
datos reales de la semilla, no vacíos ni mockeados.

## Método

Tres capas, porque ninguna sola alcanza:

1. **axe-core 4.13 sobre Chromium real** (`@axe-core/playwright`, dependencia temporal de esta
   sesión, no queda en `package.json`), con las reglas `wcag2a/aa`, `wcag21a/aa` y `wcag22aa`,
   contra `pnpm dev` con datos reales. Cubre nombres accesibles, roles ARIA, alternativas de texto y
   contraste de lo que el navegador termina pintando — no de lo que el código _dice_ que pinta.
2. **Revisión manual de cada sección** que compone las siete rutas (`src/secciones/**`,
   `src/features/**/componentes/**`, `src/app/**`): estructura de encabezados, asociación de
   `<label>`, manejo de estados vacíos y de error, y los dos candidatos que pidió esta tarea
   (`--regla` y `--tenue`).
3. **Medición de contraste sobre el píxel renderizado, no sobre el valor de origen.** Los tokens
   derivados (`--regla`, `--guia`, `--tenue`) son `color-mix(in oklab, …, transparent)`: mezclar en
   OKLab con «transparent» no reescala el color, solo le pone alfa (confirmado leyendo el valor
   resuelto por Chromium: `oklab(0.423 -0.041 -0.086 / 0.34)` para `--regla`, el mismo L/a/b que
   `--color-tinta`). El número que importa es el resultado de pintar ese color translúcido sobre el
   fondo real, así que cada medición de este documento se hizo con Playwright + Chromium: se
   renderiza el color resuelto sobre un `<canvas>` con el fondo real detrás, se lee el píxel
   compuesto con `getImageData`, y se aplica la fórmula de luminancia relativa de WCAG. Nada de esto
   se calculó a mano.

`heading-order` (orden de encabezados) **no** está en el set de reglas de axe que trae la etiqueta
WCAG — es una regla `best-practice` en axe-core, así que un salto de nivel no aparece en el reporte
automático. Se encontró por revisión manual, que es la única capa que lo cubre.

## Qué se corrigió

Todo lo de esta lista es corrección de marcado o de CSS, no un cambio de dirección de arte: ningún
color, grosor ni escala tipográfica se movió.

| #   | Qué estaba mal                                                                                                                                                        | Dónde                                                                                                                                                                                                       | Criterio                                            | Cómo se corrigió                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Sin enlace para saltar la cabecera repetida en las siete rutas                                                                                                        | `src/app/layout.tsx`                                                                                                                                                                                        | 2.4.1 Bypass Blocks                                 | Enlace «Saltar al contenido», primer elemento enfocable del documento (confirmado: antes el primer foco era el logo del header, ahora es este enlace), apunta a un `<main id="contenido">` nuevo que envuelve `{children}`. Usa `--color-carbon`/`--color-papel`, no `--color-rojo`: el rojo está reservado a «lo que está vivo» (`design/direccion-de-arte.md`) y además es el color del propio anillo de foco (`design/tokens.css`) — usarlo de fondo aquí habría sido la única superficie del sitio donde el anillo se dibuja sobre un color parecido al suyo.                                                                           |
| 2   | `h1` → `h3` sin `h2`: los cuatro pasos de «Cómo funciona» quedaban como única sub-jerarquía del `h1` del hero                                                         | `src/secciones/home/como-funciona.tsx:32`, `src/secciones/home/inventario-reciente.tsx:16`                                                                                                                  | 1.3.1 Info and Relationships (orden de encabezados) | El rótulo de cada sección pasa de `<p className="etiqueta">` a `<h2 className="etiqueta">` — mismo texto, misma clase, mismo aspecto visual; solo cambia la etiqueta semántica. Orden final: `h1 → h2 (Cómo funciona) → h3×4 → h2 (Inventario reciente)`.                                                                                                                                                                                                                                                                                                                                                                                   |
| 3   | Botón «Contactar asesor disponible» y enlace «Abrir WhatsApp» se leían en `--color-tinta` sobre `--color-rojo` — **1.42:1** medido por axe, contra un mínimo de 4.5:1 | `src/features/contacto/componentes/boton-contactar.tsx:36`, `pantalla-confirmacion.tsx:61`                                                                                                                  | 1.4.3 Contrast (Minimum)                            | No era un color mal elegido: era un bug de cascada. `.etiqueta` (`design/tokens.css`) fija `color: var(--color-tinta)` fuera de cualquier `@layer`; las utilidades de Tailwind (`text-[color:var(--color-papel)]`) sí viven en `@layer utilities`, y una capa CSS pierde contra una regla sin capa **sin importar el orden ni la especificidad** (así lo define CSS Cascade Layers). El botón nunca mostró el blanco que el propio código pedía. Se agregó el modificador `!` de Tailwind (`text-papel!`), que sí compite en el nivel de `!important` y gana. Verificado: axe reporta 0 violaciones de `color-contrast` después del cambio. |
| 4   | Enlaces de navegación con **15px de alto** de área interactiva, bajo el mínimo de 24×24px                                                                             | Cabecera (`Inicio`/`Vehículos`/`Asesores`), pie (`Vehículos`/`Asesores` y la lista de páginas legales), `inventario-reciente.tsx` («Ver todo el catálogo»), `enlaces-legales.tsx` («Otras páginas legales») | 2.5.8 Target Size (Minimum)                         | `-my-1.75 inline-block py-1.75` en cada enlace: el padding agranda el área que el navegador usa para decidir si un toque cae dentro del enlace, y el margen negativo de igual magnitud cancela el espacio que ese padding ocuparía en el layout — no mueve ni un píxel visible, ni el texto ni el espaciado entre elementos. Medido después: 33px de alto en la cabecera (antes 15px), y el resto ≥24px en las siete rutas.                                                                                                                                                                                                                 |

Los cuatro afectan las siete rutas (1, 3 y 4 son de `layout.tsx`/componentes globales o del botón
de contacto, que aparece en cinco de las siete); el 2 es específico de `/`.

## Qué quedó incumplido, con criterio y medición

**`--regla` contra `--papel`: 1.80:1 medido, contra el 3:1 que exige 1.4.11 Non-text Contrast para
un límite de componente de interfaz.**

Metodología: el valor resuelto de `--regla` es `oklab(0.423 -0.041 -0.086 / 0.34)` — el mismo tono
que `--color-tinta`, con 34% de opacidad. Compuesto sobre `--color-papel` (`#FBFCFD`) en un
`<canvas>` real da `rgb(171, 194, 210)`; contraste contra `--color-papel` con la fórmula de
luminancia relativa de WCAG: **1.80:1**. Contra `--color-papel-hondo` (`#F2F5F8`, el fondo de hover
de fila): **1.78:1**. Los dos, muy por debajo de 3:1.

1.4.11 no exige 3:1 en cualquier borde: exige 3:1 en los límites de un **componente de interfaz**
(algo con lo que se interactúa) o en un **objeto gráfico** necesario para entender el contenido —
no en un separador puramente decorativo, que queda exento. `--regla` se usa en 38 archivos; la
mayoría son separadores (`border-t` entre filas de una lista, entre secciones) donde el espaciado ya
comunica la agrupación sin el borde, así que quedan exentos. Los usos que sí son límites de un
componente interactivo, y donde 1.4.11 probablemente aplica de verdad:

- Los `<select>` y `<input>` de `FiltrosCatalogo` (`src/features/catalogo/componentes/filtros-catalogo.tsx:46,75`)
  y el botón «Quitar filtros» (línea 141): el borde es la única señal del área del control.
- Los botones de solo borde: «Ver el catálogo»/«Ver el equipo» de los 404
  (`not-found.tsx`), «Ver todo el inventario» de `CatalogoVacio`, y «Cerrar» del modal de
  confirmación (`pantalla-confirmacion.tsx:68`).
- Las miniaturas de la galería de la ficha (`galeria.tsx:40`): tienen además `aria-label` y
  `aria-current`, así que el defecto es solo visual, no de nombre accesible.

No se tocó porque **es exactamente el caso que esta tarea pidió no decidir por mi cuenta**: subir el
contraste implica oscurecer `--regla` (más `%` de tinta en el `color-mix`, o una tinta menos clara),
y eso es un valor de la dirección de arte, no un bug de marcado.

**`--tenue` contra `--papel`: 4.66:1 medido — pasa el 4.5:1 de 1.4.3, pero no coincide con el 5.9:1
que documenta `design/tokens.css:14`.**

Mismo método: `--tenue` resuelve a `oklab(0.237 -0.017 -0.042 / 0.62)` (el tono de `--color-carbon`,
62% de opacidad), compuesto sobre `--color-papel` da `rgb(103, 116, 128)`, contraste **4.66:1**. Es
real, texto normal cumple 1.4.3 hoy — pero el margen sobre el mínimo (4.5:1) es de 0.16, no de 1.4
como dice el comentario del archivo. No sé si el 5.9:1 documentado se calculó con otro método
(interpolación directa en OKLab en vez de composición con alfa, por ejemplo) o si es un valor viejo
de una versión anterior del token; lo que sí puedo afirmar es que el píxel que un navegador pinta
hoy da 4.66:1, no 5.9:1. Queda para que el dueño de la dirección de arte decida si actualiza el
comentario o ajusta el token — con este margen, cualquier ajuste futuro que oscurezca `--color-papel`
o aclare `--color-carbon` puede tirar `--tenue` bajo el mínimo sin que nada en el build lo detecte.

**Sin trampa de foco ni cierre con `Escape` en el modal de confirmación de contacto**
(`pantalla-confirmacion.tsx`). Ya estaba anotado en `docs/LEGALES-BRIEF.md` §6.4 como «qué falta», no
como «qué se hizo» — se confirma que sigue así. No se corrigió en este trabajo: implementar una
trampa de foco correcta (mover el foco al abrir, devolverlo al cerrar, ciclar `Tab` dentro del
diálogo, cerrar con `Escape`) es lógica de interacción nueva, no una etiqueta o un atributo que
faltaba — está fuera de lo que esta tarea definió como mecánico.

**Facebook y TikTok del perfil de asesor son texto plano, no enlaces**
(`src/secciones/perfil-asesor/contacto-asesor.tsx:21-22`). También ya estaba en el brief como «qué
falta». No se convirtió en enlace real porque el componente hoy solo verifica que el campo exista
(`asesor.facebook != null`) y nunca usa el valor — convertirlo en un `<a href>` es agregar
funcionalidad, no corregir marcado existente.

**Los títulos de las tarjetas de vehículo y las filas de asesor no son encabezados** (son `<p>`:
`tarjeta-vehiculo.tsx:41`, `inventario-reciente.tsx:38`, `banda-asesor.tsx:18`). No es una falla de
un criterio WCAG numerado — la lista (`<ul>/<li>`) ya comunica la agrupación y no hay salto de
nivel involucrado — pero convertirlos en encabezados de nivel adecuado ayudaría a navegar por
encabezados con lector de pantalla. Se deja fuera de este trabajo porque tocar la estructura
semántica de tres componentes que se repiten decenas de veces por página es un cambio de mayor
superficie que una corrección puntual, y no lo pidió esta tarea.

## Qué no se pudo evaluar automáticamente

- **Lectores de pantalla reales** (NVDA, VoiceOver, TalkBack). axe-core y el árbol de accesibilidad
  que expone Playwright verifican nombres, roles y relaciones — no cómo suena de verdad la
  navegación. Nada de este documento reemplaza una pasada real con un lector.
- **Zoom de texto al 200%/400% y reflow** (1.4.4, 1.4.10): no se midió en ninguna de las siete
  rutas.
- **Navegación por teclado de punta a punta** (orden de tabulación completo, sin quedar atrapado):
  se verificó que el primer foco cae en el enlace de salto y que el anillo de foco es visible en los
  elementos revisados, pero no se recorrió cada ruta con el teclado de principio a fin.
- **Estados vacíos y de carga** (`CatalogoVacio`, `AsesoresVacio`, los `*-cargando.tsx` con
  esqueleto): revisados por lectura de código —accesibles en el marcado que escriben—, pero no se
  forzaron en vivo (exigiría simular latencia o filtrar a cero resultados) así que no pasaron por
  axe.
- **`prefers-reduced-motion` con el sistema operativo configurado así de verdad**: el CSS que lo
  implementa se revisó (`design/tokens.css`, `cuenta-regresiva-subasta.tsx`) y coincide con lo que
  pide `.claude/rules/secciones.md`, pero no se verificó en un SO con la preferencia activada.
- **Contraste de `--regla` y `--tenue` contra cualquier fondo que no sea `--color-papel` o
  `--color-papel-hondo`**: son los dos únicos fondos que aparecen en las siete rutas auditadas.

## Cómo se reporta una barrera de accesibilidad

Un solo canal, el mismo que toda la operación: WhatsApp del número de `web.ajustes.whatsapp`.
Responde el área de atención al cliente, en un máximo de 15 días hábiles para responder el reporte
— no necesariamente para resolver la barrera reportada. Mismo criterio y mismo plazo que
`docs/LEGALES-BRIEF.md` ya fija para los pedidos sobre datos personales (P-16): un plazo que no se
puede cumplir publicado es peor que uno holgado, y un solo canal es más fácil de sostener que dos.
