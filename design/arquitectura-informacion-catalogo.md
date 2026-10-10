# Arquitectura de información — `/vehiculos` y `/comparar`

**Fecha:** 2026-10-09 · **Estado:** decidido, sin implementar (lo implementa el prompt 6) ·
**Lee antes:** `design/ficha-hoja-de-remate.md` (las subastas mandan), `design/direccion-de-arte.md`
(`/vehiculos`, «La tarjeta de lote», `/comparar`), `design/marca.md` (voz), `docs/CONVERSION.md`.

Este documento decide **qué se muestra, en qué orden y a qué ancho** en las tres vistas del
catálogo y en el comparador. No decide colores ni tipografía nuevos: usa los tokens que ya existen.
Donde contradice a `design/direccion-de-arte.md`, gana este documento, y el prompt 6 corrige ese
archivo en el mismo commit que implementa cada cambio (regla de la skill `seccion`: primero se
escribe cómo se ve, después se construye).

Las decisiones que dependen del dueño están marcadas **[DUEÑO]**, cada una con su recomendación
por defecto. La lista completa está al final, antes del plan.

---

## 0. Lo que se encontró

### 0.1 Cómo decide hoy el servidor «móvil o escritorio»

- `src/shared/dispositivo.ts` → `esDispositivoMovil()` lee `headers().get('user-agent')` y aplica
  `/Android|iPhone|iPod|Mobile|Windows Phone/i`. Heurística de servidor: no conoce el ancho real.
  Un iPad (UA de Mac) y una ventana angosta de escritorio caen como «escritorio».
- Se usa en dos lugares de `/vehiculos` (y los mismos dos de `/a/[handle]`):
  1. `app/_composicion/vista-catalogo.ts` → `vistaEfectiva()`: sin `?vista=`, `rejilla` en móvil y
     `tabla` en escritorio. Lo llaman `ControlesCatalogo` y `ResultadosCatalogo`.
  2. `FiltrosCatalogoConOpciones`: drawer en móvil o panel lateral de 270 px en escritorio
     (pedido explícito del dueño: nunca los dos a la vez).
- **Efecto en la caché.** El build marca `/vehiculos` como prerender parcial (◐): cabecera,
  `CabeceraCatalogo` y la franja «Puesto en Bolivia» van en el shell estático; filtros, controles
  y resultados son huecos dinámicos porque ya esperan `searchParams`. En producción el shell sale
  de la CDN (`x-vercel-cache: HIT`, `age` de horas, `vary` sin `user-agent`): la heurística vive
  dentro de los huecos y no envenena la caché.
- **Conclusión: sacar el user-agent de `vistaEfectiva` no simplifica la caché de forma medible.**
  Los huecos siguen siendo dinámicos por `searchParams`, y `headers()` sigue haciendo falta para
  el panel de filtros. Lo que sí gana:
  - **Misma URL, mismo HTML de resultados** para cualquier navegador. Hoy Googlebot móvil y un
    navegador de escritorio reciben marcado distinto para `/vehiculos`, y los e2e de escritorio y
    de móvil verifican cosas distintas para la misma URL.
  - **El esqueleto de carga coincide con lo que llega.** El `fallback` de `ResultadosCatalogo` ya
    es `RejillaVehiculosCargando` en todos los anchos; en escritorio hoy llega una tabla en su
    lugar y la forma cambia de golpe. Con rejilla por defecto, esqueleto y resultado son la misma
    forma.
  - Una lectura de `headers()` menos en dos componentes, y `vista-catalogo.ts` desaparece.
  - Si algún día los resultados pasan a cachearse por URL (`'use cache'` con los filtros como
    clave), la vista ya no es una dimensión oculta de esa clave.

### 0.2 Qué datos existen de verdad

`web.vehiculos` publica (tipos en `src/shared/tipos/web.ts`) y el dominio mapea
(`src/entities/vehiculo/tipos.ts`):

| Grupo      | Campos del dominio                                                                                      | Quién los tiene          |
| ---------- | ------------------------------------------------------------------------------------------------------- | ------------------------ |
| Identidad  | `titulo`, `marca`, `modelo`, `anio`, `color`, `slug`, `origen`, `imagen`, `imagenes[]`                  | todos                    |
| Técnica    | `km`, `transmision`, `combustible`, `carroceria`, `traccion`, `motor`, `cilindros`, `tipo`, `condicion` | todos, con huecos        |
| Precio     | `precioUsd` (piso), `precioHastaUsd` (techo, NULL hoy), `precioBob`/`precioBobHasta`, `precioNota`      | todos, muchos sin precio |
| Referencia | `valorMercadoUsaUsd`                                                                                    | solo `usa`               |
| Subasta    | `finSubastaUtc`, `fechaSubasta`, `estadoSubasta`, `banderasSubasta`, `ubicacion` (patio en EE. UU.)     | solo `usa`               |
| Condición  | `danoPrincipal`, `danoSecundario`, `codigoTitulo`, `enciendeYAnda`, `tieneLlave`, `notaSubasta`         | solo `usa`               |
| Oficina    | `ubicacion` (ciudad), `negociable`, `aceptaPermuta`                                                     | solo `oficina`           |
| China      | `categoria`; `condicion = 'new'` → chip «0 km»                                                          | solo `china`             |

La vista también trae `lote` y `vin_parcial`; el dominio **no** los mapea y este documento no los
usa (`CLAUDE.md`: nunca VIN; el lote se retiró de la vitrina el 2026-09-14). `compra_inmediata_usd`
llega siempre NULL. **Nada de lo que sigue usa un campo fuera de esta tabla.**

`transmision` llega cruda del CRM y en inglés («automatic»): hoy la vista Lista la pinta tal cual.

### 0.3 Capturas y mediciones

Herramienta: Playwright (Chromium) con un script de medición propio, a 375 (UA de iPhone), 768,
1280 y 1920 px (UA de escritorio, que es lo que manda un iPad y lo que dispara el panel lateral).
Medido: desborde de página, ancho de cada contenedor con scroll contra su tabla, texto recortado,
objetivos táctiles de menos de 44 px, posición del `thead` tras bajar 600 px, y carga de cada
imagen (`naturalWidth`).

- **Producción** (`https://cli-ip-web.vercel.app`, solo lectura): **3 lotes** — 1 oficina
  (Nissan Frontier PRO4X), 2 China (BYD Yuan Up, BYD Tang L DMi), **ninguno de subasta**.
- **Local** (`next build && next start` contra la base local): **0 lotes**. La base local no
  tiene vehículos publicados; poblarla exige `pnpm db:reset:demo`, que **resetea** la base local
  compartida con el CRM. No lo corrí: el pedido era investigar sin cambiar nada. Las filas de
  subasta (las que más campos tienen) se diseñaron a partir del código, de los anchos ya medidos en
  `docs/ESTADO.md` (badge «✓ Enciende y anda» = 168 px, «Minor Dent/Scratches» parte palabras a
  72 px) y de los tipos — **no** de una captura.

Hallazgos, con lo medido:

| #   | Dónde                    | Problema                                                                                                                                                                                                                                                     |
| --- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Default                  | Sin `?vista=`: 375 → Rejilla; 768, 1280 y 1920 → Tabla. Confirma `vistaEfectiva()`.                                                                                                                                                                          |
| 2   | Tabla · 375              | Tabla de 860 px en un contenedor de 338. Se ven Foto, Vehículo y Condición; **«Puesto en Bolivia» queda fuera de pantalla** a la derecha. Sin pista de que hay más.                                                                                          |
| 3   | Tabla · 768              | Con el panel lateral, los resultados quedan en 403 px para una tabla de 860: el precio otra vez fuera de vista. Una tableta es «escritorio» para el servidor.                                                                                                |
| 4   | Tabla · 1280             | Cabe (874/874), pero **el rango se parte en dos renglones** («$us 16.700 –» / «20.700»), igual «Consultar precio»; la columna de 168 px no alcanza para la cifra a `--paso-1`. «NISSAN FRONTIER…» queda recortado por `line-clamp-2` en la columna Vehículo. |
| 5   | Tabla · todas            | **«Valor en origen» vacía en 3 de 3 filas** y **«Condición» en «—» en 3 de 3**: con el inventario de hoy (sin subastas), dos de las siete columnas de datos no dicen nada.                                                                                   |
| 6   | Tabla · todas            | **El `thead` pegajoso no se pega**: tras bajar 600 px su borde superior pasa de 487 a −113 (1280). Causa: el `overflow-x-auto` del contenedor lo vuelve contenedor de scroll, y `sticky` se ancla a él, no a la ventana.                                     |
| 7   | Lista · 375              | El bloque de precio fijo de 128 px aplasta la identidad: «BYD / YUAN UP» en dos renglones, «NISSAN FRONT… PRO4X», el origen partido en «CATÁLOGO / CHINA», y el rango en dos renglones.                                                                      |
| 8   | Lista · 1280             | Rango en dos renglones (176 px); **«automatic» sin traducir**; la oficina no muestra su ciudad (la tarjeta de Rejilla sí: «SANTA CRUZ»); **sin casilla de comparar** — quien lee en Lista tiene que cambiar de vista para comparar.                          |
| 9   | Rejilla · todas          | «STOCK» va como texto `--tenue` **directo sobre la foto, sin placa**: contraste sin medir, ilegible sobre la camioneta roja del Frontier a 1920. El chip de estado («0 km», «Disponible») ya dice lo mismo arriba.                                           |
| 10  | Selector de vista        | 210–227 × 36–38 px (menos de 44 de alto). Es `<a role="button" aria-pressed>`: se anuncia como botón conmutador pero es un enlace, y **no responde a la barra espaciadora** como promete el rol.                                                             |
| 11  | Objetivos táctiles       | Entre 17 (375, Rejilla) y 35 (768/1920, Tabla) controles de menos de 44 px dentro de `main`: casilla de comparar (24×24), `summary` de orden, chips, paginación.                                                                                             |
| 12  | Esqueleto                | El esqueleto de carga es una rejilla; en escritorio llega una tabla (ver 0.1).                                                                                                                                                                               |
| 13  | Panel de filtros         | La cabecera «FILTROS · LIMPIAR · CONTRAER» se ve con muy poco contraste en las cuatro capturas. **Fuera de alcance**, anotado para revisar con `contraste-tokens.test.ts`.                                                                                   |
| 14  | `/comparar` · ancho      | **La tabla no llena el ancho**: 592 px (2 lotes) y 816 px (3) en un contenedor de 1176 (1280) y 1336 (1920). El borde redondeado sí es de ancho completo: queda una caja vacía a la derecha. Causa en 0.4.                                                   |
| 15  | `/comparar` · 375        | Fotos de 64–88 px de ancho por 128 de alto: rebanadas verticales de la foto. Con 3 lotes, 426 px en 340 y scroll horizontal sin ninguna pista.                                                                                                               |
| 16  | `/comparar` · contenido  | El precio aparece dos veces (cabecera y última fila). «Fotos publicadas» y «Cierre del lote» («Stock» / «Stock») ocupan filas sin ayudar a decidir. Las filas sin datos de subasta se ocultan bien (6 filas con 3 lotes sin subasta).                        |
| 17  | `/comparar` · acciones   | No se puede quitar un lote ni agregar otro desde la página. Un solo botón de contacto al pie, sin vehículo (`fuente: 'listado'`, sin `vehiculoId`): el asesor recibe el contacto sin saber qué estaba comparando.                                            |
| 18  | Fotos (todo el catálogo) | Supabase Storage sirve las fotos con `cache-control: no-cache` (`cf-cache-status: MISS` en cada pedido): cada visita revalida cada foto. No rompe nada, pero encarece el LCP de la Rejilla y de la ficha. Se configura en el bucket del CRM, no acá.         |

### 0.4 `/comparar`: la tabla que no llena el ancho y la foto en blanco

**Tabla sin ancho — causa confirmada.** `secciones/comparar/tabla-comparacion.tsx` declara la
`<table>` con `table-layout: fixed` **pero sin `width`**, y un `<colgroup>` de `w-36` (144 px) más
`w-56` (224 px) por lote. El ancho resultante es la suma: 144 + 224 × N = 592 / 816 px. El
contenedor (`overflow-x-auto border rounded`) sí ocupa todo el ancho, de ahí la caja vacía. Además,
con `width: auto` el navegador **no aplica** el algoritmo fijo (solo rige con un ancho que no sea
`auto`): por eso a 375 y 768 las columnas no respetan los 224 px (miden 114/120/104 y 194/187/189)
y el contenido decide, que es justo lo que `table-layout: fixed` quería evitar.

**Foto en blanco del Frontier — no reproducida; causa no confirmada.** Lo que sí se verificó:

- Las tres fotos responden 200, `image/webp`, 74–127 KB, públicas, sin restricción de origen.
- En Chromium cargan siempre (`naturalWidth` > 0) a 375, 768 y 1280, con el Frontier primero y
  último, sin hacer scroll, con 3 s de espera.
- El código desplegado hoy ya usa `<img>` nativo (`254dab1`, 2026-09-17), no `next/image`.
- **No pude** probar WebKit (el motor de Safari de iPhone: falta una dependencia del sistema que
  pide `sudo`) **ni** listar los despliegues de Vercel (el conector responde 403 para el alcance
  `andres-alpiri-s-projects`), así que no sé qué versión estaba en producción cuando se vio.

Causas posibles, de más a menos probable con lo que hay:

1. **Carga diferida en Safari de iPhone.** La foto lleva `loading="lazy"` y `decoding="async"`, sin
   `width`/`height`, dentro de una celda de cabecera dentro de un contenedor con scroll horizontal.
   WebKit tiene un historial de imágenes diferidas dentro de contenedores con overflow que no se
   piden hasta que se desplazan. El hueco se ve como la caja `bg-noche-honda` vacía. Encaja con
   «foto en blanco» y con que Chromium no lo reproduzca.
2. **Una versión anterior a `254dab1`** (con `next/image` y el optimizador de Vercel): si el
   optimizador falló o se quedó sin cuota, la caja queda vacía. Se descarta o confirma con la
   fecha en que se vio y la lista de despliegues.
3. **Foto reemplazada en el CRM** mientras `porSlug` (`cacheLife('hours')`) seguía apuntando a la
   URL vieja: 404 y caja vacía hasta que vence la caché o llega un `revalidateTag('catalogo')`.

Lo que hace falta para cerrarlo: navegador y dispositivo, la hora aproximada, y una captura.
**El diseño de la sección E elimina las tres causas a la vez** (foto sin carga diferida, con
dimensiones, con respaldo «Sin foto», y una prueba e2e que falla si una foto de cabecera no carga),
así que no bloquea la implementación.

---

## A. Vista por defecto y URL

| Decisión                                                                                                                                                                                                                                                                                                                                            | Razón                                                                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Rejilla es la vista por defecto en todas las pantallas**, en `/vehiculos` y en `/a/[handle]` (comparten parser y composición).                                                                                                                                                                                                                    | Lo pide el dueño, y la foto es lo que decide el clic en un catálogo de 3 a 150 lotes; además el esqueleto ya es una rejilla.                |
| «Sin `?vista=`» significa **Rejilla**, para cualquier navegador. El servidor no mira el user-agent para elegir vista.                                                                                                                                                                                                                               | Misma URL, mismo HTML de resultados (0.1).                                                                                                  |
| `vista: parseAsStringLiteral(VISTAS_CATALOGO).withDefault('rejilla')` en `features/catalogo/esquemas/filtros.ts`. Se borra `app/_composicion/vista-catalogo.ts`.                                                                                                                                                                                    | Un default en el parser lo conocen el servidor, el cliente y el serializador a la vez, sin una función aparte.                              |
| **`?vista=rejilla` se limpia de toda URL que genere el sitio.** `createSerializer` de nuqs 2.10.1 ya trae `clearOnDefault = true` (verificado en `node_modules/nuqs/dist/server.js:579-601`): con el default en el parser, los enlaces del selector, la paginación, los chips y el orden dejan de escribir `vista=rejilla` sin tocar ninguno.       | Una sola URL por estado, sin código nuevo.                                                                                                  |
| Una URL que **llega** con `?vista=rejilla` (enlace viejo, compartido) se acepta y se pinta igual; **no** se redirige.                                                                                                                                                                                                                               | Una redirección cuesta un viaje más en móvil para no cambiar nada visible; la canónica resuelve el duplicado.                               |
| `?vista=lista` y `?vista=tabla` se conservan en todos los enlaces internos (paginación, orden, chips, filtros, comparar), como hoy.                                                                                                                                                                                                                 | La elección de la persona dura toda la visita sin guardar nada.                                                                             |
| **Canónica:** `/vehiculos` declara `alternates.canonical` sin los parámetros de presentación (`vista`, `comparar`, `pagina`, `orden`). **[DUEÑO]** si los filtros (`origen`, `marca`) también se canonicalizan a `/vehiculos`. Recomendación por defecto: **sí, todo a `/vehiculos`** mientras no existan páginas de aterrizaje por origen o marca. | Hoy `/vehiculos` no tiene canónica ni metadata propia: cada combinación de parámetros es una URL indexable distinta con el mismo contenido. |
| **No se recuerda la vista entre visitas** (ni cookie ni `localStorage`). **[DUEÑO]**, recomendación: no recordar.                                                                                                                                                                                                                                   | Ver costos abajo.                                                                                                                           |

**Lo que costaría recordarla:**

- **Cookie leída en el servidor:** vuelve a meter una entrada oculta (como el user-agent) en el
  HTML de resultados — misma URL, HTML distinto según la persona —, obliga a escribir la cookie
  desde una Server Action o desde el `proxy.ts` (que hoy está acotado a `/mi-vehiculo` a propósito
  y no debe crecer), y pide revisar `docs/LEGALES-BRIEF.md` y la página de cookies por una cookie
  de preferencia nueva.
- **`localStorage`:** el servidor no la ve. La página llegaría en Rejilla y un componente cliente
  la cambiaría tras hidratar: salto de forma visible (CLS), JS nuevo en la ruta y una navegación
  de más. Peor que no recordar.
- **No recordar:** cero costo. El tráfico llega desde Facebook, TikTok y enlaces de WhatsApp a
  fichas: la segunda visita al catálogo ya es la excepción.

## B. Para qué sirve cada vista

| Vista       | Para qué (una frase)                                                                         | Qué **no** debe hacer                                                                                                                                                                                               |
| ----------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Rejilla** | Explorar: reconocer el vehículo por la foto y decidir a cuál entrar.                         | Cargar datos técnicos que piden columna (daño secundario, banderas, km en grande); poner texto sobre la foto sin placa.                                                                                             |
| **Lista**   | Leer cada lote con su condición completa antes de abrir la ficha, sobre todo en el teléfono. | Imitar una tabla sin encabezados (columnas de ancho fijo que no se pueden leer como columna); mostrar **menos** que la Rejilla — hoy muestra menos (sin ciudad, sin condición), y eso la deja sin razón de existir. |
| **Tabla**   | Escanear y comparar números (precio, cierre, condición) en columna, en pantallas anchas.     | Esconder «Puesto en Bolivia» detrás de un scroll horizontal, a cualquier ancho; repetir en cada celda la etiqueta que ya dice el encabezado.                                                                        |

Ajuste respecto del brief: **Lista no es solo «más detalle en móvil»**: es la vista que muestra
más datos por lote en cualquier ancho. Y **la Tabla no es solo de escritorio**: en el teléfono se
ofrece igual (ver C.3), porque `design/direccion-de-arte.md` registra una decisión previa del
dueño — «la tabla sigue existiendo en el teléfono para quien la pida» — y porque el rediseño de
columnas la vuelve legible ahí.

## C. Por vista y por ancho

### C.0 Anchos: se mide el contenedor de resultados, no la ventana

Con el panel lateral de 270 px (que aparece según el user-agent, no según el ancho), la columna de
resultados mide 338 px a 375, **403 a 768**, 874 a 1280 y 1034 a 1920 (medido). Una media query
sobre la ventana no sabe si el panel está. Por eso **las tres vistas responden a container
queries** sobre la columna de resultados (`@container` de Tailwind v4, nativo, sin plugin), con
cuatro tramos:

| Tramo          | Ancho del contenedor | Dónde cae hoy                                               |
| -------------- | -------------------- | ----------------------------------------------------------- |
| **Estrecho**   | < 640 px             | Teléfono (338); tableta con panel lateral (403)             |
| **Medio**      | 640–859 px           | Tableta sin panel; ventana de escritorio angosta            |
| **Amplio**     | 860–1023 px          | Escritorio 1280 con panel (874)                             |
| **Muy amplio** | ≥ 1024 px            | 1440 o más con panel (1034 a 1920; el ancho máximo es 1440) |

En el resto del documento, «móvil / tableta / escritorio / ancho» del brief se leen como estos
cuatro tramos.

### C.1 Reglas que valen para las tres vistas

- **Precio:** siempre de `shared/precio.ts`, rango, precio único (cuando el CRM lo publica) o «Consultar precio»; nunca `$0`, nunca
  `—`. «Puesto en Bolivia» es la cifra más oscura y más grande de cada lote en todas las vistas.
  `valorMercadoUsaUsd` solo con su etiqueta («Valor de mercado en EE. UU.»), chico, en `--tenue`.
  `precioNota` debajo del ancla cuando existe.
- **Rojo:** solo para una subasta abierta (el badge de cierre de `calcularBadgeCierre` con
  `urgente`, el punto que late de «cierra hoy») y para el botón de contacto. «Disponible», «0 km»,
  «Stock», el selector de vista activo y los encabezados de grupo **no** van en rojo.
- **Voz:** sin signos de exclamación; «Consultar precio», «Contactar asesor disponible».
- **Estado de cada lote, una sola fuente de verdad.** Una función pura nueva,
  `entities/vehiculo/estado-remate.ts → estadoRemate(vehiculo, ahoraMs)`, devuelve uno de:
  `abierta` (usa con cierre futuro), `sin-fecha` (usa sin `finSubastaUtc`), `cerrada` (usa con
  cierre pasado), `stock-oficina`, `stock-china`. Todas las vistas y el comparador leen este valor
  en vez de recalcular por origen en cada componente.
- **Texto sobre foto, siempre sobre placa** (`bg-papel/90`, como el chip de origen), salvo el
  badge rojo de subasta abierta (fondo rojo, texto papel).
- **Transmisión en español:** una función pura `shared/etiquetas-tecnicas.ts →
etiquetaTransmision()` traduce los valores conocidos («automatic» → «Automática», «manual» →
  «Manual», «cvt» → «CVT») y devuelve el original si no lo conoce. Se usa en Lista, Tabla,
  comparador y ficha.
- **Oficina siempre dice dónde está:** el chip de estado pasa de «Disponible» a
  «Disponible · Santa Cruz» cuando hay `ubicacion`. Es la respuesta a la objeción de fraude de
  `docs/CONVERSION.md` («vehículos en oficina que se pueden ir a ver hoy»).
- **Comparar está en las tres vistas** de `/vehiculos` (hoy falta en Lista). **[DUEÑO]**, porque
  cambia una decisión escrita en `direccion-de-arte.md` («Lista es para leer, no para comparar»).
  Recomendación: sí — es un enlace de servidor, cero JS, y quien lee en Lista en el teléfono hoy
  tiene que cambiar de vista para marcar un lote.

### C.2 Subasta abierta y stock: orden y agrupación

**Las subastas mandan**, como en la home (`design/ficha-hoja-de-remate.md`). El orden por defecto
del catálogo ya es `cierre` (`fin_subasta_utc` ascendente, nulos al final), así que las subastas
con fecha ya salen primero. Se agrega:

- **Con `orden = cierre` (el default), cada página se agrupa** con una función pura
  `entities/vehiculo/agrupar-por-remate.ts → agruparPorRemate(vehiculos, ahoraMs)`, en este orden:
  1. **«Subastas abiertas»** — `abierta`, por cierre; al final del grupo, las `sin-fecha`.
  2. **«Inventario sin remate»** — `stock-oficina` y `stock-china`, en el orden que trae la página.
  3. **«Subastas cerradas»** — `cerrada`, solo si la vista las publica (ver **[DUEÑO]** abajo).
     Un grupo vacío no se muestra. Con un solo grupo en la página, no se muestra ningún encabezado
     (hoy, en producción: solo «Inventario sin remate», sin título).
- **Con cualquier otro orden** (precio, año, km, recientes) **no se agrupa**: el orden lo eligió
  la persona y un grupo lo rompería. Cada lote sigue diciendo su estado en su propia fila o tarjeta.
- **Encabezado de grupo:** etiqueta mono en versales con el conteo de la página
  («Subastas abiertas · 5»). El de subastas lleva el cuadrado rojo de 7 px que ya usan las promesas
  del hero (bloque, nunca glifo); el de inventario va en `--tenue`, sin marcador. En la Tabla es una
  fila `<th scope="rowgroup">` al inicio de su propio `<tbody>`; en Rejilla y Lista, un `<h2>`
  visualmente chico dentro de una `<section aria-labelledby>`.
- **La paginación no cambia** (12 por página, orden del servidor). Si una página empieza a mitad de
  un grupo, su encabezado se repite: es correcto, cada página es una lectura completa.
- **Por qué no dos listados separados con su propia paginación:** romperían el conteo, los filtros
  y el orden por precio, y duplicarían la consulta. La agrupación por página da la jerarquía de la
  home sin tocar el repositorio.

**[DUEÑO / CRM] Subastas vencidas.** No pude determinar si `web.vehiculos` deja de publicar un lote
`usa` cuando pasa su `fin_subasta_utc`. Si **no** lo hace, con el orden ascendente actual un lote
vencido sale **primero** del catálogo. Recomendación por defecto: el sitio nunca lo pone primero —
`agruparPorRemate` lo manda al grupo «Subastas cerradas», al final, con el texto «Cerrada» en
`--tenue` y sin cuenta regresiva — y se le pide al CRM que la vista los excluya.

### C.3 Tabla

**Orden nuevo de columnas, el mismo en todos los anchos:** el precio pasa al segundo lugar, pegado
al vehículo. Así, cuando la tabla se desplaza (estrecho y medio), la primera columna fija más el
precio entran en la pantalla y lo que queda detrás del scroll es el detalle, nunca el precio.

| #   | Columna                                       | Contenido                                                                                                                                                                                                                                     | Estrecho                                    | Medio                   | Amplio                    | Muy amplio                                               |
| --- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | ----------------------- | ------------------------- | -------------------------------------------------------- |
| 1   | **Vehículo** (fija a la izquierda)            | Casilla de comparar (44×44 de toque, 20 px visible), miniatura, título (`line-clamp-2`), línea mono: origen · año · km                                                                                                                        | 164 px, **sin miniatura**                   | 240 px, miniatura 40×30 | elástica, miniatura 48×36 | elástica, miniatura 64×48 + transmisión en la línea mono |
| 2   | **Puesto en Bolivia** (ordenable ↑↓, derecha) | Rango o «Consultar precio» en Archivo 700 a `--paso-0`, `tabular-nums`; debajo, `valorMercadoUsaUsd` etiquetado y `precioNota`, chicos, `--tenue`                                                                                             | 120 px, el rango puede partir tras el guion | 184 px, `nowrap`        | 200 px, `nowrap`          | 216 px, `nowrap`, cifra a `--paso-1`                     |
| 3   | **Estado** (ordenable ↑, «Cierra»)            | `abierta`: tiempo restante; rojo con punto que late si cierra hoy, `--color-carbon` si no. `sin-fecha`: «Sin fecha». `stock-*`: chip «Disponible · ciudad» / «0 km». `cerrada`: «Cerrada»                                                     | 112 px                                      | 112 px                  | 120 px                    | 140 px                                                   |
| 4   | **Condición**                                 | `usa`: daño principal (una línea, `…` + `title`), badge de código de título, badges «✓ Enciende y anda» / «✕ Sin llave». `china`: «Unidad 0 km a pedido» (`promesaOrigen`). `oficina`: `negociable`/`aceptaPermuta` cuando vienen, si no nada | 200 px, badges apilados                     | 200 px, apilados        | 216 px, apilados          | 280 px, badges en una fila                               |

Lo que cambia respecto de hoy, y por qué:

- **«Valor en origen» deja de ser columna** y baja a la celda de precio, chico y etiquetado. Hoy
  está vacía en 3 de 3 filas (hallazgo 5); en una tabla con subastas tendría dato en la mitad. Su
  lugar natural es junto al precio que referencia, como en la tarjeta.
- **«Condición» y «R&A / Llave» se funden en una columna, y «Estado» absorbe el chip de stock.**
  Hoy China y oficina llenan «R&A / Llave» con su chip y dejan «Condición» en «—»: el mismo dato
  repartido en dos columnas según el origen. Con la fusión, cada columna dice lo mismo para todas
  las filas: cuándo / en qué estado se consigue (Estado) y qué tiene (Condición).
- **La columna de foto desaparece**: la miniatura vive dentro de Vehículo. Una columna menos que
  fijar, y la casilla de comparar entra también ahí — una sola columna fija, no tres.
- **La etiqueta «Puesto en Bolivia» se dice una vez, en el encabezado**, no en cada celda. En una
  tabla el `th` es la etiqueta (asociada por la semántica); `.claude/rules/precios.md` pide la
  etiqueta antes del número en listados, y en la Tabla el encabezado está encima de toda la columna.
  En Lista y Rejilla sigue en cada lote.
- **Ancho mínimo** de la tabla: 164+120+112+200 = **596 px** en estrecho (desplaza en 338 y 403,
  con Vehículo fijo y el precio a la vista), ~736 px desde medio. Desde amplio **no desplaza**.
- **`thead` pegajoso de verdad desde amplio:** ahí el contenedor pasa a `overflow-x: visible` por
  container query (la tabla ya cabe) y el encabezado se ancla a la ventana. En estrecho y medio el
  contenedor necesita `overflow-x: auto` y el `thead` no se pega en vertical: se acepta, son 12
  filas por página.
- **En estrecho, la pista de que hay más:** una sombra interior de 12 px en el borde derecho del
  contenedor (gradiente CSS sobre el fondo, sin JS) y la columna Estado asomando a la derecha del
  precio.
- **Altura de fila:** mínimo 64 px (deja cumplir los 44 de la casilla); crece con la condición de
  `usa` (hasta ~96 px apilada). La densidad de la tabla viene de las columnas, no de aplastar filas.

**La tabla en el teléfono — decisión:** scroll horizontal con la primera columna fija, no filas
convertidas en tarjetas ni ocultar la opción.

- _Tarjetas:_ reproduce la Lista con otra marca; dos vistas iguales en el mismo ancho confunden, y
  cambiar `display` de `tr`/`td` le borra la semántica de tabla a VoiceOver.
- _Ocultar bajo cierto ancho:_ contradice la decisión previa del dueño (A, B) y deja sin destino a
  un `?vista=tabla` compartido desde un escritorio.
- _Columna fija + precio segundo:_ una sola marca para todos los anchos, la semántica intacta, y el
  dato que importa (vehículo y precio) siempre a la vista. Con el contenido de hoy entra en 338 px.

**Ordenar:** dos encabezados ordenables, como hoy — «Puesto en Bolivia» (alterna ↑/↓) y «Estado»
(«Cierra», ↑). **Ordenar por columna es ordenar el catálogo entero**: el encabezado escribe el mismo
`?orden=` que el selector de orden y vuelve a la página 1; nunca se reordena solo la página en el
cliente. Año, km y recientes siguen en el selector de orden, sin columna. El encabezado activo
lleva `aria-sort` y su flecha; los demás, `aria-sort="none"`.

**Semántica:** `<table>` con `<caption>` visible solo para lectores de pantalla («Vehículos,
página 1 de 3, ordenados por cierre más próximo»), `<th scope="col">` por columna,
`<th scope="row">` en la celda de Vehículo (el título es el encabezado de su fila) y un `<tbody>`
con `<th scope="rowgroup" colspan="4">` por grupo de C.2. El contenedor con scroll es
`role="region"` con `aria-labelledby` al caption y `tabIndex={0}` (Safari no hace enfocables los
contenedores con scroll por su cuenta).

### C.4 Lista

Un lote por fila, con enlace estirado en el título (como la tarjeta) para que la casilla de
comparar pueda ser hermana del enlace y no quedar anidada dentro (`<a>` dentro de `<a>` es inválido;
hoy la fila entera es un `<Link>`).

**Orden de lectura dentro de cada lote** (igual en todos los anchos, cambia la disposición):

1. Origen (etiqueta con su color) + estado (`estadoRemate`: badge rojo de cierre si `abierta`,
   «Sin fecha», «Disponible · ciudad», «0 km», «Cerrada»).
2. Título — `line-clamp-2`, nunca una sola línea con `…`.
3. Línea mono: año · km · transmisión en español · combustible.
4. Condición: `usa` → daño principal, código de título, «✓ Enciende y anda» / «✕ Sin llave»;
   `china` → «Unidad 0 km a pedido, directo de fábrica»; `oficina` → negociable / acepta permuta
   cuando vienen.
5. Precio de dos niveles (`BloquePrecioLote`): referencia chica arriba, «Puesto en Bolivia» y el
   rango abajo.
6. Casilla de comparar.

| Tramo          | Disposición                                                                                                                                                                                                                                                                     | Se vuelve secundario                    | Se oculta                 |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------- |
| **Estrecho**   | Dos franjas. Arriba: foto 96×72 a la izquierda, puntos 1–3 a la derecha (todo el ancho que sobra, no 60 px como hoy). Abajo, a todo el ancho: condición (4) en una línea que envuelve; y una fila final con la casilla de comparar a la izquierda y el precio (5) a la derecha. | Combustible; daño secundario no aparece | Nada del orden de lectura |
| **Medio**      | Tres zonas: foto 160 (4:3) · identidad + condición · bloque derecho de 220 px (estado arriba, precio `nowrap`, casilla abajo).                                                                                                                                                  | Combustible                             | —                         |
| **Amplio**     | Igual que medio, foto 176.                                                                                                                                                                                                                                                      | —                                       | —                         |
| **Muy amplio** | Cuatro zonas: foto 200 · identidad (1–3) · condición (4) en su propia columna · bloque derecho de 240 px.                                                                                                                                                                       | —                                       | —                         |

El rango ya no se parte en dos renglones desde medio: el bloque derecho pasa de 176 a 220 px y la
cifra de Lista baja de `--paso-1` a `--paso-0` (en Lista el número se lee de cerca; el `--paso-1`
queda para la tarjeta, donde compite con la foto).

**Ubicación de lotes de subasta** (el patio de la subasta en EE. UU.): solo en Lista y en la ficha,
como parte de la línea 3 en muy amplio. **[DUEÑO]**, recomendación: sí en Lista, porque es dato de
transparencia que ya es público en el sitio de la subasta (`docs/SUPERFICIE-PUBLICA.md`), pero no
cambia el precio puesto en Bolivia y por eso no sube a Tabla ni a Rejilla.

### C.5 Rejilla

Se conserva la tarjeta de lote de `design/direccion-de-arte.md`, con tres correcciones:

1. **Sobre la foto, solo lo que tiene placa:** arriba a la izquierda el origen; arriba a la
   derecha el estado (chip «Disponible · ciudad», «0 km»); abajo a la derecha **solo** el badge rojo
   de subasta abierta. «Stock» y «Sin fecha» como texto suelto sobre la foto **se retiran**
   (hallazgo 9): «Stock» repetía al chip de estado, y «Sin fecha» pasa a la línea de condición.
2. Título `line-clamp-2`; debajo, una sola línea de contexto según `estadoRemate`: `usa` → los
   badges de condición; `china` → la promesa de origen; `oficina` → nada (la ciudad ya está en el
   chip).
3. Casilla de comparar con 44×44 de toque.

| Tramo      | Columnas (`auto-fill, minmax(258px, 1fr)`) | Notas                                                         |
| ---------- | ------------------------------------------ | ------------------------------------------------------------- |
| Estrecho   | 1                                          | Foto 4:3 a todo el ancho                                      |
| Medio      | 2                                          | —                                                             |
| Amplio     | 3                                          | —                                                             |
| Muy amplio | 3 (4 desde 1104 px de contenedor)          | Ningún dato extra: la Rejilla no crece en campos con el ancho |

### C.6 Sin resultados y estados vacíos

Sin cambios respecto de `CatalogoVacio` (los dos botones, nunca pantalla vacía). Con un filtro de
origen que deja un solo grupo, no se muestra encabezado de grupo.

## D. Selector de vista

| Aspecto               | Decisión                                                                                                                                                                                        | Razón                                                                                                                                                                                                                                                     |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ubicación             | La misma barra de controles de hoy: buscador · orden · vista desde medio; en estrecho, segunda fila, **a todo el ancho**.                                                                       | Ya es el lugar que la gente encontró; la segunda fila de estrecho tiene sitio para 3 × 44 px.                                                                                                                                                             |
| Orden de las opciones | **Rejilla · Lista · Tabla** (hoy Tabla · Rejilla · Lista).                                                                                                                                      | El default va primero, y el orden sube de menos a más denso.                                                                                                                                                                                              |
| Etiquetas             | Texto visible siempre, también en estrecho: «Rejilla», «Lista», «Tabla».                                                                                                                        | Tres palabras cortas caben (≈ 3 × 105 px en 338); un icono solo no se entiende para «Lista» contra «Tabla».                                                                                                                                               |
| Iconos                | SVG inline de 16 px, `aria-hidden`, antes del texto: 2×2 cuadrados, 3 renglones con viñeta, retícula de 3×3. Sin librería de iconos.                                                            | Refuerzan sin reemplazar el texto; cero dependencias, como pide el presupuesto.                                                                                                                                                                           |
| Elemento              | **Enlaces**, no botones: `<Link href scroll={false}>` dentro de un `<nav aria-label="Vista del catálogo">`. El activo lleva `aria-current="true"`. Se retiran `role="button"` y `aria-pressed`. | Cambiar de vista es una navegación con URL propia (funciona sin JS, se puede compartir); un enlace que se anuncia como botón conmutador y no responde a Espacio es un defecto (hallazgo 10). `scroll={false}` deja a la persona en la barra de controles. |
| Estado activo         | Fondo `--color-tinta`, texto papel, peso 600. Los inactivos: texto `--color-carbon`, borde `--cota`. Nunca rojo.                                                                                | El rojo es para lo vivo.                                                                                                                                                                                                                                  |
| Tamaño                | 44 px de alto mínimo; en estrecho cada opción ocupa un tercio del ancho.                                                                                                                        | Objetivo táctil (F).                                                                                                                                                                                                                                      |
| Foco                  | El anillo doble de `design/tokens.css`, sin tocar.                                                                                                                                              | Regla del proyecto.                                                                                                                                                                                                                                       |
| `?vista=` y comparar  | Cambiar de vista conserva filtros, orden, página y `comparar`; nunca escribe `vista=rejilla`.                                                                                                   | A.                                                                                                                                                                                                                                                        |

Con la tabla disponible en el teléfono (C.3), **las tres opciones se muestran en todos los
anchos**. Si el dueño decide lo contrario en la decisión de C.3, la opción Tabla se oculta bajo el
tramo medio por container query y un `?vista=tabla` que llegue igual se respeta.

## E. `/comparar`

### E.1 Campos y secciones

Las doce filas de `filas-comparacion.ts` se reparten en cuatro secciones con título, y se suman
cuatro campos técnicos que **ya existen** en el dominio. Regla de ocultar sin cambios: una fila se
oculta si ningún lote tiene el dato; una **sección** se oculta si todas sus filas se ocultaron.

| Sección                  | Filas, en orden                                                                                                                           | Notas                                                                                                                                                                 |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Precio**               | Puesto en Bolivia · Valor de mercado en EE. UU. · Nota de precio                                                                          | Primera sección y primera fila de la tabla. La cifra va en Archivo 700 a `--paso-1`; el resto de la tabla, en mono. Sale de la cabecera (hoy duplicado, hallazgo 16). |
| **Disponibilidad**       | Origen · Estado (`estadoRemate`: «Cierra en 9 h 12 min», «Sin fecha», «Disponible en Santa Cruz», «0 km a pedido», «Cerrada») · Ubicación | Reemplaza a «Cierre del lote». Rojo solo en «cierra hoy».                                                                                                             |
| **Vehículo**             | Año · Kilometraje · Transmisión · Combustible · Tracción · Motor                                                                          | Los cuatro últimos son nuevos. **[DUEÑO]**, recomendación: sí; si la base no los trae, la regla de ocultar los saca solos.                                            |
| **Condición de subasta** | Daño principal · Daño secundario · Código de título · Enciende y anda · Tiene llave                                                       | Solo aparece si hay al menos un lote `usa`.                                                                                                                           |

**«Fotos publicadas» sale de las filas** y pasa a la cabecera de cada columna como enlace
«Ver las 6 fotos en la ficha». Como fila no compara nada que ayude a decidir; como enlace lleva a
donde están las fotos.

**«No aplica» no es «sin dato».** Hoy un lote de oficina muestra «—» en «Daño principal» junto a un
lote de subasta, y se lee como «no sabemos». La función distingue:

- campo estructuralmente nulo por origen (`china`/`oficina` en condición de subasta) → **«No
  aplica»** en `--tenue`;
- campo que el origen sí tiene pero vino vacío → **«Sin dato»** en `--tenue`.

`coincide` se calcula sobre el texto ya formateado, como hoy, y una fila donde todos dicen «No
aplica» se oculta igual que una fila toda en «—».

### E.2 Disposición

- **Cabecera de columna (fija arriba al hacer scroll vertical, `sticky top-0`):** foto con
  dimensiones (`width`/`height`), recorte 4:3 — 96 px de alto desde medio, 64 en estrecho —,
  título con `line-clamp-2`, origen, enlace «Ver ficha» y el botón **Quitar** (× de 44×44, nombre
  accesible «Quitar <título> de la comparación»). Sin precio (E.1). Fondo `--color-noche-media`.
- **La tabla ocupa todo el ancho del contenedor** (`width: 100%` con `table-layout: fixed`, que
  ahora sí aplica): columna de etiquetas de 176 px (112 en estrecho) y las de vehículo se reparten
  el resto en partes iguales.
- **Con menos del máximo de lotes, la última columna es «Agregar otro vehículo»:** una lámina de
  borde punteado (la de «Vacíos y 404») con el texto «Agregar otro vehículo» y un enlace a
  `/vehiculos?comparar=<los actuales>` — el catálogo abre con los lotes ya marcados y la bandeja
  visible. Así la tabla tiene siempre tres columnas de vehículo en amplio y muy amplio (no hay caja
  vacía) y la acción de agregar está donde falta el lote. En estrecho la columna «Agregar» no se
  muestra: el enlace pasa al pie, para no gastar 120 px de pantalla en un hueco.
- **Con el máximo (3):** sin columna «Agregar»; una línea bajo el título: «Máximo 3 vehículos.
  Quitá uno para sumar otro.»
- **Con 1 lote:** no existe como página. Quitar el penúltimo lleva directo a
  `/vehiculos?comparar=<el que queda>` (el enlace de Quitar ya apunta ahí, sin pasar por
  `/comparar`), y una URL que llegue con menos de 2 lotes redirige al catálogo **conservando**
  `?comparar=` (hoy redirige a `/vehiculos` y pierde la selección).
- **Mostrar solo diferencias:** casilla nativa sobre la tabla, apagada por defecto, «Mostrar solo
  lo que cambia». Sin JS ni navegación: CSS `:has()` oculta las filas `[data-coincide]` cuando la
  casilla está tildada (soporte en todos los navegadores actuales). Las filas que coinciden siguen
  distinguiéndose por fondo y peso, como dice `direccion-de-arte.md`, cuando la casilla está
  apagada.
- **Contacto por vehículo:** última fila (`<tfoot>`), un `BotonContactar` por columna con la
  etiqueta de siempre, «Contactar asesor disponible», ligado a `vehiculoId` y `origen` (el esquema
  `ContextoServidor` ya los acepta). El botón genérico del pie se retira; «Volver al catálogo»
  queda, como enlace de borde, conservando `?comparar=`. Fuente de la solicitud: **[DUEÑO]** —
  `FUENTES_SOLICITUD` es una lista cerrada que también vive en un `CHECK` de la base; una fuente
  nueva «comparar» exige migración del lado del CRM. Recomendación: `fuente: 'listado'` +
  `vehiculoId`, sin migración.
- **Precio:** siempre `formatearPrecioUsd(precioUsd, precioHastaUsd)`; «Consultar precio» sin dato.
  El valor de mercado, etiquetado, en su propia fila; nunca en el lugar del precio.

### E.3 Por ancho

| Tramo                   | Patrón                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Estrecho**            | Columna de etiquetas fija a la izquierda (112 px) + columnas de vehículo de 112 px mínimo. Con 2 lotes, 112 + 2 × 112 = 336 px: cabe sin scroll en los 338 de un teléfono de 375 (el rango puede partir tras el guion). Con 3, 448 px: scroll horizontal, la tercera asoma a la derecha con la sombra interior de C.3, y la línea «Deslizá para ver los 3 vehículos» va sobre la tabla. Fotos de 64 px de alto a todo el ancho de su columna (no rebanadas de 128 de alto). |
| **Medio**               | Sin scroll con 2 o 3 lotes; columna de etiquetas de 160 px.                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Amplio / muy amplio** | Tres columnas de vehículo siempre (la tercera puede ser «Agregar»); etiquetas de 176 px; tabla al 100 %.                                                                                                                                                                                                                                                                                                                                                                    |

**Por qué columna fija con scroll y no apilado por campo:** el apilado (etiqueta arriba, los valores
debajo en una mini-rejilla) necesita otra marca para el teléfono o el atributo `headers` celda por
celda, cuyo soporte en lectores de pantalla es desparejo; la columna fija conserva **una sola
tabla** con la misma semántica en todos los anchos, y el caso común (2 lotes) entra sin scroll.

### E.4 Semántica

- `<caption>` visible: «Comparación de 2 vehículos» (o 3). Es el título de la tabla; el `<h1>` de la
  página sigue siendo «Comparar vehículos».
- Primera celda del `thead`: `<td>` vacía (no un `th` con «Campo» oculto: no encabeza nada).
- Un `<th scope="col">` por vehículo (la cabecera de E.2). La columna «Agregar» es `<td>`, no `th`.
- Un `<tbody>` por sección, con su `<tr><th scope="rowgroup" colspan="N+1">Precio</th></tr>`.
- Cada fila de campo: `<th scope="row">` con la etiqueta y `<td>` por lote.
- El contenedor con scroll: `role="region"`, `aria-labelledby` al caption, `tabIndex={0}`.

### E.5 La foto de cabecera (resuelve el hallazgo de 0.4)

- `loading="eager"` y `decoding="auto"`: son como máximo 3 fotos y están en la primera pantalla.
  La carga diferida no aporta nada acá y es la causa más probable de la foto en blanco.
- `width`/`height` explícitos (los del recorte) para reservar el lugar.
- Sin `imagen`: la lámina punteada con «Sin foto», no una caja oscura vacía que parezca rota.

## F. Accesibilidad y rendimiento

| Tema                 | Decisión                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tablas               | Tabla del catálogo y del comparador son `<table>` reales, con caption, `scope` en cada `th` y `rowgroup` por grupo/sección (C.3, E.4). Nada de `div` con `role="table"`, nada de cambiar `display` a `tr`/`td`.                                                                                                                                                                                                                                                                |
| Foco                 | El anillo doble de `design/tokens.css` en todo control. El contenedor con scroll horizontal es enfocable y tiene nombre. El foco nunca queda debajo de la columna fija: la columna fija lleva `scroll-padding-left` igual a su ancho.                                                                                                                                                                                                                                          |
| Objetivos táctiles   | **44×44 px** para: casilla de comparar, opciones del selector de vista, `summary` de orden, chips de filtro (su ×), paginación, Quitar y Agregar del comparador. El área visible puede ser menor (la casilla sigue de 20 px) si el área de toque llega a 44. Es más estricto que el mínimo de 24 de `.claude/rules/secciones.md`, a propósito: lo pide este brief y el tráfico es móvil.                                                                                       |
| Movimiento           | No se agrega ninguna animación. Cambiar de vista no tiene transición. El punto que late sigue en `motion-safe:`; con `prefers-reduced-motion` queda fijo.                                                                                                                                                                                                                                                                                                                      |
| Contraste            | Todo texto sobre foto, sobre placa (C.1). Ningún token nuevo; si la placa del estado sobre foto usa otro fondo que `bg-papel/90`, se mide en `contraste-tokens.test.ts`.                                                                                                                                                                                                                                                                                                       |
| Lectores de pantalla | Encabezados de grupo y de sección son encabezados reales (`h2` o `th scope="rowgroup"`). El estado «cierra hoy» no depende del color: el texto dice el tiempo.                                                                                                                                                                                                                                                                                                                 |
| **JS de cliente**    | Hoy: `/vehiculos` 75 KB, `/comparar` 54 KB, `/a/[handle]` 73 KB (`pnpm presupuesto`, techo 180, objetivo 120). **Este trabajo agrega 0 KB**: vista por URL, agrupación en el servidor, container queries y `:has()` en CSS, enlaces de servidor para comparar/quitar/agregar. Lo único cliente nuevo son instancias extra de `BotonContactar` en `/comparar`, que ya está en el bundle. Margen aceptado si algo lo exige: +5 KB por ruta, justificado en `docs/DECISIONES.md`. |
| Imágenes             | Rejilla y Lista siguen con `loading="lazy"` salvo las primeras de la primera fila; la cabecera de `/comparar` pasa a `eager` (E.5).                                                                                                                                                                                                                                                                                                                                            |

## G. Cómo se prueba

**Unitarias (Vitest)** — todo lo puro y los componentes síncronos:

- `features/catalogo/esquemas/filtros.test.ts`: el parser devuelve `'rejilla'` sin `?vista=`; el
  serializador omite `vista` cuando es `'rejilla'` y la conserva con `'lista'`/`'tabla'`.
- `selector-vista.test.tsx`: tres enlaces en orden Rejilla · Lista · Tabla; `aria-current` solo en
  el activo; el de Rejilla sin `vista=`; conservan filtros, orden, página y `comparar`; ninguno
  tiene `role="button"`.
- `entities/vehiculo/estado-remate.test.ts`: los cinco estados, incluido el borde «cierra
  exactamente ahora».
- `entities/vehiculo/agrupar-por-remate.test.ts`: orden de grupos, `sin-fecha` al final de
  subastas, `cerrada` al final de todo, grupos vacíos omitidos, página de un solo grupo.
- `shared/etiquetas-tecnicas.test.ts`: valores conocidos traducidos, desconocido devuelto tal cual,
  `null` → `null`.
- `entities/vehiculo/filas-comparacion.test.ts` (ampliar): secciones y su orden, «No aplica» contra
  «Sin dato», sección oculta cuando se ocultan todas sus filas, los campos nuevos, precio fuera de
  la cabecera.
- `entities/vehiculo/comparacion.test.ts` (ampliar): destino de Quitar (`/comparar` con 2+ que
  quedan, `/vehiculos?comparar=` con 1), destino de Agregar.
- `tabla-vehiculos.test.tsx` (reescribir): columnas en el orden nuevo, caption, `th scope="row"`,
  `rowgroup` por grupo solo con `orden=cierre`, sin columna «Valor en origen», etiqueta «Puesto en
  Bolivia» solo en el encabezado.
- `lista-vehiculos` y `tabla-comparacion`: si son Server Components síncronos, test de componente;
  si quedan async, van a Playwright (`CLAUDE.md`).

**E2E (Playwright, proyectos `escritorio` y `movil` — Pixel 7)** — nuevo
`e2e/vistas-catalogo.spec.ts`, más ajustes a `recorrido-catalogo.spec.ts`:

- `/vehiculos` sin `?vista=` muestra Rejilla **en los dos proyectos** (hoy dependería del UA).
- Recorrido a 375, 768, 1280 y 1920 en las tres vistas: `scrollWidth === clientWidth` en `<html>`;
  la celda «Puesto en Bolivia» del primer lote está dentro del viewport sin desplazar nada.
- Tabla a 1280: el `thead` sigue arriba tras bajar 600 px.
- Lista a 375: el título del primer lote no se recorta a una línea; el precio no se superpone.
- `/comparar` con 2 y con 3: la tabla mide lo mismo que su contenedor; **cada foto de cabecera tiene
  `naturalWidth > 0`** (el test que habría atrapado la foto en blanco); Quitar con 2 lleva a
  `/vehiculos?comparar=…`; con 3 no hay columna «Agregar»; la casilla «Mostrar solo lo que cambia»
  oculta las filas que coinciden.
- Navegación por teclado: Tab llega al selector de vista, al contenedor de la tabla y a Quitar, con
  foco visible.

**Dato que falta para que los e2e signifiquen algo:** hoy CI corre contra producción (3 lotes, sin
subastas) y la base local está vacía. Los tests no pueden asumir filas `usa`. Para cubrir los
grupos y la condición de subasta hace falta `pnpm db:reset:demo` en local (lo corre la persona, no
el agente) o el fixture de vehículos que `docs/ESTADO.md` ya pide para CI. Hasta entonces, los
tests que necesitan una subasta se marcan `test.skip` con el motivo, nunca se borran.

---

## Decisiones que dependen del dueño

| #   | Decisión                                                                   | Recomendación por defecto                                                                                        |
| --- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 1   | ¿Recordar la vista elegida entre visitas? (A)                              | **No.** Cero costo; recordarla cuesta CLS o una cookie nueva con aviso legal.                                    |
| 2   | Canónica de `/vehiculos`: ¿los filtros también apuntan a `/vehiculos`? (A) | **Sí**, todo a `/vehiculos`, hasta que existan páginas de aterrizaje por origen o marca.                         |
| 3   | ¿La Tabla se ofrece en el teléfono? (C.3, D)                               | **Sí**, con Vehículo fijo y el precio segundo. Respeta la decisión previa del dueño.                             |
| 4   | ¿Casilla de comparar también en Lista? (C.1)                               | **Sí.** Cambia una decisión escrita en `direccion-de-arte.md`.                                                   |
| 5   | Subastas vencidas: ¿la vista del CRM las excluye? (C.2)                    | El sitio las manda al final como «Cerrada»; pedirle al CRM que las excluya.                                      |
| 6   | Ubicación del patio de subasta en Lista (C.4)                              | **Sí**, solo en Lista (y ficha).                                                                                 |
| 7   | Cuatro campos técnicos nuevos en `/comparar` (E.1)                         | **Sí**; la regla de ocultar los saca si la base no los trae.                                                     |
| 8   | Fuente de la solicitud de contacto desde `/comparar` (E.2)                 | **`'listado'` + `vehiculoId`**, sin migración en el CRM.                                                         |
| 9   | Foto en blanco: navegador, dispositivo, hora y captura (0.4)               | No bloquea: E.5 elimina las tres causas posibles.                                                                |
| 10  | Caché de fotos en Storage (`no-cache`, hallazgo 18)                        | Pedir al CRM `cache-control` largo en los buckets públicos (los nombres llevan hash). Fuera de este repositorio. |

---

## Plan para el prompt 6

Un paso = un commit (Conventional Commits, scope `catalogo` salvo donde se indica; `/comparar` no
tiene scope propio y va como `catalogo`). Cada paso corrige `design/direccion-de-arte.md` en el
mismo commit cuando cambia algo descrito ahí. Cada paso termina con `pnpm lint`, `pnpm typecheck`,
`pnpm test` en verde; los pasos 4, 6, 9 y 10 además con `pnpm presupuesto`. Si las decisiones
**[DUEÑO]** no llegaron, se implementa la recomendación por defecto y se anota en
`docs/DECISIONES.md`.

| #   | Commit                                                                                 | Archivos probables                                                                                                                                                                                                                                          | Terminado cuando                                                                                                                                                                                                                                 |
| --- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | `feat(catalogo): mostrar la rejilla por defecto en todas las pantallas`                | `features/catalogo/esquemas/filtros.ts` (+test), borrar `app/_composicion/vista-catalogo.ts`, `app/vehiculos/page.tsx`, `app/a/[handle]/page.tsx`, comentario de `shared/dispositivo.ts`, `direccion-de-arte.md` (`/vehiculos`, primer párrafo y «Rejilla») | Test del parser y del serializador en verde; `curl -A '<UA escritorio>' /vehiculos` devuelve el marcado de Rejilla; ningún enlace interno contiene `vista=rejilla` (grep sobre el HTML servido); `esDispositivoMovil` solo queda en los filtros. |
| 2   | `fix(seo): declarar la canónica de /vehiculos sin parámetros de presentación`          | `app/vehiculos/page.tsx` (metadata)                                                                                                                                                                                                                         | `<link rel="canonical">` presente y sin `?` en `/vehiculos?vista=lista&pagina=2`.                                                                                                                                                                |
| 3   | `fix(catalogo): volver accesible el selector de vista`                                 | `selector-vista.tsx` (+test nuevo)                                                                                                                                                                                                                          | Enlaces con `aria-current`, sin `role="button"`; 44 px de alto medidos; orden Rejilla · Lista · Tabla; iconos SVG inline; test en verde.                                                                                                         |
| 4   | `feat(catalogo): derivar el estado de remate de cada lote en una función pura`         | `entities/vehiculo/estado-remate.ts` (+test), `shared/etiquetas-tecnicas.ts` (+test), `shared/ui/origen-vehiculo.tsx` (chip con ciudad)                                                                                                                     | Cinco estados con test; transmisión traducida; «Disponible · Santa Cruz» en la ficha de oficina de producción.                                                                                                                                   |
| 5   | `feat(catalogo): agrupar subastas y stock cuando el orden es por cierre`               | `entities/vehiculo/agrupar-por-remate.ts` (+test), `app/_composicion/vista-resultados.tsx`, las tres vistas                                                                                                                                                 | Test de grupos en verde; con un solo grupo no hay encabezado; con orden por precio no hay grupos.                                                                                                                                                |
| 6   | `refactor(catalogo): reordenar las columnas de la tabla y fijar la de vehículo`        | `tabla-vehiculos.tsx`, `tabla-vehiculos-encabezado.tsx` (+test reescrito), `globals.css` si hace falta la sombra de scroll                                                                                                                                  | A 375 y 768 el precio del primer lote está en el viewport sin desplazar; a 1280 el `thead` se pega y la tabla no desplaza; ningún rango parte en dos renglones desde medio; JS de `/vehiculos` ≤ 75 KB.                                          |
| 7   | `feat(catalogo): rehacer la lista con condición completa y casilla de comparar`        | `secciones/catalogo/lista-vehiculos.tsx`, `app/_composicion/vista-resultados.tsx`                                                                                                                                                                           | A 375 el título usa hasta dos renglones a casi todo el ancho; casilla presente con 44 px de toque; la casilla no está anidada dentro de un enlace (validador HTML o test).                                                                       |
| 8   | `fix(catalogo): sacar el texto sin placa de la foto de la tarjeta`                     | `shared/ui/tarjeta-vehiculo.tsx` (+test), `shared/ui/badge-cierre.tsx`                                                                                                                                                                                      | Ningún texto `--tenue` sobre la foto; badge rojo solo en `abierta`; test de tarjeta en verde.                                                                                                                                                    |
| 9   | `fix(catalogo): ocupar todo el ancho en el comparador y dar dimensiones a sus fotos`   | `secciones/comparar/tabla-comparacion.tsx`                                                                                                                                                                                                                  | La tabla mide igual que su contenedor a 1280 y 1920 con 2 y 3 lotes; fotos `eager` con `width`/`height`; «Sin foto» cuando falta `imagen`.                                                                                                       |
| 10  | `feat(catalogo): agrupar el comparador en secciones y distinguir lo que no aplica`     | `entities/vehiculo/filas-comparacion.ts` (+test ampliado), `tabla-comparacion.tsx`                                                                                                                                                                          | Cuatro secciones con `rowgroup`; «No aplica» y «Sin dato» con test; precio solo en la sección Precio.                                                                                                                                            |
| 11  | `feat(catalogo): quitar, agregar y contactar por vehículo desde el comparador`         | `entities/vehiculo/comparacion.ts` (+test), `tabla-comparacion.tsx`, `acciones-comparacion.tsx`, `app/comparar/page.tsx`                                                                                                                                    | Quitar con 2 lleva al catálogo con el que queda marcado; Agregar abre el catálogo con la selección; un botón de contacto por columna ligado a `vehiculoId`; la redirección por menos de 2 conserva `?comparar=`.                                 |
| 12  | `feat(catalogo): mostrar solo las diferencias en el comparador`                        | `tabla-comparacion.tsx`, `globals.css`                                                                                                                                                                                                                      | Con la casilla tildada se ocultan las filas que coinciden, sin JS nuevo (presupuesto igual).                                                                                                                                                     |
| 13  | `test(catalogo): recorrer las vistas y el comparador en cuatro anchos`                 | `e2e/vistas-catalogo.spec.ts`, ajustes en `e2e/recorrido-catalogo.spec.ts`                                                                                                                                                                                  | Los casos de G pasan en `escritorio` y `movil`; los que necesitan una subasta, en `skip` con motivo.                                                                                                                                             |
| 14  | `docs(catalogo): registrar la arquitectura del catálogo en el estado y las decisiones` | `docs/ESTADO.md`, `docs/DECISIONES.md`                                                                                                                                                                                                                      | Cada decisión no obvia de este documento (en especial 0.1, C.3 y E.3) está en `DECISIONES.md` con su razón; `ESTADO.md` dice qué quedó y qué falta.                                                                                              |

Los pasos 1–3 son independientes del resto y se pueden entregar solos. 4 va antes de 5–8 y de 10.
9 no depende de nada y conviene adelantarlo: cierra el hallazgo visible de producción. Este plan
toca una sola fase de `docs/PLAN.md` (el catálogo); si el prompt 6 no alcanza para los catorce
pasos, se corta después del 9 y se reporta.
