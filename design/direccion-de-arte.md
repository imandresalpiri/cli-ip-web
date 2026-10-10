# Dirección de arte — El Importador de vehículos

**Dirección:** Hoja de remate (mezcla de «Tablero de remate» y «Hoja de inspección») ·
**De un vistazo:** cada lote presentado como un informe técnico sobre el azul de la marca, y el
próximo cierre mandando en la primera pantalla con un reloj de tablero partido.

Maqueta de referencia: `design/maqueta-hoja-de-remate.html` (artefacto «Direcciones para El
Importador», versión «Subastas primero»). El origen de esta dirección es
`design/ficha-hoja-de-remate.md`, integrada acá el 2026-10-09.

**Jerarquía de la home: las subastas mandan.** Reloj, tablero de subastas abiertas y hoja de
condición van primero, a sangre y en oscuro. El inventario sin remate (oficina y catálogo China)
va después, en papel, con tarjetas compactas y un título más chico. Los dos conviven siempre en la
misma página; no son estados alternativos.

**Modo claro únicamente.** No hay tema oscuro: el azul noche y el azul tinta son fondos de
sección, no un tema.

---

## Tokens

### Color

No hay colores nuevos de marca: mismos valores de `design/tokens.css`. Cambia el rol.

| Rol                    | Valor     | Uso                                                                                                                                             |
| ---------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `--color-tinta`        | `#12527E` | Azul del logotipo. **Fondo** del hero y de «Cada subasta, con su hoja», con la retícula dibujada encima; enlaces y cifras de precio sobre papel |
| `--color-tinta-oscura` | `#0D3F63` | Fondo del plano (la foto en duotono); hover de superficies en tinta                                                                             |
| `--color-noche`        | `#061524` | Chrome (cabecera y pie) y la sección «Subastas abiertas»                                                                                        |
| `--color-noche-media`  | `#0C2337` | Franja del reloj, celdas del reloj (`#0F2B44` arriba / `#0A2136` abajo), rótulos del plano; barra de venta, `thead` de la tabla, panel de lote  |
| `--color-noche-borde`  | `#16354F` | Bordes y separadores dentro del chrome oscuro                                                                                                   |
| `--color-noche-honda`  | `#04101C` | Tira de utilidades sobre la cabecera                                                                                                            |
| `--color-rojo`         | `#C22630` | **Solo lo vivo y la acción:** botón de contacto, punto que late, sello «Cierra hoy», filete de la primera fila. **No** los puntos del plano     |
| `--color-rojo-oscuro`  | `#A11D26` | Hover del botón de acción; texto del `NO` de condición sobre papel                                                                              |
| `--color-rojo-claro`   | `#FF9A9F` | **Texto** rojizo sobre oscuro: separadores del reloj, horas que cierran hoy, acento del titular. 7.91:1 sobre noche-media                       |
| `--color-papel`        | `#FBFCFD` | Fondo del sitio; la hoja de condición, la vitrina de tarjetas, puntos y guías del plano                                                         |
| `--color-papel-hondo`  | `#F1F5F9` | Bandas alternas, hover de fila, chips neutros                                                                                                   |
| `--color-carbon`       | `#0B2033` | Texto. 16.12:1 sobre papel                                                                                                                      |
| `--color-ok`           | `#16704A` | Badge afirmativo. 5.4:1 sobre `#E7F3ED`                                                                                                         |
| `--color-aviso`        | `#8A5806` | Badge de código de título y avisos de dato faltante                                                                                             |
| `--color-violeta`      | `#5D3A96` | Origen `china` en la tarjeta de lote. 8.14:1 sobre papel, 7.22:1 sobre `#F1ECFB`                                                                |

Derivados en `:root`:

| Token                 | Valor                    | Contraste                                         | Uso                                                                                                                                                                                     |
| --------------------- | ------------------------ | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--tenue`             | `#52697C`                | **5.57:1** sobre papel                            | **El único token de texto secundario.** Mono o corrido, cualquier tamaño                                                                                                                |
| `--cota`              | `#7C90A2`                | **3.21:1** sobre papel                            | Dos usos y ninguno más: **borde de componente interactivo** (`select`, `input`, botón de solo borde, chip, paginación — WCAG 1.4.11 exige 3:1 ahí) y **cifra decorativa de 24px o más** |
| `--linea`             | `#DBE4EC`                | 1.32:1 · decorativo                               | Borde de tarjeta, separador de sección. **Nunca texto, nunca borde de control**                                                                                                         |
| `--linea-2`           | `#EDF2F7`                | 1.11:1 · decorativo                               | Separador interno: fila de tabla, fila de `dl`                                                                                                                                          |
| `--velo`              | `#C3D2DF`                | 1.50:1 · decorativo                               | Borde punteado de lámina vacía, anillo de avatar, píldora de bandera                                                                                                                    |
| `--sobre-tinta`       | `rgba(251,252,253,.86)`  | **6.42:1** sobre `--color-tinta`                  | Cuerpo y metadatos sobre tinta. **Es el mínimo** sobre ese fondo (ver «Texto sobre fondo oscuro»)                                                                                       |
| `--reticula`          | `rgba(251,252,253,.075)` | decorativo                                        | Líneas de la retícula cada 96 px. Solo sobre tinta, nunca detrás de texto de menos de 18 px sin un bloque sólido                                                                        |
| `--reticula-fina`     | `rgba(251,252,253,.035)` | decorativo                                        | Líneas de la retícula cada 24 px. Mismas reglas                                                                                                                                         |
| `--ok-sobre-noche`    | `#8FD9B4`                | **11.18:1** sobre noche · 5.68:1 en el peor fondo | Texto del badge afirmativo y de la condición en «Subastas abiertas». Fondo del badge: el mismo color al 24–28 % sobre noche (6.36:1 al 24 %)                                            |
| `--aviso-sobre-noche` | `#F2C77E`                | **11.61:1** sobre noche · 5.90:1 en el peor fondo | Texto del código de título en «Subastas abiertas». Mismo fondo: su color al 24–28 % (6.60:1 al 24 %)                                                                                    |

**`--apagado` y `--hueco` no existen, y no se agregan.** Fueron la primera versión de esta tabla y
eran un error medible: `#7C90A2` da 3.21:1 y `#B5C3CF` da 1.80:1, así que **como texto** los dos
incumplen 4.5:1. Y peor que el incumplimiento: `#B5C3CF` era el color del `NO` de «enciende y
anda» y del guion de dato ausente, o sea que **la mala noticia se pintaba casi invisible mientras
la buena llevaba badge verde a contraste pleno**. Eso contradice el argumento entero del negocio
(`design/marca.md`: se publica el daño y el título _antes_). Un solo token de texto secundario;
los valores claros existen solo como borde o relleno.

### Los tres badges de condición

`enciendeYAnda` y `tieneLlave` son booleanos nullables, y los tres estados tienen **la misma
presencia visual**. Ninguna condición se comunica bajando el contraste.

| Estado  | Fondo     | Texto                 | Contraste  | Rótulo |
| ------- | --------- | --------------------- | ---------- | ------ |
| `true`  | `#E7F3ED` | `--color-ok`          | 5.4:1      | `SÍ`   |
| `false` | `#FBEAEC` | `--color-rojo-oscuro` | **6.65:1** | `NO`   |
| `null`  | —         | `--tenue`             | 5.57:1     | `—`    |

El `NO` usa `--color-rojo-oscuro`, no `--color-rojo`: el rojo pleno está reservado a lo que cierra
hoy, y un `NO` de condición no es urgencia, es información.

**Sobre noche** (filas de «Subastas abiertas»): `true` usa `--ok-sobre-noche`, el título usa
`--aviso-sobre-noche`, `false` usa `--color-rojo-claro` y `null` usa `--sobre-tinta` con borde. Los
tres con el mismo peso, y con texto además del color: `✓ Anda`, `✕ Sin llave`, `Sin dato`. El fondo
de cada marca es **su propio color al 24 %**. Medido en el peor fondo (primera fila con hover):
`✓` 5.31:1, título 5.47:1, `✕` 4.73:1; sobre la fila normal, 6.36, 6.60 y 5.70:1.
`contraste-tokens.test.ts` los recalcula contra los cuatro fondos de fila.

### Texto sobre fondo oscuro — alfas permitidas

Medidos contra `--color-noche-media` (`#0C2337`). **Por debajo de `.5`, ningún texto de menos de
24px.**

| Alfa de `#FBFCFD` | Contraste  | Uso                                                      |
| ----------------- | ---------- | -------------------------------------------------------- |
| `1`               | 15.6:1     | Títulos, valores, rótulos de badge                       |
| `.86`             | 10.9:1     | Texto corrido sobre banda oscura o de tinta              |
| `.78`–`.72`       | 8.9–7.8:1  | `th` de tabla, metadatos del panel de lote               |
| `.62`–`.6`        | 6.6–6.4:1  | Tira de utilidades, encabezado de columna del pie        |
| `.55`             | **3.63:1** | **Solo** la cifra de etapa (34px+) sobre `--color-tinta` |
| `.42`             | **3.62:1** | **Solo** el numeral `404` (54px)                         |

**Texto sobre tinta:** cuerpo y metadatos a `--sobre-tinta` (.86) como mínimo. El `.62` que se
permite sobre noche **no** alcanza sobre tinta: da 4.15:1 y necesita al menos `.66`. (Sobre noche
da 7.32:1.) `contraste-tokens.test.ts` deja las dos mediciones afirmadas.

`#FF9A9F` (7.91:1) es el único rojizo que se usa como **texto** sobre fondo oscuro.
`--color-rojo` ahí va únicamente como fondo de badge con texto `--color-papel`.

**Sobre fondo oscuro** (`--color-noche*` y `--color-tinta`): el texto va `--color-papel` sólido o
`rgba(251,252,253,.86)`; sobre noche los metadatos en mono bajan hasta `.62`, sobre tinta no bajan
de `.86`. El rojo **nunca** es texto sobre tinta ni sobre noche —no llega a 4.5:1—: ahí el acento es
un bloque rojo (regla de 5px, filete de 3px), un badge de fondo rojo con texto papel, o `#FF9A9F`
cuando de verdad hace falta texto rojizo.

`--regla` y `--guia` de la dirección anterior siguen sin existir: la retícula dibujada que vuelve
usa `--reticula` y `--reticula-fina`.

**Todo contraste de esta sección está medido, no recordado** — es el error que `design/tokens.css`
ya documenta sobre sí mismo (y que apareció otra vez: `--sobre-tinta` decía 6.9:1 y compone 6.42:1).
`src/shared/contraste-tokens.test.ts` tiene que recalcular cada fila desde los tokens reales,
incluidas las alfas sobre fondo oscuro.

### Tipografía

Dos familias.

- **Archivo** — todo lo que no es dato: titulares, nombres de vehículo, botones, cuerpo de UI.
  **Variable en peso (400..900) y en ancho (`wdth` 62..125).** Se carga como woff2 local recortado al
  español (`src/app/fonts/archivo-wdth-wght-es.woff2`, 78 KB, `next/font/local`): con
  `next/font/google` el eje de ancho pesa 90 KB y rompe el tope de fuentes
  (`docs/DECISIONES.md`, 2026-10-09; receta y licencia en `src/app/fonts/LEEME.md`).
- **JetBrains Mono** — datos, etiquetas, referencias, cifras, números de lote, cuentas regresivas.
  Pesos 400, 500, 700, `next/font/google`, subconjunto `latin`, `display: 'swap'`.

Roles de «Hoja de remate». Cada uno es una clase `remate-*` en `design/tokens.css`:

| Rol                       | Clase                          | Familia y valores                                                                                                                              |
| ------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Titular del hero          | `remate-titular`               | Archivo 760, `font-stretch: 62%`, `min(7.6rem, max(clamp(2.25rem, 11.5vw - .25rem, 3rem), min(7.4vw, 18.3svh - 4.75rem)))`, lh .86, ls -.012em |
| Títulos de sección        | `remate-titulo-seccion`        | Archivo 800, `font-stretch: 62%`, `clamp(2.4rem, 5vw, 4.6rem)`, lh .9                                                                          |
| Reloj                     | `remate-reloj`                 | JetBrains Mono 700, `clamp(2.8rem, 9.2vw, 9.4rem)`; bajo 760 px, `14.5vw`                                                                      |
| Título de la hoja         | `remate-titulo-hoja`           | Archivo 800, `font-stretch: 80%`, `clamp(1.6rem, 3.4vw, 2.7rem)`                                                                               |
| Precio ancla              | `remate-precio-ancla`          | Archivo 800, `font-stretch: 108%`, tabular. El tamaño lo pone quien lo usa                                                                     |
| Datos, etiquetas, rótulos | `remate-rotulo`, `remate-dato` | JetBrains Mono 400/500, 11–14 px, etiquetas en versales con `.08em`                                                                            |
| Cuerpo                    | `remate-cuerpo`                | Archivo 400, 17 px, lh 1.7                                                                                                                     |

Sin versales sostenidas en titulares. El condensado es solo para titulares; nombres de vehículo y
cuerpo, ancho normal.

**El titular del hero se limita también por alto** (2026-10-09; antes `clamp(3rem, 7.4vw, 7.6rem)`).
Sigue creciendo a 7,4vw, pero no pasa de `18.3svh - 4.75rem`: 55,8 px en una ventana de 720 de alto,
70,4 a 800, 88,7 a 900 y los 7.6rem de siempre desde 1080. En el teléfono el piso es fluido,
`clamp(2.25rem, 11.5vw - .25rem, 3rem)`: 39 px a 375 y 41 a 390, el tamaño más grande con el que el
titular entra en dos renglones. Medido: 2 renglones a 1280 × 720 y en el teléfono, 3 a 1280 × 800,
1366 × 768 y 1440 × 900, 4 a 1920 × 1080 (igual que antes).

**Respaldos con `size-adjust`**, uno por ancho (62 %, 80 %, 108 %) y el de ancho normal con cara
regular y en negrita: ver el comentario de `design/tokens.css` para las razones medidas.

Escala: se conserva la escala fluida de `--paso--2` a `--paso-3`. `--display`
(`clamp(1.7rem, 3.4vw, 2.9rem)`, `line-height: 1`, `letter-spacing: -0.03em`, **sin versales**)
sigue rigiendo los h1 de las pantallas interiores; el titular del hero usa su rol propio. El `body`
global sigue en `line-height: 1.7`, y `remate-cuerpo` también: guías y preguntas son lectura larga
(decisión del dueño, `docs/DECISIONES.md` 2026-10-09; la ficha pedía 1.6).

Cifras siempre con `font-variant-numeric: tabular-nums`.

### Retícula, ancho y espaciado

**Retícula.** Ancho máximo **1440px**, margen `clamp(16px, 3vw, 40px)`. Hero en dos zonas con
`flex-wrap`: texto `flex: 1 1 380px`, plano `flex: 1.25 1 520px`. Los layouts de dos zonas (filtros

- resultados, ficha + panel, TOC + artículo) se construyen igual, con `flex-wrap` y bases en px,
  **no** con `grid-template-columns` fijas: reflúyen solos sin media query.

**La retícula dibujada vuelve, y solo sobre tinta** (hero y hoja): nunca sobre papel ni sobre noche.
Ahí no compite con ninguna tabla, es papel milimetrado detrás de un documento. Se dibuja con
`--reticula` (96 px) y `--reticula-fina` (24 px).

**Espaciado.** Secciones `clamp(48px, 6vw, 96px)` de alto de padding. La primera pantalla
(cabecera + hero + franja del reloj) ocupa `min-height: 100svh`, **y tiene que entrar en ella en un
portátil**: el reloj es el truco de la dirección y se ve sin desplazar. Para eso el hero cede con el
alto de la ventana: el titular (arriba), su aire vertical (`clamp(16px, min(4vw, 3.4svh), 56px)`) y
el alto de la foto del plano (ver «Home»). Medido, fin de la franja / alto de ventana: 720 / 720 a
1280 × 720, 800 / 800 a 1280 × 800, 768 / 768 a 1366 × 768, 900 / 900 a 1440 × 900 y 1080 / 1080 a
1920 × 1080. En el teléfono no entra entera y no se le pide: la franja termina a 1,22 veces el alto
de la ventana a 375 × 812 y a 1,18 a 390 × 844 (el tope es 1,25).

### Radios, bordes, sombras

Escala de siempre para tarjetas y botones. **La regla de radio 0 y cero sombras sigue retirada:**

| Token              | Valor | Uso                                         |
| ------------------ | ----- | ------------------------------------------- |
| `--radius-chico`   | 5px   | Badges, inputs, botones de barra            |
| `--radius`         | 7px   | Botones de acción, miniaturas               |
| `--radius-panel`   | 12px  | Tarjetas, paneles, tablas                   |
| `--radius-pildora` | 999px | Chips de filtro activo, banderas de subasta |

Sombras de la escala:

- `--sombra-carta`: `0 1px 2px rgba(11,32,51,.04)` — estado de reposo de una tarjeta.
- `--sombra-alzada`: `0 20px 42px -24px rgba(11,32,51,.55)` — hover de tarjeta y panel pegajoso.

**Los documentos** (el plano y la hoja) van casi rectos (0–4 px) con **marcas de esquina** de 18 px
y 2 px de trazo en papel. Las tarjetas de la vitrina llevan marcas de esquina de 16 px sobre la
foto. **La hoja usa una sombra propia:** `0 30px 60px -30px rgba(4,16,28,.8)` —una tercera, solo
para ella, en el token `--shadow-hoja`. `.claude/rules/secciones.md` admite las tres excepciones
(sombra, radios de documento con marcas de esquina, precio ancla en Archivo) desde el 2026-10-09.

El anillo de foco no cambia: `outline: 2px solid var(--color-rojo)`, `outline-offset: 3px`,
`box-shadow: 0 0 0 5px var(--color-papel)`.

**El avatar circular deja de ser una excepción** — ahora hay radios en todo el sitio. Diámetros:
128px en el perfil, 74px en la tarjeta del listado, 62px en la tira de la home, 48px en el panel
de la ficha, 36px en la firma de una guía.

## Movimiento

Mecánico. Nada rebota. El estado inicial de todo es visible: nada nace en `opacity: 0`.

| Qué                                        | Cómo                                                                                                      |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| Dígito del reloj que cambia                | `rotateX(-80deg → 0)`, 220 ms, `cubic-bezier(.22,1,.36,1)`, con `perspective: 600px`                      |
| Guías del plano                            | `stroke-dashoffset` 120 → 0, 900 ms, escalonadas 250 ms, una vez al cargar                                |
| Punto de «vivo» (barra de venta, cierre)   | opacidad 1 → .2 → 1, 1.9 s, infinito. El de siempre                                                       |
| Trazado de la cuenta regresiva de la ficha | `stroke-dashoffset`, 1.4 s, `cubic-bezier(.22,1,.36,1)`, una vez                                          |
| Hover de tarjeta                           | sombra `--sombra-carta` → `--sombra-alzada` + `translateY(-2px)`, 160 ms `linear`                         |
| Hover de fila de tabla / lista / tablero   | fondo → `#F6F9FC` (sobre noche: `rgba(251,252,253,.03)`), 120 ms `linear`. Sin escala, sin desplazamiento |
| Hover de botón                             | cambio de fondo, 160 ms. Sin `transform`                                                                  |

Con `prefers-reduced-motion: reduce` todo va al estado final en 0.01 ms: el reloj sigue
actualizándose (es un dato), pero sin girar, y las guías aparecen dibujadas.

**El revelado por scroll (`.revelar`, `animation-timeline: view()`) se retira.** En una página que
se recorre comparando lotes, el fade-in de cada fila estorba.

**Drawer** (`shared/ui/drawer.tsx`, `<dialog>` + `showModal()`): entra y sale por transform puro,
240 ms `ease` — `translateY(100%)`↔`0` desde abajo, el espejo desde los otros tres bordes. Nunca nace
en opacity 0: el punto de partida del transform es el estado cerrado (fuera de pantalla), no una
transparencia. Con `prefers-reduced-motion: reduce` sigue entrando por el mismo borde, sin
desplazamiento perceptible — la regla global ya baja toda `transition-duration` a 0.01 ms, no hace
falta una excepción propia.

## El truco

**El reloj de tablero partido del próximo cierre**, una sola vez por página, en la franja de la
primera pantalla. Las otras escalas de la cuenta regresiva siguen el sistema de siempre, más
chicas, todas alimentadas por `finSubastaUtc`:

1. **Barra de venta** (bajo la cabecera, en catálogo / ficha; **no en la home**, donde la sustituye
   la franja del reloj): el cierre más próximo de todo el inventario, con punto rojo que late.
2. **Fila de «Subastas abiertas»**: la hora, rojiza y con punto si cierra hoy.
3. **Sello de la hoja**: «Cierra hoy · 3h 12m», rojo y girado −5° (estático bajo 600 px).
4. **Badge de tarjeta** en la rejilla: `9h 12m` sobre rojo.
5. **Columna «Cierra»** de la tabla: ordenable, con punto que late en las que cierran hoy.
6. **Arco trazado de 56px** en el panel de la ficha — el único que se dibuja, y sigue apareciendo
   una sola vez por página.

**Decidido (2026-10-09):** en la home la franja del reloj sustituye a la barra de venta, que sigue
en catálogo y ficha (`docs/DECISIONES.md`).

Un lote de subasta sin `finSubastaUtc` dice «Sin fecha», y uno ya cerrado «Cerrada», en `--tenue`
y **en la línea de condición del lote, nunca sobre la foto**; China y oficina no dicen nada acá
(su chip de estado ya es el dato). **Nunca un contador en cero ni un guion.** Desde
`design/arquitectura-informacion-catalogo.md` (C.2 y C.5) el único elemento de cierre que puede ir
sobre la foto es el badge rojo de una subasta `abierta`.

---

## Las pantallas

### Chrome global

**Cabecera, tres bandas.** (1) Tira de utilidades en `--color-noche-honda`, 34px, mono 11px al 62%:
los tres orígenes a la izquierda, «Cómo funciona · Guías · Preguntas» a la derecha — visible desde
`md:`, plegada en el drawer de móvil por debajo de ese ancho (ver más abajo). (2) Banda principal en
`--color-noche`: el logotipo **sobre una placa de `--color-papel`** con radio 9px y padding 9/15
—el manual permite apoyarlo sobre papel, y un PNG azul sobre noche no llega a contraste—, el nav en
Archivo 600 13px con la ruta activa subrayada por un borde inferior de 2px en rojo (visible desde
`md:`), y el botón de acción rojo a la derecha con su punto que late. (3) **Barra de venta** en
`--color-noche-media`, solo en catálogo / ficha (en la home la sustituye la franja del reloj).

**Bajo 768px (`md:`), el nav y la tira de utilidades se pliegan en un `Drawer` propio**
(`shared/ui/drawer.tsx`, dirección «derecha» — el segundo consumidor real que `docs/ESTADO.md` ya
anotaba como pendiente, así que la excepción de "un solo consumidor" queda cerrada). La tira de
utilidades pasa de `sm:block` a `md:block`: mismo umbral que el nav, un solo corte para toda la
cabecera en vez de dos. Un botón cuadrado de tres barras (`md:hidden`, `h-12 w-12`, sin ícono de
librería — tres `span` con `bg-papel`, `aria-label="Abrir menú"`, `aria-expanded`) reemplaza al nav
en la banda principal y abre el drawer con, en este orden: los tres enlaces principales (misma
marca de ruta activa que en escritorio, acá con un borde izquierdo en rojo en vez de inferior —
la lista vertical pide ese giro) y, debajo de una línea `--linea`, los seis enlaces de la tira de
utilidades, mismo texto y mismo destino. Escape, tocar el fondo, el botón «Cerrar» o navegar por
cualquiera de los enlaces cierran el drawer — mismo criterio que el drawer de filtros del catálogo.
**El botón de contacto no entra al drawer**: es el único CTA del sitio y se queda siempre visible en
la banda principal, a cualquier ancho — a propósito, para no restarle una pulsación de alcance
plegándolo detrás de un menú. Bajo `md:` el texto visible se acorta a «Contactar» para convivir con
el logo y el botón de menú sin que la banda envuelva; desde `md:` vuelve a «Contactar asesor». El
punto que late sigue anclado al mismo botón, sin cambios.

**Sin buscador en la cabecera.** El camino al inventario es el nav y los filtros; un autocompletado
sobre 148 lotes es una interfaz que hay que mantener sin resolver un problema que exista.

**Pie** en `--color-noche`: placa del logotipo, párrafo de qué hace la empresa, redes en mono, y
tres columnas —Inventario, La empresa, Legal— con `PAGINAS_LEGALES` como fuente única. Barra final
con el año y, mientras `web.ajustes` no traiga los datos, «Razón social y NIT pendientes de carga».

**Acceso de clientes**, franja propia entre las columnas y la barra final — ni una cuarta columna
de enlaces ni un ítem metido en Legal: es una acción, no una categoría de contenido, y confundirla
con cualquiera de las dos naves existentes (`nav-principal.tsx`, la de producto; `Legal`, la de las
cinco páginas) le cuesta al cliente el único momento en que entra al sitio buscando una cosa
concreta. Caja `border-(--color-noche-borde)` con `rounded-(--radius-panel)`, `flex-col` en móvil y
fila en `sm:`: a la izquierda la etiqueta «Acceso de clientes» más «Con el código y la clave que te
dio tu asesor.» en `dato`/`--sobre-tinta`; a la derecha el mismo botón fantasma del hero
(`border-(--cota)`, `hover:bg-noche-media/40`, `h-12`) con el texto «Entrá a ver tu vehículo», a
`/mi-vehiculo`. Sin ícono: el texto solo ya lo distingue de las columnas de enlaces sueltos. Se ve
igual con `ajustes` en null — no depende de ningún dato de `web.ajustes`.

### `/` — Home

Orden de arriba hacia abajo. **Las subastas mandan:**

1. **Cabecera noche** (sin cambios).
2. **Hero sobre tinta con retícula**: referencia en mono que arranca con el conteo vivo
   («5 subastas abiertas · 2 cierran hoy», con punto que late), titular condensado, bajada, botón
   rojo y botón fantasma. A la derecha, el **plano**: foto de perfil del lote de subasta que cierra
   primero, en duotono (`grayscale(1) contrast(1.4)` + `mix-blend-mode: screen` sobre tinta oscura),
   con cuatro puntos de papel y rótulos: Daño, Título, Condición, Precio. Bajo 900 px, los rótulos
   pasan a una lista numerada debajo de la foto. **En el modo de respaldo** (sin foto de perfil, hoy
   siempre): desde 1024 px la foto va arriba, a todo el ancho de su columna y con el alto topado por
   lo que queda de la ventana (`100svh` menos cabecera, franja del reloj y lo que el hero pone
   alrededor; nunca menos de 180 px), y los rótulos debajo en dos columnas; **bajo 1024 px el plano
   es una ficha compacta**: la foto a la izquierda (42 % del ancho, 4:3, entera), los rótulos a la
   derecha en mono de 12 px (13 desde 640) y el pie bajo la foto. Las tres promesas en mono que tenía el hero
   anterior salen (como en la maqueta): lo que se publica lo declaran ahora los rótulos del plano,
   con el dato real del lote. Todo texto de menos de 18 px va sobre un bloque sólido de tinta
   (`remate-bloque`), nunca directo sobre la retícula.
3. **Franja del reloj** en noche media: lote que cierra primero, reloj de tablero, «Puesto en
   Bolivia» (precio ancla en Archivo) y enlace a su ficha. El reloj es el único componente cliente:
   recibe los instantes de cierre de hasta tres lotes y pasa al siguiente al vencer. Lote, reloj y
   precio van en una fila desde ~1110 px; por debajo el precio baja a su propio renglón.
4. **«Subastas abiertas»** sobre noche: todas las subastas abiertas ordenadas por cierre. La primera
   fila (la del reloj) lleva un filete rojo de 3 px a la izquierda y fondo rojizo al 6 %. Cada fila:
   hora de cierre en La Paz («Hoy 23:11» rojiza y con punto, «Mañana 01:01», «mar 13 oct 00:09»;
   es la hora, no una cuenta regresiva), vehículo con año y sede (el número de lote no se publica),
   daño, título, condición (✓/✕ con texto) y precio. `<table>` real, hasta ocho filas; con más,
   «Ver todas las subastas» a `/vehiculos?origen=usa`. Bajo 900 px cada fila es una tarjeta.
5. **«Cada subasta, con su hoja»** (con un lote de subasta; con un lote en stock, sin subastas
   abiertas, **«Cada lote, con su hoja»**) sobre tinta con retícula: título de sección y una línea de apoyo
   («Los mismos campos en todos los lotes, en el mismo lugar.», sobre bloque sólido), y debajo la
   **hoja de condición** del lote del reloj: un documento de papel de hasta 1100 px, radio 4 px,
   marcas de esquina de 18 px y `--shadow-hoja`.
   - **Cabecera** con filete de 2 px en carbón: el contexto en mono («Subasta EE. UU. · FL - Miami»,
     «Oficina · Disponible», «Catálogo China · 0 km»), el nombre del lote en `remate-titulo-hoja` y,
     a la derecha, una línea de datos (año, kilometraje, transmisión y tracción en subasta; año,
     carrocería y color en stock). El número de lote no se publica.
   - **Seis celdas, siempre las mismas y en el mismo lugar para cada origen.** Subasta: daño
     principal, daño secundario, código de título, enciende y anda, tiene llave, motor. Oficina:
     kilometraje, transmisión, combustible, tracción, negociable, acepta permuta. China: kilometraje,
     transmisión, combustible, tracción, motor, categoría. Un dato ausente dice **«Sin dato»** en
     `--tenue`; la celda no se omite ni lleva guion. La condición y el título van como marca con
     texto (`✓ Enciende y anda`, `✕ Sin llave`, `SALVAGE`) sobre los fondos de los badges de siempre.
     Rejilla `auto-fill minmax(158px, 1fr)`: 6 columnas desde ~1100 px, 4 a 768, 1 en el teléfono.
   - **Pie:** el valor de mercado de EE. UU. rotulado (solo si existe) y el precio ancla «Puesto en
     Bolivia» en `remate-precio-ancla` (rango, precio único o «Consultar precio»). Debajo, el botón de contacto
     ligado al lote y el enlace «Ver la ficha completa».
   - **Sello**, 3 px de borde y fondo papel: rojo con «Cierra hoy · 3h 12m» (el formato del badge de
     cierre) o, si no cierra hoy, «Cierra dom 11 oct · 01:42» en hora de La Paz. Desde 600 px va
     girado −5° sobre el borde superior derecho y la hoja le reserva 64 px de aire arriba; **bajo
     600 px es estático**, sin giro, en el flujo y antes de la cabecera: no tapa ningún dato. Lo
     calcula el servidor, sin JavaScript de cliente: el reloj que corre es uno solo, el de la franja.
6. **Inventario sin remate** en papel (reemplaza a «Lotes destacados»): etiqueta «Inventario de
   hoy · sin remate» en mono, título en Archivo 700 a `clamp(1.35rem, 2.2vw, 1.8rem)` (más chico
   que los de las secciones de subasta, a propósito) que dice lo que hay («Listos en oficina y a
   pedido de China», «Listos en oficina» o «A pedido de China»), y la línea de conteo de **todo** el
   stock («18 lotes · 4 de China · 14 en oficina»; con un solo origen, solo el total). Hasta seis
   tarjetas **compactas horizontales** (variante `compacta` de la tarjeta de lote, ver abajo) en
   rejilla `minmax(340px, 1fr)`, y al final «Ver todo el inventario» a `/vehiculos`. Solo oficina y
   catálogo China, nunca una subasta; en el orden del listado (destacado, después lo más reciente)
   y sin el lote que ya ocupa la hoja. Sin casilla de comparar. Sin stock no se renderiza. La
   sección lleva `content-visibility: auto`: el navegador no la dibuja ni pide sus fotos hasta que
   se acerca a la ventana.
7. Resto de la home (cómo funciona, equipo, orígenes) sin cambios de estructura:

   - **Cómo funciona**: banda sólida `--color-tinta`, las cuatro etapas de `shared/etapas-proceso.ts`
     **textuales** (`numero`, `titulo`, `texto` — no se reescriben acá), separadas por 1px de
     `rgba(251,252,253,.18)`, número en mono 34px al 55%.

   - **Tres orígenes**: tres tarjetas con borde izquierdo de 4px en tinta, el conteo real en Archivo
     700 30px, y un enlace al catálogo prefiltrado.
   - **Equipo**: cuatro tarjetas con avatar de 62px sobre `--color-papel-hondo`.

**Sin subastas abiertas** (el caso de hoy en producción): el conteo del hero no se muestra, la
franja presenta un lote en stock (foto chica, «Listo para entregar», precio; nunca un reloj en
cero), «Subastas abiertas» no se renderiza, la hoja pasa al lote en stock con sello verde
«En oficina · ciudad» o «A pedido · China» (las celdas cambian por origen, nunca guiones), y el
inventario sin remate sube de posición pero conserva su formato compacto. El título de la sección
no cambia. Sin subastas abiertas ni stock la hoja no se renderiza.

**Datos.** El plano necesita una foto **de perfil lateral**. Si el lote destacado no tiene, el hero
usa su foto principal en duotono **sin** puntos ni guías (los rótulos pasan a lista). Los puntos van
en posiciones fijas por carrocería, no por lote.

### La tarjeta de lote

Un solo componente para **cuatro** pantallas: el inventario sin remate de la home (en su variante
`compacta`), la vista **Rejilla** de `/vehiculos`, «Lotes parecidos» de la ficha y el inventario de
`/a/[handle]` (que reusa la misma Rejilla del catálogo, `docs/DECISIONES.md` 2026-09-10). El ancho lo
pone la rejilla que la contiene, no la tarjeta. La casilla de comparar es una prop opcional que solo
pasa la Rejilla de `/vehiculos`.

**Variante `compacta`** (`variante="compacta"`, solo la home): horizontal, con la foto al 40 % a la
izquierda (4:3 declarado, `object-cover`, marcas de esquina de 16 px en papel a 10 px del borde;
sin foto, «Sin foto» sobre `--color-papel-hondo`) y el cuerpo a la derecha: **un solo chip** con
origen y estado («Oficina · Santa Cruz», «Oficina · Disponible» sin ciudad, «China · 0 km»; una
ciudad larga se recorta y queda entera en `title`), el título en Archivo 700 a 1.05rem
(`line-clamp-2`), una línea de datos en mono (año y transmisión en oficina; la promesa de origen en
China) y el pie con «Puesto en Bolivia» y la cifra a **1.2rem** (cede hasta 1rem bajo ~420 px de
ventana, para que el rango entre en un renglón). Sin badge de cierre y sin casilla. La foto es
`lazy`, `decoding="async"` y lleva `width` y `height`.

**El pie de la tarjeta lleva dos niveles de precio, no uno.** Es el argumento entero del sitio
puesto en dos renglones: arriba lo que el lote vale o cuesta en origen, abajo lo que cuesta en la
puerta.

| Nivel                   | Contenido                                                                                               | Tipografía                                                               | Color                                                |
| ----------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------- |
| **Referencia** (arriba) | Un renglón cuando hay dato: «Valor de mercado en EE. UU.» + `$us 24.900», etiqueta y cifra en una línea | `.dato` bajado a `--paso--2`, `tabular-nums`                             | `--tenue` (5.57:1)                                   |
| **Ancla** (abajo)       | «Puesto en Bolivia» sobre `$us 19.300 – 24.000`, etiqueta **antes** del número, en su propio renglón    | Etiqueta `.etiqueta`; cifra **Archivo 700 a `--paso-1`**, `tabular-nums` | Etiqueta `--tenue`, cifra `--color-carbon` (16.12:1) |

La etiqueta va antes del número en los dos niveles y nunca se omite: sin ella, los renglones son
cifras sin explicación, y el visitante no tiene cómo saber cuál ya incluye flete, aduana y póliza.
La cifra ancla es lo más oscuro y lo más grande de la tarjeta después del título — es el único
lugar del pie donde entra `--color-carbon`; el resto del pie vive en `--tenue`. El renglón de
referencia nunca es «el precio del lote»: es un dato de la subasta (`valorMercadoUsaUsd`), y por eso
lleva su etiqueta puesta — `.claude/rules/precios.md` prohíbe mostrarlo sin rotular.
`compraInmediataUsd` («Compra inmediata en subasta») ya no tiene renglón: `web.vehiculos` lo manda
`NULL` siempre desde la migración de precio público (`docs/DECISIONES.md`).

**El nivel de referencia depende del dato, no del origen entero.** `valorMercadoUsaUsd` está en 8
de 8 lotes `usa` publicados hoy — es el caso común ahí, no la excepción — y `compraInmediataUsd` en
1 de 8. Ninguno de los dos existe nunca en `china` ni en `oficina` (ver `docs/SUPERFICIE-PUBLICA.md`
y `docs/DECISIONES.md`, 2026-09-16): esos dos orígenes se quedan siempre con un solo nivel, y la
tarjeta tiene que leerse bien así — es el caso mayoritario del catálogo completo, aunque no lo sea
dentro de `usa`. Sin ningún renglón de referencia, el ancla no sube ni cambia de tamaño; el pie
arranca directo en la etiqueta «Puesto en Bolivia». Nada de reservar el hueco con un guion, una raya
ni un renglón vacío.

**Cuando no hay número:**

| Caso                                             | Qué se muestra                                                                                                                                                                                                                                                                        |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sin `precioUsd`                                  | **«Consultar precio»** en el lugar del ancla, con la misma Archivo 700 a `--paso-1` y el mismo `--color-carbon`. Es el caso mayoritario en cuanto crezca el inventario publicado, así que se diseña como estado normal, no como error: sin badge, sin icono, sin bajarle el contraste |
| Sin `precioUsd` **y** sin nivel de referencia    | Solo «Consultar precio». La tarjeta no se oculta ni se degrada                                                                                                                                                                                                                        |
| Sin `precioUsd` pero **con** nivel de referencia | El o los renglones de referencia siguen arriba, «Consultar precio» abajo. El rango de subasta **nunca** sube al lugar del ancla                                                                                                                                                       |

Nunca `$0`, nunca `—`, nunca una tarjeta escondida por no tener precio: `.claude/rules/precios.md`.

**El origen ya no es un chip gris: cada origen tiene su color.** `usa` se queda con `--color-tinta`
(ya era el color por defecto de `.etiqueta`, nada que cambiar). `oficina` toma `--color-ok` — el
mismo verde afirmativo que ya usa la tarjeta para "disponible", así que origen y estado cuentan la
misma historia. `china` necesitaba un color nuevo (ninguno de los existentes describe "catálogo
importado"): `--color-violeta` (`#5D3A96`, 8.14:1 sobre `--color-papel`, 7.22:1 sobre su propio
tinte de fondo `#F1ECFB`) — mismo orden de contraste que `--color-tinta` (8.07:1), medido antes de
escribirlo, no elegido a ojo. Los tres siguen aplicados como texto sobre el chip blanco/90 de
siempre, nunca como glifo ni relleno sólido: la única restricción real es que `--color-rojo` sobre
fondo oscuro siga yendo solo como bloque o fondo de badge, y estos tres tonos no son ese caso.

**Sobre la foto va solo lo que tiene placa** (`design/arquitectura-informacion-catalogo.md`, C.5).
Arriba a la izquierda, el origen sobre `bg-papel/90`; arriba a la derecha, el chip de estado
(`ChipEstadoOrigen`, con su propio fondo opaco); abajo a la derecha, **únicamente** el badge rojo con
la cuenta regresiva de una subasta `abierta`. «Stock» y «Sin fecha» como texto suelto en `--tenue`
sobre la foto se retiraron: eran ilegibles sobre una foto clara, y «Stock» repetía al chip. Bajo el
título (`line-clamp-2`, nunca una sola línea con `…`) va **una** línea de contexto según el estado:
`usa` → los badges de condición, más «Sin fecha» o «Cerrada» cuando no hay cuenta regresiva;
`china` → la promesa de origen; `oficina` → nada, su ciudad ya está en el chip. **El patio de la
subasta de EE. UU. (`ubicacion` de `usa`) ya no se pinta en la tarjeta**: va en Lista y en la ficha.
La casilla de comparar tiene 44×44 de área de toque con 20px visibles.

**El origen también decide qué chip ocupa la esquina de la foto que antes era de los badges de
condición.** `enciendeYAnda`/`tieneLlave` solo existen en `usa` — en `china` y en `oficina` son
estructuralmente `null`, y mostrar dos guiones ahí es el mismo error que ya corrigió
`.claude/rules/superficie-publica.md` para la tabla («los campos NULL de China... son correctos, la
ficha se adapta al origen, no rellena con guiones»). Por origen:

- **`usa`**: los dos badges de condición, debajo del título — ver más abajo, dicen lo que son, no
  «SÍ»/«NO» sueltos.
- **`china`**: un chip **«0 km»** (tinte `#F1ECFB`, texto `--color-violeta`) cuando `condicion ===
'new'` — hoy las 4 filas china lo son. Si algún día entra una fila `used`, el chip simplemente no
  aparece: nunca se inventa un kilometraje.
- **`oficina`**: un chip **«Disponible · <ciudad>»** (mismo tinte `#E7F3ED`/`--color-ok` que el
  badge afirmativo de condición), siempre — toda fila `oficina` que el sitio ve ya pasó el
  `status = 'available'` de la vista, así que se puede afirmar sin consultar nada más. La ciudad
  es `ubicacion`; sin ella, solo «Disponible». El chip es el mismo en Rejilla, Lista, Tabla y en
  la cabecera de la ficha (`ChipEstadoOrigen`), y la ciudad no se repite en otra línea
  (`design/arquitectura-informacion-catalogo.md`, C.1).

**Los badges de condición dicen lo que son.** Solo en esta tarjeta (la tabla y la ficha siguen con
su «SÍ»/«NO» genérico, fuera de alcance): `✓ Enciende y anda` / `✕ No enciende`,
`✓ Con llave` / `✕ Sin llave`. El estado `null` sigue en `—`, con la misma presencia visual que los
otros dos — más texto en `true`/`false` no es más contraste, es la misma regla de siempre con
palabras completas en vez de una sigla.

**Copy fijo por origen, y sin números todavía.** `docs/DECISIONES.md` (2026-09-16) ya había decidido
que la garantía y el plazo de entrega de China, y la revisión de oficina, son copy fijo del
componente, no columnas. Esta sesión acota qué de eso se puede escribir hoy: **«Unidad 0 km a
pedido, directo de fábrica»** (China, siempre, debajo del título) sí — es verificable y no promete
una fecha. «Llega en 45–60 días», «garantía de fábrica» y «revisión de 42 puntos» **no**, hasta que
el dueño los confirme: ninguno tiene respaldo hoy, ni en la base ni en `web.ajustes`. La constante
vive en `shared/promesa-origen.ts`, una entrada por origen (`usa` y `oficina` en `null` por ahora);
sumar el plazo cuando se confirme es escribir esa cadena y nada más. La disponibilidad de oficina
**no** es parte de esta constante — es dato real (el chip de arriba), no promesa.

### `/vehiculos` — Catálogo

**Tres vistas de los mismos datos**, en `nuqs` (`?vista=rejilla|lista|tabla`). **Rejilla es la
vista por defecto en todas las pantallas**, en `/vehiculos` y en `/a/[handle]`: sin `?vista=` la URL
significa Rejilla para cualquier navegador, y el servidor no mira el `user-agent` para elegirla —
la misma URL, el mismo HTML de resultados, y el esqueleto de carga (una rejilla) coincide con lo que
llega. El valor por defecto vive en el parser, así que ningún enlace que genere el sitio escribe
`vista=rejilla`; `?vista=lista` y `?vista=tabla` se conservan en paginación, orden, chips y filtros.
Una URL que llegue con `?vista=rejilla` (enlace viejo o compartido) se acepta y se pinta igual, sin
redirección. La vista **no se recuerda** entre visitas (ni cookie ni `localStorage`:
`docs/DECISIONES.md`, 2026-10-09). La tabla sigue existiendo en el teléfono para quien la pida.

**Las subastas mandan también acá: con el orden por cierre (el default) cada página se agrupa**
(`design/arquitectura-informacion-catalogo.md`, C.2; `agruparPorRemate`, función pura sobre
`estadoRemate`), en este orden y con un grupo vacío omitido: **«Subastas abiertas»** (por cierre, y
al final las `sin-fecha`), **«Inventario sin remate»** (oficina y China, en el orden de la página) y
**«Subastas cerradas»** (`cerrada`, siempre al final de todo: un lote vencido nunca encabeza el
catálogo). Con un solo grupo en la página no hay encabezado, y con cualquier otro orden —precio,
año, km, recientes— no se agrupa nunca: el orden lo eligió la persona y un grupo lo rompería. El
encabezado es una etiqueta mono en versales con el conteo de la página («Subastas abiertas · 5»); el
de subastas abiertas lleva el cuadrado rojo de 7px (bloque, nunca glifo) y los otros dos van en
`--tenue`, sin marcador. En Rejilla y Lista es un `<h2>` dentro de una `<section aria-labelledby>`;
en la Tabla, una fila `<th scope="rowgroup" colspan="4">` al inicio de su propio `<tbody>`. La
paginación no cambia (12 por página, orden del servidor): si una página empieza a mitad de un grupo,
su encabezado se repite, y cada página es una lectura completa.

- **Tabla** — para escanear y comparar números en columna
  (`design/arquitectura-informacion-catalogo.md`, B y C.3). `thead` en `--color-noche-media`, mono
  9.5px al 78%. **Cuatro columnas, en el mismo orden a todo ancho**, con `table-fixed` y un
  `<colgroup>` de anchos por tramo del **contenedor de resultados**, no de la ventana (container
  queries `@min-[640px]` y `@min-[860px]`, `@min-[1024px]`: con el panel lateral de 270px la columna
  mide 338 a 375, 403 a 768, 874 a 1280 y 1034 a 1920). El precio es la segunda columna, pegado al
  vehículo: cuando la tabla se desplaza, lo que queda detrás del scroll es el detalle, nunca el
  precio. **«Puesto en Bolivia» es la columna que nunca se sacrifica.**

  | #   | Columna                                       | Contenido                                                                                                                                                                | Estrecho (< 640) | Medio (640–859) | Amplio (860–1023) | Muy amplio (≥ 1024)                              |
  | --- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------- | --------------- | ----------------- | ------------------------------------------------ |
  | 1   | **Vehículo** (fija a la izquierda, `sticky`)  | Casilla de comparar (44×44 de toque), miniatura, título (`line-clamp-2`), línea mono origen · año · km                                                                   | 164px, sin foto  | 240px, foto 40  | elástica, foto 48 | elástica, foto 64 + transmisión en la línea mono |
  | 2   | **Puesto en Bolivia** (ordenable ↑↓, derecha) | Rango, precio único o «Consultar precio» en Archivo 700 a `--paso-0`, `tabular-nums`; debajo el valor de mercado EE. UU. etiquetado y `precioNota`, chicos, en `--tenue` | 120px            | 184px, `nowrap` | 200px, `nowrap`   | 256px, `nowrap`, cifra a `--paso-1`              |
  | 3   | **Estado** (ordenable ↑ por cierre)           | `abierta`: tiempo restante (rojo con punto si cierra hoy, `--color-carbon` si no) · «Sin fecha» · «Cerrada» · chip «Disponible · ciudad» / «0 km»                        | 112px            | 112px           | 120px             | 140px                                            |
  | 4   | **Condición**                                 | `usa`: daño, código de título y badges; `china`: promesa de origen; `oficina`: negociable / permuta cuando vienen, si no nada                                            | 200px, apilada   | 200px, apilada  | 216px, apilada    | 280px, código y badges en una fila               |

  Lo que dejó de ser columna: **Foto** (la miniatura vive en Vehículo, y la casilla de comparar
  también: una sola columna fija, no tres), **Valor en origen** (baja a la celda del precio,
  etiquetado: estaba vacía en las filas sin subasta) y **R&A / Llave** (se funde en Condición, donde
  China y oficina ya no repiten el chip de estado). **La etiqueta «Puesto en Bolivia» se dice una
  vez, en el encabezado**, no en cada celda. «Ubicación» sigue sin columna: el patio de la subasta
  va en Lista y en la ficha, la ciudad de oficina en el chip de Estado.

  **Medido, no estimado:** el rango a `--paso-1` (24px) ocupa 223px, por eso «Puesto en Bolivia»
  mide 256px en muy amplio y no los 216 que se estimaron; a `--paso-0` ocupa 161px y cabe en los
  184px de medio y en los 200px de amplio. En estrecho el rango puede partir tras el guion; desde
  medio nunca parte en dos renglones. **El rango es el peor caso:** con holgura 0 el CRM publica un
  precio único (`$us 14.500`), más angosto, así que todo ancho medido para el rango sobra. Un `<p>` **no** puede llevar `whitespace-nowrap`: la regla
  global `p { text-wrap: pretty }` de `tokens.css` no tiene capa y le gana a la utilidad, así que la
  cifra va en un `<div>`.

  **Scroll:** ancho mínimo de 596px en estrecho y 736px en medio (la tabla desplaza dentro de su
  contenedor, con Vehículo fijo y el precio a la vista), una sombra interior de 12px en el borde
  derecho mientras quede contenido por ver (gradiente CSS, sin JS, `.sombra-scroll-x`) y la columna
  Estado asomando. **Desde amplio no desplaza**: el contenedor pasa a `overflow: visible` y el
  `thead` se pega a la ventana (`position: sticky; top: 0`), cosa que no puede hacer dentro de un
  contenedor con scroll; por eso el `@container` envuelve al contenedor con scroll en vez de ser el
  mismo elemento. En estrecho y medio el `thead` no se pega en vertical: se acepta, son 12 filas
  por página. Fila de 64px como piso, hover `#F6F9FC`.

  **La tabla en el teléfono** se ofrece igual (decisión previa del dueño): scroll horizontal con la
  primera columna fija, no filas convertidas en tarjetas (reproduciría la Lista con otra marca y
  borraría la semántica de tabla para VoiceOver) ni opción oculta.

  **Ordenar** es ordenar el catálogo entero: «Puesto en Bolivia» alterna ↑/↓ y «Estado» ordena por
  cierre más próximo, con el mismo `?orden=` que el selector de orden y de vuelta a la página 1.
  Año, km y recientes siguen solo en el selector. El activo lleva `aria-sort`; los demás, `none`.
  Con grupos (arriba) hay un `<tbody>` por grupo y la fila `rowgroup` va dentro de él.

  **Semántica:** `<table>` con `<caption>` solo para lectores de pantalla («Vehículos, página 1 de
  3, ordenados por cierre más próximo»), `<th scope="col">` por columna, `<th scope="row">` en la
  celda de Vehículo, y el contenedor con scroll es `role="region"` con `aria-labelledby` al caption
  y `tabIndex={0}`. El enlace estirado cubre la celda de Vehículo (la celda fija es posicionada, así
  que el `::after` se ancla a ella y no a la fila): tocar el precio no navega.

- **Rejilla** — la tarjeta de lote de arriba, a `minmax(258px,1fr)`, más la casilla de comparar junto al
  título: mismo enlace estirado que la tabla (`after:absolute after:inset-0` en el título, la
  casilla hermana con `z-10`, nunca anidada dentro del enlace — `<a>` dentro de `<a>` es HTML
  inválido). Rejilla es el default de `/vehiculos` en todas las pantallas; sin la casilla acá,
  quien aterriza y no toca el selector de vista no encontraba el comparador en ningún lado. La
  casilla es una prop opcional de `TarjetaVehiculo`: la tarjeta de la home y la de «Lotes
  parecidos» de la ficha no la reciben, porque ninguna de esas dos pantallas tiene comparador.
- **Lista** — la vista para leer cada lote con su **condición completa** antes de abrir la ficha,
  sobre todo en el teléfono; muestra más datos por lote que la Rejilla en cualquier ancho
  (`design/arquitectura-informacion-catalogo.md`, B y C.4). **Lleva casilla de comparar** — cambia lo
  que decía este documento («Lista es para leer, no para comparar»): decisión del dueño, porque quien
  lee en Lista en el teléfono tenía que cambiar de vista para marcar un lote
  (`docs/DECISIONES.md`, 2026-10-09). Un lote por fila, con **enlace estirado en el título** y la
  casilla hermana de ese enlace (la fila ya no es un `<Link>` entero: `<a>` dentro de `<a>` es HTML
  inválido). Orden de lectura, igual en todos los anchos: 1) origen por color + estado
  (`estadoRemate`: badge rojo con el tiempo si está `abierta`, «Sin fecha», «Cerrada», «Disponible ·
  ciudad», «0 km»); 2) título con `line-clamp-2`, nunca una línea con `…`; 3) línea mono año · km ·
  transmisión en español · combustible, más **el patio de la subasta de EE. UU. en los lotes `usa`**
  (solo Lista y ficha); 4) condición — `usa`: daño principal, código de título y «✓ Enciende y anda»
  / «✕ Sin llave»; `china`: «Unidad 0 km a pedido, directo de fábrica»; `oficina`: negociable y
  permuta cuando vienen; 5) precio de dos niveles, con la cifra a `--paso-0` y sin partirse; 6) la
  casilla (44×44 de toque).

  Cuatro tramos, por container query sobre la columna de resultados:

  | Tramo      | Contenedor | Disposición                                                                                                                                            |
  | ---------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | Estrecho   | < 640      | Foto 96×72 a la izquierda y los puntos 1–3 a todo el ancho que sobra; debajo, la condición; al pie, la casilla a la izquierda y el precio a la derecha |
  | Medio      | 640–859    | Foto 160 · identidad + condición · bloque derecho de 220px (estado arriba, precio `nowrap`, casilla abajo)                                             |
  | Amplio     | 860–1023   | Igual que medio, foto 176                                                                                                                              |
  | Muy amplio | ≥ 1024     | Foto 200 · identidad (1–3) · condición en su propia columna de 256px · bloque derecho de 240px                                                         |

  La disposición vive en `.lote-lista` de `globals.css` (áreas de grid por tramo; la cabecera con el
  origen y el estado es `display: contents` desde medio para que el estado pase al bloque derecho
  sin duplicar el DOM). La condición es la misma redacción que la de la Tabla (`CondicionLote`).

**El bloque de precio de dos niveles, los badges de condición declarativos y la redacción de la
condición viven en `shared/ui/` (`precio-lote.tsx`, `badges-condicion-usa.tsx`,
`condicion-lote.tsx`, `origen-vehiculo.tsx`) desde que Lista y Tabla también los usan**, no solo la tarjeta: tres implementaciones del mismo precio es la forma
garantizada de que dentro de dos meses digan cosas distintas. La Tabla usa `ReferenciaPrecioLote`
(el valor de mercado, debajo de la cifra, en la misma celda de «Puesto en Bolivia») y compone la
cifra ella misma con `formatearPrecioUsd`, sin la etiqueta que ya dice el encabezado; la tarjeta y
Lista usan el compuesto `BloquePrecioLote`, las dos mitades juntas.

**Franja «¿Qué incluye puesto en Bolivia?», al pie de la página — y solo acá**, ni en `/a/[handle]`
ni en home: ninguna de esas dos pantallas necesita reabrir el argumento del precio, y la ficha ya
tiene su propio panel de acción. Banda sólida `--color-noche-media`, no `--color-tinta`, para no
confundirse con «Cómo funciona» de la home. Título con el mismo marcador cuadrado de 7px en
`--color-rojo` que ya usan las tres promesas del hero — bloque, nunca glifo ni texto, sobre fondo
oscuro. Cuatro pasos en el mismo layout que `shared/etapas-proceso.ts` (grid `sm:grid-cols-2
lg:grid-cols-4`, separador de 1px al 18 %, número en mono 34px al 55 %): precio en origen, flete y
seguro, impuestos e internación, trámites y placa — `shared/pasos-puesto-en-bolivia.ts`, fuente
única. Copy fijo, sin ningún dato que el dueño no haya confirmado: cero números, cero porcentajes,
cero plazos, cero cantidad de pasos de aduana — mismo criterio que `promesa-origen.ts`. Cierra con
una línea en `--sobre-tinta`, separada por el mismo borde de 1px al 18 % que los pasos: «Es un
estimado. El asesor confirma el monto final antes de ofertar» — sin signo de exclamación. Server
Component puro, sin JS.

**Desde 768px** (`md:`): panel de filtros lateral, pegajoso a 24px, **ancho fijo de 270px
(`w-67.5 shrink-0`), no elástico** — antes tenía `flex: 1 1 250px` y le ganaba el reparto a los
resultados (a 1440px llegaba a ocupar ~620px de los ~1340 disponibles, dejando la tabla sin sitio y
forzando scroll horizontal de página). Una etiqueta de faceta larga corta o envuelve dentro de esos
270px, nunca ensancha la columna. El cuerpo es colapsable como un todo. Cabecera en
`--color-noche-media` con «Filtros», «LIMPIAR» y un tercer
control de texto —
«CONTRAER»/«MOSTRAR», mismo tratamiento tipográfico que «LIMPIAR» — que oculta o muestra el resto
del panel sin desmontarlo (así una faceta que el visitante cerró a mano no se reabre sola al volver
a mostrar el panel). Siete facetas, cada una un `<details>`/`<summary>` nativo abierto por
defecto — un acordeón propio por faceta, con el triángulo del navegador, sin glifo nuevo —: Origen,
Marca, Daño principal, Código de título, Condición (enciende y anda / tiene llave), Carrocería y,
ahora también como acordeón, **Puesto en Bolivia (USD)** desde/hasta — mismo nombre que la etiqueta
de la tarjeta, para que quede claro que filtran el mismo número. Casilla y **contador por opción**
en `--tenue` donde aplica; el borde de `input` de precio sigue en `--cota`. Los dos campos son texto
(no `type="number"`), con el valor formateado con separador de miles como el resto del sitio
(`.dato`, `tabular-nums`) — un `input` numérico nativo no puede mostrar «15.000». Con un mínimo
mayor que el máximo aparece un aviso en `--color-rojo` bajo los campos, sin bloquear «Ver
resultados»: su copy queda pendiente de una decisión aparte. Con cualquiera de los dos campos puesto aparece además
una casilla, tildada por defecto, «Incluir lotes sin precio publicado» — la mayoría de los lotes de
subasta no tienen `precio_usd` cargado, y sin este control desaparecerían del rango sin que el
visitante supiera por qué. Destildarla es la única forma de excluirlos; sin rango, la casilla no se
muestra (ausente, no deshabilitada).

**Los cambios se acumulan en el panel, no navegan solos.** Marcar una casilla, tipear un precio o
tocar «LIMPIAR» solo cambia el panel — nada llega a la URL hasta el botón **«Ver resultados»** al
pie (`bg-tinta`, ancho completo, nunca rojo: el rojo es solo para lo que está vivo), que además
vuelve a la página 1. Los chips de filtro activo, el conteo de resultados y el resto de la página
siguen leyendo la URL aplicada, nunca el panel — no hay un segundo conteo que inventar mientras se
edita, por eso el botón dice «Ver resultados» a secas, sin un número. Navegar por cualquier otro
camino (un chip, el orden, la paginación, atrás del navegador) descarta los cambios pendientes sin
avisar: son ediciones de borrador que nunca llegaron a la URL, así que no hay nada que perder de
forma sorpresiva.

**Bajo 768px, el panel es un `Drawer` que entra desde abajo**, no el panel lateral — nunca los dos
a la vez (uno u otro sale del servidor según `shared/dispositivo.ts`; renderizar los dos y esconder
uno con CSS paga el HTML y el JS de los dos). Un botón «Filtros» fijo al fondo de la pantalla
(`bg-tinta`, `h-12`, ancho completo, `md:hidden`) abre el drawer con las mismas siete facetas, el
mismo estado pendiente y el mismo «Ver resultados» — que acá además cierra el drawer al aplicar.
Escape o tocar el fondo también cierran, y descartan lo pendiente: reabrir el drawer siempre arranca
desde la URL aplicada, nunca desde un borrador de la vez anterior. El contenido interno hace scroll
propio (`overflow-y-auto`) cuando el panel completo no entra en `85vh` de alto — el botón «Ver
resultados» siempre es alcanzable bajando, incluida la vez en que el teclado tapa la mitad de la
pantalla sobre el campo de precio.

**El botón «Filtros» y la bandeja de comparación comparten el fondo de la pantalla en móvil, apilados,
no superpuestos**: «Filtros» siempre en `bottom-0`, la bandeja (cuando hay 2 o 3 lotes marcados) un
nivel arriba, en `bottom-12` — la altura exacta del botón, que no cambia nunca, así que no hace falta
medir nada en el cliente. En escritorio la bandeja vuelve a `bottom-0`: ahí no hay botón «Filtros»
con quien compartir el borde.

**Buscador de texto**, arriba de los chips de filtro activo: un campo de una línea y un botón
«Buscar», `border-(--cota)` como cualquier control interactivo de la dirección. No es el buscador
global que la cabecera ya descarta (arriba, «Sin buscador en la cabecera») — es una faceta más de
esta pantalla, filtra por título, marca y modelo con un solo criterio, y se aplica al enviar
(Enter o el botón), nunca por tecla: mismo contrato que el panel de filtros, ningún componente
cliente nuevo navega solo mientras alguien tipea. Cuenta como filtro activo y aparece como
cualquier otro chip, con su propia forma de quitarlo.

**Chips de filtro activo** sobre los resultados: píldora en `#E8F1F8` con borde `--cota` y una
`×` en círculo de tinta. Cada uno quita su filtro; «QUITAR TODOS» en rojo los quita todos.

**Una sola barra de controles**, no tres filas apiladas: buscador (se estira, `flex-1`), orden y
selector de vista en la misma fila desde 768px — bajo ese ancho, dos filas (buscador arriba,
orden + vista abajo). Los chips de filtro activo van arriba de esta barra, como ya estaban.

**Selector de vista**: tres **enlaces**, no botones, dentro de un `<nav aria-label="Vista del
catálogo">`, en el orden **Rejilla · Lista · Tabla** (el default primero, de menos a más denso).
Cambiar de vista es una navegación con URL propia — funciona sin JS y se puede compartir —, y un
`<a role="button" aria-pressed>` se anuncia como conmutador sin responder a la barra espaciadora
que ese rol promete. El activo lleva `aria-current="true"`, fondo `--color-tinta`, texto papel y
peso 600; los inactivos, texto `--color-carbon` y borde `--cota`. Nunca rojo: el rojo es para lo
vivo. Cada opción muestra siempre su texto y, antes de él, un icono SVG en línea de 16px
`aria-hidden` (2×2 cuadrados, tres renglones con viñeta, retícula de 3×3; sin librería). **44px de
alto como mínimo**, y bajo 768px el selector ocupa su propia fila a todo el ancho, con cada opción a
un tercio. `scroll={false}`: la persona se queda en la barra de controles. Conserva filtros, orden,
página y comparar, y nunca escribe `vista=rejilla`.

**Orden**: seis criterios, pero ya no una lista de enlaces en línea — «Puesto en Bolivia: mayor a
menor» no cabe junto a los otros cinco en una fila de escritorio, y menos compartiendo fila con el
buscador. Es un `<details>`/`<summary>` nativo, mismo patrón que cada faceta del panel: el
`<summary>` muestra el criterio activo («Ordenar: Cierre más próximo»), así el estado se lee sin
abrir nada, y los seis enlaces server-rendered de siempre viven adentro. Cero componente cliente
nuevo — el anillo de foco de `summary` ya está resuelto en `design/tokens.css`. Los dos criterios de
precio nombran el número que muestran: «Puesto en Bolivia: menor a mayor» / «...: mayor a menor» —
mismo dato de siempre (`precio_usd`), copy más claro sobre qué se está ordenando. Junto a él, el
selector de vista de siempre. Abajo de los resultados, «1–12 de 148 lotes» y paginación numérica con
la actual en tinta sólida.

**Bandeja de comparación**: aparece pegada al fondo en `--color-noche-media` cuando hay 2 o 3 lotes
marcados. Máximo 3 — el cuarto empuja al primero.

### `/vehiculos/[origen]/[slug]` — Ficha

Dos zonas con `flex-wrap`: contenido `flex: 5 1 480px`, panel `flex: 2 1 310px` pegajoso a 24px.

- **Galería grande** 16:10 con radio 12px, badge de foto N/M arriba a la izquierda, badge
  rojo de cierre arriba a la derecha, y **tira de miniaturas de 76×54** con borde de 2px en tinta
  en la activa.
- **«Daño y condición»** — seis celdas en rejilla `minmax(180px,1fr)`: daño principal, secundario,
  código de título, enciende y anda, tiene llave, airbags. Cada una con etiqueta en mono y valor en
  Archivo 600 15px. Debajo, `banderasSubasta` como píldoras.
- **«Ficha técnica»** — el `dl` de siempre, ahora en dos columnas, mono, con `border-bottom` de
  `--linea-2` por fila.
- **«Qué estás comprando»** — el `descripcion` del vehículo en columna de 68ch.
- **Panel de acción**: cabecera en `--color-noche-media` con origen, h1 y sede/fecha de
  remate; **arco trazado + tiempo restante**; precio (rango o precio único) en Archivo 800; `compraInmediataUsd`
  y `valorMercadoUsaUsd` como dos filas de comparación; botón rojo de 52px; botón de comparador; y
  la línea de qué pasa si no se gana. Debajo, tarjeta del asesor asignado con enlace al perfil.
- **«Lotes parecidos»** en banda `--color-papel-hondo`.

### `/comparar` — Comparador (ruta nueva)

Tabla de 2 o 3 lotes, con `<caption>` visible («Comparación de 2 vehículos») y su contenedor como región enfocable, con la primera columna pegajosa y **`table-layout: fixed` con `width: 100%`**
—con `auto`, un nombre de modelo más largo ensancha su columna, la portada de `aspect-ratio` crece
con ella y las tarjetas de cabecera quedan desalineadas: justo lo que esta pantalla existe para
evitar. Sin un `width` distinto de `auto` el navegador ni siquiera aplica el algoritmo fijo, y la
tabla mide la suma de sus `<col>` en vez de llenar su contenedor: por eso lleva `width: 100%`. La
columna de etiquetas mide 112 px en estrecho, 160 en medio y 176 en amplio (tramos del contenedor,
no de la ventana: 640 y 860 px); las de vehículo se reparten el resto en partes iguales y no bajan
de 112 px, así que con tres lotes en un teléfono la tabla desplaza en vez de apretarlas. La portada
lleva `height` fija (64 px en estrecho, 96 desde medio), no `aspect-ratio`, con `width` y `height`
explícitos, `loading="eager"` (son tres como máximo y están en la primera pantalla) y, sin
`imagen`, la lámina punteada de «Vacíos y 404» con «Sin foto» en lugar de una caja oscura que
parezca rota. Cabecera de columna en `--color-noche-media` con foto, título y, cuando el lote tiene
más de una foto, el enlace «Ver las N fotos en la ficha»; **sin precio** (vive una sola vez, en la
sección Precio) y sin fila de «Fotos publicadas».

**Las filas van en cuatro secciones**, cada una un `<tbody>` con su `<th scope="rowgroup">` (el
rótulo en mono de versales, fondo `--color-papel-hondo`, pegado a la izquierda cuando la tabla
desplaza): **Precio** (Puesto en Bolivia, Valor de mercado en EE. UU., Nota de precio),
**Disponibilidad** (Origen, Estado, Ubicación), **Vehículo** (Año, Kilometraje, Transmisión,
Combustible, Tracción, Motor) y **Condición de subasta** (Daño principal, Daño secundario, Código de
título, Enciende y anda, Tiene llave). El «Puesto en Bolivia» es la única cifra en Archivo 700 a
`--paso-1`; el resto va en mono. El «Estado» dice «Cierra en 9h 12m» (rojo con punto que late solo
si cierra hoy), «Sin fecha», «Cerrada», «Disponible en Santa Cruz» o «0 km a pedido».

**«No aplica» no es «Sin dato».** Un campo que el origen no tiene (el daño de un lote de China o de
oficina, el valor de mercado de uno que no es de subasta) dice «No aplica»; uno que el origen sí
tiene y vino vacío dice «Sin dato». Los dos en `--tenue`. **Una fila se oculta solo si ningún lote
tiene el dato** — todos en «No aplica» o «Sin dato», mezclados o no: ahí no hay nada que comparar y
es ruido. Si al menos un lote sí lo tiene, la fila se queda con sus huecos: ahí el hueco compara.
Una sección sin filas visibles se oculta entera. **Las filas donde los lotes
coinciden se distinguen por fondo y peso, no por contraste de texto**: la tinta se queda en
`--tenue` (5.57:1) sobre `--color-papel` y peso 400; las que difieren van en `--color-carbon`
peso 500 sobre `#F6F9FC`. Ese contraste es toda la interfaz: no hay iconos de «mejor» ni puntajes.

**Quitar, agregar y contactar son acciones de servidor, sin JS nuevo.** Cada columna lleva un
**Quitar** (× de 44×44 de toque sobre una placa clara en la esquina de la foto, nombre accesible
«Quitar <título> de la comparación»): con tres lotes actualiza la comparación y con dos lleva al
catálogo (`/vehiculos?comparar=<el que queda>`), porque con uno `/comparar` no existe. Con menos de
tres lotes, la última columna es **«Agregar otro vehículo»**: una lámina de borde punteado en la
cabecera (una `<td>`, no un `<th>`) cuyo enlace abre el catálogo con la selección actual ya marcada;
en estrecho esa columna mide 0 y el enlace pasa al pie de la tabla. Con tres lotes no hay columna
y una línea dice «Máximo 3 vehículos. Quitá uno para sumar otro.» (más «Deslizá para ver los 3
vehículos.» en estrecho). Una URL que llega con menos de 2 lotes que resuelvan redirige a
`/vehiculos?comparar=<los que resolvieron>`: no se pierde la selección. **El contacto es por
vehículo**: la última fila (`<tfoot>`) lleva un «Contactar asesor disponible» por columna, ligado al
`vehiculoId` y al `origen` del lote para que el asesor sepa cuál es; la fuente de la solicitud sigue
siendo `listado`, sin fuente nueva ni migración. «Volver al catálogo», de solo borde, conserva
`?comparar=`.

**«Mostrar solo lo que cambia»** es una casilla nativa, apagada de entrada, sobre la tabla (44 px de
alto de toque, nombre accesible por su `<label>`). Se resuelve con CSS (`:has()` sobre la casilla,
sin JS ni navegación, `/comparar` no pesa un byte más): tildada, oculta las filas que coinciden
(`data-coincide`) y las secciones que se quedan sin ninguna fila que difiera; si coinciden todas,
una línea lo dice. Apagada, las filas que coinciden siguen distinguiéndose por fondo y peso.

### `/asesores` y `/a/[handle]`

- **Listado**: cabecera en banda sólida `--color-tinta` con el botón de cola, y **tarjetas** (no
  bandas) de `minmax(285px,1fr)`: avatar de 74px, nombre en Archivo 700 19px, cargo y
  `@handle · desde` en mono, especialidades como píldoras, y dos botones — «Contactar a `<Nombre>`»
  en rojo y «Perfil» de solo borde. Las reglas de dato faltante de la dirección anterior siguen
  vigentes: sin especialidades no hay píldoras, sin `desde` no hay línea.
- **Perfil**: banda `--color-noche-media` de `clamp(120px,14vw,180px)` con un patrón de líneas
  verticales al 5% y una regla roja de 5px abajo; el avatar de 128px con borde de 5px en papel
  monta sobre ella (`margin-top:-56px`, `position:relative;z-index:1`). Identidad y `dl` a la
  izquierda, panel de contacto directo a la derecha. Debajo, el inventario completo con los mismos
  filtros del catálogo — incluido el mismo `Drawer` bajo 768px, el mismo buscador y las mismas tres
  vistas (Tabla, Rejilla, Lista) de `/vehiculos`: la barra de controles es idéntica en las dos
  rutas. La única diferencia real es la bandeja de comparación, que este perfil nunca tuvo y no va a
  tener — Tabla y Rejilla se renderizan acá sin su casilla de comparar (prop opcional, igual que en
  `/vehiculos` cuando no aplica), así que el botón «Filtros» no comparte el fondo con nada: siempre
  `bottom-0`, sin el offset que sí necesita `/vehiculos`.

### `/como-funciona`

Cabecera de página estándar. Cuatro secciones de dos columnas: número en mono a
`clamp(40px,5vw,72px)` en `--cota` y, al lado, el `titulo` como h2, **el `texto` de
`ETAPAS_PROCESO` tal cual en 18px peso 500** —la fuente se muestra, no se reescribe: si la
expansión la contradice, se corrige la fuente— y debajo dos párrafos de expansión de 68ch, más
**un dato en píldora** `#E8F1F8` que resume la etapa en una línea.

La expansión de la etapa 03 **no agrega ninguna condición comercial nueva**: repite que el plazo y
las condiciones de pago se acuerdan por escrito antes de ofertar, sin anticipo ni garantía —P-03 y
P-11 de `docs/LEGALES-BRIEF.md` siguen abiertas.

### `/preguntas`

TOC pegajoso a 24px de categorías a la izquierda (`flex: 1 1 200px`, activa en `#E8F1F8`), lista a la
derecha. Cada pregunta lleva su ordinal en mono en `--tenue`, la pregunta en Archivo 600 18px y la
respuesta en 16px sobre `--tenue`. **Sin acordeón**, como hoy: todo en el HTML servido.

### `/guias` y `/guias/[slug]`

- **Listado**: una guía destacada como tarjeta partida (portada + contenido, badge rojo
  «DESTACADA · CATEGORÍA»), y el resto como filas de tres zonas —categoría en píldora, título y
  resumen, minutos a la derecha— con hover `#F6F9FC`.
- **Detalle**: portada 16:9 con radio 10px a 760px de ancho, cuerpo Markdown en columna de 760px
  con `gap: 19px`, h2 en Archivo 700, cita con borde izquierdo **rojo** de 3px, código en
  `--color-papel-hondo`. Botón de acción al final, tras una regla.

### `/legales/*`

TOC pegajoso a 24px + artículo de 760px. La identidad legal pasa a la cabecera, en una sola línea mono:
«Razón social · NIT · Actualizado el …». El aviso de dato faltante y el de «sin revisión de
abogado» van en una caja con borde `--color-aviso` sobre `#FDF7EE`. Tabla de datos reales con
`thead` en `--color-papel-hondo`.

### `/mi-vehiculo` — Expediente del cliente

La única pantalla del sitio con sesión propia (cookie firmada, no Supabase). Usa el marco de
`LaminaPortal` con `ancho="expediente"` (`max-w-3xl`, 768px): el mismo ancho de columna de lectura
que `/guias/[slug]` y `/legales/*`, no el `--ancho-max` de 1440px del catálogo — una pantalla
personal de un cliente se vería vacía a ese ancho.

- **Saludo y asesor**, arriba de todo: nombre del cliente, ciudad y "cliente desde" en mono; debajo,
  la tarjeta del asesor (avatar de 48px, cargo, botón de WhatsApp y enlace a su perfil) o, si el
  lead se quedó sin ningún asesor activo (`asesor: null`, ver `docs/DECISIONES.md`), un aviso calmo
  que señala los dos canales de contacto que ya están en toda página: el botón de la cabecera y el
  pie.
- **Una tarjeta por vehículo** (`--radius-panel`, `--sombra-carta`, borde), con cabecera en
  `--color-noche-media` (foto 120×90, lote, año + título, color/VIN parcial/ubicación en mono) —
  mismo lenguaje que la `CabeceraPanel` de la ficha pública. Con más de un vehículo, un kicker "Tus
  vehículos (N)" arriba de la lista y cada tarjeta bien delimitada, para que dos vehículos se lean
  como dos paneles distintos y no como una duplicación.
- **Estado actual**: banda `--color-papel-hondo` con la fase visible (`client_label`) o, si no hay
  ninguna marcada visible, la fecha y el nombre del último hito visible de la línea de tiempo, con
  la frase "la próxima actualización aparece acá en cuanto tu asesor la cargue" en vez de una
  pantalla vacía.
- **Línea de tiempo**: lista vertical con borde izquierdo de 2px en `--linea`, más reciente primero,
  fecha en mono + nombre + descripción. **Nunca numerada, nunca "paso N de M", nunca una barra de
  progreso**: el CRM oculta fases a propósito y el total real es información interna.
- **Documentos**: constancia, no acción — tipo, nombre de archivo, fecha y un badge de estado (los
  mismos tres tonos que los badges de condición: `--color-ok`/`--color-aviso`/`--color-rojo-oscuro`,
  más un cuarto tono neutro en `--tenue` para un estado que el CRM agregue sin avisar). Ningún
  documento es un enlace ni un botón — abrir el archivo es la URL firmada de la fase 4c.
- **Embarque y aduana**: una frase armada con las fechas concretas (zarpe/eta/arribo), nunca una
  traducción de `estado` crudo; aduana como filas etiqueta+valor en mono.
- **Pagos**: monto exacto (no un rango — es un recibo de lo ya pagado, `.claude/rules/precios.md`
  no aplica acá), fecha, medio y referencia.
- **Sin vehículos**: la lámina de "Vacíos y 404" (ver abajo) con el tono tranquilo que ya usaba el
  placeholder de esta pantalla.

### Vacíos y 404

Los tres estados comparten la lámina: borde **punteado** de 1px en `--velo` con radio 8px a
16px del borde de la tarjeta. Reemplaza a las marcas de esquina `⌐`, que pertenecían a la retícula
dibujada.

- **Catálogo filtrado a cero**: un `0` en mono 46px en `--cota`, título, copy, y dos botones
  («Quitar filtros» de borde, «Buscalo por mí» rojo).
- **Sin asesores**: círculo punteado de 62px con «SIN FOTO», copy y botón de cola.
- **Equipo no disponible** (la lectura de `web.asesores` falló, no es lo mismo que «Sin
  asesores»): misma lámina de borde punteado, sin círculo ni botón de contacto, `role="alert"`,
  «No pudimos cargar al equipo en este momento.» y un enlace nativo «Reintentar» a la misma ruta.
  En home ocupa el lugar del bloque «Equipo» bajo su encabezado; el estado vacío allí sigue
  ocultando el bloque.
- **404**: la única tarjeta en `--color-noche-media`, con `404` en Archivo 800 54px al 42% y el
  botón invertido (papel sobre noche).

---

---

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
  Component. Objetivo 120 KB, techo de 180 KB sin cambios.
- **Fuentes:** las mismas 2 familias; Archivo con eje `wdth` pesa más. Subconjunto `latin` y total
  ≤ 110 KB. Medido en la home: 78 468 B de Archivo + 31 340 B de JetBrains Mono = 107,2 KB.
  `e2e/estilos-base.spec.ts` lo verifica.
- **Imagen del hero:** foto de perfil del lote destacado, WebP ≤ 200 KB, `fetchpriority="high"`,
  nunca `lazy`. El duotono es CSS, no se procesa la imagen.
- **Dependencia de datos:** el plano necesita una foto **de perfil lateral** (ver «Home»).
- **Cero librerías nuevas.**
