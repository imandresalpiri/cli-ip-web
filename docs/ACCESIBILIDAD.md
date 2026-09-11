# Auditoría de accesibilidad

> Este documento es el insumo real de `/legales/accesibilidad` (todavía no escrita — bloqueada por
> P-25/P-26 del brief legal, ambas respondidas en esta sesión). No declara conformidad: reporta lo
> que se auditó, con qué método, qué se corrigió y qué sigue incumplido, con su criterio y su
> medición. Quien redacte esa página parte de acá, no audita de nuevo.
>
> **2026-09-10, segunda vuelta:** las tres escaladas que dejó abiertas la primera auditoría —el
> contraste de los bordes de control, el comentario falso de `--tenue`, y el modal sin trampa de
> foco— se cerraron. Cada una se remidió con el mismo método que la encontró, no se dio por
> arreglada por inspección visual. Ver «Las tres escaladas, cerradas» más abajo, y «Por qué P-25 no
> cambia de respuesta» para lo que esto NO significa.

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
| 3   | Botón «Contactar asesor disponible» y enlace «Abrir WhatsApp» se leían en `--color-tinta` sobre `--color-rojo` — **1.42:1** medido por axe, contra un mínimo de 4.5:1 | `src/features/contacto/componentes/boton-contactar.tsx:48`, `pantalla-confirmacion.tsx:71`                                                                                                                  | 1.4.3 Contrast (Minimum)                            | No era un color mal elegido: era un bug de cascada. `.etiqueta` (`design/tokens.css`) fija `color: var(--color-tinta)` fuera de cualquier `@layer`; las utilidades de Tailwind (`text-[color:var(--color-papel)]`) sí viven en `@layer utilities`, y una capa CSS pierde contra una regla sin capa **sin importar el orden ni la especificidad** (así lo define CSS Cascade Layers). El botón nunca mostró el blanco que el propio código pedía. Se agregó el modificador `!` de Tailwind (`text-papel!`), que sí compite en el nivel de `!important` y gana. Verificado: axe reporta 0 violaciones de `color-contrast` después del cambio. |
| 4   | Enlaces de navegación con **15px de alto** de área interactiva, bajo el mínimo de 24×24px                                                                             | Cabecera (`Inicio`/`Vehículos`/`Asesores`), pie (`Vehículos`/`Asesores` y la lista de páginas legales), `inventario-reciente.tsx` («Ver todo el catálogo»), `enlaces-legales.tsx` («Otras páginas legales») | 2.5.8 Target Size (Minimum)                         | `-my-1.75 inline-block py-1.75` en cada enlace: el padding agranda el área que el navegador usa para decidir si un toque cae dentro del enlace, y el margen negativo de igual magnitud cancela el espacio que ese padding ocuparía en el layout — no mueve ni un píxel visible, ni el texto ni el espaciado entre elementos. Medido después: 33px de alto en la cabecera (antes 15px), y el resto ≥24px en las siete rutas.                                                                                                                                                                                                                 |

Los cuatro afectan las siete rutas (1, 3 y 4 son de `layout.tsx`/componentes globales o del botón
de contacto, que aparece en cinco de las siete); el 2 es específico de `/`.

## Las tres escaladas, cerradas

La primera auditoría dejó tres cosas abiertas a propósito, dos anotadas con criterio y medición
para que el dueño de la dirección de arte decidiera, y una marcada fuera del alcance mecánico de
esa sesión. Las tres se cerraron acá. Cada una se **remidió con el mismo arnés que la encontró** —
nada se dio por corregido por inspección visual.

### 1. Bordes de control: nuevo token `--control`, `--regla` no se tocó

`--regla` seguía midiendo **1.80:1** contra `--color-papel` (remedido igual que la vez anterior:
Chromium real, no cálculo a mano) — y sigue así, sin cambiar, porque nunca fue un defecto de
`--regla`: es un separador decorativo, y 1.4.11 no exige contraste en un separador. El problema
real era que el mismo token también se usaba en el borde de controles de verdad (`<select>`,
`<input>`, botones de solo borde), donde 1.4.11 sí exige 3:1.

Se agregó `--control` en `design/tokens.css`, con el comentario que explica por qué no es lo mismo
que `--regla` (para que el próximo que los vea juntos no los fusione): es `--color-tinta` sólido,
sin `color-mix`, porque reusa una relación de contraste que ya estaba medida (**8.07:1** contra
`--color-papel` — ver más abajo por qué ese número tampoco era el documentado) en vez de inventar
una intermedia nueva. Se aplicó únicamente donde el borde es el límite de un componente de
interfaz, la lista cerrada que pidió la tarea:

- Los `<select>` y `<input>` de `FiltrosCatalogo` (`filtros-catalogo.tsx:46,75`) y el botón «Quitar
  filtros» (línea 141).
- Los botones de solo borde: «Ver el catálogo»/«Ver el equipo» de los 404, «Ver todo el inventario»
  de `CatalogoVacio`, y «Cerrar» del modal de confirmación.
- Las miniaturas de la galería de la ficha (`galeria.tsx:40`).

Todo lo demás —separadores entre filas y secciones, el marco de la lámina técnica, el anillo del
avatar, la línea del modal— se queda en `--regla`, sin cambio. `src/shared/contraste-tokens.test.ts`
recalcula el contraste real de `--control` (y de `--tenue`) desde `design/tokens.css` en cada
corrida de `pnpm test`, así que un futuro cambio de `--color-tinta` o `--color-papel` que tire
`--control` bajo 3:1 rompe el test antes de llegar a producción.

### 2. `--tenue`: el token no se toca, el comentario falso sí

`--tenue` se queda exactamente igual: **4.66:1** sigue cumpliendo el 4.5:1 de 1.4.3. Lo que se
corrigió fue `design/tokens.css:14`, que documentaba 5.9:1. Al ir a corregir esa línea se encontró
que **los otros tres números del mismo comentario tampoco coincidían**: `carbon/papel` decía
15.4:1 y mide 16.12:1; `tinta/papel` decía 7.1:1 y mide 8.07:1; `rojo/papel` decía 5.5:1 (y
«blanco/rojo» 5.3:1 aparte, como si fuera un par distinto — no lo es, el sitio no tiene un token de
blanco puro) y mide 5.66:1. Se verificó que el cálculo propio no fuera el que estaba mal antes de
tocar nada: la misma fórmula da exactamente 21:1 para negro sobre blanco, que es el valor de
referencia de WCAG. Los cuatro números del comentario se corrigieron, no solo el de `--tenue`.

No se investigó de dónde salieron los números viejos (no hay ningún script ni commit anterior que
los calcule, así que no hay nada que auditar) — importa que ninguno de los cinco coincidía con lo
que un navegador pinta, y ahora los cinco están recalculados con el mismo método y verificados por
`contraste-tokens.test.ts` para los dos que tienen un mínimo que cumplir (`--tenue` y `--control`).
Los otros tres (`carbon`, `rojo`, y `--control`/tinta ya cubierto) tienen tanto margen sobre 4.5:1
que un test no agrega nada — el margen de `--tenue` (0.16) es el único lo bastante angosto como
para que valga la pena vigilarlo en cada build.

### 3. El modal de contacto: `<dialog>` con `showModal()`, no una trampa escrita a mano

`src/features/contacto/componentes/pantalla-confirmacion.tsx` dejó de ser un `<div role="dialog">`
posicionado a mano y pasó a ser un `<dialog>` nativo abierto con `showModal()` en un `useEffect` de
montaje. Las tres cosas que pedía la tarea las da el elemento, no código nuevo:

- **Trampa de foco y fondo inerte**, de fábrica: todo lo que no es el diálogo deja de ser
  enfocable y desaparece del árbol de accesibilidad mientras está abierto. Verificado con un script
  de Playwright que tabula repetidamente dentro del diálogo abierto: el foco nunca llega a un
  elemento real de la página (cabecera, pie, cualquier otro control) — solo pasa, de forma
  transitoria, por `document.body` al envolver de un extremo al otro, que es el comportamiento
  nativo de Chromium al ciclar el foco de un `<dialog>` modal, no una fuga a contenido interactivo.
- **Cierre con `Escape`**: nativo (dispara `cancel` y después `close`), sin código propio.
- **Devolver el foco al cerrarse**: `<dialog>` lo intenta solo, pero el botón que abre el modal se
  deshabilita mientras la acción está pendiente (`disabled={pendiente}`), y un elemento
  deshabilitado no puede tener foco — así que para cuando el diálogo se cierra, el navegador ya no
  tiene a dónde devolverlo por su cuenta. Se hizo explícito en `BotonContactar`: guarda una `ref`
  del botón y la enfoca de nuevo al cerrar, sin depender de que `<dialog>` adivine.
- **Nombre accesible**: `aria-label="Contacto confirmado"` en el propio `<dialog>` (ya no hace
  falta `role="dialog"` ni `aria-modal="true"`: los da el elemento).
- El botón «Cerrar» ya no llama a `onCerrar` directo: llama a `dialogRef.current.close()`, y es el
  evento nativo `close` el que dispara `onCerrar` — un solo punto de entrada para Escape y para el
  botón.

Se agregó `e2e/recorrido-contacto.spec.ts` › «el mismo recorrido, solo con teclado»: sin un solo
clic, tabula hasta el botón de contacto, lo activa con `Enter`, opera los dos controles del modal
por teclado, confirma que tabular más no saca el foco a contenido de la página, cierra con
`Escape`, y confirma que el foco vuelve al botón que lo abrió. Corre en los dos proyectos de
Playwright (escritorio y móvil) y pasó los dos.

## Qué quedó incumplido, con criterio y medición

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
- **Navegación por teclado de punta a punta, fuera del flujo de contacto**: el recorrido completo
  del botón de contacto (llegar, abrir, operar, cerrar con `Escape`, volver) ya está automatizado y
  corre en cada `pnpm test:e2e` (`e2e/recorrido-contacto.spec.ts`). Los filtros del catálogo, la
  galería de la ficha y la navegación del pie no tienen el mismo recorrido por teclado escrito
  todavía — se verificó que el primer foco cae en el enlace de salto y que el anillo de foco es
  visible en los elementos revisados, pero no se tabuló cada ruta de principio a fin.
- **Estados vacíos y de carga** (`CatalogoVacio`, `AsesoresVacio`, los `*-cargando.tsx` con
  esqueleto): revisados por lectura de código —accesibles en el marcado que escriben—, pero no se
  forzaron en vivo (exigiría simular latencia o filtrar a cero resultados) así que no pasaron por
  axe.
- **`prefers-reduced-motion` con el sistema operativo configurado así de verdad**: el CSS que lo
  implementa se revisó (`design/tokens.css`, `cuenta-regresiva-subasta.tsx`) y coincide con lo que
  pide `.claude/rules/secciones.md`, pero no se verificó en un SO con la preferencia activada.
- **Contraste de `--regla`, `--control` y `--tenue` contra cualquier fondo que no sea
  `--color-papel` o `--color-papel-hondo`**: son los dos únicos fondos que aparecen en las siete
  rutas auditadas.

## Por qué P-25 no cambia de respuesta

Cerrar las tres escaladas no mueve la respuesta de P-25 (`docs/LEGALES-BRIEF.md`): sigue siendo
«objetivo declarado», no conformidad WCAG 2.2 AA alcanzada, y no lo va a ser la próxima vez que se
cierre un hallazgo tampoco, por dos razones que no van a cambiar con más commits:

1. **axe-core detecta una fracción de los problemas de accesibilidad, no todos.** Es una
   herramienta automática: cubre nombres accesibles, roles, contraste de lo renderizado y poco más.
   No puede evaluar si el orden de lectura tiene sentido para alguien que usa un lector de pantalla,
   si un flujo completo es operable de principio a fin, ni la mayoría de los criterios que dependen
   de juicio humano. `heading-order` ni siquiera está en su set de reglas WCAG (ver «Método» arriba)
   — se encontró por revisión manual, y esa revisión manual tampoco es exhaustiva.
2. **No hubo auditoría independiente.** Las dos vueltas de este documento las hizo la misma persona
   (agente) que escribió el código que audita. Eso no invalida lo que se encontró y se corrigió —
   cada medición de este documento es verificable por cualquiera que corra el mismo comando— pero
   es distinto de que un auditor externo, sin el sesgo de quien construyó el sitio, revise el
   conjunto completo.

Declarar conformidad exige las dos cosas que hoy no están: una auditoría con cobertura real (no
solo lo que un lector automático alcanza a ver) y hecha por alguien que no sea juez de su propio
trabajo. Mientras tanto, la página de accesibilidad dice el objetivo (WCAG 2.2 AA) y enlaza este
documento como el estado real, verificado, con fecha — no una promesa. Este razonamiento no
caduca con la próxima corrección: solo caduca el día que exista esa auditoría independiente, y ese
día se reescribe esta sección, no antes.

## Cómo se reporta una barrera de accesibilidad

Un solo canal, el mismo que toda la operación: WhatsApp del número de `web.ajustes.whatsapp`.
Responde el área de atención al cliente, en un máximo de 15 días hábiles para responder el reporte
— no necesariamente para resolver la barrera reportada. Mismo criterio y mismo plazo que
`docs/LEGALES-BRIEF.md` ya fija para los pedidos sobre datos personales (P-16): un plazo que no se
puede cumplir publicado es peor que uno holgado, y un solo canal es más fácil de sostener que dos.
