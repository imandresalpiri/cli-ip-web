# Dirección de arte — El Importador de vehículos

**Dirección:** Casa de remate · **De un vistazo:** un piso de subastas con la luz prendida. Chrome
azul noche arriba, contenido en papel, datos en monoespaciada, y el rojo reservado a lo que cierra
hoy.

**Por qué esta y no otra.** La base ya tiene lo que hace densa una vitrina de remates —`lote`,
`danoPrincipal`, `danoSecundario`, `codigoTitulo`, `enciendeYAnda`, `tieneLlave`,
`banderasSubasta`, `ubicacion`, `finSubastaUtc`, `compraInmediataUsd`, `valorMercadoUsaUsd`— y la
dirección anterior los aplanaba a todos en un `dl` gris. Acá cada uno de esos campos tiene una
forma propia: badge, columna ordenable, celda de condición o cuenta regresiva. La transparencia
sigue siendo el argumento; cambia que ahora se puede **comparar** de un vistazo, no solo leer.

**Modo claro únicamente.** No hay tema oscuro. El azul noche es chrome, no un tema.

---

## Tokens

### Color

| Rol                    | Valor     | Uso                                                                              |
| ---------------------- | --------- | -------------------------------------------------------------------------------- |
| `--color-tinta`        | `#12527E` | Azul del logotipo. Bandas sólidas, enlaces, cifras de precio                     |
| `--color-tinta-oscura` | `#0D3F63` | Hover de superficies en tinta                                                    |
| `--color-noche`        | `#061524` | Chrome: cabecera y pie                                                           |
| `--color-noche-media`  | `#0C2337` | Barra de venta, `thead` de la tabla, panel de lote                               |
| `--color-noche-borde`  | `#16354F` | Bordes y separadores dentro del chrome oscuro                                    |
| `--color-noche-honda`  | `#04101C` | Tira de utilidades sobre la cabecera                                             |
| `--color-rojo`         | `#C22630` | **Solo lo que está vivo:** cierre de lote, punto que late, botón de acción       |
| `--color-rojo-oscuro`  | `#A11D26` | Hover del botón de acción                                                        |
| `--color-papel`        | `#FBFCFD` | Fondo del sitio                                                                  |
| `--color-papel-hondo`  | `#F1F5F9` | Bandas alternas, hover de fila, chips neutros                                    |
| `--color-carbon`       | `#0B2033` | Texto. 16.12:1 sobre papel                                                       |
| `--color-ok`           | `#16704A` | Badge afirmativo. 5.4:1 sobre `#E7F3ED`                                          |
| `--color-aviso`        | `#8A5806` | Badge de código de título y avisos de dato faltante                              |
| `--color-violeta`      | `#5D3A96` | Origen `china` en la tarjeta de lote. 8.14:1 sobre papel, 7.22:1 sobre `#F1ECFB` |

Derivados en `:root`:

| Token           | Valor                   | Sobre `--color-papel` | Uso                                                                                                                                                                                     |
| --------------- | ----------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--tenue`       | `#52697C`               | **5.57:1**            | **El único token de texto secundario.** Mono o corrido, cualquier tamaño                                                                                                                |
| `--cota`        | `#7C90A2`               | **3.21:1**            | Dos usos y ninguno más: **borde de componente interactivo** (`select`, `input`, botón de solo borde, chip, paginación — WCAG 1.4.11 exige 3:1 ahí) y **cifra decorativa de 24px o más** |
| `--linea`       | `#DBE4EC`               | 1.32:1 · decorativo   | Borde de tarjeta, separador de sección. **Nunca texto, nunca borde de control**                                                                                                         |
| `--linea-2`     | `#EDF2F7`               | 1.11:1 · decorativo   | Separador interno: fila de tabla, fila de `dl`                                                                                                                                          |
| `--velo`        | `#C3D2DF`               | 1.50:1 · decorativo   | Borde punteado de lámina vacía, anillo de avatar, píldora de bandera                                                                                                                    |
| `--sobre-tinta` | `rgba(251,252,253,.86)` | 6.9:1 sobre `--tinta` | Texto corrido sobre banda de tinta                                                                                                                                                      |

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

`#FF9A9F` (7.91:1) es el único rojizo que se usa como **texto** sobre fondo oscuro.
`--color-rojo` ahí va únicamente como fondo de badge con texto `--color-papel`.

**Sobre fondo oscuro** (`--color-noche*` y `--color-tinta`): el texto va `--color-papel` sólido o
`rgba(251,252,253,.86)`; los metadatos en mono bajan hasta `.62`. El rojo **nunca** es texto sobre
tinta ni sobre noche —no llega a 4.5:1—: ahí el acento es un bloque rojo (regla de 5px), un badge
de fondo rojo con texto papel, o `#FF9A9F` cuando de verdad hace falta texto rojizo sobre noche.

`--regla` y `--guia` de la dirección anterior **se eliminan** junto con la retícula dibujada.

**Todo contraste de esta sección está medido, no recordado** — es el error que `design/tokens.css`
ya documenta sobre sí mismo. `src/shared/contraste-tokens.test.ts` tiene que recalcular cada fila
desde los tokens reales, incluidas las alfas sobre fondo oscuro.

### Tipografía

Dos familias, las dos de Google Fonts vía `next/font`, subconjunto `latin`, `display: 'swap'`.

- **Archivo** — todo lo que no es dato: titulares, nombres de vehículo, botones, cuerpo de UI.
  Pesos 400, 500, 600, 700, 800. Reemplaza a IBM Plex Sans Condensed. Es un grotesco industrial:
  aguanta el peso 800 en un titular de 60px y el 600 en una celda de 13px sin cambiar de voz.
- **JetBrains Mono** — datos, etiquetas, referencias, cifras, números de lote, cuentas regresivas.
  Pesos 400, 500, 700. Reemplaza a IBM Plex Mono.
- **Cuerpo de lectura:** Archivo 400 a 17px con `line-height: 1.7`. **La pila del sistema se
  retira**: Archivo lee bien a 17px, así que la tercera voz ya no hace falta y el presupuesto de
  fuentes baja en vez de subir.

Escala: se conserva la escala fluida de `--paso--2` a `--paso-3`. El display cambia:
`--display: clamp(1.7rem, 3.4vw, 2.9rem)`, `line-height: 1`, `letter-spacing: -0.03em`,
**sin versales**. El titular de 6.6rem en versales de la dirección anterior se retira: en una
página densa el h1 compite con la tabla, y las versales rompen los nombres de vehículo.

Cifras siempre con `font-variant-numeric: tabular-nums`.

### Retícula y ancho

Ancho máximo **1440px** (antes 1320). Márgenes 24px fijos. **La retícula dibujada se elimina**
(`.guias` se borra de `tokens.css` y de los 9 componentes que la usan): con una tabla de 12
columnas y un panel de filtros, las líneas verticales se pelean con el contenido real.

Los layouts de dos zonas (filtros + resultados, ficha + panel, TOC + artículo) se construyen con
`flex-wrap` y bases en px, **no** con `grid-template-columns` fijas: reflúyen solos sin media query.

### Radios, bordes, sombras

**La regla de radio 0 y cero sombras se retira.** Escala nueva:

| Token              | Valor | Uso                                         |
| ------------------ | ----- | ------------------------------------------- |
| `--radius-chico`   | 5px   | Badges, inputs, botones de barra            |
| `--radius`         | 7px   | Botones de acción, miniaturas               |
| `--radius-panel`   | 12px  | Tarjetas, paneles, tablas                   |
| `--radius-pildora` | 999px | Chips de filtro activo, banderas de subasta |

Sombras, dos y ninguna más:

- `--sombra-carta`: `0 1px 2px rgba(11,32,51,.04)` — estado de reposo de una tarjeta.
- `--sombra-alzada`: `0 20px 42px -24px rgba(11,32,51,.55)` — hover de tarjeta y panel pegajoso.

El anillo de foco no cambia: `outline: 2px solid var(--color-rojo)`, `outline-offset: 3px`,
`box-shadow: 0 0 0 5px var(--color-papel)`.

**El avatar circular deja de ser una excepción** — ahora hay radios en todo el sitio. Diámetros:
128px en el perfil, 74px en la tarjeta del listado, 62px en la tira de la home, 48px en el panel
de la ficha, 36px en la firma de una guía.

## Movimiento

Mecánico. Nada rebota.

| Qué                                      | Cómo                                                                              |
| ---------------------------------------- | --------------------------------------------------------------------------------- |
| Punto de «vivo» (barra de venta, cierre) | opacidad 1 → .2 → 1, 1.9 s, infinito. Ahora aparece en 4 lugares                  |
| Trazado de la cuenta regresiva           | `stroke-dashoffset`, 1.4 s, `cubic-bezier(.22,1,.36,1)`, una vez                  |
| Hover de tarjeta                         | sombra `--sombra-carta` → `--sombra-alzada` + `translateY(-2px)`, 160 ms `linear` |
| Hover de fila de tabla / lista           | fondo → `#F6F9FC`, 120 ms `linear`. Sin escala, sin desplazamiento                |
| Hover de botón                           | cambio de fondo, 160 ms. Sin `transform`                                          |

`prefers-reduced-motion: reduce` → todo al estado final en 0.01 ms.

**El revelado por scroll (`.revelar`, `animation-timeline: view()`) se retira.** En una página que
se recorre comparando lotes, el fade-in de cada fila estorba.

**Drawer** (`shared/ui/drawer.tsx`, `<dialog>` + `showModal()`): entra y sale por transform puro,
240 ms `ease` — `translateY(100%)`↔`0` desde abajo, el espejo desde los otros tres bordes. Nunca nace
en opacity 0: el punto de partida del transform es el estado cerrado (fuera de pantalla), no una
transparencia. Con `prefers-reduced-motion: reduce` sigue entrando por el mismo borde, sin
desplazamiento perceptible — la regla global ya baja toda `transition-duration` a 0.01 ms, no hace
falta una excepción propia.

## El truco

**La cuenta regresiva deja de ser única y pasa a ser un sistema.** La misma hora de cierre se
publica en cuatro escalas, todas alimentadas por `finSubastaUtc`:

1. **Barra de venta** (bajo la cabecera, en home / catálogo / ficha): el cierre más próximo de todo
   el inventario, con punto rojo que late.
2. **Badge de tarjeta** en la tira «Cierran hoy» y en la rejilla: `9h 12m` sobre rojo.
3. **Columna «Cierra»** de la tabla: ordenable, con punto que late en las que cierran hoy.
4. **Arco trazado de 56px** en el panel de la ficha — el único que se dibuja, y sigue apareciendo
   una sola vez por página.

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
`--color-noche-media`, solo en home / catálogo / ficha.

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

- **Hero partido en dos**, `flex-wrap`. Izquierda: banda sólida `--color-tinta`, regla roja de 5px,
  kicker mono, h1 en Archivo 800 a `clamp(34px,4.3vw,60px)`, bajada, y **tres promesas en mono, cada una con un cuadrado rojo
  de 7px como marcador** (un glifo rojo sobre tinta daría 1.43:1 — el rojo sobre fondo oscuro
  solo va como bloque o como fondo de badge) —el único lugar donde se declara qué se publica—. Dos botones: rojo (cola de
  asesores) y fantasma («Ver los 148 lotes»). Derecha: **la foto del lote destacado a sangre**, con
  un velo de `rgba(4,16,28,.94)` abajo y una **tarjeta flotante en papel** con badges,
  título, kilometraje, daño, ubicación, cierre en rojo y rango de precio.
- **Tira «Cierran hoy»**: scroll horizontal de tarjetas de 268px, badge rojo de cierre sobre la foto.
- **Lotes destacados**: rejilla `auto-fill minmax(272px,1fr)`, foto 4:3, badges de origen y R&A
  sobre la imagen, badge de cierre rojo abajo a la derecha (solo en subasta abierta), y pie de
  tarjeta con los dos niveles de precio — ver «La tarjeta de lote» abajo.
- **Cómo funciona**: banda sólida `--color-tinta`, las cuatro etapas de `shared/etapas-proceso.ts`
  **textuales** (`numero`, `titulo`, `texto` — no se reescriben acá), separadas por 1px de
  `rgba(251,252,253,.18)`, número en mono 34px al 55%.
- **Tres orígenes**: tres tarjetas con borde izquierdo de 4px en tinta, el conteo real en Archivo
  700 30px, y un enlace al catálogo prefiltrado.
- **Equipo**: cuatro tarjetas con avatar de 62px sobre `--color-papel-hondo`.

### La tarjeta de lote

Un solo componente para **cuatro** pantallas: «Lotes destacados» de la home, la vista **Rejilla** de
`/vehiculos`, «Lotes parecidos» de la ficha y el inventario de `/a/[handle]` (que reusa la misma
Rejilla del catálogo, `docs/DECISIONES.md` 2026-09-10). El ancho lo pone la rejilla que la contiene,
no la tarjeta. La casilla de comparar es una prop opcional que solo pasa la Rejilla de `/vehiculos`.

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

  | #   | Columna                                       | Contenido                                                                                                                                                  | Estrecho (< 640) | Medio (640–859) | Amplio (860–1023) | Muy amplio (≥ 1024)                              |
  | --- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | --------------- | ----------------- | ------------------------------------------------ |
  | 1   | **Vehículo** (fija a la izquierda, `sticky`)  | Casilla de comparar (44×44 de toque), miniatura, título (`line-clamp-2`), línea mono origen · año · km                                                     | 164px, sin foto  | 240px, foto 40  | elástica, foto 48 | elástica, foto 64 + transmisión en la línea mono |
  | 2   | **Puesto en Bolivia** (ordenable ↑↓, derecha) | Rango o «Consultar precio» en Archivo 700 a `--paso-0`, `tabular-nums`; debajo el valor de mercado EE. UU. etiquetado y `precioNota`, chicos, en `--tenue` | 120px            | 184px, `nowrap` | 200px, `nowrap`   | 256px, `nowrap`, cifra a `--paso-1`              |
  | 3   | **Estado** (ordenable ↑ por cierre)           | `abierta`: tiempo restante (rojo con punto si cierra hoy, `--color-carbon` si no) · «Sin fecha» · «Cerrada» · chip «Disponible · ciudad» / «0 km»          | 112px            | 112px           | 120px             | 140px                                            |
  | 4   | **Condición**                                 | `usa`: daño, código de título y badges; `china`: promesa de origen; `oficina`: negociable / permuta cuando vienen, si no nada                              | 200px, apilada   | 200px, apilada  | 216px, apilada    | 280px, código y badges en una fila               |

  Lo que dejó de ser columna: **Foto** (la miniatura vive en Vehículo, y la casilla de comparar
  también: una sola columna fija, no tres), **Valor en origen** (baja a la celda del precio,
  etiquetado: estaba vacía en las filas sin subasta) y **R&A / Llave** (se funde en Condición, donde
  China y oficina ya no repiten el chip de estado). **La etiqueta «Puesto en Bolivia» se dice una
  vez, en el encabezado**, no en cada celda. «Ubicación» sigue sin columna: el patio de la subasta
  va en Lista y en la ficha, la ciudad de oficina en el chip de Estado.

  **Medido, no estimado:** el rango a `--paso-1` (24px) ocupa 223px, por eso «Puesto en Bolivia»
  mide 256px en muy amplio y no los 216 que se estimaron; a `--paso-0` ocupa 161px y cabe en los
  184px de medio y en los 200px de amplio. En estrecho el rango puede partir tras el guion; desde
  medio nunca parte en dos renglones. Un `<p>` **no** puede llevar `whitespace-nowrap`: la regla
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
  remate; **arco trazado + tiempo restante**; rango de precio en Archivo 800; `compraInmediataUsd`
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

## Rupturas declaradas

**Se respeta:** el logotipo y su aire mínimo (sobre placa de papel cuando el fondo es oscuro); el
tono exacto del azul y del rojo; la voz de `design/marca.md` —sin exclamaciones, sin emojis, precios
siempre en rango, «Consultar precio» cuando no hay dato—; el contraste de texto; el anillo de foco
doble; `prefers-reduced-motion`.

**Se rompe, a propósito, respecto de la dirección anterior:**

1. **La retícula dibujada se elimina.** Una tabla de doce columnas ya es la retícula.
2. **Radios y sombras entran**, en una escala cerrada de cuatro radios y dos sombras.
3. **Las dos familias cambian** a Archivo + JetBrains Mono, y la pila del sistema se retira.
4. **El display se achica y pierde las versales.** El titular deja de ser una imagen.
5. **El chrome se oscurece.** Cabecera, barra de venta, `thead` y pie en azul noche.
6. **El rojo aparece en más lugares**, pero siempre sobre el mismo criterio: lo que cierra hoy.

## Presupuesto

- **JS de la ruta:** ≤ 120 KB objetivo, 180 KB techo, sin cambios. Las facetas, los chips y el
  comparador entran por `nuqs`, que ya está desplegado. La bandeja de comparación y el campo de
  búsqueda son los únicos componentes cliente nuevos del catálogo; el selector de vista y el de
  orden son enlaces y un `<details>` de servidor, sin JS propio.
- **Fuentes:** 2 familias, 2 archivos variables (Archivo y JetBrains Mono), ≤ 90 KB. Baja respecto
  de los 4 archivos de IBM Plex.
- **Hero:** la foto del lote destacado, WebP, ≤ 200 KB, `priority` + `fetchpriority="high"`.
- **Cero librerías nuevas.** Sin tabla headless, sin librería de iconos, sin animación.
