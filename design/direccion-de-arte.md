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
