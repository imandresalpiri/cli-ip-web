# Dirección de arte — El Importador de vehículos

**Dirección:** Hoja técnica · **De un vistazo:** un manual de ingeniería que vende autos. Retícula
dibujada a la vista, datos en monoespaciada, azul de tinta dominante, y el rojo reservado a lo que
está vivo ahora mismo.

**Por qué esta y no otra.** El miedo de alguien que va a mandar veinte mil dólares a un remate en
Houston no se desarma con adjetivos, se desarma con datos. Esta dirección convierte en material de
diseño exactamente lo que la base de datos ya tiene y la competencia no publica: el lote, el daño
principal, el código de título, si enciende, si tiene llave, cuánto falta para el cierre. La
transparencia deja de ser una promesa del copy y pasa a ser la forma de la página.

**Modo claro únicamente.** No hay tema oscuro y no se implementa uno. Es una decisión de producto,
no un pendiente.

## Tokens

### Color

| Rol        | Valor                                                 | Nota                                                                                                                                                                   |
| ---------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--tinta`  | `#12527E`                                             | Azul del logotipo, medido del archivo. Dominante. No se le cambia el tono; sí luminosidad y saturación por sección con `color-mix()`                                   |
| `--rojo`   | `#C22630`                                             | Rojo del logotipo. **Solo para lo que está vivo**: subasta en curso, cuenta regresiva, el botón de contacto, las cotas del plano. Nunca como color de fondo de sección |
| `--papel`  | `#FBFCFD`                                             | Fondo del sitio. Blanco levemente azulado, derivado de la tinta, no un gris genérico                                                                                   |
| `--carbon` | `#0B2033`                                             | Texto. Casi negro con sesgo azul: 15.4:1 sobre `--papel`                                                                                                               |
| `--guia`   | `color-mix(in oklab, var(--tinta) 18%, transparent)`  | Las líneas de la retícula dibujada                                                                                                                                     |
| `--regla`  | `color-mix(in oklab, var(--tinta) 34%, transparent)`  | Bordes de tarjeta y separadores                                                                                                                                        |
| `--tenue`  | `color-mix(in oklab, var(--carbon) 62%, transparent)` | Texto secundario. 5.9:1 sobre papel — sigue cumpliendo AA                                                                                                              |

Los neutros se derivan de la tinta con `color-mix()`. No inventes grises: toda la página queda
cohesiva sin que nadie sepa por qué.

Semánticos, separados del acento y sin competir con el rojo: `--ok #1B7A4B`, `--aviso #9A6206`.

### Tipografía

Dos familias, ninguna más. Ambas variables, subconjunto `latin`, `display: 'swap'`.

- **IBM Plex Sans Condensed** — display y títulos. Pesos 600 y 700. Condensada porque el titular
  tiene que ser enorme sin robarle ancho a la lámina técnica de al lado.
- **IBM Plex Mono** — datos, etiquetas, referencias, cifras. Pesos 400 y 500.
- **Cuerpo de lectura:** IBM Plex Sans Condensed en peso 400 no lee bien a 17px. Para las guías y
  el texto largo se usa la **pila del sistema** (`ui-sans-serif, system-ui, -apple-system,
"Segoe UI", Roboto, sans-serif`). Es la tercera voz y no cuesta ni un byte de descarga. Esta es
  la decisión que mantiene el presupuesto en dos familias sin sacrificar la legibilidad del texto
  largo.

Escala en `design/tokens.css`. El display se sale de la escala a propósito:
`--display: clamp(2.4rem, 7.6vw, 6.6rem)`, `line-height: 0.9`, `letter-spacing: -0.028em`,
versales. El cuerpo se queda en 17px y no se toca.

Cifras siempre con `font-variant-numeric: tabular-nums`. Es un sitio de números que se comparan en
columna.

### Retícula

12 columnas, canaletas de 24px, márgenes `clamp(1.1rem, 4vw, 3.2rem)`, ancho máximo 1320px.

**Las guías se dibujan.** Líneas verticales de 1px en `--guia` sobre las 12 columnas, visibles en
todo el ancho de la página, `pointer-events: none`, `aria-hidden`. Los bloques se alinean a esas
guías de forma ostentosa: es el recurso que hace que la página se lea como un plano.

Bajo 760px la retícula pasa a 4 columnas y las guías bajan a 3 líneas, o se apagan: doce líneas en
un teléfono es ruido.

### Espaciado

Escala de 4px: `4 8 12 16 24 32 48 64 96 128`. Ritmo vertical de sección:
`clamp(2.6rem, 6vw, 5.6rem)`. Las secciones no llevan 100vh — este sitio es denso a propósito, no
contemplativo.

### Radios, bordes, sombras

**Radio 0 en todo.** Las esquinas rectas son parte de la dirección; un `border-radius` es una
ruptura, no un detalle. Única excepción: el avatar del asesor, circular.

**Cero sombras.** La profundidad se hace con líneas de 1px en `--tinta` y con las marcas de esquina
(`⌐` de 9px en dos vértices opuestos de cada lámina). Una sombra suave rompería el lenguaje entero.

**Única excepción, declarada:** el anillo de foco usa `box-shadow` y 2px de radio. No es una sombra
—es el contorno exterior que garantiza 3:1 sobre cualquier fondo— y es un requisito de
accesibilidad, que manda sobre el estilo. Está escrito así en `design/tokens.css`.

## Movimiento

Mecánico, nunca orgánico. Nada rebota, nada tiene elasticidad.

| Qué                            | Cómo                                                                                    |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| Revelado de bloques            | opacidad + 18px, `animation-timeline: view()`, `entry 0% cover 26%`, curva `linear`     |
| Trazado de la cuenta regresiva | `stroke-dashoffset` de 138 a su valor, 1.5 s, `cubic-bezier(.22,1,.36,1)`, una sola vez |
| Punto de «subasta en curso»    | opacidad 1 → .22 → 1, 1.9 s, infinito. **Es el único bucle del sitio**                  |
| Hover de fila del catálogo     | cambio de fondo, 120 ms, `linear`. Sin escala, sin desplazamiento                       |
| Hover de botón                 | cambio de fondo, 160 ms. Sin `transform`                                                |

`prefers-reduced-motion: reduce` → todo al estado final en 0.01ms, el punto deja de latir, el arco
aparece trazado. Ningún elemento pierde información.

**Base legible siempre.** Todo revelado empieza en `opacity: 1` y la animación solo esconde dentro
de `@supports (animation-timeline: view())`. Nada del hero nace invisible.

## El truco

**La cuenta regresiva del lote, trazada.** Un arco de 52px que se dibuja con `stroke-dashoffset`
junto a las horas que faltan, en rojo, al lado del punto que late. Aparece **una vez**, en la ficha
del vehículo de subasta, y en ningún otro lugar del sitio.

Es el único elemento que se mueve solo en toda la página, y por eso funciona: comunica urgencia
real —la subasta cierra de verdad a esa hora— sin que nadie tenga que escribir «¡apúrate!». Un
sitio donde todo se mueve no tiene truco; tiene ruido.

Su acompañante silencioso es la **retícula dibujada**, que no se mueve nunca y sostiene todo lo
demás.

## Las dos rutas de asesores

`/asesores` y `/a/[handle]`. Todo el dato que existe son las **doce columnas de `web.asesores`**
(`id`, `handle`, `nombre`, `avatar`, `cargo`, `bio`, `whatsapp`, `especialidades`, `desde`,
`facebook`, `tiktok`, `orden`). No hay ciudad, ni antigüedad calculada, ni conteo de ventas, ni
calificación. Cualquier cosa que estas dos rutas muestren y no salga de esa lista está inventada.

**La idea:** el asesor se presenta **con la misma hoja técnica que un vehículo**. Kicker en mono,
nombre en condensada, `dl` de `dt`/`dd` en monoespaciada que descarta las filas nulas exactamente
como `secciones/ficha-vehiculo/tabla-tecnica.tsx`, y el bloque de acción en rojo al final. Una sola
idea resuelve la jerarquía, la presentación de «especialidades» y «desde», y los cinco casos de
dato faltante, sin componentes nuevos. Y dice algo cierto: **acá la persona está tan documentada
como el auto**, que es la tesis del sitio aplicada a quien te va a atender.

### El avatar — la única curva del sitio

Tres diámetros y ninguno más: **160px** en la lámina del perfil, **88px** en la fila del listado
(una columna exacta de la retícula a 1320px), **56px** en la pantalla de confirmación, que ya
existe. Anillo de 1px en `--regla`, `object-cover` y `object-position: center top` — las fotos
vienen del CRM y un retrato de cuerpo entero tiene que conservar la cara al recortarse.

**Sin `avatar`:** las iniciales en `--font-mono`, `--color-tinta`, sobre `--color-papel-hondo`,
mismo diámetro y mismo anillo. Es una celda de dato, no un adorno. Nunca una silueta genérica,
nunca un relleno de color derivado del nombre.

Prohibido sobre el avatar: zoom en hover, escala de grises, duotono, anillo animado. Es un radio
prestado por necesidad, no una invitación a tratarlo como el resto de la web trata las fotos de
perfil.

### El nombre de una persona nunca lleva `.display`

La clase es versales y tracking negativo: deforma un nombre propio y lo grita. Los nombres van en
`--font-display` peso 600, **caja normal**, tracking 0. La `.display` queda para el h1 de
`/asesores` y para nada más de estas dos rutas.

### `/asesores` — el listado

**Cabecera:** la misma banda que `CabeceraCatalogo` (borde inferior, `.guias`, `py-12`). Kicker
`EQUIPO`, h1 `.display` **«Quién te atiende»**, bajada: «Todos trabajan con el mismo inventario.
Elegí a quien te atienda, o dejá que el turno lo decida.» Debajo, el botón de cola
(`fuente: 'listado'`): es el **único** llamado a la acción de la página.

**El listado son bandas, no tarjetas.** Una fila por asesor, ancho completo, separadas por una
regla de 1px arriba (`border-t pt-4`, el idioma que ya usan `como-funciona` y `tabla-tecnica`). Una
grilla de tarjetas de equipo es el lenguaje de una agencia, no de un manual; además deja una fila
huérfana con cinco asesores y no absorbe una lista de especialidades de largo variable. La banda
aguanta de uno a veinte sin cambiar de forma.

Reparto sobre las 12 columnas, cada zona arrancando en una guía dibujada:

| Columnas | Qué va                                                                                |
| -------- | ------------------------------------------------------------------------------------- |
| 1        | El avatar, 88px                                                                       |
| 2–6      | El nombre, y debajo `cargo` en `.etiqueta`                                            |
| 7–10     | `especialidades`, hasta tres, unidas con `·` en `.dato` sobre `--tenue`, sin contador |
| 11–12    | `Desde marzo de 2019` en `.dato`, alineado a la derecha                               |

Bajo 760px: avatar y nombre arriba en una línea, el resto apilado en mono. Las guías ya se apagan
solas a ese ancho.

**La fila entera es un `<Link>` a `/a/<handle>`.** Un solo destino por fila: sin interactivos
anidados, sin dos botones compitiendo, y el listado no suma un solo componente cliente. El hover es
el cambio de fondo a `--color-papel-hondo` en 120ms `linear` que la dirección ya declara para la
fila del catálogo — sin escala, sin desplazamiento. Sin marcas de esquina: la `⌐` queda reservada a
las láminas.

**No se muestra la bio en el listado** — es la recompensa por entrar al perfil. **Y no se numeran
las filas.** `orden` ordena en silencio: un `01` junto a una cara se lee como un ranking de
calidad, y el dato no dice eso.

`.guias` corren detrás de la cabecera y detrás del listado. Es la página donde la alineación de
cada fila a las columnas es el recurso entero.

### `/a/[handle]` — el perfil

Una **banda de tres zonas** sobre las 12 columnas y, debajo, el inventario a ancho completo.

**Zona 1, columnas 1–3 — la lámina.** Celda cuadrada con `<LaminaTecnica/>` (las dos marcas `⌐` en
vértices opuestos), el avatar de 160px centrado, y `@handle` en `.etiqueta` como pie de lámina. El
rectángulo es lo que hace que el círculo se lea como un espécimen montado en una placa y no como
una burbuja de red social: la contención es el diseño.

**Zona 2, columnas 4–8 — la identidad.** Kicker `ASESOR`, el nombre como h1, `cargo` en
`.etiqueta`, la bio en `--font-lectura` (la regla global de `p` ya le pone `max-width: 68ch`), y
debajo la hoja de datos: un `dl` con la forma exacta de `tabla-tecnica.tsx`
(`grid-cols-[auto_1fr]`, mono, `dt` en `--tenue`, regla de 1px arriba) con dos filas,
**Especialidades** y **Desde**, descartando la que venga nula.

`desde` se muestra **siempre como fecha absoluta** — «marzo de 2019», o solo el año si el dato no
trae mes — y nunca como antigüedad relativa. Por dos razones que apuntan igual: «seis años de
experiencia» es una afirmación y «marzo de 2019» es un hecho, y además calcular el «hace» exige
`new Date()` en el shell prerenderizado, que con `cacheComponents: true` rompe el build.

**Zona 3, columnas 9–12 — el contacto.** Es el punto de la página y por eso tiene columna propia,
arriba y a la derecha, visible sin scroll:

- El botón rojo, `h-12`, `bg-rojo` / `hover:bg-rojo-oscuro`, `.etiqueta` sobre `text-papel`. Mismo
  botón que en todo el sitio.
- **La etiqueta acá es «Contactar a \<Nombre\>»**, y es la única ruta donde se rompe la regla de
  etiqueta única de `docs/CONVERSION.md`. El visitante ya eligió persona, el RPC devuelve
  `es_directo` y no hay cola: decir «asesor disponible» insinuaría que le puede tocar otro, que es
  justo lo que no pasa. La regla existe para que el botón no se lea como presión, y nombrar a quien
  ya elegiste no presiona.
- Debajo, la línea que explica qué compró al entrar acá: **«Le escribís directo a \<Nombre\>, no a
  quien esté de turno.»**
- Debajo, las redes como texto en mono —«Facebook», «TikTok»— separadas por una regla. Nunca íconos
  de marca a color: meterían dos colores ajenos a la paleta y una librería de íconos que este sitio
  no tiene.

**El número de WhatsApp no se imprime como texto en ninguna parte.** Sacarlo del botón pierde el
código `#WEB-XXXX`, y con él el lead en el CRM. El botón es el único camino.

**Nada de cuenta regresiva acá.** El arco trazado sigue apareciendo una sola vez en todo el sitio,
en la ficha del vehículo de subasta. `pantalla-confirmacion.tsx` ya oculta el reloj de expiración
cuando `es_directo`, y esta ruta siempre lo es.

**El inventario.** Banda propia, ancho completo: kicker `INVENTARIO`, h2 «Todo el inventario», y la
línea que mata la lectura equivocada — «Es el catálogo completo de la casa, no una selección
personal. \<Nombre\> te acompaña con cualquiera de estos vehículos.» Debajo, `FiltrosCatalogo` y
`RejillaVehiculos` **idénticos a `/vehiculos`**, con los mismos parsers de `nuqs`, así que
`/a/<handle>?marca=Toyota` se comparte por WhatsApp igual que una búsqueda del catálogo. Sin
`.guias` en esta banda, para mantener paridad con `/vehiculos`.

### Los cinco casos que la dirección tiene que resolver

| Caso                                            | Cómo se ve                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Cero asesores publicados**                    | La cabecera se queda entera. En lugar del listado, una lámina con marcas de esquina —el idioma de `LaminaVacia` del hero—: «Estamos completando los perfiles del equipo. Mientras tanto, el botón te asigna al asesor con turno disponible.» más el botón de cola. Nunca un 404, nunca una página en blanco                                                                                |
| **Sin `bio`**                                   | No se renderiza el párrafo, y **no se inventa una frase de reemplazo**: atribuirle a una persona real una línea que no escribió es exactamente el adjetivo que prohíbe `design/marca.md`. La `description` del `<meta>` sí lleva respaldo institucional — eso no se muestra en pantalla como voz suya                                                                                      |
| **Sin `especialidades` o sin `desde`**          | La fila del `dl` no existe, igual que en `tabla-tecnica.tsx`. Si el `dl` se queda sin ninguna fila, no se renderiza y la zona 2 se ensancha a las columnas 4–12                                                                                                                                                                                                                            |
| **Sin `facebook` ni `tiktok`**                  | El bloque de redes no se renderiza. Sin hueco reservado, sin separador suelto                                                                                                                                                                                                                                                                                                              |
| **Catálogo filtrado a cero, dentro del perfil** | Tercera variante de `CatalogoVacio`, con el nombre del asesor. El enlace de escape es **«Ver todo el inventario» → `/a/<handle>`**, no `/vehiculos`: sacar al visitante del perfil que eligió es tirar la elección a la basura. Copy: «Probá con menos filtros, o escribile a \<Nombre\> y lo busca por vos.» Con el catálogo vacío de raíz, la sección igual se renderiza con su cabecera |

**El 404 de `/a/[handle]`** tiene la misma forma que el del vehículo, y **el copy es idéntico para
un handle inexistente y para uno despublicado**: cualquier diferencia filtra que la persona existe.
Kicker «Perfil no disponible», h1 «Este perfil no está disponible», bajada «Puede que la dirección
esté mal escrita. Mirá el equipo completo.», y un enlace «Ver el equipo» a `/asesores`.

No existe el estado «asesor sin botón de contacto»: un asesor sin `public_whatsapp` no se lista y
su perfil da 404 (`docs/DECISIONES.md`).

### Lo que estas dos rutas cuestan

`/asesores` no suma **ni un solo componente cliente nuevo** — la fila es un `<Link>`.
`/a/[handle]` es el bundle de `/vehiculos` más `BotonContactar`, los dos ya desplegados en el
sitio. Cero librerías nuevas, cero familias tipográficas nuevas, cero radios fuera del avatar. El
techo de 180 KB por ruta no corre riesgo.

Dos notas de andamiaje que estas rutas necesitan y ya existen: «Asesores» entra en el nav de
`Cabecera` y en el pie, y el evento `asesor_view` ya está en `EVENTOS_VALIDOS`. Y una que no
existe: el CRM debería subir retratos aproximadamente cuadrados — el `object-position: center top`
es la red de contención, no la solución.

## Las páginas legales

Prefijo `/legales/*`. **Una sola plantilla para las cinco**, construida en `secciones/legales/`:
`cabecera-legal.tsx`, `identidad-legal.tsx` y `enlaces-legales.tsx` son las piezas, y
`plantilla-legal.tsx` las compone. Hoy solo existe `/legales/cookies`; las otras cuatro reusan
exactamente esta plantilla cuando se escriban — ver `docs/LEGALES-BRIEF.md` sección 7.

**Cabecera:** la misma banda que `CabeceraAsesores` — borde inferior, `.guias`, kicker `.etiqueta`
«Legal», h1 `.display` con el título de la página, bajada de una línea en `--tenue`.

**El cuerpo apaga la retícula.** Es la única desviación consciente de la dirección en esta sección:
`.guias` existe para comparar datos en columna, y un texto legal es lectura corrida, no una tabla de
especificaciones. El cuerpo vive en la columna de lectura que ya da la regla global `p { max-width:
68ch }` — no hace falta una clase nueva ni un ancho especial.

**Identidad:** debajo de la cabecera, razón social y NIT en `.dato` sobre `--tenue` — «Razón social
· NIT 1234567890». Si cualquiera de los dos viene `NULL` (hoy siempre, ver `web.ajustes`), el bloque
se reemplaza por un aviso: borde de 1px en `--color-aviso`, texto `.etiqueta` en ese mismo color —
«Falta cargar razón social y NIT en la configuración.» **Nunca `null`, nunca un guion, nunca un dato
inventado** (`.claude/rules/legales.md`).

**Fecha:** «Actualizado el 10 de septiembre de 2026», en `.dato` sobre `--tenue`. Es una fecha fija
que quien redacta escribe a mano cada vez que el copy cambia — nunca `new Date()`, que con
`cacheComponents: true` rompe el shell prerenderizado.

**Enlaces cruzados:** al pie del artículo, una lista en `.etiqueta` a las demás páginas legales que
existen de verdad — nunca a las que todavía no se escribieron. El registro vive en
`shared/paginas-legales.ts`, una sola fuente de verdad que también lee el pie del sitio. Con una
sola página publicada, la lista sale vacía y el bloque no se renderiza: no hay nada que enlazar
todavía.

**El pie del sitio** enlaza la misma lista, en su propia `nav`, separada de «Vehículos»/«Asesores»:
son de otra naturaleza y mezclarlas las esconde (`docs/LEGALES-BRIEF.md` sección 8).

**Tabla de datos reales** (como la de cookies, hoy de una fila): `<table>` semántico, no un `dl` —
acá el dato es genuinamente tabular con encabezados de columna, a diferencia de la hoja técnica de
vehículo o asesor. Borde de 1px en `--regla`, encabezados en `.etiqueta`, celdas en `.dato`, dentro
de un contenedor `overflow-x-auto` para que una fila larga no rompa el ancho de la página en móvil.

**Marcado:** `Article` (`shared/articulo.ts` — genérico, no es una entidad de dominio, igual que
`shared/breadcrumb.ts`) y `BreadcrumbList`. Nunca `FAQPage`.

## `/como-funciona`

No es una página legal, pero no inventa un lenguaje visual tercero: toma prestada la cabecera que
ya usan `/asesores` y `/vehiculos`, y el cuerpo de lectura de las páginas legales.

**Cabecera:** la misma banda que `CabeceraAsesores`/`CabeceraCatalogo` — borde inferior, `.guias`,
kicker `.etiqueta` **«Proceso»**, h1 `.display` **«Cómo funciona»**, bajada de una línea en
`--tenue`.

**El cuerpo apaga la retícula**, mismo criterio que las legales: esto es lectura corrida sobre el
proceso, no una tabla de datos. Vive en la columna de `p { max-width: 68ch }`.

**Cada etapa es una sección propia**, en el orden de `shared/etapas-proceso.ts` — la fuente única.
Reusa el idioma numerado que ya tiene la banda de la home (`dato` mono en `--color-tinta` para el
número, `border-t pt-6` en `--regla`), pero acá el número y el título abren una sección que se
expande con dos o tres párrafos de prosa real, no una tarjeta de cuatro líneas. La página **no
reescribe** el texto corto de `ETAPAS_PROCESO`: lo muestra primero, tal cual, y expande debajo. Si
algo de la expansión contradice esa fuente, se corrige la fuente, nunca la página.

Sin botón de contacto propio: esta página no es una ficha ni una guía, es la explicación del
proceso, y el llamado a la acción único del sitio ya vive en la home, el catálogo y cada perfil de
asesor. Los enlaces de esta página son de texto, en línea, al catálogo, a `/asesores` y a
`/legales/privacidad` donde corresponde (la cookie técnica que sostiene la asignación pegada).

**Marcado:** `Article` y `BreadcrumbList`, mismo criterio que las legales. Nunca `FAQPage`.

## `/preguntas`

Mismo préstamo que `/como-funciona`: ninguna pieza visual nueva. Cabecera idéntica a
`CabeceraAsesores`/`CabeceraComoFunciona` — borde inferior, `.guias`, kicker `.etiqueta`
**«Preguntas»**, h1 `.display` **«Preguntas frecuentes»**, bajada de una línea en `--tenue`.

**El cuerpo apaga la retícula**, mismo criterio que las legales y `/como-funciona`: una pregunta y
su respuesta son lectura corrida, no una tabla que se compara en columna. Vive en la columna de
`p { max-width: 68ch }`.

**Lista plana, ordenada por `orden`.** Cada fila de `web.faqs` es una sección propia, mismo idioma
que `ContenidoComoFunciona`: `border-t pt-6` en `--regla` separa una pregunta de la siguiente, la
`pregunta` es el título de la sección en `--font-lectura` (una oración, no un titular — se queda
en la misma tipografía del cuerpo, un peldaño más chico que el `h2` de etapa de `/como-funciona`
porque acá no hay un número en mono que le dé jerarquía propia) y la `respuesta` debajo, en
`--font-lectura` sobre `--tenue`. **Sin acordeón.** No hay `<details>` ni componente cliente: toda
la respuesta ya está en el HTML servido, que es la forma que deja a Google mostrar el fragmento
igual sin marcado `FAQPage`, y a este sitio no sumarle ni un byte de JS por una interacción que no
hace falta.

`categoria` no se muestra: es la misma clase de dato que `orden` en `web.asesores` — organiza la
carga del contenido en el CRM, no es material para el visitante. Igual que ahí, vive en la fila que
lee el repositorio y no llega a la entidad de dominio.

**Tabla vacía — la ruta normal, no el caso raro.** Mismo idioma que `AsesoresVacio`: la cabecera se
queda entera, y en el cuerpo una lámina con marcas de esquina (`LaminaTecnica`) más un texto digno
— «Todavía no publicamos preguntas frecuentes. Mientras tanto, el botón te asigna al asesor con
turno disponible.» — y el botón de cola (`fuente: 'boton_general'`, la misma que usa la home: no
hay un origen de cola dedicado a esta página). Nunca una página en blanco, nunca un 404.

**Marcado:** `Article` y `BreadcrumbList`, mismo criterio que las legales y `/como-funciona`. Nunca
`FAQPage`: Google lo retiró en mayo de 2026 y la regla del proyecto lo prohíbe de todos modos.

## `/guias` y `/guias/[slug]`

Dos piezas visuales, cada una prestada de una ruta que ya existe — ninguna se inventa de cero.

### `/guias` — el listado

**El listado son bandas, no lectura corrida**: cada guía es un documento con metadatos que se
comparan entre sí (categoría, minutos, fecha), exactamente lo que ya resuelve `/asesores`. Por eso
el listado toma **el patrón de asesores**, no el de `/preguntas` — la retícula queda encendida, la
fila entera es un `<Link>`, sin componente cliente nuevo.

**Cabecera:** la misma banda que `CabeceraAsesores`/`CabeceraPreguntas` — borde inferior, `.guias`,
kicker `.etiqueta` **«Guías»**, h1 `.display` **«Guías para importar»**, bajada de una línea en
`--tenue`: «Proceso, costos y trámites explicados con el mismo detalle que un vehículo.» Sin botón
de cola en la cabecera — el único llamado a la acción de esta ruta vive al final de cada guía, no
en el listado (`docs/CONVERSION.md`).

**Reparto sobre las 12 columnas**, cada fila separada por `border-t` en `--regla`, hover a
`--color-papel-hondo` en 120 ms `linear` — mismo idioma que `BandaAsesor`:

| Columnas | Qué va                                                                                                                                            |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1–2      | `categoria` en `.etiqueta` (`Guía`, `Proceso`, `Costos`, `Legal`, `Noticia`)                                                                      |
| 3–9      | `titulo` en `--font-display` peso 600 caja normal (nunca `.display`, esa clase es del h1 de la página) y `resumen` debajo en `--tenue`, si existe |
| 10–12    | `minutos` — «6 min de lectura» — en `.dato`, alineado a la derecha, si existe                                                                     |

Sin `resumen` la fila se queda más baja, sin hueco reservado. Sin `minutos` la tercera columna no
se renderiza — igual que «Desde» en `BandaAsesor` cuando `desde` es nulo. Bajo 760px: categoría y
título apilados en una columna, `minutos` debajo en mono; la retícula ya se apaga sola a ese ancho.

**Sin portada en el listado.** Un thumbnail por fila convierte la banda en una tarjeta y duplica el
peso de imagen de una página que ya compite por el mismo presupuesto que el catálogo. La portada
aparece una sola vez, en el propio detalle.

**Tabla vacía — la ruta normal, no el caso raro.** Mismo idioma que `PreguntasVacio`: la cabecera se
queda entera, lámina con marcas de esquina (`LaminaTecnica`) y «Todavía no publicamos guías.
Mientras tanto, el botón te asigna al asesor con turno disponible.», con el botón de cola (`fuente:
'boton_general'`, sin origen de cola propio para esta página — mismo criterio que `/preguntas`).

**Marcado:** `Article` (el listado también es contenido editorial, mismo criterio que las legales) y
`BreadcrumbList`.

### `/guias/[slug]` — el detalle

**El detalle es lectura larga.** No inventa una tercera columna de lectura: reusa exactamente la que
ya resolvieron las páginas legales — cuerpo dentro de `p { max-width: 68ch }`, retícula apagada.

**Cabecera propia** (`CabeceraGuia`, no la de las legales: esta lleva metadatos que ninguna legal
tiene), misma banda de fondo — borde inferior, `.guias`:

- Kicker `.etiqueta`: la propia `categoria` de la guía (`etiquetaCategoria`), no la palabra fija
  «Guía» — es un dato real de `web.guias`, no una etiqueta decorativa.
- h1 `.display`: `titulo`.
- Bajada: `resumen`, si existe — se omite en silencio si no, igual que la bio de un asesor sin
  inventar una frase de reemplazo.
- **Firma**, una línea nueva debajo de la bajada: avatar de 32px (`AvatarPersona`, el mismo
  componente que `/a/[handle]`, con iniciales de respaldo si no hay `autor_avatar`) + `autor` +
  `publicado_en` formateada con `formatearFechaLegal` (es una fecha real de la base, a diferencia
  de la fecha escrita a mano de las legales) + `minutos` si existe, todo en `.dato` sobre `--tenue`,
  separado por `·`. Sin `autor`: la firma muestra solo fecha y minutos, sin inventar un nombre.

**Portada**, si `portada` existe: una sola imagen, `next/image`, proporción 16:9, `object-cover`,
**radio 0** (no es el avatar, no aplica la excepción), ancho de la columna de lectura — no rompe a
ancho completo, porque acá no hay retícula que la justifique como plano. Sin `portada`, no se
reserva hueco.

**El cuerpo** es `web.guias.cuerpo` (Markdown) renderizado a HTML en el servidor
(`shared/markdown.ts`) e insertado con `dangerouslySetInnerHTML` en un contenedor `.cuerpo-guia`
(`design/tokens.css`): párrafos en `--font-lectura` (heredado de `body`, sin clase nueva),
encabezados internos en `--font-display` peso 600 sin versales (un h2 de guía no es el h1 de la
página), listas con viñeta o número, cita en borde izquierdo `--regla`, código en `--font-mono`
sobre `--color-papel-hondo`. Nada de esto es nuevo: son los mismos tokens de siempre, aplicados a
etiquetas que hoy no existían en el sitio porque el contenido siempre había sido JSX a mano.

**El único llamado a la acción de la ruta**, al final del cuerpo, después de una regla `border-t`:
el botón rojo de siempre, sin etiqueta especial («Contactar asesor disponible» — a diferencia de
`/a/[handle]`, acá no se eligió persona), `fuente: 'guia'`. Es el cierre del embudo que describe
`docs/CONVERSION.md`: «aparece… al final de cada guía».

**El 404** tiene la misma forma que el de asesor y vehículo, y el mismo copy para una guía
inexistente y una despublicada (la vista ya las trata igual: `WHERE is_published` las excluye a las
dos por igual, no hace falta un chequeo aparte). Kicker «Guía no disponible», h1 «Esta guía no está
disponible», bajada «Puede que la dirección esté mal escrita o que ya no esté publicada. Mirá el
resto de las guías.», enlace «Ver todas las guías» a `/guias`.

**Marcado:** `Article` (`shared/articulo.ts`, con `fechaActualizacion: guia.publicadoEn` — a
diferencia de las legales, acá la fecha es un dato real, no una constante escrita a mano) y
`BreadcrumbList` (Inicio → Guías → `titulo`).

### Lo que estas dos rutas cuestan

Una dependencia nueva, discutida y decidida con el dueño: `micromark` para pasar `cuerpo` de
Markdown a HTML en el servidor, con sus opciones por defecto (`allowDangerousHtml` sin pasar, que
es `false`) — cualquier HTML crudo que alguien escriba en el CRM sale escapado como texto, nunca
ejecutable. Corre entero en un Server Component: cero bytes de JS en el navegador. `AvatarPersona`
(antes `AvatarAsesor`) gana su tercer consumidor y el nombre que le correspondía desde el segundo.
Cero radios nuevos fuera del avatar, cero familias tipográficas nuevas.

## Rupturas declaradas

**Se respeta:** el logotipo y su aire mínimo; el tono exacto del azul y del rojo; la voz de la
marca; el contraste de texto (4.5:1 en cuerpo, 3:1 en titulares); el foco de teclado visible con
anillo doble; `prefers-reduced-motion`.

**Se rompe, a propósito:**

1. **La escala tipográfica.** El display llega a 6.6rem, muy por encima de cualquier tamaño del
   CRM. En una vitrina el titular es una imagen, no un encabezado.
2. **La retícula deja de ser invisible.** Dibujarla es lo contrario de lo que hace un panel de
   administración, y es exactamente el punto.
3. **Radio 0 y cero sombras**, contra el lenguaje de tarjetas redondeadas del sistema interno.
4. **Ningún componente del CRM.** Comparten tokens de color, nada más.
5. **Monoespaciada para todos los datos**, que en el CRM sería ilegible por densidad y aquí es la
   voz del sitio.

## Presupuesto

- **JS de la ruta:** ≤ 120 KB objetivo, 180 KB techo. La dirección se construye entera con CSS: no
  hay WebGL, no hay GSAP, no hay librería de scroll.
- **Fuentes:** 2 familias, 4 archivos variables, ≤ 100 KB. La tercera voz es la pila del sistema.
- **Hero:** la foto del vehículo destacado, WebP, ≤ 200 KB, con `priority` y
  `fetchpriority="high"`. El elemento LCP es esa imagen y nunca nace con `opacity: 0`.
- **La lámina técnica es SVG inline**, no imagen: pesa menos de 3 KB y escala sin pérdida.
