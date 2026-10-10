# Dirección de arte — El Importador de vehículos

**Dirección:** Hoja de remate (mezcla de «Tablero de remate» y «Hoja de inspección») ·
**De un vistazo:** cada lote presentado como un informe técnico sobre el azul de la marca, y el
próximo cierre mandando en la primera pantalla con un reloj de tablero partido.

Maqueta de referencia: artefacto «Direcciones para El Importador», versión «Subastas primero».

**Jerarquía de la home: las subastas mandan.** Reloj, tablero de subastas abiertas y hoja de
condición van primero, a sangre y en oscuro. El inventario sin remate (oficina y catálogo China)
va después, en papel, con tarjetas compactas y un título más chico. Los dos conviven siempre en la
misma página; no son estados alternativos.

**Integrada en `design/direccion-de-arte.md` el 2026-10-09.** Esa es la fuente de verdad: cabecera,
«Tokens», «Movimiento», «El truco», «Rupturas declaradas» y «Presupuesto» salieron de acá, y la
estructura de la home reemplazó a la del documento. Esta ficha queda como registro de origen y no se
edita: un cambio se hace en `direccion-de-arte.md`.

## Tokens

**Color.** No hay colores nuevos de marca: mismos valores de `design/tokens.css`. Cambia el rol:

| Token                  | Rol en esta dirección                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- |
| `--color-tinta`        | **Fondo** del hero y de la sección «Cada subasta / Cada lote, con su hoja». Lleva la retícula dibujada encima |
| `--color-tinta-oscura` | Fondo del plano (la foto en duotono)                                                                          |
| `--color-noche`        | Chrome (cabecera y pie) y la sección «Subastas abiertas»                                                      |
| `--color-noche-media`  | Franja del reloj, celdas del reloj (`#0F2B44` arriba / `#0A2136` abajo), rótulos del plano                    |
| `--color-papel`        | La hoja de condición, la vitrina de tarjetas, puntos y guías del plano                                        |
| `--color-rojo`         | Solo lo vivo y la acción: botón de contacto, punto que late, sello «Cierra hoy». **No** puntos del plano      |
| `#FF9A9F`              | Texto rojizo sobre oscuro: separadores del reloj, horas que cierran hoy, acento del titular                   |

Nuevos derivados (agregarlos a `tokens.css` y a `contraste-tokens.test.ts`):

- `--reticula: rgba(251,252,253,.075)` y `--reticula-fina: rgba(251,252,253,.035)` — líneas de la
  retícula, cada 96 px y cada 24 px. Decorativas, nunca detrás de texto de menos de 18 px sin un
  bloque sólido.
- `--ok-sobre-noche: #8FD9B4` y `--aviso-sobre-noche: #F2C77E` — badges de condición y título en las
  filas de «Subastas abiertas» (fondo: el mismo color al 24–28 %). **Medidos, sin ajuste:**
  `--ok-sobre-noche` 11.18:1 sobre noche y 6.36:1 / 5.68:1 sobre su fondo al 24 % / 28 %;
  `--aviso-sobre-noche` 11.61:1 sobre noche y 6.60:1 / 5.90:1. Los vuelve a medir
  `src/shared/contraste-tokens.test.ts`.

**Texto sobre tinta:** cuerpo y metadatos a `--sobre-tinta` (.86) como mínimo. El .62 que se permite
sobre noche **no** alcanza 4.5:1 sobre tinta. **Medido:** `--sobre-tinta` (.86) da 6.42:1 sobre
`--color-tinta`; el .62 da 4.15:1 sobre tinta (7.32:1 sobre noche) y necesita al menos .66.

**Tipografía.** Las mismas dos familias, pero Archivo pasa a cargarse con el eje de ancho
(`wdth 62..125`, `wght 400..900`).

| Rol                       | Familia y valores                                                                                                                                                                   |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Titular del hero          | Archivo 760, `font-stretch: 62%`, `min(7.6rem, max(clamp(2.25rem, 11.5vw - .25rem, 3rem), min(7.4vw, 18.3svh - 4.75rem)))`, lh .86, ls -.012em (corregido el 2026-10-09, ver abajo) |
| Títulos de sección        | Archivo 800, `font-stretch: 62%`, `clamp(2.4rem, 5vw, 4.6rem)`, lh .9                                                                                                               |
| Reloj                     | JetBrains Mono 700, `clamp(2.8rem, 9.2vw, 9.4rem)`; bajo 760 px, `14.5vw`                                                                                                           |
| Título de la hoja         | Archivo 800, `font-stretch: 80%`, `clamp(1.6rem, 3.4vw, 2.7rem)`                                                                                                                    |
| Precio ancla              | Archivo 800, `font-stretch: 108%`, tabular                                                                                                                                          |
| Datos, etiquetas, rótulos | JetBrains Mono 400/500, 11–14 px, etiquetas en versales con `.08em`                                                                                                                 |
| Cuerpo                    | Archivo 400, 17 px, lh 1.7 (corregido el 2026-10-09, ver abajo)                                                                                                                     |

Sin versales sostenidas en titulares. El condensado es solo para titulares; nombres de vehículo y
cuerpo, ancho normal.

**Corrección del dueño (2026-10-09), única edición después de integrada:** el cuerpo queda en
`line-height: 1.7`, el del `body` global, y no en el 1.6 que decía esta tabla: guías y preguntas son
lectura larga (`docs/DECISIONES.md`).

**Segunda corrección (2026-10-09, pedida por el dueño): el titular también se limita por alto.** Era
`clamp(3rem, 7.4vw, 7.6rem)` y con cuatro renglones de 7,4vw el reloj quedaba fuera de la primera
pantalla de un portátil (942 px a 1280 × 800). Ahora el término de ancho se topa con
`18.3svh - 4.75rem` (55,8 px a 720 de alto, 70,4 a 800 y los 7.6rem de siempre desde 1080) y el piso
es fluido en el teléfono (`11.5vw - .25rem`, entre 2.25 y 3rem: dos renglones a 360–430 px). El resto
de esta ficha sigue sin editarse; el detalle está en `direccion-de-arte.md` y `docs/DECISIONES.md`.

**Retícula.** Ancho máximo 1440 px, margen `clamp(16px, 3vw, 40px)`. Hero en dos zonas con
`flex-wrap`: texto `flex: 1 1 380px`, plano `flex: 1.25 1 520px`. La retícula **dibujada** aparece
solo sobre tinta (hero y hoja), nunca sobre papel ni sobre noche.

**Espaciado.** Secciones `clamp(48px, 6vw, 96px)` de alto de padding. La primera pantalla
(cabecera + hero + franja del reloj) ocupa `min-height: 100svh`.

**Radios, bordes, sombras.** La escala de siempre para tarjetas y botones. Los documentos (plano y
hoja) van casi rectos (0–4 px) con **marcas de esquina** de 18 px y 2 px de trazo en papel. Las
tarjetas de la vitrina llevan marcas de esquina de 16 px sobre la foto. La hoja usa una sombra
propia: `0 30px 60px -30px rgba(4,16,28,.8)`.

## Estructura de la home

1. Cabecera noche (sin cambios).
2. **Hero sobre tinta con retícula**: referencia en mono que arranca con el conteo vivo
   («5 subastas abiertas · 2 cierran hoy», con punto que late), titular condensado, bajada, botón
   rojo y botón fantasma. A la derecha, el **plano**: foto de perfil del lote de subasta que cierra
   primero, en duotono (`grayscale(1) contrast(1.4)` + `mix-blend-mode: screen` sobre tinta oscura),
   con cuatro puntos de papel y rótulos: Daño, Título, Condición, Precio. Bajo 900 px, los rótulos
   pasan a una lista numerada debajo de la foto.
3. **Franja del reloj** en noche media: lote que cierra primero, reloj de tablero, «Puesto en
   Bolivia» y enlace a su hoja.
4. **«Subastas abiertas»** sobre noche: todas las subastas abiertas ordenadas por cierre. La primera
   fila (la del reloj) lleva un filete rojo de 3 px a la izquierda y fondo rojizo al 6 %. Cada fila:
   hora (rojiza y con punto si cierra hoy), vehículo y lote, daño, título, condición (✓/✕) y precio.
5. **«Cada subasta, con su hoja»** sobre tinta: la hoja de condición del lote del reloj, con sello
   rojo girado −5°, «Cierra hoy · 3 h 12 min». Con un lote en stock (sin subastas abiertas) el
   título dice **«Cada lote, con su hoja»** y el sello es verde. La línea de apoyo es la misma.
6. **Inventario sin remate** en papel: etiqueta «Inventario de hoy · sin remate», título en Archivo
   700 a `clamp(1.35rem, 2.2vw, 1.8rem)` (más chico que los de las secciones de subasta) y tarjetas
   **compactas horizontales** (foto al 40 %, origen en el chip del cuerpo, precio a 1.2rem), en
   rejilla `minmax(340px, 1fr)`. Marcas de esquina en la foto.
7. Resto de la home (cómo funciona, equipo, orígenes) sin cambios de estructura.

**Sin subastas abiertas** (el caso de hoy en producción): el conteo del hero no se muestra, la
franja presenta un lote en stock (foto chica, «Listo para entregar», precio; nunca un reloj en
cero), «Subastas abiertas» no se renderiza, la hoja pasa al lote en stock con sello verde
«En oficina · ciudad» (las celdas cambian por origen, nunca guiones), y el inventario sin remate
sube de posición pero conserva su formato compacto.

## Movimiento

| Qué                         | Cómo                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------ |
| Dígito del reloj que cambia | `rotateX(-80deg → 0)`, 220 ms, `cubic-bezier(.22,1,.36,1)`, con `perspective: 600px` |
| Guías del plano             | `stroke-dashoffset` 120 → 0, 900 ms, escalonadas 250 ms, una vez al cargar           |
| Punto vivo                  | El de siempre: opacidad 1 → .2 → 1, 1.9 s                                            |
| Hover de tarjeta y fila     | Los de siempre                                                                       |

Con `prefers-reduced-motion`: el reloj sigue actualizándose (es un dato), pero sin girar; las guías
aparecen dibujadas. El estado inicial de todo es visible: nada nace en `opacity: 0`.

## El truco

**El reloj de tablero partido del próximo cierre**, una sola vez por página, en la franja de la
primera pantalla. Las otras escalas de la cuenta regresiva (fila de «Subastas abiertas», sello de la hoja,
badge de tarjeta, arco de la ficha) siguen el sistema actual, más chicas.

## Rupturas declaradas

**Se respeta:** el logotipo con su aire, siempre sobre placa de papel en fondo oscuro; el tono
exacto del azul y del rojo; la voz de `design/marca.md`; el contraste medido; el foco doble;
`prefers-reduced-motion`; el rojo solo para lo vivo y la acción.

**Se rompe, a propósito:**

1. **Vuelve la retícula dibujada**, que se había retirado, pero solo sobre fondo tinta. Ahí no
   compite con ninguna tabla: es papel milimetrado detrás de un documento.
2. **El azul de tinta pasa de banda a fondo** de sección.
3. **El display crece**: el titular llega a 7,6 rem (antes 2,9 rem) gracias al ancho condensado, y
   el reloj a 9,4 rem.
4. **Archivo usa su eje de ancho**: 62 % en titulares.

## Presupuesto

- **JS de la ruta:** el reloj es el único componente cliente nuevo (≈2 KB). El resto es Server
  Component. Techo de 180 KB sin cambios.
- **Fuentes:** las mismas 2 familias; Archivo con eje `wdth` pesa más. Medir con subconjunto `latin`
  y mantener el total ≤ 110 KB.
- **Imagen del hero:** foto de perfil del lote destacado, WebP ≤ 200 KB, `fetchpriority="high"`,
  nunca `lazy`. El duotono es CSS, no se procesa la imagen.
- **Dependencia de datos:** el plano necesita una foto **de perfil lateral**. Si el lote destacado
  no tiene, el hero usa su foto principal en duotono **sin** puntos ni guías (los rótulos pasan a
  lista). Los puntos van en posiciones fijas por carrocería, no por lote.
- **Cero librerías nuevas.**
