# Estado

> Este archivo es la fuente de verdad de "en qué vamos". Claude Code lo actualiza al cerrar cada
> tarea; la skill `piloto-prompts` lo lee para saber qué pedir después. Si está desactualizado, el
> siguiente prompt va a asumir cosas falsas. Manténlo corto y cierto.

**Última actualización:** 2026-12-21

**Ficha abierta desde un perfil (2026-12-21).** Los vehículos de `/a/<handle>` abren la ficha con
`?asesor=<handle>`: dice «Te atiende {nombre}» y el botón contacta directo a esa persona. Desde
cualquier otro lado la ficha va a la cola (`docs/DECISIONES.md`).

**Orquestador en la web (W02, 2026-12-21).** La web tiene su cola en los issues con la etiqueta
`cola` y un orquestador (`scripts/orquestador/`) que hace cada tarea en un carril, abre el PR y lo
integra con el CI en verde. Cómo entra un cambio: `docs/FLUJO.md`. Sin demo ni despliegue: publicar
es de la persona.

**CI sin producción y carriles con base propia (W01, 2026-12-20, rama `chore/ci-y-carriles`).**
La web ya no habla con ninguna base remota y no escribe migraciones. Un PR corre un CI sin
secretos, contra una base efímera, que termina en un único check: «Listo · todo en verde». Un
worktree es un **carril** (a, b o c) con su pila de Supabase, sus puertos y su base.

- **La base:** es la foto del esquema que publica el CRM (`.proyecto/contratos/web-base.sql`,
  fijada junto con el contrato `web@1`), más los datos inventados de `supabase/seed.sql`. La foto
  entra como la única migración, por un enlace (`docs/DECISIONES.md`, 2026-12-20). El seed siembra
  9 lotes de los tres orígenes (precio único, rango y sin precio; con y sin foto; con y sin fecha),
  tres asesores publicados (uno sin WhatsApp), uno despublicado (`jorge-rivero`), guías, preguntas
  frecuentes, testimonios y los siete accesos del portal, con los cuatro expedientes de
  `e2e/fixtures/portal/`.
- **Quién escribe una base:** solo un carril. `pnpm db:reset`, `gen:types`, `test:e2e` y `contrato`
  exigen `.env.carril` y en la principal salen con 64. La principal puede leer la base local del
  CRM para `pnpm dev`, y nada más. El `.env` del carril se arma por lista blanca, y nada del
  `.env.local` llega ahí (`scripts/worktree/preparar.test.ts`). El hook de Bash bloquea del todo la
  base remota.
- **El CI** (`.github/workflows/ci.yml`, con solo `actions/*` fijadas por SHA): título del PR,
  lint, tipos, pruebas, build y presupuesto, los cuatro chequeos de superficie, `contrato:usar` y
  e2e en bloques, cada uno con su pila. El e2e va dirigido a lo tocado, o completo si cambia algo
  compartido. Los specs del portal corren en el CI, y `SOLO_LOCAL` ya no existe. `pnpm superficie`
  queda fuera del CI y avisa contra qué base corre.
- **Verificado:** en el carril a, `db:reset` carga la foto y el seed, y `pnpm contrato` da las 6
  funciones ✓. La suite e2e completa, en escritorio y móvil, da 266 pasados, 0 fallidos y 11
  saltados. Cada salto tiene su motivo. «Sin subastas abiertas» excluye a «con subastas». Con «más
  de ocho subastas», el inventario ya no cabría en la página 1. «Cierra hoy» depende de la hora del
  reset. El drawer de filtros solo corre en móvil. `gen:types` desde el carril no cambia
  `src/shared/tipos/web.ts`. En la principal, `db:reset` se niega, y la base local del CRM no
  cambió.
- **En el PR #1:** el CI entero quedó en verde, con la suite completa repartida en 4 bloques (los
  mismos 266 pasados y 11 saltados). `pnpm typecheck` corre ahora `next typegen` antes de `tsc`. En
  un checkout limpio no existen `next-env.d.ts` ni `.next/types`, y el Nivel 1 caía, igual que en
  el `main` de antes. Con el CI en verde, `main` quedó protegida como en el kit:
  - exige «Listo · todo en verde» sobre la rama al día;
  - pide historia lineal y no deja forzar ni borrar;
  - solo admite squash, con auto-merge y con la rama borrada al integrar;
  - tiene cola de integración, en el ruleset «cola de integración de main».
- **Queda para después:** el orquestador y `.kit/omitir` son de W02. `setup.sh`, el andamio de la
  semilla que se corre una vez al crear el repositorio, todavía escribe en `package.json` el
  `gen:types` de producción. Si se volviera a correr, lo traería de vuelta.

**El precio se pinta como rango o como precio único, según lo que publica el CRM (2026-10-10).**
El CRM (`../crm`, `b6c8e1c0`) configura la «Holgura del rango» por origen; en 0 publica `hasta = desde`
y el sitio muestra un solo número: `$us 14.500`, `Bs 100.920`. Con techo mayor, el rango de siempre;
con techo NULL, el respaldo −10 / +12 % (lo que se ve mientras `show_price_ranges` esté apagado);
con piso NULL o ≤ 0, «Consultar precio» (Bs: `null`); con techo menor que el piso, el piso solo.
Revierte la decisión del 2026-09-01 (`docs/DECISIONES.md`, 2026-10-10).

- **Qué cambió:** solo `shared/precio.ts` (un helper privado, `formatearConTecho`, y el comentario de
  cabecera). Los lugares que pintan precio ya le pasaban el techo y no se tocaron: `precio-lote`
  (tarjeta, Lista, Tabla), `tarjeta-vehiculo`, `panel-accion` (USD y Bs), `filas-comparacion`
  (`/comparar`), `franja-reloj`, `tablero-subastas`, `hoja-condicion`, `rotulos-plano` (plano del hero)
  y las tarjetas compactas de la home y «Lotes parecidos» (`precioHastaUsd` pasa por `inventario-sin-remate`
  y `lotes-parecidos`). No hay `lowPrice`/`highPrice` ni `AggregateOffer`: la ficha solo publica
  `BreadcrumbList`. El chip de filtro «Puesto en Bolivia: $us X – Y» es el filtro del visitante, no el
  precio de un lote.
- **Copy ajustado:** `como-funciona` (etapa 01, decía «nunca un precio fijo») y la descripción por
  defecto de la ficha. **Sin tocar, a propósito:** `shared/etapas-proceso.ts` y la descripción de
  `app/layout.tsx` dicen «rango de precio» (el primero es texto validado con el dueño).
- **Tests:** `precio.test.ts` (único USD y Bs, rango, techo NULL, NULL y 0, techo menor, redondeo),
  por origen (usa, china, oficina) en `mapper.test.ts`, `tarjeta-vehiculo.test.tsx`,
  `panel-accion.test.tsx` (desde la fila del CRM, vía `mapper.fixtures.ts`) y
  `filas-comparacion.test.ts`, y el caso de ancho cero en `filtro-precio.test.ts`. 825 tests (antes 785).
- **Docs:** `.claude/rules/precios.md` reescrita, `design/marca.md`, `design/direccion-de-arte.md`,
  `design/arquitectura-informacion-catalogo.md` y la línea de «Nunca» de `CLAUDE.md`.
- **Visto en navegador** (build de producción sobre la base demo de `../crm`, con `show_price_ranges`
  prendido, China en 0 y USA y oficina en 0,20, todo desde la UI del CRM; Chromium a 375 y 1280):
  China publica 4 lotes con `hasta = desde` en USD y en Bs; USA (8) y oficina (14) publican rango.
  Un lote de China se ve «$us 21.500» y «Bs 215.000» en la tarjeta (Rejilla y Lista), en la Tabla
  («$us 2.200», «$us 26.500»…), en la ficha y en `/comparar`, junto a rangos de USA y oficina
  («$us 14.500 – 17.500», «Bs 145.000 – 175.000») sin que ninguno rompa su columna ni desborde la
  página. JS sin subir: `/` 56 KB, `/vehiculos` 75 KB, `/a/[handle]` 73 KB, ficha 60 KB (esta
  última sin cifra anterior en este archivo con qué comparar; no se tocó ningún módulo cliente). Al
  terminar, `supabase db reset` en `../crm`: la base local vuelve a estar vacía.
- **Abierto:** con holgura 0 el número publicado es el piso de la base, no un precio comprometido;
  eso es política del CRM. El respaldo con un precio entre 1 y 49 da «$us 0 – 100» (no existe en el
  inventario).

**La home en «Hoja de remate» está completa (2026-10-09).** De arriba abajo: hero con plano, franja
del reloj, tablero «Subastas abiertas», hoja de condición («Cada subasta, con su hoja»), «Inventario
de hoy · sin remate», cómo funciona, tres orígenes y equipo. «Lotes destacados» ya no existe.

- **Tres ajustes del 2026-10-10** (razones y números en `docs/DECISIONES.md`):
  - `39d4503` **el reloj entra entero en el teléfono:** bajo 600 px el plano no dibuja su pie, el
    aire del hero y de la franja baja un escalón y la bajada se queda en su primera frase (la segunda
    sigue en el HTML, oculta). Borde inferior del reloj / ventana: 712 / 740 (360 × 740), 718 / 812,
    729 / 844, 800 / 915, 899 / 1024 (768 × 1024); en escritorio sin cambio (25 px de holgura en los
    cinco). e2e `home-pagina.spec.ts` suma 360 × 740, 412 × 915 y 768 × 1024 y exige el reloj
    entero en los diez tamaños. «Puesto en Bolivia» queda bajo el pliegue a 360 × 740.
  - `251a23e` **la hoja se llama según el lote:** «Cada subasta, con su hoja» con un lote de subasta,
    «Cada lote, con su hoja» con uno en stock. La ficha y `direccion-de-arte.md` dicen lo mismo.
  - `9f90d12` **respaldo de Archivo sobre Roboto** (`design/tokens.css`): cinco caras gemelas con su
    `size-adjust` (73 % el titular, 91 %, 119 %, 101 % y 105 %), antes de las de Arial en cada pila.
    CLS del titular con Roboto forzado: 0,0015 como peor de 13 anchos (0,12 sin ajuste).
- **Qué quedó en la segunda mitad, por cambio** (razones en `docs/DECISIONES.md`, 2026-10-09):
  - `6d09716` **la franja del reloj entra en la primera pantalla** de un portátil. El hero cede con
    el alto de la ventana: titular `min(7.6rem, max(clamp(2.25rem, 11.5vw - .25rem, 3rem),
min(7.4vw, 18.3svh - 4.75rem)))`, aire `3.4svh`, foto del plano con tope de alto; bajo 1024 px
    el plano de respaldo es una ficha compacta (foto a la izquierda, rótulos a la derecha).
  - `f3aa72a` **hoja de condición**: `entities/vehiculo/hoja-condicion.ts` (`hojaCondicion`,
    `selloHoja`), `secciones/home/hoja-condicion.tsx` y `sello-hoja.tsx`,
    `app/_composicion/sello-hoja.tsx`. Seis celdas fijas por origen, «Sin dato» para lo que falta,
    sello rojo («Cierra hoy · 3h 12m» o día y hora de La Paz) o verde («En oficina · ciudad»,
    «A pedido · China»), estático bajo 600 px, calculado por request sin JavaScript de cliente.
  - `126c230` **inventario sin remate**: `entities/vehiculo/inventario-sin-remate.ts`,
    `secciones/home/inventario-sin-remate.tsx`, `app/_composicion/inventario-sin-remate.tsx`, y la
    variante `compacta` de `shared/ui/tarjeta-vehiculo.tsx` con `ChipOrigenCompacto`. Hasta seis
    lotes de oficina y China, en el orden del listado, sin el de la hoja. La sección lleva
    `content-visibility: auto`.
- **Según lo que haya publicado:** con subastas y stock, todo. Sin subastas abiertas: sin conteo en
  el hero, franja con un lote en stock, sin tablero, hoja del lote en stock con sello verde y el
  inventario justo debajo. Con subastas y sin stock: sin inventario. Sin nada de las dos: sin hoja.
- **Medido** (Chromium, build de producción, base demo local):
  - **Primera pantalla** (fin de la franja / alto de ventana): 720 / 720 a 1280 × 720, 800 / 800 a
    1280 × 800, 768 / 768 a 1366 × 768, 900 / 900 a 1440 × 900, 1080 / 1080 a 1920 × 1080,
    1024 / 1024 a 768 × 1024; 989 / 812 (1,22) a 375 × 812 y 999 / 844 (1,18) a 390 × 844 (antes del ajuste del 2026-10-10; ver arriba). Sin
    subastas: 903 / 812 y 910 / 844.
  - **LCP** (móvil 375 × 812, 1,6 Mbps, 150 ms, CPU ×4; escritorio 1280 × 800, 10 Mbps; mediana de
    5): móvil **900 ms** y escritorio **820 ms**; antes de la tanda, 3572 y 1112 ms con el mismo
    script. En el teléfono el elemento LCP es ahora la bajada (texto); la foto del hero termina a
    los 2,4 s (antes 3,6 s). Tabla completa en `docs/DECISIONES.md`.
  - **CLS** 0,0007 móvil y 0,001 escritorio (antes 0,0016 y 0,002), y 0 al desplazar la página
    entera en los cuatro anchos.
  - **JS de la home:** 57 530 B (56 KB), sin cambio en los tres pasos. La home pierde un hueco
    dinámico (el inventario no usa `connection()`) y gana uno chico (el sello).
  - **Hoja:** sello `static` y sin giro a 375 y 599 px, `absolute` con `rotate: -5deg` desde 600; no
    tapa ningún dato de 375 a 1920; ninguna celda desborda; contraste mínimo 5,34:1.
  - 785 tests unitarios. e2e: 249 pasan, 19 saltados, y los 3 de portal que piden `psql` fallan
    como siempre.
- **e2e nuevos:** `home-pagina.spec.ts` (franja en la primera pantalla en los siete tamaños; nada
  desborda recorriendo hasta el pie), `home-hoja.spec.ts` y `home-inventario.spec.ts`.
  `recorrido-contacto.spec.ts` acota el botón de contacto al del hero: la hoja repite el botón.
  **Saltados nuevos, con motivo** (por dos proyectos): «con una subasta que cierra hoy el sello dice
  Cierra hoy» (la demo siembra los cierres a dos días o más), «sin subastas abiertas queda justo
  después de la hoja» (la demo trae 4 subastas) y «con subastas y sin stock la sección no se
  renderiza» (la demo trae 18 lotes en stock). Los tres se vieron forzándolos por `UPDATE` en la base
  local y los cubren los tests de componente.
- **Capturas** (no se versionan): `coverage/capturas-home/segunda-mitad/` — `paso1/`, `paso2/`,
  `paso3/` y `final/` (home completa a 375, 768, 1280 y 1920 en los tres escenarios de datos). Una
  captura de página completa no desplaza, así que deja en blanco lo que `content-visibility` aplaza:
  las de `final/` fuerzan el dibujo de esa sección.
- **Discrepancias con la maqueta, a propósito:** el titular es más chico en ventanas bajas (2 o 3
  renglones en vez de 4); el plano no lleva puntos (no hay foto de perfil) y bajo 1024 px es una
  ficha compacta; la franja enlaza a la ficha y no a la hoja; el tablero dice la hora de cierre y no
  una cuenta regresiva, sin número de lote; la hoja no lleva «Lote N» ni «Airbags» (va «Motor»),
  dice kilómetros y no millas, el sello dice «3h 12m» y no «3 h 12 min», suma el botón de contacto y
  el enlace a la ficha, y bajo 600 px el sello no gira (la maqueta lo deja a −3°); las tarjetas
  compactas llevan el origen y la ciudad en un solo chip, fondo papel y no blanco, precio en 700 y
  no 800, y son seis como máximo.
- **Abierto, para decidir o pedir:**
  - **La base local está vacía** (`public.vehicles` con 0 filas, `web.vehiculos` también) desde antes
    de esta tanda: la home local no muestra lotes ni reloj. Los ajustes del 2026-10-10 se midieron
    contra un PostgREST de mentira fuera del repositorio (26 lotes). Para volver a la demo hace falta
    `supabase db reset` en `../crm`; no se tocó.
  - **Ventana de ~12 px (1108–1120) en el titular con el respaldo de Roboto** donde necesita un
    renglón más que Archivo (CLS 0,14); ningún `size-adjust` entre 70 y 76 % la cierra. El respaldo de
    Liberation con su 70 % tiene una igual y más ancha (1108–1144), y a 1024 y 390 px dio CLS 0,14 y
    0,03 con el mismo método. No se tocó; si molesta, el camino es `font-display: optional` en el
    titular o fijar el corte con un `<br>`.
  - **El pie del plano falta en el teléfono** (bajo 600 px) y la bajada del hero se ve a media: es
    el precio de que el reloj entre entero. Sigue en el HTML.
  - **El orden del inventario** es el del listado (destacado, después lo más reciente), no el de
    `enStock` (oficina primero): con 14 unidades en oficina, ese no mostraría ninguna de China.
  - **`og.png` sigue siendo de «Hoja técnica»** (`design/marca.md`, línea 23), y
    `app/opengraph-image.tsx` sigue sobre papel. Para regenerarlos en «Hoja de remate» hace falta:
    decidir la composición (tinta con retícula y titular condensado, o la hoja), un archivo **ttf u
    otf estático** de Archivo condensado en peso 800 (`next/og` no lee `woff2` ni fuentes variables,
    y el repositorio solo tiene el `woff2` variable), respetar solo flexbox y 500 KB, exportar el
    resultado a `public/og.png` (≤ 200 KB, lo cuenta `pnpm presupuesto`) y corregir esa línea de
    `marca.md`.
  - **El modo con puntos del plano** (foto de perfil, hoy nunca activo) no se ajustó al alto de la
    ventana: cuando el CRM marque la foto de perfil hay que medir la primera pantalla de nuevo.
  - **1024 × 768:** la franja termina en 876 px (el reloj sí se ve entero). No estaba en el objetivo.
  - **LCP móvil:** el número ya está bajo 2,5 s, pero la foto del hero pesa 124 KB y tarda 2,4 s;
    bajarla pide miniaturas del lote o fotos más livianas en origen (del CRM o de Storage).
  - **Roboto en un teléfono real:** el `size-adjust` de Roboto se midió con el archivo de
    `@fontsource/roboto` 5.3.0 servido por CSS, no con `local('Roboto')` en Android. Queda por ver en
    un dispositivo que el nombre de la fuente local coincide.
  - De antes, sin cambio: una guía individual no se verificó con datos; la barra de venta de
    `/vehiculos` muestra `fechaSubasta` tal como la escribe el CRM.
- **Resuelto de la lista anterior:** `.claude/rules/secciones.md`, «El hero», ya no dice
  `next/image` con `priority`; las fotos de «Lotes destacados» ya no compiten con la del hero.

**Primera mitad de la home en «Hoja de remate» (2026-10-09).** Hero con plano, franja del reloj y
tablero «Subastas abiertas» están construidos. **Falta la segunda mitad:** la hoja de condición
(«Cada subasta, con su hoja») y el inventario sin remate en tarjetas compactas; «Lotes destacados»
sigue con su formato anterior debajo del tablero, sin tocar.

- **Qué quedó, por cambio:** `6cc43cc` `elegirPortada` (destacado, tres próximos cierres, conteo,
  lote en stock) y `fotoPerfil`; `c5763af` margen `clamp(16px, 3vw, 40px)` en todo el sitio;
  `d7de1dc` interlineado 1.7 y excepciones de `secciones.md`; `cd9695a` hero; `e85820a` plano;
  `0e19dc4` respaldos de Archivo con Liberation Sans; `b1be165` franja del reloj (sustituye a la
  barra de venta **solo en la home**); `6c2bd11` tablero (sustituye a la tira «Cierran hoy», que se
  borró). Decisiones y razones en `docs/DECISIONES.md`, 2026-10-09.
- **De dónde sale todo:** `app/_composicion/portada.ts` elige con la hora dentro de `'use cache'`
  (`cacheLife('minutes')`): hero, franja y tablero están en el shell prerenderizado, sin
  `connection()`. La ruta `/` pasó de 1 h / 1 d a 1 min / 1 h.
- **El plano está en modo de respaldo, siempre.** La base no dice qué foto es el perfil lateral, así
  que `fotoPerfil()` devuelve `null`: foto principal en duotono, sin puntos ni guías, rótulos en
  lista. El modo con puntos está hecho y probado (test de componente, y visto en navegador
  forzando la función); se enciende solo cuando esa función devuelva una URL. **Hace falta del
  CRM:** marcar el ángulo de cada foto (o una columna con la foto de perfil) y exponerlo en
  `web.vehiculos`; hoy `catalog_vehicle_images` y `office_vehicle_images` solo tienen `sort_order`
  y subasta son cinco URLs de Copart sin etiqueta.
- **Medido** (Chromium, base demo local, build de producción; red 1,6 Mbps y CPU ×4 en móvil, 10
  Mbps en escritorio; mediana de 5):
  - **LCP:** el elemento es la foto del plano (`img.remate-duotono`, `fetchpriority="high"`,
    `eager`). Móvil 3996 ms antes del plano → 4000 con plano → 4036 con franja → **3432** con
    tablero. Escritorio 992 → 1000 → 1040 → **984** (el ruido entre corridas es de ±100 ms). La foto demo pesa **126,6 KB** (JPEG de
    picsum; el sitio sirve la URL del lote tal cual, no hay variantes). La home anterior daba 3112 /
    856 ms con otra foto, de 50 KB: no es comparable.
  - **CLS:** 0,0013 móvil y 0,002 escritorio (la home anterior, 0,10 y 0,03: la barra de venta
    aparecía al hidratar).
  - **JS de la home:** 57 → **56 KB** (sale la barra, entra el reloj: 2.008 B, 1.085 con gzip).
  - **Primera pantalla** (fin de la franja / alto de ventana): 1080 / 1080 a 1920; 942 / 800 a
    1280; 1299 / 1024 a 768; 1319 / 812 a 375. Solo entra a 1920: el titular de la ficha (4
    renglones de 7,4vw) no deja lugar a 1280 × 800; la maqueta mide 948 ahí.
  - **Reloj:** sin errores de hidratación; el HTML llegó con 40 s de atraso y se corrigió al
    montar; con `prefers-reduced-motion` cambia sin animación.
  - **Tablero:** toda la fila es el enlace, 71 px de alto en tabla y 170–190 en tarjeta; ninguna
    desborda a 375.
  - 669 tests unitarios; e2e 207 pasan, 13 saltados, y los 3 de portal que piden `psql` fallan como
    siempre.
- **e2e saltados nuevos, con motivo:** «sin subastas abiertas la franja presenta un lote en stock»
  (la demo trae 4 subastas; se vio forzándolo por SQL y lo cubren los tests de componente) y «con
  más de ocho subastas enlaza al catálogo» (la demo trae 4), los dos por dos proyectos.
- **Abierto, para decidir o pedir:**
  - **Android no tiene Arial ni Liberation:** el respaldo de Archivo no se aplica y el titular
    del hero puede cambiar de renglones al llegar la fuente. Arreglado y medido en Linux (CLS 0,11
    → 0,002); el respaldo con Roboto quedó el 2026-10-10 (ver arriba).
  - **LCP móvil sobre el techo de 2,5 s** con estas condiciones de red y la foto demo. Lo que más
    pesa es que las fotos de «Lotes destacados» (323 KB, `lazy`) compiten con la del hero; se
    resuelve al rehacer esa sección, o con fotos de lote más livianas.
  - **Con la página cacheada**, el conteo del hero y el tablero pueden atrasar un minuto (una hora
    para el primer visitante tras un rato sin tráfico). El reloj no.
  - **Una guía individual no se verificó con datos:** la demo no trae guías.
  - `design/marca.md` sigue nombrando el `og.png` como de «Hoja técnica» (discrepancia (e)).
  - `.claude/rules/secciones.md`, «El hero», todavía dice `next/image` con `priority`; desde el
    2026-09-17 las fotos de lote son `<img>` nativo. No se tocó.
  - La barra de venta de `/vehiculos` y la ficha muestra `fechaSubasta` tal como la escribe el CRM
    (en la demo, «2026-08-08» junto a un cierre de octubre). Es de antes.

**Cimientos de «Hoja de remate» (cerrados).** La dirección está en
`design/ficha-hoja-de-remate.md`, con su maqueta `design/maqueta-hoja-de-remate.html` (`81208a7`).
Esta tanda solo toca tokens, tipografía, un bug de CSS y la documentación de arte: ningún componente
ni página cambia.

- **Paso 2 · `text-wrap` sale de la cascada suelta.** `p { text-wrap: pretty }` de
  `design/tokens.css` vive ahora en `@layer base`, así que `whitespace-nowrap` (y `truncate`,
  `text-balance`…) vuelven a mandar sobre un `<p>`. **`max-width: 68ch` de esa misma regla NO se
  movió:** 14 `<p>` llevan `max-w-prose` (65ch) y hoy ganan los 68ch; moverlo los habría
  achicado. Es el mismo defecto de capa (un `max-w-*` sobre `<p>` sigue sin efecto) y queda abierto.
  Prueba: `e2e/estilos-base.spec.ts` (inyecta un `<p class="whitespace-nowrap">` y uno normal en
  una página real; **falla** contra el build anterior con `white-space: normal`, pasa ahora).
  **Medido:** 274 `<p>` auditados (estilo calculado) en 9 rutas × 375/1280 px, 0 con estilo
  distinto; 18 capturas completas idénticas pixel a pixel.
- **Paso 3 · cuatro tokens y sus contrastes.** `--reticula`, `--reticula-fina`, `--ok-sobre-noche`
  y `--aviso-sobre-noche` en `design/tokens.css` (nada los usa todavía). Los colores llegan a 4.5:1
  sin ajuste (peor caso 5.68:1 y 5.90:1 sobre el fondo del badge al 28 %); `--sobre-tinta` da
  6.42:1 y el .62 de noche da 4.15:1 sobre tinta, que no alcanza. Tabla completa en
  `docs/DECISIONES.md`. **Encontrado:** el comentario de `--sobre-tinta` decía 6.9:1, mentira;
  corregido en `tokens.css`. `design/direccion-de-arte.md:48` todavía lo repite (paso 5).
- **Paso 4 · Archivo con eje de ancho y los roles del hero.** Archivo pasa a un woff2 local
  recortado (`src/app/fonts/`, 78 468 B; `next/font/google` con `wdth` daba 90 KB y 121,4 KB en
  total, sobre el tope; ver `docs/DECISIONES.md`). Los ocho roles de la ficha viven en
  `design/tokens.css` como clases `remate-*` en `@layer components` (`titular`, `titulo-seccion`,
  `reloj`, `titulo-hoja`, `precio-ancla`, `rotulo`, `dato`, `cuerpo`); ningún componente los usa.
  - **Medido:** `font-stretch: 62%` = 764 px, `100%` = 1154 px, `125%` = 1474 px (frase de 56
    caracteres a 32 px, peso 800). Fuentes de la home transferidas: **Archivo 78 468 B + JetBrains
    Mono 31 340 B = 109 808 B = 107,2 KB** (tope 110). CLS de la home: 0 móvil y 0,0002 escritorio,
    antes y después. `pnpm presupuesto` en verde (home 57 KB de JS, igual).
  - **Cambio visible, declarado:** el texto de todo el sitio sale 2–3 % más angosto (otra versión de
    Archivo); páginas hasta 84 px más bajas a 375 px. Las capturas no se versionan.
  - **`/vehiculos` en escritorio:** CLS 0,0009 → 0,0136 (un bloque pierde un renglón al cargar
    Archivo). No tocado.
  - **Prueba nueva:** `e2e/estilos-base.spec.ts` verifica el eje de ancho y que las fuentes de la home
    pesen ≤ 110 KB; es la primera medición automática de peso de fuentes.
- **Paso 5 · `design/direccion-de-arte.md` integra la ficha** (2026-10-09). Reemplazadas la
  cabecera, «Tokens», «Movimiento», «El truco», «Rupturas declaradas» y «Presupuesto», y la
  estructura de la home (subastas primero). Las reglas por pantalla quedan como estaban; las demás
  secciones son byte a byte las de antes. La ficha queda marcada como integrada y no se edita.
  **Las discrepancias (a) a (d) se resolvieron el 2026-10-09** (barra de venta, margen,
  interlineado y `secciones.md`; ver arriba y `docs/DECISIONES.md`) y el `NO` sobre noche está medido.
  Sigue abierta (e): `design/marca.md` nombra el `og.png` como de la dirección «Hoja técnica».
- **Sin cambio visual verificable en las rutas con datos.** La base que sirve el sitio en esta
  máquina no tiene lotes publicados: `/comparar` redirige a `/vehiculos` y la ficha cae en no
  encontrado, así que esas dos capturas son del estado vacío. Para ellas queda la revisión del
  código: el único `<p>` con una utilidad de las que antes se anulaban es
  `secciones/comparar/tabla-comparacion.tsx:87` (`line-clamp-2`, que no toca `text-wrap`).
- **Esquivadores del bug, sin refactorizar (a pedido).** Ya no hacen falta, funcionan igual, y
  conviene devolverlos a `<p>` cuando alguien toque esos archivos:
  - `src/features/catalogo/componentes/tabla-vehiculos-celdas.tsx` — `CeldaPrecio`: `<div>` con
    `whitespace-nowrap` (comentario en la línea 90).
  - `src/shared/ui/precio-lote.tsx` — `AnclaPrecioLote`: la cifra va en `<div>` (comentario en el
    docblock, línea 55).
  - `src/secciones/comparar/secciones-tabla-comparacion.tsx` — la celda ancla de precio: `<div>`
    (comentario en la línea 27).

**Tercera tanda: el plan de `design/arquitectura-informacion-catalogo.md` queda completo (pasos 10,
11, 12, 13 y 14), esta sesión.** `/vehiculos` y `/comparar` están hechos según el documento, salvo
lo listado en «Falta» abajo.

- **10 · Secciones** (`33902a7`). `construirSeccionesComparacion` (Precio, Disponibilidad, Vehículo,
  Condición de subasta; cada una un `<tbody>` con `rowgroup`). «No aplica» (campo que el origen no
  tiene) distinto de «Sin dato» (lo tiene y vino vacío); una fila se oculta cuando ningún lote tiene
  el dato. Suma transmisión, combustible, tracción y motor. El precio sale de la cabecera.
- **11 · Quitar, agregar, contactar** (`2377321`). Quitar y Agregar son enlaces de servidor;
  `hrefQuitarDeComparacion`/`hrefCatalogoConSeleccion` (puras, con test). Un `BotonContactar` por
  columna con `vehiculoId` + `origen` y fuente `listado` (sin migración). La redirección por menos
  de 2 lotes conserva `?comparar=` con los que sí resolvieron.
- **12 · Solo diferencias** (`b09aba7`). Casilla nativa + `:has()` en `globals.css`; oculta filas
  `[data-coincide]` y secciones sin diferencias. Cero JS: el paso toca solo Server Components y CSS,
  ningún módulo cliente.
- **13 · e2e** (`7522232`). `e2e/vistas-catalogo.spec.ts` (catálogo) y `e2e/comparador.spec.ts`
  (`/comparar`), con `e2e/ayudas-lotes.ts` (lotes por PostgREST). `recorrido-catalogo.spec.ts` ajustado:
  Lista y Rejilla también muestran la casilla de comparar.
- **Medido** (Chromium, base demo local): `/comparar` 54,53 KB de JS (el script lo redondea a 55;
  antes del paso 11 decía 54 — el único módulo cliente tocado es `BotonContactar`, que ganó
  `ancho="columna"`; techo 180); `/vehiculos` 74,99 KB; 548 tests unitarios; suite e2e **170
  pasan, 9 saltados, 0 fallos** en cuatro corridas seguidas (con `psql` disponible, ver
  «Descubierto»), y 167 pasan con los 3 de portal fallando en las ocho corridas en que no lo estaba.
- **Falta (no está en ningún paso 10–14):**
  - **Decisión 5, subastas vencidas — del CRM.** Pedirle que `web.vehiculos` no publique un lote
    `usa` pasado su `fin_subasta_utc`. Mientras tanto el sitio las manda al final como «Cerrada»
    (`docs/DECISIONES.md`); con 12 o más vencidas la primera página es solo «Subastas cerradas».
  - **Decisión 10, fotos con `cache-control: no-cache` — del CRM.** Pedirle `cache-control` largo
    en los buckets públicos de Storage (los nombres llevan hash). Hasta entonces cada visita revalida
    cada foto.
  - **Foto en blanco del Frontier en `/comparar`: no se reprodujo.** El diseño elimina las tres
    causas (eager, dimensiones, «Sin foto») y hay un e2e que falla si una foto de cabecera no carga.
    No hay prueba en WebKit/Safari (falta una dependencia del sistema, pide `sudo`). Si reaparece,
    hace falta navegador, dispositivo, hora y captura.
  - **Los `fetch` a Supabase no tienen timeout.** Con el backend aceptando la conexión y sin
    responder, `ajustes` en el layout agota los 50 s de Next y la ruta da 500 (reproducido con
    PostgREST pausado). Sin tocar; afecta a todo el sitio, no al catálogo.
  - **`thead` pegado vertical y sombra de scroll en `/comparar` (E.2/E.3): no hechos.** El
    contenedor con `overflow-x: auto` ancla el `sticky` vertical a sí mismo y las filas llevan fondo
    opaco, que tapa la sombra. En estrecho con 3 lotes solo hay la línea «Deslizá…».
  - **Límite del RPC `web.solicitar_asesor` (CRM):** una segunda solicitud con otra unidad mientras
    la anterior sigue abierta devuelve el mensaje con el lote nuevo, pero la solicitud guardada
    conserva el primero.
  - **Tracción y motor no se traducen:** son texto libre del CRM (en China ya llegan en español).
    «Ningún valor técnico llega sin traducir» vale para transmisión y combustible.
- **Hallazgos contra el documento:** (1) «Ver ficha» y «Ver las N fotos en la ficha» son un solo
  enlace (el segundo, con más de una foto; con una o ninguna, el título ya lleva a la ficha). (2) La
  ubicación de un lote de China es «No aplica» y un lote de China nuevo sin km dice «0 km»: el
  documento no lo decía. (3) El «Estado» usa `formatearTiempoRestante` («Cierra en 9h 12m»), no «9 h
  12 min». (4) El patio de la subasta va en todos los tramos de la Lista, no solo en el muy amplio.
  (5) `/comparar` con menos de 2 lotes responde 200 con el `NEXT_REDIRECT` en el cuerpo (streaming),
  no un 307: ya era así antes, el destino sí es el correcto.
- **Descubierto sobre la marcha:** tras cargar la base demo hay que **borrar `.next` y reconstruir**:
  el caché de `'use cache'` sobrevive a `next build` y dejó `/asesores` vacío (3 fallos de e2e que no
  eran del código). Y **`psql` no está en el host**: los tres specs de portal que lo usan fallan con
  `spawnSync psql ENOENT`; corren con un sustituto que hace `docker exec supabase_db_ip psql`.
  `recorrido-contacto.spec.ts` falló 3 veces (navegar a `/vehiculos` desde el menú no llegó en 5 s)
  justo tras reconstruir y reiniciar el servidor, y no se reprodujo en ocho corridas completas ni en tres del spec solo: sin
  causa confirmada, no se marcó como inestable. El flake de «combinado con una faceta» no reapareció.
- **e2e saltados, con motivo (base demo):** `un lote sin foto dice «Sin foto»` y `el estado «Sin
fecha» se ve en el lote` (la demo no trae un lote sin imagen ni una subasta sin cierre; los dos
  pasan al forzarlos por SQL en la base local), y los cinco de antes: «destildarla…» y «Consultar
  precio…» (×2 proyectos, necesitan un lote sin precio publicado) y el del drawer de
  `recorrido-asesor.spec.ts`, que solo corre en móvil.

**Segunda tanda del plan de `design/arquitectura-informacion-catalogo.md` (pasos 4, 8, 6, 7 y 5),
esta sesión.** El catálogo `/vehiculos` quedó completo según el documento; el comparador y los e2e
los cerró la tercera tanda, arriba.

- **4 · Estado de remate** (`3475262`, `f7abf60`). `entities/vehiculo/estado-remate.ts`
  (`estadoRemate(vehiculo, ahoraMs)`: `abierta`, `sin-fecha`, `cerrada`, `stock-oficina`,
  `stock-china`; el cierre en este instante ya es `cerrada`; el tipo vive en `shared/tipos/dominio.ts`).
  `shared/etiquetas-tecnicas.ts` traduce transmisión y combustible. El chip de oficina dice
  «Disponible · ciudad» en las tres vistas y en la cabecera de la ficha.
- **8 · Tarjeta** (`14887a4`). Sobre la foto solo origen y chip con placa y, en `abierta`, el badge
  rojo; «Sin fecha» y «Cerrada» pasan a la línea de condición; título `line-clamp-2`; el patio de EE. UU.
  sale de la tarjeta; casilla de 44×44. `LoteVehiculo` gana `estado`.
- **6 · Tabla** (`1e6496b`). Cuatro columnas (Vehículo fija · Puesto en Bolivia · Estado ·
  Condición), anchos por container query, sombra de scroll, `thead` pegado desde 860 px.
- **7 · Lista** (`cdb19b9`). Enlace estirado + casilla hermana (44×44), condición completa, patio de
  la subasta, cuatro tramos (`.lote-lista` en `globals.css`). `CondicionLote` compartida con la Tabla.
- **5 · Grupos** (`cc964c5`). `agruparPorRemate`/`agruparSegunOrden` y `SeccionGrupo`; solo con
  `orden=cierre`. Las vencidas van al final como «Cerrada».
- **Medido** (Chromium, base demo local, columna de resultados 338/403/874/1034 px a 375/768/1280/
  1920): el precio del primer lote queda dentro del viewport a 375 y a 768 sin desplazar; a 1280 y
  1920 la tabla no desplaza y el `thead` queda en `top: 0` tras bajar 600 px; ningún rango parte en
  dos renglones desde medio; `/vehiculos` 75 KB de JS; 49 e2e de catálogo y asesor pasan (5 saltados
  de antes, por falta de lotes sin precio).
- **Hallazgos contra el documento:** el rango a `--paso-1` mide 223 px (la columna de precio de muy
  amplio pasó de 216 a 256); `p { text-wrap: pretty }` de `tokens.css` anula `whitespace-nowrap`
  (la cifra va en un `div`); el enum de transmisión del CRM tiene seis valores, no tres, y el
  combustible llega en inglés en oficina y China (`etiquetaCombustible`, fuera del plan); el enlace
  estirado de la Tabla cubre solo la celda de Vehículo (la celda `sticky` es posicionada); el
  reparto en grupos es por página, así que con 12 o más vencidas la primera página sigue siendo solo
  «Subastas cerradas» (`docs/DECISIONES.md`).
- **No verificado visualmente:** el estado `sin-fecha` y «cierra hoy» no existen en la base demo;
  se forzaron en la base local por SQL (descartadas con `supabase db reset`) y se vieron en las tres
  vistas. Sin foto en la miniatura de la Tabla: solo por test.
- **Pendiente de esta tanda — resuelto:** `e2e/vistas-catalogo.spec.ts` (paso 13) se escribió en la
  tercera tanda y las mediciones de este informe pasaron a la suite.

**Primera tanda del plan (pasos 9, 1, 2 y 3).**

- **9 · `/comparar` llena su contenedor** (`5dc7ff6`). La tabla declaraba `table-layout: fixed`
  sin `width`; ahora lleva `w-full` y un `min-width` de 112 px por columna. A 1280 y 1920, con 2 y
  con 3 lotes, la tabla mide exactamente lo mismo que su contenedor (1175,6 y 1335,6 px; antes 592
  y 816). Fotos de cabecera `eager`, con `width`/`height`, 64 px de alto en estrecho y 96 desde
  medio (tramos del contenedor: 640 y 860 px, container queries); sin imagen, lámina punteada con
  «Sin foto». **No verificado en navegador con datos reales:** la base demo no tiene ningún lote
  sin imagen; el caso lo cubre `tabla-comparacion.test.tsx`.
- **1 · Rejilla por defecto en todas las pantallas** (`09324a6`). `vista` es
  `withDefault('rejilla')`; `app/_composicion/vista-catalogo.ts` desaparece. `esDispositivoMovil()`
  solo decide panel lateral o drawer de filtros. Ningún enlace servido escribe `vista=rejilla`; una
  URL vieja que lo trae se pinta igual. Decisión de no recordar la vista: `docs/DECISIONES.md`.
- **2 · Canónica única** (`6de4dce`). `/vehiculos` declara `canonical` a `/vehiculos`, sin query,
  para cualquier combinación de parámetros. `/a/[handle]` y el resto no se tocaron.
- **3 · Selector de vista accesible** (`9aa6219`). Tres enlaces en un `<nav>`, `aria-current`,
  orden Rejilla · Lista · Tabla, 44 px de alto, icono SVG en línea. `VISTAS_CATALOGO` pasa a ese
  orden. El e2e que recorría el selector se actualizó, y su helper ahora elige un asesor con
  WhatsApp (con la base demo el primero era `miguel-torrez`, sin número: la ruta daba 404).
- **Pendiente de estas tandas — resuelto:** la regresión de la canónica tiene e2e propio
  (`vistas-catalogo.spec.ts`) y `design/direccion-de-arte.md` describe el comparador nuevo
  (secciones, Quitar/Agregar, contacto por vehículo, solo lo que cambia).

**Un error de lectura de asesores ya no se guarda como «no hay asesores»** (esta sesión).
`asesorRepositorio.listar()` y `porHandle()` lanzan `ErrorDeAsesores` dentro de `'use cache'`; Next no
cachea la excepción (verificado en `use-cache-wrapper.js`/`cache-handlers/default.js` de 16.3.4 y en
vivo). Decisión y alternativas en `docs/DECISIONES.md`, 2026-10-09.

- `/asesores` y el bloque «Equipo» de home (ahora `app/_composicion/equipo.tsx`, tras `<Suspense>`)
  atrapan fuera de la función cacheada y muestran `shared/ui/asesores-error.tsx`: «No pudimos cargar
  al equipo en este momento.» + «Reintentar». Distinto del vacío real. `await connection()` antes de
  renderizarlo evita que una falla durante el build se congele en el HTML.
- `generateStaticParams` de `/a/[handle]` atrapa y devuelve `[]`. `sitemap.ts`, el perfil y su
  metadata **no** atrapan: con la base caída dan 500 en vez de una respuesta vacía cacheada.
- README: sección «Ver asesores en local» (condiciones de `web.asesores` + filtro del sitio,
  `pnpm db:reset:demo`, activación en el CRM y secretos de Vault).
- **Verificado:** lint (`--max-warnings 0`), typecheck, 385 tests (7 nuevos,
  `infra/repositorios/asesores.test.ts`), `pnpm presupuesto` en verde. En vivo, contra la base local
  con `db:reset:demo`: `/asesores` 3 tarjetas, `/a/miguel-torrez` 404 (sin WhatsApp); con la URL de
  Supabase muerta, el mensaje de error y nunca el vacío; con PostgREST pausado y luego reanudado en el
  mismo proceso, la página volvió a mostrar las 3 tarjetas (el error no se cacheó). Base local
  restaurada con `supabase db reset`.
- **Mismo patrón «error → vacío/null» en función cacheada, SIN tocar** porque cambiarlo cambia lo que
  hace una página (de estado vacío a 500 o a error de layout) y necesita su propio manejo:
  `ajustes.obtener` (`max`, alimenta el layout raíz: un error queda guardado **como el más largo de
  todos** y el layout no tiene frontera), `guias.listar`/`porSlug`, `preguntas.listar`, y en
  `vehiculos`: `listar` (error → `{datos: [], total: 0}` **a propósito**, documentado con
  `docs/CONVERSION.md`), `porSlug`, `destacados`, `masReciente`, `proximosCierres`,
  `proyeccionFaceta`, `conteoPorOrigen`. `eventos` y `solicitudes` no cachean: sin defecto.
- **Encontrado de paso:** los fetch de Supabase no tienen timeout. Si el backend acepta la conexión
  y no responde, `ajustes` en el layout agota los 50 s de Next y la ruta da 500 (reproducido con
  PostgREST pausado). No tocado.

**El sitio ya sabe pintar y filtrar el precio como rango real cuando el CRM prenda el switch, esta
sesión — pero el switch (`web_settings.show_price_ranges`) sigue apagado y este repositorio no lo
tocó.** El CRM (`../crm`) migró `web.vehiculos`: `precio_usd` pasa a ser el PISO de un rango sellado
contra fórmula y tipo de cambio, suma `precio_hasta_usd` (techo, NULL sin rango) y publica
`precio_bob`/`precio_bob_hasta` en los tres orígenes (antes solo oficina); `compra_inmediata_usd`
pasa a NULL siempre. Detalle completo y las cuatro decisiones no obvias en `docs/DECISIONES.md`,
2026-09-17.

- **Tipos regenerados** (`pnpm gen:types:local` contra la base local de `ip`, que ya tenía la
  migración aplicada) — `src/shared/tipos/web.ts`.
- **`entities/vehiculo/mapper.ts` y `tipos.ts`** mapean `precioHastaUsd`/`precioBobHasta`;
  `precioBob`/`precioBobHasta` se mueven a `VehiculoBase` (ya no difieren por origen);
  `compraInmediataUsd` se elimina del dominio entero, no solo del mapper.
- **`shared/precio.ts`: `formatearPrecioUsd`/`formatearPrecioBob` ganan un segundo parámetro
  opcional** (el techo). Con techo, se muestra el rango real tal cual, sin el margen de
  `calcularRangoPrecio` (que sigue existiendo para cuando el techo es NULL — switch apagado, o un
  vehículo cuyo sello no coincide). Formato sin cambios: `$us`/`Bs`, mismo separador de miles.
- **Todos los puntos donde el sitio pinta un precio** pasan el techo nuevo: `precio-lote.tsx`
  (tarjeta/lista/tabla), `panel-accion.tsx` (ficha, las dos monedas), `cierran-hoy.tsx`,
  `tabla-comparacion.tsx`/`filas-comparacion.ts` (comparador). La línea «Compra inmediata» de la
  tarjeta y de la ficha desaparece (código muerto, ya no dato oculto) — `design/direccion-de-arte.md`
  corregido primero, como pide la skill `seccion`.
- **`entities/vehiculo/filtro-precio.ts` (nuevo): el filtro de precio pasa a solapamiento de
  intervalos** (`precio_usd <= precioMax AND precio_hasta_usd >= precioMin`, con `precio_usd` de
  respaldo cuando el techo es NULL). Vive en `entities/`, no en `infra/repositorios/vehiculos.ts`
  que la consume, porque ese archivo instancia `supabasePublico` a nivel de módulo y explota en
  Vitest sin credenciales — la función es pura, no necesita esa base para testearse.
  `infra/repositorios/vehiculos.ts#aplicarRangoPrecio` la usa para las dos ramas
  (`incluirSinPrecio` en `true`/`false`); el `OR precio_usd.is.null` que preserva los lotes sin
  precio se mantiene igual.
- **`entities/vehiculo/orden.ts`**: comentario nuevo, cero cambio de código — ordenar por precio
  ahora ordena por el piso del rango.
- **Verificado:** `pnpm typecheck && pnpm lint && pnpm test (378 tests, 20 nuevos) && pnpm
presupuesto` (que corre `next build`) en verde — `/vehiculos` se mantiene en 75 KB de JS,
  `/a/[handle]` en 73 KB, sin componente cliente nuevo. `entities/vehiculo/filtro-precio.test.ts`
  trae un intérprete mínimo del subconjunto de sintaxis PostgREST usado (`and`/`or`/`gte`/`lte`/
  `is.null`) para fijar la SEMÁNTICA de solapamiento contra filas simuladas, no solo el string —
  incluye el caso que el prompt pidió (rango 18.000–22.000, filtro «hasta 20.000», aparece) y el
  caso espejo que sí falla contra un filtro de un solo valor (rango 18.000–22.000, filtro «desde
  21.000», aparece por el techo aunque el piso quede debajo). **Revisión visual con Playwright real**
  contra `pnpm build && pnpm start` con datos de la base local (todas las filas con `_hasta` en NULL
  hoy, confirmado por consulta directa): `/vehiculos` en Tabla y Rejilla, una ficha `usa` y una
  `oficina` (bolivianos incluidos) se ven idénticas a antes de esta sesión — ninguna columna `_hasta`
  llena disponible para probar sin prender el switch o insertar datos en la base compartida de `ip`,
  ninguna de las dos autorizada por el prompt; el caso "rango lleno" se verificó con tests de
  componente (`tarjeta-vehiculo.test.tsx`, `panel-accion.test.tsx`, `filas-comparacion.test.ts`) que
  sí controlan `precioHastaUsd`/`precioBobHasta` a mano.
- **Dónde para:** no se prendió `show_price_ranges` (vive en la base, lo prende el dueño), no se
  tocó el repositorio `ip` ni se aplicó nada contra producción. No se agregó automatización de CSS
  crítico ni de LCP (fase 5, sin relación con esta tarea).

**`/vehiculos` y `/a/[handle]` ya no desbordan a 1440/1280px: el panel de filtros tenía ancho
elástico, no fijo, y le ganaba el reparto a los resultados.** Medido con Playwright antes de tocar
nada (pedido explícito del prompt): a 1440px el panel medía 617.8px de 1440 (declaraba
`flex-[1_1_250px]`, no una base fija), los resultados quedaban en 687.8px, la tabla forzaba
`scrollWidth` de 1320px contra un `clientWidth` de 686px, y «Puesto en Bolivia» quedaba a 633px
fuera de pantalla siempre — no solo en móvil.

- **Panel de filtros a ancho fijo de 270px** (`w-67.5 shrink-0`, `filtros-catalogo.tsx`), ya no
  elástico. Las etiquetas largas de faceta ahora envuelven dentro de los 270px en vez de ensanchar
  la columna (`campos-filtro.tsx`, un `<span>` con `min-w-0` alrededor del texto de cada opción).
- **Una sola barra de controles**: buscador, orden y vista en la misma fila desde 768px
  (`app/vehiculos/page.tsx`, `app/a/[handle]/page.tsx`). El orden pasa de ser una lista de seis
  enlaces en línea (no cabía) a un `<details>`/`<summary>` nativo (`selector-orden.tsx`) — mismo
  patrón que cada faceta del panel, cero `'use client'` nuevo, el `<summary>` muestra el criterio
  activo. Se le subió el `z-index` al desplegable (`z-20`) porque el `thead` pegajoso de la Tabla
  (`z-10`) le tapaba la primera fila.
- **Presupuesto de columnas de la Tabla**, documentado en `design/direccion-de-arte.md` antes de
  escribirse: nueve columnas en vez de trece, con `table-fixed` y un `<colgroup>` de anchos
  explícitos (`ColgroupTabla`, `tabla-vehiculos-encabezado.tsx`) en vez de dejar que el contenido
  decida. Año y Km se funden en una línea de ficha bajo el título (pierden su columna y su flecha de
  orden propia — se ordena igual, solo que desde el `<summary>` de arriba); Daño y Código de título
  se funden en «Condición»; R&A y Llave se funden en una celda con los dos badges declarativos uno
  debajo del otro. Ubicación pierde su columna en esta vista únicamente (sigue en la ficha y en la
  tarjeta de Rejilla) — «Puesto en Bolivia» ya la compensa en el precio final, y esto alinea a la
  Tabla con la vista Lista, que tampoco la muestra. La regla dura: «Puesto en Bolivia» nunca se
  sacrifica, todo lo demás se funde o se recorta primero.
  - **Encontrado midiendo, no adivinando**: los primeros anchos de columna (a ojo) desbordaban en la
    práctica — el badge «✓ Enciende y anda» sin envolver mide 168px, no los ~110px estimados, y el
    texto de daño más largo del inventario real (`Minor Dent/Scratches`) rompía a mitad de palabra
    con `overflow-wrap: break-word` en una celda de 72px de contenido. La celda de R&A/Llave subió a
    192px (sigue siendo menos que las dos columnas separadas de antes) y la de Daño/Título pasa a
    truncar con `…` y `title` en vez de envolver — una columna de condición no necesita la misma
    tolerancia a dos líneas que el título del vehículo.
- **Verificado con Playwright contra `pnpm build && pnpm start`**, a 1440/1280/1024/390px en las dos
  rutas: a 1440 y 1280, `scrollWidth === clientWidth` en `<html>`, «Puesto en Bolivia» visible sin
  scrollear (874px de tabla contra 876px de resultados a 1280 — ajustado), panel en sus 270px, barra
  de controles en una fila. A 1024, deliberado: los resultados quedan en ~640px y la tabla (mínimo
  860px) se desplaza sola con su propio `overflow-x-auto`, sin overflow de página. A 390 con user
  agent móvil real (Playwright con UA de escritorio no dispara `esDispositivoMovil()`, que es
  heurística de servidor): drawer intacto, sin overflow de página, la barra de controles pasa a
  varias filas como permite el diseño. `pnpm lint && typecheck && test (365, sin tests nuevos — no
se tocó `entities/`ni`shared/precio.ts`) && presupuesto` en verde; `/vehiculos` se mantiene en
  76 KB de JS, `/a/[handle]` sube de 73 a 74 KB (bytes de markup, cero JS nuevo). `pnpm test:e2e`:
  73 pasan en escritorio y móvil (incluida toda `recorrido-catalogo.spec.ts`), los mismos tres specs
  de portal que ya fallaban por falta de `SUPABASE_DB_URL` en este entorno siguen fallando por lo
  mismo — no relacionado con este cambio. No se tocó `e2e/`.
- **Dónde para:** no se rediseñó Lista ni Rejilla (el ancho fijo del panel no las rompió). No se
  tocó `e2e/`. No se empezó ninguna fase nueva de `docs/PLAN.md`.

**La suite de Playwright cubre el inventario rediseñado, y el rediseño del catálogo queda cerrado:
no falta nada de `docs/PLAN.md` en esa fase.** Las cinco piezas de las últimas sesiones —tarjeta de
precio de dos niveles y color por origen, Lista/Tabla como variantes de densidad, filtro de precio
renombrado con «incluir sin precio», buscador de texto, y las tres vistas en `/a/[handle]`— ya
estaban en `src/`; lo que faltaba era que `e2e/` las ejercitara de verdad. Esta sesión no tocó
`src/` salvo el bug real que encontró un test, anotado más abajo.

- **`e2e/recorrido-catalogo.spec.ts` (nuevo)** cubre, en los dos proyectos de Playwright (escritorio
  y móvil): el buscador (no navega hasta enviar, sobrevive a recargar, convive con una faceta en la
  URL y en los chips, resetea a la página 1 al buscar desde la 3, una coma y un paréntesis no rompen
  la consulta, sin resultados cae en el vacío con «Buscalo por mí»); las tres vistas de
  `/a/[handle]` (se alcanzan desde el selector, ninguna muestra casilla de comparar ni bandeja — a
  diferencia de la Tabla de `/vehiculos`, que sí); la faceta «Puesto en Bolivia (USD)» (el nombre, y
  que la casilla «Incluir lotes sin precio publicado» aparece recién con un rango puesto); y que la
  franja «¿Qué incluye puesto en Bolivia?» está solo al pie de `/vehiculos`, nunca en `/a/[handle]`
  ni en home. `Toyota` es el término de búsqueda de todos estos casos porque es real: varios lotes
  `usa` publicados de la base local lo llevan en el título, confirmado antes de escribir el spec.
- **`e2e/ayudas-panel-filtros.ts` (nuevo):** `panelFiltros`/`faceta`/`cerrarPanelSiEsDrawer` se mudan
  acá desde `recorrido-asesor.spec.ts` para que el spec nuevo los reuse sin duplicarlos —
  `recorrido-asesor.spec.ts` hubiera pasado las 300 líneas del proyecto sumando ahí las cuatro cosas
  nuevas en vez de a un archivo propio.
- **Dos casos quedan escritos pero saltados, a propósito, con la misma decisión para los dos:**
  «destildar "incluir sin precio" saca el lote sin precio de los resultados» y «un lote sin
  `precio_usd` muestra "Consultar precio"». Hoy, tras un `supabase db reset` local, los 26 lotes
  publicados (8 usa, 4 china, 14 oficina) tienen `precio_usd` no nulo — confirmado contra la base
  local, no solo contra la nota ya existente sobre los 8 de usa. **Decisión:** no se siembra un lote
  sin precio para forzar el caso — tocaría el seed del CRM, otro repositorio, fuera de esta tarea,
  aunque exista el precedente de haberlo hecho ahí para el sexto/séptimo código del portal. Queda
  anotado en `docs/PENDIENTES-CRM.md` y los dos tests se saltan solos con un mensaje explícito,
  mismo criterio que el asesor sin whatsapp de `recorrido-asesor.spec.ts` — no es un fallo
  silencioso. La lógica de «Consultar precio» ya tenía test de componente (`shared/precio.test.ts`,
  `shared/ui/tarjeta-vehiculo.test.tsx`) que sí simulan `precioUsd: null`.
- **Bug real encontrado y corregido en el test, no en `src/`:** `recorrido-contacto.spec.ts`
  («cerrar con Escape y volver») fallaba de forma reproducible (no un flake) desde que la cabecera
  plegó su menú móvil en un `<dialog aria-label="Menú">` propio (sesión anterior, «La cabecera se
  pliega en un drawer lateral»). Ese `<dialog>` vive siempre en el DOM, cerrado, a cualquier ancho —
  `document.querySelector('dialog')` sin filtro agarraba ese primero (aparece antes en el documento,
  en la cabecera) en vez del de confirmación abierto, y leía como "fuga de foco" un foco que en
  realidad estaba bien atrapado. La trampa de foco real nunca estuvo rota. Corregido a
  `document.querySelector('dialog[open]')`.
- **Verificado contra un build real** (`pnpm test:e2e`, que corre `next build && next start -p
3001`, `ss -ltnp | grep 3001` limpio antes y después): 21 casos nuevos en `recorrido-catalogo.spec.ts`
  en verde en los dos proyectos, 4 saltados con su razón (los dos de arriba, ×2 proyectos);
  `recorrido-asesor.spec.ts` y `recorrido-contacto.spec.ts` en verde en los dos proyectos tras el
  fix; el resto de `e2e/` en verde también (los tres specs de portal que exigen `SUPABASE_DB_URL`
  fallan en este entorno de shell por no tenerla seteada — no relacionado con este cambio, y
  `docs/PLAN.md` prohíbe tocar esos cinco specs). `pnpm lint && typecheck && test (365 tests, sin
tests nuevos — no se tocó `src/`) && presupuesto` en verde; `/vehiculos` sigue en 76 KB de JS,
  `/a/[handle]` en 73 KB, sin cambio (`e2e/` no cuenta para el presupuesto).
- **Revisión de notas viejas pedida al cerrar esta fase:** ninguna quedó falsa. El comparador de
  Rejilla, el default de vista por dispositivo y el copy de «Ver resultados» sin conteo ya estaban
  corregidos en sesiones anteriores (entradas correspondientes más abajo) y siguen siendo ciertos.
- **Dónde para:** no se tocaron los cinco specs del portal, ni `playwright.config.ts` (sin
  `testIgnore` nuevo), ni ninguna ruta de `src/` fuera del fix puntual de arriba — que es `e2e/`, no
  `src/`. No se empezó ninguna fase nueva de `docs/PLAN.md`.

**Lista y Tabla dejan de tener su propio diseño de precio y de origen: ahora son variantes de
densidad de la jerarquía de la tarjeta, y `/vehiculos` gana la franja «¿Qué incluye puesto en
Bolivia?» al pie, esta sesión.**

- **El bloque de precio de dos niveles y el sistema de origen se extraen de la tarjeta a
  `shared/ui/`**: `precio-lote.tsx` (`BloquePrecioLote`, y sus dos mitades por separado
  `ReferenciaPrecioLote`/`AnclaPrecioLote`, que usa la Tabla en columnas distintas),
  `badges-condicion-usa.tsx` y `origen-vehiculo.tsx` (`ETIQUETAS_ORIGEN`, `COLOR_ORIGEN`,
  `ChipEstadoOrigen`). `shared/ui/tarjeta-vehiculo.tsx` queda igual por fuera (mismo test suite en
  verde sin tocar un solo `expect`) pero importa las tres piezas en vez de definirlas.
- **Lista** (`secciones/catalogo/lista-vehiculos.tsx`): el ancla «Puesto en Bolivia» es ahora el
  número dominante de la fila (antes era `text-tinta` chico), la referencia va chica y gris arriba
  cuando existe, y el origen se lee por color y por `ChipEstadoOrigen` en vez de dos badges
  genéricos que en China/oficina mostraban «—»/«—».
  Sigue sin casilla de comparar.
- **Tabla** (`features/catalogo/componentes/tabla-vehiculos.tsx`): suma la columna **Valor en
  origen** (el nivel de referencia, nueva) delante de **Puesto en Bolivia** (renombrada de
  «Precio», visualmente por delante — Archivo 700 vs. mono chico en `--tenue`). R&A/Llave pasan a
  los badges declarativos de la tarjeta; en China/oficina, donde son estructuralmente `null`, las
  dos celdas se funden en una con `colSpan` y muestran el `ChipEstadoOrigen` en vez de dos guiones.
  `min-width` de la tabla sube de 1080 a 1320px para las dos columnas nuevas.
- **Franja «¿Qué incluye puesto en Bolivia?» (nueva, `secciones/catalogo/franja-puesto-en-bolivia.tsx`
  - `shared/pasos-puesto-en-bolivia.ts`)**, al pie de `/vehiculos` únicamente. Cuatro pasos sin un
    solo número (precio en origen, flete y seguro, impuestos e internación, trámites y placa), cierra
    con «Es un estimado. El asesor confirma el monto final antes de ofertar» — sin exclamación. Server
    Component puro. Diseñada en `design/direccion-de-arte.md` antes de escribirse.
- **Bug encontrado y corregido durante la pasada visual**: un primer intento de evitar que los
  badges declarativos («✓ Enciende y anda») se partieran a mitad de palabra en la Tabla usó
  `whitespace-nowrap` dentro del componente compartido `BadgeCondicion` — funcionaba en la Tabla,
  pero en la Lista a 390px el mismo cambio hacía que el badge, ya sin poder envolver, se saliera de
  su columna angosta y se superpusiera al bloque de precio vecino. Revertido del componente
  compartido; el `whitespace-nowrap` quedó solo en las dos `<td>` de la Tabla, donde el scroll
  horizontal ya absorbe cualquier ancho extra.
- **Verificado**: `pnpm lint && typecheck && test (365, sin tests nuevos — la extracción no cambia
comportamiento y los componentes de `shared/ui/` nuevos no exportan función pura) && build &&
presupuesto` en verde. `/vehiculos` se mantiene en 76 KB de JS, `/a/[handle]` en 73 KB — cero
  `'use client'` nuevo. **Pasada visual con Playwright real** (sí había navegador disponible esta
  vez): `pnpm build && pnpm start`, capturas a 1440 y 390px de `/vehiculos?vista=lista`,
  `?vista=tabla`, `/a/sofia-ramos` con las dos vistas, y la franja — incluida la Tabla con scroll
  horizontal propio a 390px sin romper el layout de la página. Las fotos de picsum.photos usadas por
  el seed no cargan en este entorno sandboxeado sin salida a internet (400 en `/_next/image`): no es
  un defecto del código, y no impidió verificar jerarquía, color, badges ni la franja.
- **Dónde para:** no se tocó la tarjeta más allá de la extracción, ni el panel de filtros, ni el
  copy del botón «Ver resultados», ni `e2e/`.

**El filtro de precio del panel deja de contradecir a la tarjeta, esta sesión.** El rango seguía
llamándose «Precio (USD)» mientras la tarjeta ya mostraba el mismo `precio_usd` como «Puesto en
Bolivia», y un lote sin precio nunca se ocultaba por el rango sin que nada en el panel lo avisara.

- **La faceta y su chip se renombran a «Puesto en Bolivia (USD)»** (`facetas-usa.tsx`,
  `chips-filtro-activo.tsx`) — mismo nombre que la etiqueta de la tarjeta y de las opciones de orden.
- **`incluirSinPrecio?: boolean | null` (nuevo)** en `FiltrosVehiculo`/`EstadoUrlCatalogo`: `null`
  (default, ausente de la URL) sigue incluyendo los lotes sin `precio_usd`, igual que siempre; solo
  `false` los excluye. En el panel aparece como una casilla «Incluir lotes sin precio publicado»,
  tildada por defecto, y solo cuando `precioMin` o `precioMax` está puesto — sin rango la pregunta no
  aplica. `aplicarRangoPrecio()` (`infra/repositorios/vehiculos.ts`) bifurca entre el `OR
precio_usd.is.null` de siempre y un `gte`/`lte` puro cuando la casilla se destilda. Quitar el chip
  de precio limpia los dos campos y esta casilla junto con ellos — es un modificador del rango, no un
  filtro aparte.
- **`CampoPrecioNumero` (nuevo, `campos-filtro.tsx`)** reemplaza `type="number"` por un input de
  texto que muestra el valor con el mismo separador de miles que el resto del sitio
  (`formatearMiles()`, ahora exportada de `shared/precio.ts`) — un input numérico nativo no puede
  mostrar «15.000». `CampoNumero` (genérico, sin formato) queda sin tocar.
- **Un mínimo mayor que el máximo ya no produce cero resultados en silencio**: aparece un aviso bajo
  los campos mientras la condición sea cierta, sin bloquear ni cambiar el copy de «Ver resultados»
  (pendiente de una decisión aparte, fuera de esta tarea).
- **Bug encontrado y corregido de paso**: el chip de precio armaba «$us X – $us Y» (un `$us` por
  extremo, con `toLocaleString` en vez de `formatearMiles`) en vez de «$us X – Y» — visible recién al
  poner los dos extremos a la vez. Corregido en el mismo archivo que ya se estaba tocando por la
  misma razón (formato de precio consistente); test nuevo en `chips-filtro-activo.test.tsx` (no
  existía antes).
- **Verificado**: `pnpm lint && typecheck && test (365 tests, 14 nuevos) && build && presupuesto` en
  verde — `/vehiculos` sube de 75 a 76 KB de JS (sin componente cliente nuevo: el mismo
  `FiltrosCatalogo`/`FiltrosCatalogoMovil` de siempre gana lógica), `/a/[handle]` se mantiene en 73
  KB, los dos bien bajo el techo de 180 KB. Sin browser real disponible en este entorno para un
  Playwright interactivo: la interacción (tipear, tildar, ver el aviso aparecer/desaparecer) se
  verificó con pruebas de componente (`facetas-usa.test.tsx`, nuevo) que ejercitan exactamente esos
  eventos, y el resultado servido (SSR con los parámetros de URL aplicados) se verificó contra
  `pnpm build && pnpm start` con `curl` en `/vehiculos` y `/a/sofia-ramos`.
- **Dónde para:** no se tocó la tarjeta, ni Lista, ni el botón «Ver resultados» (su copy queda para
  otra decisión), ni la franja de transparencia, ni `e2e/`.

**El catálogo gana un buscador de texto, y `/a/[handle]` gana las tres vistas de `/vehiculos`, esta
sesión.** La barra de controles (arriba de los resultados) queda idéntica en las dos rutas: buscador,
chips de filtro activo, orden y vista — salvo la bandeja de comparación, que el perfil del asesor
nunca tuvo y no va a tener.

- **`q` es un parámetro de URL más de `parsersFiltrosCatalogo`**, con un parser propio
  (`createParser`, no `parseAsString`) que normaliza al vuelo: una cadena vacía o de solo espacios
  se convierte en `null` en el momento de parsear, así que ningún consumidor (`filtrosActivos`, el
  chip, la consulta al repositorio) tiene que acordarse de recortar espacios por su cuenta.
- **`entities/vehiculo/busqueda.ts` (nuevo)** decide dos cosas: `normalizarBusqueda()` (el recorte de
  arriba) y `filtroBusquedaVehiculo()`, el cuerpo del `.or()` de PostgREST que filtra por título,
  marca o modelo. La trampa real: el término del visitante entra crudo en la sintaxis `or=(...)`, así
  que una coma, un punto o un paréntesis cortarían o reabrirían la expresión en un lugar que nadie
  pidió. Se resuelve envolviendo el valor en comillas dobles siempre (no solo cuando hace falta) y
  escapando `\`/`"` adentro — la gramática de escape que la propia documentación de PostgREST define,
  no una lista de caracteres prohibidos inventada acá. `ilike` sigue sin ignorar acentos: limitación
  conocida, no se corrige (exigiría `unaccent()` en la vista del CRM). Detalle y alternativas
  descartadas en `docs/DECISIONES.md`, 2026-09-16.
- **Los conteos del panel de facetas ya no contradicen la búsqueda.** `proyeccionFaceta()` suma
  `titulo` y `modelo` a su proyección (antes solo las columnas de faceta con casillas), y
  `calcularContadoresFaceta()` filtra cada fila con `coincideBusqueda()` — la misma función de
  `entities/vehiculo/busqueda.ts`, evaluada en memoria con `.includes()` en vez de `ilike`, pero el
  mismo criterio exacto (substring, sin distinguir mayúsculas, sin ignorar acentos). `q` nunca es una
  faceta con casillas propias: participa del conteo de todas las demás, nunca es el `excluir` de
  ninguna.
- **`BuscadorCatalogo` (nuevo, único componente cliente de esta sesión):** un `<form role="search">`
  con `useQueryStates`, mismo contrato que el panel de filtros — se aplica al enviar (Enter o el
  botón «Buscar»), nunca por tecla, y vuelve a la página 1. El campo se resincroniza durante el
  render si `q` cambia por otro camino (un chip, «QUITAR TODOS», atrás del navegador), mismo patrón
  que `useFiltrosPendientes`.
- **`q` es un filtro activo más**: entra en el cálculo de `filtrosActivos` de las dos rutas sin
  ningún cambio de código (ya viajaba dentro de `...filtros` al desestructurar `estado`), y
  `ChipsFiltroActivo` suma `chipDeBusqueda()` — píldora `«término»`, se quita igual que cualquier
  otro chip, y «QUITAR TODOS» también lo limpia.
- **`vistaEfectiva()` y el interruptor Tabla/Rejilla/Lista (antes `VistaResultados`, una función local
  de `app/vehiculos/page.tsx`) se mudan a `app/_composicion/`** (`vista-catalogo.ts` y
  `vista-resultados.tsx`): con dos consumidores, ninguno de los dos podía vivir en `shared/` (solo
  puede importar `shared/`, y ambos dependen de tipos de `features/catalogo/esquemas/filtros.ts`) ni
  en `features/`/`secciones/` (el interruptor necesita `TablaVehiculos`/`CasillaComparar`, de
  `features/`, **y** `RejillaVehiculos`/`ListaVehiculos`, de `secciones/`, que no pueden importarse
  entre sí) — solo `app/`, la raíz de composición, puede armar los dos a la vez.
- **`TablaVehiculos` deja de importar `CasillaComparar` directamente**: gana la misma fábrica opcional
  que ya tenía `RejillaVehiculos` (`casillaComparar?: (id, etiqueta) => ReactNode`), y
  `EncabezadoTabla` gana `conComparador: boolean`. Sin la fábrica, la columna entera desaparece (el
  `<th>` y cada `<td>`), no solo se vacía — así se resuelve para `/a/[handle]`, que nunca tuvo bandeja
  de comparación y ahora también renderiza Tabla.
- **Las etiquetas de orden por precio nombran el número**: «Puesto en Bolivia: menor a mayor» /
  «...: mayor a menor», mismos criterios `precio_asc`/`precio_desc` de siempre (ordenan por
  `precio_usd`, sin tocar). Copy nada más.
- **El comentario de `/a/[handle]/page.tsx` sobre por qué se descarta `vista` ya no dice que este
  perfil carece de selector de vista** — dejó de ser cierto, ahora se descarta por la misma razón que
  `pagina`/`orden`/`comparar`: no es una faceta, y su valor por defecto (nunca `null`) rompería el
  cálculo de `filtrosActivos`.
- **Verificado a mano** contra `pnpm build` + `pnpm start`, con Playwright a 1440px y 390px: en
  `/vehiculos`, la barra completa en el orden pedido (buscador, chips, orden, vista), tipear sin
  enviar no navega, enviar «Toyota, (2020)» (coma y paréntesis) manda `q=Toyota,+(2020)` sin error
  500 y con la píldora `«Toyota, (2020)»` activa; la Tabla de `/vehiculos` conserva su columna
  «Comparar» con casillas intacta. En `/a/sofia-ramos`, la misma barra completa (antes solo tenía
  chips y orden), su Tabla **sin** columna ni casillas de comparar, su Rejilla sin casillas en las
  tarjetas, y la misma búsqueda con coma y paréntesis sin error. A 390px, sin desborde horizontal.
  Consola sin errores nuevos (los 400 de `picsum.photos` son el hueco de `remotePatterns` ya
  documentado en sesiones previas). `pnpm lint && typecheck && test (351 tests, 26 nuevos) &&
build && presupuesto` en verde — `/vehiculos` sube de 74 a 75 KB de JS y `/a/[handle]` de 72 a 73 KB
  (el único componente cliente nuevo, `BuscadorCatalogo`; `SelectorVista` en `/a/[handle]` es
  server-rendered, no suma JS), los dos bien bajo el techo de 180 KB.
- **Dónde para:** no se tocó el panel de filtros ni el rango de precio, no se agregó la franja de
  transparencia ni el buscador global de la cabecera (`design/direccion-de-arte.md` lo sigue
  descartando ahí a propósito), no se tocó `e2e/`. No se agregó medición de búsqueda (`filtro_uso`
  existe pero es otra tarea).

**`shared/ui/tarjeta-vehiculo.tsx` pasa a ser la tarjeta del rediseño, esta sesión.** Las cuatro
superficies que la reusan (home, «Lotes parecidos» de la ficha, la Rejilla de `/vehiculos` y el
inventario de `/a/[handle]`) cambian a la vez, sin variante por pantalla — `design/direccion-de-arte.md`
(«La tarjeta de lote») documenta el diseño antes de este commit, como pide la skill `seccion`.

- **Precio de dos niveles.** El nivel de referencia (arriba, chico, `--tenue`) muestra
  `valorMercadoUsaUsd` («Valor de mercado en EE. UU.») y `compraInmediataUsd` («Compra inmediata en
  subasta») cuando existen — hasta dos renglones, uno por dato presente, nunca fusionados. El ancla
  (abajo) sigue siendo «Puesto en Bolivia» + `formatearPrecioUsd`, o «Consultar precio» al mismo
  tamaño y color cuando no hay `precioUsd`. Esto **revierte un punto puntual** de la entrada de
  `docs/DECISIONES.md` de este mismo día que excluía `valorMercadoUsaUsd` de la tarjeta — el pedido
  de esta sesión lo pide explícitamente, y está en 8 de 8 lotes `usa` publicados (no es el caso raro
  ahí, aunque siga ausente en `china`/`oficina`). Nueva función `formatearMontoUsd` en
  `shared/precio.ts` (monto único, sin margen, para estos dos datos de subasta — nunca se les aplica
  el rango de `calcularRangoPrecio`, que es solo para `precioUsd`/`precioBob`).
- **El origen ya no es un chip gris.** Color por origen: `usa` sigue en `--color-tinta` (ya era el
  default de `.etiqueta`), `oficina` toma `--color-ok`, `china` estrena `--color-violeta` (token
  nuevo en `design/tokens.css`, 8.14:1 sobre papel, medido antes de escribirlo). La esquina de la
  foto que antes llevaba, sin sentido, los badges de condición de `china`/`oficina` (siempre `null`
  ahí) ahora muestra un chip propio: «0 km» en China cuando `condicion === 'new'`, «Disponible»
  siempre en oficina (garantizado por el `status = 'available'` de la vista, sin dato nuevo). Los
  badges de condición reales de `usa` se mueven debajo del título y pasan de «SÍ»/«NO» a
  `✓ Enciende y anda`/`✕ No enciende` y `✓ Con llave`/`✕ Sin llave` — `shared/ui/badge-condicion.tsx`
  gana dos props opcionales (`etiquetaVerdadero`/`etiquetaFalso`) que solo pasa esta tarjeta; sin
  ellas, la tabla, la ficha, la lista y el hero de home siguen exactamente igual.
- **`shared/promesa-origen.ts` (nuevo):** la constante de copy fijo por origen que ya preveía
  `docs/DECISIONES.md` (2026-09-16), acotada a lo verificable hoy — solo `china` tiene texto
  («Unidad 0 km a pedido, directo de fábrica»); `usa` y `oficina` quedan en `null` hasta que el dueño
  confirme garantía, plazo de entrega o el contenido real de una revisión de oficina. La tarjeta usa
  esta promesa en el lugar donde iría la ubicación cuando el lote no tiene ubicación (hoy, solo
  `china`, que nunca la trae).
- **`LoteVehiculo` suma cuatro campos** (`precioNota`, `compraInmediataUsd`, `valorMercadoUsaUsd`,
  `condicion`) — ya vivían en `Vehiculo` sin ninguna migración. Los tres puntos de composición que
  arman esta lista (`app/_composicion/lotes-destacados.tsx`, `app/_composicion/lotes-parecidos.tsx`,
  `secciones/catalogo/rejilla-vehiculos.tsx`, este último cubre tanto `/vehiculos` como
  `/a/[handle]`) se actualizan a la vez.
- **Encontrado de paso, sin tocar:** `.etiqueta` sigue fijando su color fuera de cualquier `@layer`
  (`docs/DECISIONES.md`, 2026-09-10), y el estado `null` de `BadgeCondicion` (`etiqueta
text-(--tenue)` sin `!`) pinta el guion en tinta, no en tenue — igual que `badge-cierre.tsx` y
  otros consumidores del mismo patrón. El código nuevo de esta tarjeta evita el problema (usa `!`
  donde necesita `.etiqueta`, o prescinde de esa clase para las cifras de precio); no se tocó el
  resto porque son consumidores fuera de alcance de este prompt (tabla, lista). Detalle completo en
  `docs/DECISIONES.md`, 2026-09-16.
- **Verificado a mano** contra `pnpm build` + `pnpm start` con datos reales de la base local, con
  Playwright a 1440px y a 390px: home, `/vehiculos?vista=rejilla`, `/a/sofia-ramos` y «Lotes
  parecidos» de una ficha `usa` — el enlace estirado sigue navegando, ninguna tarjeta muestra `$0` ni
  un guion suelto, los colores de origen se miden distintos por `computed style`
  (usa `rgb(18,82,126)`, china `rgb(93,58,150)`, oficina `rgb(22,112,74)`), China sin `condicion:
'new'` no muestra «0 km» pero conserva su promesa, y a 390px `scrollWidth === innerWidth` en las
  dos rutas de rejilla — sin desborde horizontal. Consola sin errores nuevos (los 400 de
  `picsum.photos` son el hueco de `remotePatterns` ya documentado en sesiones previas, no relacionado
  con este cambio). `pnpm lint && typecheck && test (325 tests, 27 nuevos) && build && presupuesto`
  en verde; `/vehiculos` se mantiene en 74 KB de JS y `/` en 57 KB — sin componentes cliente nuevos.
- **Dónde para:** no se tocó `tabla-vehiculos.tsx`, `lista-vehiculos.tsx`, el panel de filtros, los
  selectores de vista/orden, los chips de filtro activo ni `e2e/`. El buscador y la franja de
  transparencia quedan para los próximos prompts.

**El cuerpo de las guías deja de ser Markdown: el CRM ahora guarda HTML, el sitio imprime en vez de
renderizar.** El schema del CRM cambió (`../crm`, `docs/DECISIONES.md` de acá y de allá,
2026-09-15): `web.guias.cuerpo` pasa a `cuerpo_html`, y suma `categoria` (slug) +
`categoria_etiqueta` (label) desde un catálogo nuevo en vez de un `category` de texto libre.

- `shared/markdown.ts` (`micromark`) se borró — ya no hay nada que convertir. `ContenidoGuia`
  (`secciones/guias/contenido-guia.tsx`) imprime `cuerpo` con `dangerouslySetInnerHTML`, pero antes
  pasa por `shared/html-guia.ts` (`sanitizarCuerpoGuia`), una segunda allowlist de **seguridad**
  ("nada que ejecute"), más ancha que la de edición del CRM y a propósito: el sitio no tiene CSP y
  no confía en que el HTML guardado sea inofensivo solo porque el CRM ya lo sanitizó una vez.
- `entities/guia/categoria.ts` (el mapa `ETIQUETAS` hardcodeado) se borró: `mapper.ts` toma
  `categoria_etiqueta` directo de la vista.
- `eslint.config.mjs` suma una policy de `eslint-plugin-boundaries`: solo `shared` puede importar el
  paquete `sanitize-html`, para que no aparezca una segunda instancia del sanitizador en otra capa.
- `design/tokens.css`: `.cuerpo-guia` gana reglas para `img` (`max-width: 100%`, evita que el
  `width`/`height` que inyecta el CRM desborde en móvil) y para `table`/`th`/`td` (con `@media
(max-width: 767px)` que hace scrollear la tabla en vez de romper el layout — sin `<div>`
  envoltorio, fuera del allowlist a propósito).
- `next.config.ts` no necesitó ningún cambio: las imágenes intercaladas del cuerpo son `<img>`
  crudas dentro del HTML guardado (nunca pasan por `next/image`), y `remotePatterns` ya cubre
  cualquier bucket público de Storage por patrón, `web-articles` incluido.
- Tipos regenerados con `pnpm gen:types:local` contra la base local del CRM (la migración
  `20260915120000_web_articles_body_html_category_catalog.sql` ya estaba aplicada ahí).
- **Verificado:** `pnpm typecheck && pnpm run lint && pnpm test` (300 tests) en verde,
  `pnpm presupuesto` en verde (`/guias/[slug]` en 55 KB de JS, muy por debajo del techo — confirma
  que `sanitize-html` no se coló al bundle del cliente), `pnpm contrato` y `pnpm superficie` en
  verde contra la base local (los seis casos de `e2e/guias.spec.ts` también, en escritorio y móvil).

**`e2e/recorrido-asesor.spec.ts` queda al día y suma "el filtrado del catálogo", esta sesión.**
El primer test estaba roto desde hace varias sesiones —esperaba `page.getByLabel('Origen').
selectOption('usa')`, un `<select>` que ya no existe (el filtro de origen es un grupo de casillas
desde la sesión del acordeón) — y `recorrido-contacto.spec.ts` dice en su docblock que cubre
"filtrar el catálogo" pero nunca llegó a ejercitarlo de verdad: era el único de los tres recorridos
de Playwright que `playwright.config.ts` marca como no negociables sin cobertura real.

- **El filtro de origen no se ubica con `getByRole('group', { name: 'Origen' })`.** Un snapshot real
  de Playwright contra el panel de hoy (acordeón `<details>`/`<summary>` por faceta, sesión del
  panel colapsable) muestra que el `<details>` llega **sin nombre accesible** al árbol — el
  `<summary>` es un nodo `generic` aparte, no propaga su texto al `role=group` del padre. La nota
  vieja de "Descubierto sobre la marcha" sobre `group "Origen"` describía el panel de ANTES del
  acordeón; el de hoy no es lo mismo. Cada faceta se ubica ahora con un helper (`faceta`) que filtra
  el `<details>` por el texto que contiene, no por rol+nombre.
- **`panelFiltros`, el helper que sirve para las dos rutas.** `/a/[handle]` y `/vehiculos` comparten
  el mismo `<form aria-label="Filtrar catálogo">` — visible directo en escritorio, adentro de un
  `<dialog>` que abre el botón «Filtros» en móvil, nunca los dos a la vez. El helper abre el drawer
  solo si el botón está ahí y siempre devuelve el mismo `form`, así un test no se escribe dos veces
  por dispositivo ni se condiciona por el nombre del proyecto de Playwright — salvo el test que
  verifica el drawer en sí, que por definición no tiene equivalente en escritorio y se salta ahí con
  `test.skip(testInfo.project.name !== 'movil', …)`.
- **Trampa real encontrada escribiendo el helper: `Locator.isVisible()` no reintenta.** Preguntar de
  entrada "¿está el botón «Filtros»?" para decidir mobile-o-no fallaba de forma intermitente en
  móvil: si el chequeo cae mientras el panel todavía está streameando (PPR), `isVisible()` lee "no
  está" en ese instante exacto y el helper concluye escritorio por error, y el test se cuelga
  buscando un `form` que no va a aparecer suelto. Arreglado esperando primero
  `expect(botonFiltros.or(panelDirecto)).toBeVisible()` — recién ahí `isVisible()` lee un estado ya
  asentado.
- **Nuevo `test.describe('filtrado del catálogo (/vehiculos)')`** con las cuatro cosas pedidas, en
  escritorio y en móvil: un filtro elegido se aplica con «Ver resultados» y sobrevive a recargar; un
  cambio pendiente sin aplicar no llega a la URL ni a `ChipsFiltroActivo`; el drawer de móvil aplica
  igual que el panel de escritorio (mismo `<form>` adentro, cierra solo al aplicar); la casilla de
  comparar en Rejilla suma a la bandeja y «Ver comparación» lleva a `/comparar` con la tabla de al
  menos dos lotes. El último caso navega con `?vista=rejilla` explícito para no depender de qué vista
  trae cada proyecto de Playwright por defecto.
- **`cerrarPanelSiEsDrawer`**: reabrir el drawer en móvil solo para verificar que la casilla persiste
  tras `page.reload()` lo deja abierto — si el test sigue interactuando con algo fuera del panel (acá,
  el botón «Contactar a `<Nombre>`»), el `<dialog>` modal sigue tapando la página entera y el click
  siguiente queda interceptado por su propio fondo. El test del recorrido de asesor lo cierra antes
  de seguir; los tests de `filtrado del catálogo` no lo necesitan porque terminan ahí.
- **No se tocó `playwright.config.ts`**: los tres non-negotiable siguen corriendo en los dos
  proyectos (`escritorio`, `movil`) sin exclusión nueva, y los cinco specs del portal no se tocaron.
- **Verificado contra un build real** (`pnpm test:e2e e2e/recorrido-asesor.spec.ts`, que corre
  `next build && next start -p 3001` como `webServer`, no un `next dev` colgado — `ss -ltnp | grep
3001` limpio antes y después): 15 casos en verde en los dos proyectos, 3 saltados (el fixture de
  asesor-sin-whatsapp que ya faltaba antes de esta sesión, ×2 por proyecto, y el test del drawer
  saltado en escritorio, donde no aplica). `pnpm lint && typecheck && test (296 tests)` en verde.

**La vista Rejilla gana la casilla de comparar, esta sesión.** Corrige el hallazgo anotado más
abajo (sesión del drawer): con Rejilla como default móvil de `/vehiculos`, un visitante de celular
que no tocara el selector de vista se quedaba sin comparador — antes lo encontraba porque Tabla era
el único default. Ahora Rejilla lo lleva en todos los tamaños; Lista sigue sin él («para leer, no
para comparar», sin cambios). `design/direccion-de-arte.md` se corrigió primero, como pide la skill
`seccion` — ya no dice que la casilla vive solo en la tabla.

- **`shared/ui/tarjeta-vehiculo.tsx` deja de envolver la tarjeta entera en un `<Link>`.** Meter la
  casilla adentro habría anidado un `<a>` dentro de otro `<a>` (HTML inválido, rompe el teclado).
  Trajo el patrón "stretched link" que ya resolvía esto en
  `features/catalogo/componentes/tabla-vehiculos.tsx`: el título lleva `after:absolute after:inset-0`
  dentro de un contenedor `relative`, y la casilla es hermana con `z-10`, nunca anidada. La tarjeta
  entera sigue siendo clicable (el pseudo-elemento cubre todo el `<div>` relativo, incluida la fila
  de precio, verificado a mano) y Tab llega al título y a la casilla como paradas separadas.
- **`casillaComparar` es una prop opcional de `TarjetaVehiculo` y una fábrica opcional de
  `RejillaVehiculos`** (`(idComparacion, etiqueta) => ReactNode`), no un import directo de
  `CasillaComparar`: `secciones/catalogo/rejilla-vehiculos.tsx` no puede importar
  `features/catalogo/componentes/casilla-comparar.tsx` (el lint de capas lo impide, depende del
  estado de URL de `nuqs`). Quien arma el enlace es `app/vehiculos/page.tsx`, el único punto que
  conoce el estado y el `basePath` y puede importar ambas capas — mismo criterio que ya usaba
  `Equipo` recibiendo `children` ya compuestos desde `app/page.tsx`.
- **Home, «Lotes parecidos» de la ficha y `/a/[handle]` no reciben la prop** y siguen sin casilla:
  ninguna de esas pantallas tiene comparador (`/a/[handle]` nunca lo tuvo, ver la nota ya anotada
  más abajo, «este perfil no tiene bandeja de comparación»). Como es opcional, `TarjetaVehiculo` no
  les exige pasar nada que no tenga sentido que conozcan.
- **Verificado a mano** contra `pnpm build` + `pnpm start`, con Playwright: a 1440px, un click en la
  esquina inferior de la tarjeta (zona de precio, lejos del título y de la casilla) navega igual a
  la ficha; enfocar el título y presionar Tab una vez mueve el foco a la casilla
  (`aria-label="Comparar <título>"`), parada separada del enlace del título. A 390px con
  `user-agent` de iPhone, la vista default (sin `?vista=`) ya trae las casillas; marcar 3 lotes
  muestra la bandeja de comparación conviviendo con el botón «Filtros» sin superponerse (mismo
  offset fijo de la sesión anterior); un cuarto marcado expulsa al primero y el conteo se mantiene
  en 3. Una tarjeta sin foto (`vehiculo.imagen: null`, simulada) no rompe el layout: el título y la
  casilla siguen en su lugar. `pnpm lint && typecheck && test (296 tests) && build && presupuesto`
  en verde; `/vehiculos` se mantiene en 74 KB de JS y `/` en 57 KB — sin componentes cliente nuevos,
  la casilla ya existía como Server Component reusado, no una pieza nueva.

**La cabecera se pliega en un drawer lateral bajo 768px, esta sesión.** `secciones/global/
cabecera.tsx` ya no envuelve (logo, nav de tres enlaces y botón de contacto peleando por el ancho a
390px) ni pierde la tira de utilidades bajo `sm:`: bajo `md:` (768px, el mismo umbral que usa el
catálogo), un botón de tres barras (`secciones/global/menu-movil.tsx`, `aria-label="Abrir menú"`,
`md:hidden`) reemplaza al nav y abre un `Drawer` que entra desde la derecha con, en orden: los tres
enlaces principales (misma marca de ruta activa que en escritorio, acá con borde izquierdo en rojo)
y, tras una línea, los seis enlaces que antes vivían en la tira de utilidades (`hidden sm:block` →
`hidden md:block`, mismo corte que el nav). `shared/ui/drawer.tsx` cierra acá su excepción de "un
solo consumidor": este es el segundo real, dirección «derecha».

- **A diferencia del drawer de filtros del catálogo, este NO usa `shared/dispositivo.ts`.** La
  cabecera vive en el layout raíz, fuera de cualquier `Suspense` — un `headers()` ahí le cuesta el
  prerender al sitio entero, no a una ruta. Se resuelve con CSS puro (`hidden md:block`/`md:hidden`),
  igual que ya hacía la tira de utilidades. Razón completa en `docs/DECISIONES.md`.
- **El botón de contacto no entra al drawer**: es el único CTA del sitio y se queda siempre visible
  en la banda principal. Bajo `md:` el texto se acorta a «Contactar» (desde `md:`, «Contactar
  asesor») para convivir con el logo y el botón de menú sin que la banda envuelva —
  `boton-contactar.tsx` pasa su prop `etiqueta` de `string` a `ReactNode` para poder recibir los dos
  `span` responsivos sin duplicar el componente. Decisión completa en `docs/DECISIONES.md`.
- **Fuente única de los tres grupos de enlaces**: `secciones/global/enlaces-cabecera.ts`
  (`ENLACES_PRINCIPAL`, `ORIGENES_CABECERA`, `ENLACES_UTILIDAD`) — antes vivían repartidos entre
  `cabecera.tsx` y `nav-principal.tsx`; ahora los tres componentes que los necesitan (`NavPrincipal`,
  `Cabecera`, `MenuMovil`) leen de ahí.
- **Split de archivo**: `menu-movil.tsx` (el disparador y el `Drawer`) y `contenido-menu-movil.tsx`
  (los enlaces de adentro, con su propio `usePathname`) — el archivo original pasaba el límite de
  líneas por función del proyecto apenas se sumó el contenido completo.
- **Ajustes de tamaño para que la banda no envuelva ni desborde hasta 320px de ancho**: el logo baja
  de 125px a 92px bajo `md:` (`h-auto w-23 md:w-31.25`, vuelve a 125px desde `md:`), el botón de menú
  baja de `h-12 w-12` a `h-10 w-10` (40px, sigue sobre el mínimo de 24px de WCAG 2.5.8), y los `gap`
  de la banda principal se ajustaron a `gap-2`/`gap-3`. Sin estos ajustes, la fila desbordaba
  (`scrollWidth` > viewport) por debajo de 375px — medido con Playwright, no a ojo.
- **Verificado a mano** contra `pnpm build` + `pnpm start`, con Playwright: a 390×844 con
  `user-agent` de iPhone 13 — botón de menú visible sin overflow horizontal, nav de escritorio fuera
  del árbol de accesibilidad mientras el drawer está cerrado, «Inicio» marcado `aria-current="page"`
  dentro del drawer, Escape/tocar el fondo/«Cerrar»/navegar por un enlace cierran el drawer (y
  navegar además cambia de ruta), el foco vuelve al botón de menú al cerrar; a 320/360/375px de
  ancho, sin overflow horizontal en ningún caso; en horizontal a 667×375 (un teléfono angosto en
  landscape, donde la altura es el recurso escaso), el botón «Cerrar» del drawer sigue alcanzable
  sin overflow; a 1440px sin `user-agent` móvil, el botón de menú no está, el nav y la tira de
  utilidades de escritorio están, y el botón de contacto vuelve a decir «Contactar asesor» —
  cero regresión de escritorio. `pnpm build` antes y después del cambio: la tabla de prerender es
  idéntica, ninguna ruta cambia de `◐`/`○`/`ƒ`. `pnpm lint && typecheck && test (296 tests, 5
nuevos) && build && presupuesto` en verde; como la cabecera es chrome de todo el sitio, el JS sube
  ~3 KB en cada ruta (`/vehiculos` 74 KB, antes 71; `/a/[handle]` 72 KB, antes 69; el resto de rutas,
  antes ~52 KB, ahora ~55 KB) — todas bien bajo el techo de 180 KB.
- **Nada más para anotar en «visto y no tocado»**: además del hallazgo ya registrado en la entrada
  anterior (el comparador solo existe en la vista Tabla), un recorrido completo de `/vehiculos` a
  390px con la cabecera nueva —selector de orden, rejilla, paginación, pie— no mostró otro defecto
  visual. El alcance de esta tarea era la cabecera; no se auditó el resto del sitio a fondo más allá
  de esa pasada.

**En móvil, el panel de filtros del catálogo es un drawer que entra desde abajo, y el default de
`vista` pasa a `rejilla`, esta sesión.** Bajo 768px, `/vehiculos` y `/a/[handle]` ya no renderizan
el panel lateral de escritorio: un botón «Filtros» fijo al fondo de la pantalla abre el mismo panel
dentro de un `Drawer` nuevo (`shared/ui/drawer.tsx`). El servidor elige uno u otro —nunca los
dos con uno escondido por CSS— vía `shared/dispositivo.ts` (`esDispositivoMovil()`, heurística de
`user-agent`). La misma señal resuelve el default de `?vista=` cuando la URL no lo trae: `rejilla`
en móvil, `tabla` en escritorio — un `?vista=` explícito sigue mandando siempre, en cualquier
pantalla.

- **`shared/ui/drawer.tsx` (nuevo): excepción documentada al criterio de "a `shared/ui` recién en
  el segundo consumidor real"** (`docs/DECISIONES.md`, 2026-09-13, sobre `LaminaTecnica`/
  `AvatarAsesor`). Hoy tiene un solo consumidor (el panel de filtros, dirección "abajo"), pero nace
  con las cuatro direcciones (arriba/abajo/izquierda/derecha) porque el dueño las pidió así de
  entrada y el segundo consumidor real —la cabecera en móvil— ya está anotado como el prompt
  siguiente. `<dialog>` nativo + `showModal()`, mismo punto de partida que
  `features/contacto/componentes/pantalla-confirmacion.tsx` (trampa de foco, fondo inerte, Escape,
  todo de fábrica); lo escrito a mano es cerrar al tocar el fondo y sincronizar `abierto` con
  `showModal()`/`close()`. Devolver el foco al disparador queda afuera del componente a propósito
  —mismo criterio que `boton-contactar.tsx`—, cada consumidor lo resuelve él mismo.
- **La animación es `transform` puro con `@starting-style` + `transition-behavior: allow-discrete`**
  (`design/tokens.css`), sin JavaScript de por medio: el drawer nace ya trasladado fuera de
  pantalla (nunca en opacity 0) y sale animado en vez de desaparecer de un golpe. `summary` se suma
  al selector del anillo de foco global — es un elemento interactivo nuevo del sitio.
- **jsdom no implementa `<dialog>`** (`showModal`/`close` no existen): `vitest.setup.ts` suma un
  shim mínimo (mueve `open`, dispara el evento `close`) para que cualquier componente que use
  `<dialog>` sea testeable — antes de esto, `pantalla-confirmacion.tsx` simplemente no tenía test.
- **El panel dentro del drawer descarta lo pendiente al cerrar** (Escape, tocar el fondo, o
  aplicar): `filtros-catalogo-movil.tsx` solo monta el formulario (`useFiltrosPendientes` incluido)
  mientras el drawer está abierto, así que cada apertura es un estado nuevo, igual a la URL
  aplicada — nunca un borrador de la vez anterior. «Ver resultados» aplica y además cierra el
  drawer, se haya movido la URL o no. «LIMPIAR» solo vacía el panel, igual que en escritorio: no
  cierra ni navega. Razón completa (y la alternativa de una `key`) en `docs/DECISIONES.md`.
- **La bandeja de comparación y el botón «Filtros» conviven apilados, no superpuestos**: el botón
  vive siempre en `bottom-0` con una altura fija (`h-12`) que nunca cambia, y la bandeja pasa de
  `bottom-0` a `bottom-12 md:bottom-0` — un offset fijo, no medido en el cliente. `docs/
DECISIONES.md` tiene las dos alternativas descartadas (`:has()` de hermano, `ResizeObserver`) y
  el acoplamiento implícito que deja.
- **`esquemas/filtros.ts`: `vista` pierde su default `'tabla'`** (`parseAsStringLiteral` sin
  `.withDefault`), porque ahora depende del dispositivo, que el parser no conoce — `null` cuando la
  URL no lo trae, resuelto en `app/vehiculos/page.tsx` (`vistaEfectiva()`, la única función nueva
  que llama a `esDispositivoMovil()` en esa ruta, una vez por render de `ResultadosCatalogo` y de
  `ControlesCatalogo`).
- **Medido antes de decidir, como pedía el prompt**: `pnpm build` antes y después del cambio —
  `/vehiculos` y `/a/[handle]` siguen `◐` (Partial Prerender) en los dos casos. `headers()` solo se
  llama dentro de los `Suspense` que ya dependían de `searchParams` y ya eran dinámicos, nunca en
  el shell estático.
- **Encontrado de paso, sin tocar**: el comparador (casilla + bandeja) **solo existe en la vista
  Tabla** — `RejillaVehiculos` y `ListaVehiculos` nunca tuvieron casilla de comparar, ya lo decía
  `design/direccion-de-arte.md` antes de esta sesión. Con `rejilla` como default móvil nuevo, un
  visitante de teléfono que no toque el selector de vista ya no ve el comparador por defecto —antes,
  con `tabla` como default único, sí lo veía—. Es una consecuencia directa del pedido explícito del
  dueño ("la vista con la que aterriza alguien desde el celular es Rejilla"), no un bug: el
  comparador sigue alcanzable con `?vista=tabla` o tocando "Tabla" en el selector (escritorio) —en
  móvil ese selector vive en la cabecera de la barra de controles, arriba de los resultados, no
  dentro del drawer de filtros—. Anotado para quien decida si el comparador necesita una entrada
  desde Rejilla algún día; no es parte de esta tarea.
- **Verificado a mano** contra `pnpm build` + `pnpm start` con datos reales de la base local, con
  Playwright a 390×844 y `user-agent` de iPhone 13, en `/vehiculos` y `/a/sofia-ramos`: filtros
  pendientes descartados por Escape y por tocar el fondo, aplicar desde el drawer navega y cierra,
  LIMPIAR vacía sin navegar ni cerrar, el drawer más largo que la pantalla resuelve con scroll
  interno, «Ver resultados» sigue alcanzable con el viewport reducido a 380px de alto (teclado
  simulado) sobre el campo de precio, el estado vacío filtrado a cero muestra el botón «Filtros»
  igual, `?vista=tabla` fuerza la tabla en móvil, y la bandeja de comparación con 2 lotes queda
  apilada arriba del botón sin superponerse. Un smoke test aparte a 1440px con user-agent de
  escritorio confirmó que el panel lateral y la tabla por defecto siguen exactamente como antes.
  `pnpm lint && typecheck && test (291 tests, 17 nuevos) && build && presupuesto` en verde;
  `/vehiculos` queda en 71 KB de JS (antes 69 KB) y `/a/[handle]` en 69 KB (antes 67 KB), los dos
  bien bajo el techo de 180 KB.
- **Pendiente, explícito, no de esta tarea**: no se tocó la cabecera del sitio en móvil —el segundo
  consumidor del `Drawer` es el prompt siguiente. `e2e/recorrido-asesor.spec.ts` sigue roto
  (deuda preexistente, más abajo, «Encontrado de paso, sin tocar»), no se tocó `e2e/`.

**El panel de filtros del catálogo acumula y aplica con un botón, esta sesión.** Tildar una casilla
o tipear un precio en `FiltrosCatalogo` ya no navega solo (antes, cada `onCambiar` llamaba
`setFiltros` de `nuqs` en el momento) — ahora edita un estado local (`pendiente`, nuevo hook
`useFiltrosPendientes`) y nada llega a la URL hasta el botón «Ver resultados» al pie del panel.
«LIMPIAR» pasa a vaciar ese mismo estado local, no la URL — hace falta «Ver resultados» después
para que la limpieza se aplique. Los chips de filtro activo y el conteo de resultados no cambiaron:
siguen siendo Server Components que leen la URL aplicada, así que nunca vieron ni necesitaron ver el
estado pendiente. El botón dice «Ver resultados» a secas, sin un conteo — no hay forma de calcular
el resultado de la selección pendiente sin un viaje al servidor, y `.claude/rules/secciones.md`

- el pedido explícito del dueño prohíben inventar un número aproximado.

* **El panel entero se contrae** con un segundo control de texto junto a «LIMPIAR» (`CONTRAER`/
  `MOSTRAR`, `aria-expanded` + `aria-controls`) que oculta el cuerpo con una clase (`hidden`), no
  desmontándolo — así un acordeón que el visitante cerró a mano no se reabre solo al volver a
  mostrar el panel, y la selección pendiente nunca se pierde en el camino.
* **Cada faceta es su propio `<details>`/`<summary>` nativo**, abierto por defecto, con el
  triángulo del navegador — sin glifo ni librería nueva. Precio (USD) pasa a ser una faceta más
  (antes vivía suelta al final del panel). `open` no cambia nunca entre renders de React, así que
  un cierre manual del visitante sobrevive a cualquier otro cambio del panel.
* **El bloque de facetas de `usa`** (daño, código de título, condición) ahora se muestra u oculta
  mirando el **origen pendiente**, no el aplicado — antes usaba directamente el estado de `nuqs`,
  que era a la vez lo pendiente y lo aplicado porque no había diferencia entre ambos. Un daño
  tildado sobrevive a que el bloque se oculte y reaparezca (no se descarta al perder visibilidad).
* **Split de archivo**: `filtros-catalogo.tsx` (el shell y los dos toggles del encabezado),
  `cuerpo-filtros.tsx` (las facetas + el botón, lo que «CONTRAER» oculta),
  `campos-filtro.tsx` (las piezas de UI genéricas: casillas, booleano, número),
  `facetas-usa.tsx` (el bloque condicional a `usa` + precio), `usar-filtros-pendientes.ts` (el
  hook) y `esquemas/filtros-pendientes.ts` (los tipos y funciones puras — `filtrosDe`,
  `pendientesIguales`, comparación de arrays como conjunto) — el archivo original pasaba las 300
  líneas del proyecto apenas se sumó el estado pendiente.
* `design/direccion-de-arte.md` (sección `/vehiculos`) documenta el panel colapsable y el acordeón
  **antes** de construirlos, como pide la skill `seccion`. `design/tokens.css` suma `summary` al
  selector del anillo de foco global — es un elemento interactivo nuevo del sitio y no tenía foco
  visible propio.
* **`e2e/recorrido-asesor.spec.ts` sigue roto**, deuda preexistente ya anotada más abajo
  («Encontrado de paso, sin tocar») — no se tocó `e2e/`, por instrucción explícita: si se pone al
  día, es en su propio commit.
* **Verificado a mano** contra `pnpm build` + `pnpm start` con datos reales de la base local, vía
  Playwright headless, en `/vehiculos` y en `/a/sofia-ramos`: tildar sin navegar, «Ver resultados»
  aplica y vuelve a la página 1, «LIMPIAR» con cambios pendientes no navega y no toca el chip
  aplicado, aplicar sin haber cambiado nada no navega, contraer/mostrar el panel, cerrar un
  acordeón sin afectar los demás, y una URL con filtros que abre el panel ya aplicado. Sin errores
  de consola nuevos (los 400 de `picsum.photos` son el hueco de `remotePatterns` ya documentado,
  no relacionado con este cambio).
  `pnpm lint && typecheck && test (274 tests, 15 nuevos) && build && presupuesto` en verde;
  `/vehiculos` queda en 69 KB de JS y `/a/[handle]` en 67 KB (techo 180 KB).
* **No se tocó la vista móvil ni se construyó ningún drawer**, por instrucción explícita: el panel
  colapsable y el acordeón son el mismo componente a cualquier ancho, sin una variante propia para
  teléfono. Queda para el prompt siguiente.

**El pie enlaza al acceso de cliente, esta sesión.** `secciones/global/pie.tsx` gana
`AccesoClientes`, una franja propia entre las tres columnas y la barra final — no una cuarta
columna de enlaces ni un ítem sumado a Legal: mezclarla con cualquiera de las dos naves existentes
(la principal de producto, la de las cinco páginas legales) le hubiera costado al cliente el único
momento en que entra al sitio buscando una cosa concreta. Caja con el mismo botón fantasma del hero
de home (`border-(--cota)`, `hover:bg-noche-media/40`) a `/mi-vehiculo`, texto «Entrá a ver tu
vehículo» — reutiliza el vocabulario «código»/«clave» que ya usa `FormularioIngreso`. Server
Component puro, sin dato de `web.ajustes`: se ve igual con `ajustes` en `null`. Documentado en
`design/direccion-de-arte.md` (sección «Chrome global») antes de construirse, como pide la skill
`seccion`.

- **Barrido de que no quede otro camino hacia `/mi-vehiculo` fuera del que pide `.claude/rules/
portal.md`.** `sitemap.ts` nunca lo listó (no hay `deLegales`/`deVehiculos`/etc. que lo toque);
  `robots.ts` ya lo excluía con `disallow: '/mi-vehiculo'`; el `layout.tsx` del segmento ya exportaba
  `robots: { index: false, follow: false }`; y los cuatro route handlers del portal
  (`acceso`, `nueva-clave`, `salida`, `documentos/[id]`) no exponen `GET` salvo el último, que exige
  la cookie de sesión y no es contenido indexable — los cuatro viven bajo `/mi-vehiculo`, así que el
  mismo `disallow` de prefijo ya los cubre. Nada de esto cambió: se confirmó, no se tocó.
- **Candado nuevo en `src/app/sitemap.test.ts`.** Un test que falla si `/mi-vehiculo` aparece alguna
  vez en el sitemap y dos más que fallan si `robots.ts` deja de traer `disallow: '/mi-vehiculo'` o
  si el layout del portal pierde su `robots: { index: false, follow: false }` — el candado que pedía
  el prompt, no una búsqueda de la palabra en el HTML.
- **`/legales/cookies` sigue diciendo la verdad.** Revisado a mano: ninguna de sus siete secciones
  describe cómo se llega al acceso de cliente, solo qué cookies pone y para qué — un enlace nuevo en
  el pie no vuelve falsa ninguna oración.
- **Verificado a mano** contra `pnpm dev`: `/robots.txt` servido con `Disallow: /mi-vehiculo`,
  `<meta name="robots" content="noindex, nofollow"/>` en el HTML de `/mi-vehiculo`, `/sitemap.xml`
  sin ninguna coincidencia de «mi-vehiculo», y capturas de Playwright del pie en escritorio (1440px)
  y 390px — la franja se distingue de las tres columnas sin depender de leer el texto, y no rompe a
  ancho de teléfono.
  `pnpm lint && typecheck && test (259 tests, 4 nuevos) && build && presupuesto` en verde;
  `/mi-vehiculo` se mantiene dinámico (`ƒ`) y en 52 KB de JS, sin JavaScript propio nuevo.

**El número de lote y el VIN parcial se retiran de la vitrina, esta sesión.** Pedido explícito del
dueño: ni uno ni otro llegan más al HTML ni al payload de Flight de ninguna ruta. `lote` y
`vinParcial` salieron enteros de `Vehiculo` (las tres variantes) y de `entities/vehiculo/mapper.ts`
— el único archivo del repositorio que conoce los nombres de columna de `web.vehiculos` —, no solo
de los componentes que los mostraban: la columna «Lote» de la vista Tabla del catálogo (con su
encabezado), el badge de `galeria.tsx` (`'use client'`, pagaba de verdad la deuda que ya anotaba
este archivo sobre `Asesor.whatsapp` — un campo sensible viajando en el payload de Flight por
inercia), la cabecera de `panel-accion.tsx`, las filas «Lote»/«VIN» de `tabla-tecnica.tsx`, y dos
más encontrados en el barrido: la tarjeta flotante de `home/hero.tsx` y la cabecera de columna de
`comparar/tabla-comparacion.tsx`. No se tocó la migración: la vista sigue devolviendo las dos
columnas a nivel de base, el mapper simplemente dejó de leerlas — razón completa en
`docs/DECISIONES.md`, 2026-09-14.

- **La columna «Lote» de la tabla desaparece con su encabezado**, que era el único punto de entrada
  a `orden: 'recientes'` desde un `<th>` (`docs/DECISIONES.md`, 2026-09-11). Ese criterio sigue
  alcanzable sin cambios desde `SelectorOrden`, así que no hay pérdida de funcionalidad.
- **Candado nuevo:** `src/shared/lote-vin-retirado.test.ts` vigila `entities/vehiculo/tipos.ts` y
  `mapper.ts`, no una búsqueda de la palabra «lote» en todo `src/` — esa palabra es también el
  término genérico del sitio para "un vehículo del catálogo" (`LoteVehiculo`, "48 lotes"...) y una
  búsqueda amplia solo daría falsos positivos.
- **El portal (`/mi-vehiculo`), fuera de alcance de esta tarea**, sigue mostrando los dos campos a
  su propio cliente autenticado — es una superficie distinta (cookie propia, no anónima) y el pedido
  fue específicamente sobre "el sitio" público.
- `docs/SUPERFICIE-PUBLICA.md`, `.claude/rules/superficie-publica.md` y la línea de «Nunca» de
  `CLAUDE.md` sobre el VIN quedan actualizados en el mismo commit para no declarar publicable lo que
  ya no se publica. `design/direccion-de-arte.md` también: ya no describe una columna, un badge ni
  una cabecera que dejaron de existir.
- **Verificado a mano** contra `pnpm build` + `pnpm start` con datos reales de la base local: una
  ficha `usa` (`chevrolet-silverado-2021-lote-56008357`), una ficha `oficina`
  (`toyota-corolla-2021`), las tres vistas de `/vehiculos` (tabla, rejilla, lista), home y
  `/comparar` — cero apariciones de "VIN" y ninguna del badge/fila "Lote {número}" en ningún HTML ni
  payload de Flight. Las únicas coincidencias de la palabra «lote» que quedan son el término
  genérico ("Lotes parecidos", "26 lotes") y el `public_slug` de los vehículos `usa` (p. ej.
  `chevrolet-silverado-2021-lote-56008357`), que ya traía el número de lote incrustado desde el CRM
  — no es un campo que este sitio muestre ni construya, así que queda fuera de esta tarea (anotado
  para quien toque `public_slug` de nuevo).
  `pnpm lint && typecheck && test (256 tests, incluido el candado nuevo) && build && presupuesto`
  en verde.

**El bloque «Equipo» de home enlaza a `/a/<handle>`, no a `/asesores`, esta sesión.** Revertida la
decisión que dejó el docblock de `src/secciones/home/equipo.tsx` pidiendo lo contrario: cada
tarjeta ya era un teaser hacia el listado completo, ahora es la misma tarjeta que `/asesores`. La
tarjeta (`TarjetaAsesor`) se movió de `src/secciones/asesores/` a `src/shared/ui/` — segundo
consumidor real, el criterio que ya estaba anotado más abajo en «Descubierto sobre la marcha». Como
`shared` solo puede importar `shared` (el lint de capas lo exige), la tarjeta pasó a tomar un tipo
propio (`PerfilAsesor`) en vez de `Asesor` de `entities/`, mismo patrón que ya usaba
`TarjetaVehiculo`/`LoteVehiculo`. La composición del botón de contacto (`fuente: 'perfil_asesor'`,
`rutaOrigen: '/'`) se armó en `src/app/page.tsx`, no dentro de la sección — `Equipo` ahora recibe
`children` ya compuestos, igual que `ListaAsesores`. `/asesores` no se tocó: mismo componente, mismo
aspecto, mismo comportamiento. Casos de dato faltante (sin cargo, sin especialidades, sin `desde`) y
el de cero asesores verificados con un test temporal (borrado antes de commitear, la lógica no
cambió de `/asesores`) y con capturas en escritorio y 390px contra `pnpm dev`.
`pnpm lint && typecheck && test (255) && build && presupuesto` en verde, home en 54 KB de JS.

**`pnpm test:e2e:portal`, esta sesión: los cinco Playwright del portal corren reproducibles con un
solo comando.** `scripts/portal-e2e.mjs` encadena, contra una base local limpia, lo que antes era
manual en dos repositorios: `supabase db reset` y `pnpm seed:storage` en el CRM (ruta de
`RUTA_CRM`, default `../crm`), después los cinco specs acá. Antes de tocar nada resuelve la base
real del CRM con `supabase status` y aborta si su host no es `127.0.0.1`/`localhost` — sin
bypass —, imprime qué va a destruir y exige escribir `si` a mano (`--si` salta solo esa
confirmación, nunca el chequeo de host). Detalle y alternativas descartadas en
`docs/DECISIONES.md`, 2026-09-14. Verificado: dos corridas completas desde cero, 11/11 en verde las
dos veces, y una tercera con `RUTA_CRM` apuntando a un directorio inexistente, que abortó con el
mensaje esperado sin tocar la base. **Esto no es la barandilla de CI** — los cinco specs siguen
excluidos de `.github/workflows/ci.yml`, pendientes de que este repositorio tenga remoto
(`docs/LANZAMIENTO.md` §8). No corre `recorrido-contacto.spec.ts` (escribe contra Supabase real) ni
`recorrido-asesor.spec.ts` (roto por la deuda preexistente ya anotada más abajo, "Encontrado de
paso, sin tocar").

**El mismo comando, encontrado de paso: borraba la base antes de notar que faltaba `psql`.**
`e2e/portal-db.ts` (tests 3 y 5) necesita `psql` en el PATH, y hasta esta corrección el chequeo de
prerrequisitos pasaba de largo — el runner llegaba a `supabase db reset` y `pnpm seed:storage`
igual, y recién fallaba en el paso 3 con `ENOENT`, con la base ya destruida y resembrada para nada.
Ahora `scripts/portal-e2e.mjs` verifica `psql` en el PATH **y** que Playwright pueda lanzar
Chromium de verdad (mismo prerrequisito, misma forma de fallo: sin navegadores instalados, el
runner también llegaría a destruir la base antes de fallar en el paso 3) — los dos, antes de la
confirmación y antes de `supabase db reset`. Verificado provocándolo de verdad: con `psql` fuera
del PATH, el comando abortó sin haber llamado a `supabase status` ni a `db reset`, y el conteo de
`public.leads` y los `failed_attempts` de `public.lead_portal_access` quedaron idénticos al valor
de antes de la corrida (60 leads, mismos siete códigos). Detalle en `docs/DECISIONES.md`,
2026-09-14.

**Fase 4d, tercera parte y última: test 3 de `.claude/rules/portal.md`, esta sesión —
`portal-bloqueo.spec.ts`.** El usuario agregó el séptimo acceso del lado del CRM
(`c0000000-...-0034` / `IPV-TRABA` / `trabame1`, `../crm/supabase/seed/08_web_publica.sql`,
dedicado en exclusiva a este test). El spec bloquea con **cinco intentos fallidos reales** vía la
app (nunca escribiendo `failed_attempts` a mano) y confirma que el sexto, con la clave CORRECTA,
también falla — `web.portal_login()` chequea `locked_until` antes de comparar la clave, así que el
propio quinto intento se ve igual que los cuatro anteriores; la única señal observable es el efecto
sobre el sexto. De paso confirma, sobre un bloqueo producido en vivo (no sembrado como el de
`IPV-BLQD2` en el test 2), que la respuesta es indistinguible de una clave incorrecta corriente.
`e2e/portal-db.ts` suma su primera función de escritura, `resetearAccesoPortal()`, llamada en
`beforeEach` **y** `afterEach`: al empezar por si una corrida anterior se cortó a mitad del quinto
intento y dejó el acceso bloqueado (sin este reseteo de arranque, la suite entera quedaría 15
minutos sin poder correr), al terminar para que la siguiente corrida encuentre todo limpio.
Verificado: la suite completa del portal (11 tests, `escritorio` + `móvil`) corrió dos veces
seguidas en verde, y una tercera vez tras bloquear `IPV-TRABA` a mano y matar el proceso sin dejarlo
correr `afterEach` — la corrida siguiente se recuperó sola, sin esperar los 15 minutos.

**Los cinco Playwright que pide `.claude/rules/portal.md` (fase 4d) están completos.**

**Fase 4d, segunda parte: test 5 de `.claude/rules/portal.md`, esta sesión —
`portal-documento-oculto.spec.ts`.** El «Checklist de alistamiento» de la F-150 de `IPV-PRUEB`
(`is_client_visible=false`, tipo permitido, ya sembrado) no aparece en el expediente, y pedirlo por
id da exactamente la misma respuesta —byte a byte— que un uuid inventado, sin `storage_path` ni
`vehicle-files` en ninguna de las dos. La tercera afirmación (que no se generó una URL firmada) no
se puede observar desde afuera del servidor, así que el test se apoya en que
`web.portal_document_path` (`../crm`) une las cuatro condiciones de fallo con `AND` en una sola
consulta SQL que devuelve cero filas — el documento oculto toma el mismo camino, a nivel de base,
que un id que no existe en absoluto, y ninguno de los dos llega nunca a `createSignedUrl()`. El
comentario del propio spec explica por qué esto es prueba suficiente y no una aserción que aparenta
cubrir algo que no cubre.

**Nuevo: `e2e/portal-db.ts`, el arnés puede hablarle a la base local directo por `psql`.** El id del
documento oculto no puede salir de `web.portal_snapshot()` (por diseño no aparece ahí), así que se
lee de `public.vehicle_documents` con el mismo mecanismo que ya usa `scripts/verificar-contrato.mjs`
(`SUPABASE_DB_URL` + `psql`). Por qué esto no choca con `superficie-publica.md` ni con la regla de
no tocar `public`, y por qué el mismo criterio habilita también la escritura que va a necesitar el
test 3, en `docs/DECISIONES.md`, 2026-09-14.

**Fase 4d, primera parte: tests 1, 2 y 4 de `.claude/rules/portal.md`, esta sesión.** Los tres
viven en `e2e/`: `portal-ingreso.spec.ts` (código+clave válidos ven su propio expediente —F-150 y
Silverado de `IPV-PRUEB`, nunca el Jeep Grand Cherokee de `IPV-HDN29`— y `IPV-CAMB2` no puede
llegar a ningún lado que no sea `/mi-vehiculo/clave`, ni navegando ahí a mano), `portal-ingreso-
fallido.spec.ts` (código inexistente, revocado, clave incorrecta y bloqueado dan la misma
respuesta y el mismo piso de 700 ms, con margen ancho a propósito entre los cuatro — ver el
comentario del propio test para por qué) y `portal-cookie-manipulada.spec.ts` (firma alterada,
`lead_id` cambiado sin volver a firmar, y cookie vencida: ninguna abre nada y las tres dan la
misma respuesta). Los tests 3 (bloqueo por cinco intentos) y 5 (documento no visible) quedan para
el prompt siguiente, según lo acordado con el usuario: los dos necesitan escribir en la base entre
corridas y eso tiene su propia decisión.

Antes de escribir un test se confirmó la base: `supabase db reset` en `../crm`, `pnpm contrato` en
verde (las seis funciones, sin rastro del `DROP`+`CREATE` de prueba de la sesión anterior sobre
`web.portal_login`) y `pnpm seed:storage`. El test 2 necesitaba un acceso ya bloqueado que no
existía entre los cinco sembrados —bloquear uno a mano lo habría dejado inutilizable 15 minutos
para los demás tests—, así que se agregó un **sexto código de prueba, `IPV-BLQD2` / `bloqueada1`**,
al bloque 4 de `../crm/supabase/seed/08_web_publica.sql`: ya bloqueado desde el `INSERT`
(`is_enabled=true`, `failed_attempts=5`, `locked_until` cien años al futuro, no 15 minutos, para
que sobreviva días entre resets). Detalle completo en `../crm/docs/DECISIONES.md`, 2026-09-14.

**Los tres specs nuevos NO corren en el job `e2e` de CI**, a diferencia del resto de la suite:
ese job apunta al proyecto de Supabase real (mismos secretos que el build de producción), y los
seis códigos de prueba del portal solo existen en la base local reseteada. Se excluyen con
`testIgnore` en `playwright.config.ts` cuando `process.env.CI` está presente — razón completa,
alternativas descartadas y qué falta para que corran en CI algún día (una base efímera propia para
ese job) en `docs/DECISIONES.md`, 2026-09-14. Mientras tanto, corren a mano con `pnpm test:e2e`
contra la base local: verificado en verde (6 casos, contra un build real de `pnpm build && pnpm
start`, no contra un `next dev` viejo que había quedado corriendo en el puerto 3001 de una sesión
anterior — si `pnpm test:e2e` da resultados incoherentes entre corridas, `ss -ltnp | grep 3001` y
matar cualquier proceso que no sea el que levantó esta corrida).

**Encontrado de paso, sin tocar:** `recorrido-asesor.spec.ts` (el primer test, «...filtro
sobrevive a recargar») falla contra el build actual — espera `page.getByLabel('Origen').
selectOption(...)`, un `<select>`, pero la página del asesor ya renderiza ese filtro como un grupo
de checkboxes (confirmado con el snapshot de Playwright: `group "Origen"` con checkboxes tipo
«Subasta EE. UU. (8)»). No tiene relación con el portal ni con el reset de esta sesión —es un
desajuste entre el test y un cambio de UI de otra sesión que nadie actualizó—, así que no se tocó:
fuera del alcance de esta tarea. Queda como deuda para quien toque `/a/[handle]` o
`recorrido-asesor.spec.ts` de nuevo.

**`scripts/verificar-contrato.mjs` ahora vigila las cuatro funciones del portal, no solo
`solicitar_asesor`/`registrar_evento`, esta sesión.** Cubre exactamente la barandilla que faltó en
la fase 4c (punto 2 de «Dos verificaciones que este trabajo NO tiene», más abajo): la lista de
nombres ya no está hardcodeada dos veces (el `IN` de la consulta se arma desde
`Object.keys(CONTRATO)`), se agregaron `portal_login`, `portal_change_password`, `portal_snapshot`
y `portal_document_path` con su firma real, y se sumaron dos dimensiones nuevas — nombres de columna
de salida para toda función que devuelve `TABLE(...)` (incluida `solicitar_asesor`, que ya devolvía
`TABLE` y no estaba cubierta en esta dimensión) vía `pg_get_function_result`, y el conjunto de roles
con `GRANT EXECUTE` para las cuatro del portal (deben ser únicamente `service_role`, excluyendo al
dueño de la función). Verificado contra la base local: las seis en verde; se rompió a propósito dos
veces (un `GRANT ... TO anon` sobre `portal_snapshot`, un rename de columna de `portal_login` vía
`DROP`+`CREATE`) y las dos veces el script lo marcó en rojo, revertido después. Detalle completo,
incluida la razón para excluir al dueño de la comparación de grants, en `docs/DECISIONES.md`,
2026-09-13. **El siguiente prompt es la fase 4d** (los cinco Playwright de `portal.md`) — no se
tocó `e2e/` en esta sesión, por instrucción explícita.

**«Última actualización visible» ya no es indistinguible de «Estado actual», esta sesión.** Las
dos cajas de `FaseActual` (`features/portal/componentes/fase-actual.tsx`) compartían fondo, tamaño
y etiqueta — distinguirlas dependía de leer el texto. Ahora la de «Última actualización visible»
apaga el color en vez de prender uno de alerta: etiqueta y título pasan de `--color-tinta`/`carbon`
a `--tenue` (el mismo gris que ya usaban la fecha y la descripción ahí abajo), más una franja
izquierda en `--linea` — el mismo token con el que `LineaTiempo` marca cada hito, porque es
literalmente el hito más reciente de esa lista, mostrado por adelantado. Ningún token nuevo, y sin
`--color-aviso`: no es una advertencia, es una actualización real que todavía no llegó. Verificado
a mano con `pnpm dev` + Playwright headless contra `IPV-HDN29` (cae siempre a este caso: su Jeep
Grand Cherokee está en «Reservado», sin `client_label`) e `IPV-PRUEB` (para el «Estado actual» de
comparación) — capturas de las dos cajas una junto a la otra, sin errores de consola. Detalle y
alternativas descartadas (`--color-aviso`, `--cota`) en `docs/DECISIONES.md`, 2026-09-13.

**El fallo de descarga ya no es un 404 seco, esta sesión.** Los siete caminos de fallo de
`GET /mi-vehiculo/documentos/[id]` (sin sesión, `debeCambiarClave`, id mal formado, RPC sin filas,
error de RPC, fallo de firma, `fetch` no-ok) devolvían `new NextResponse(null, { status: 404 })`:
el cliente hace clic en «Descargar» desde un `<a>` normal (navegación de página completa), así que
ese 404 vacío lo dejaba mirando una pantalla en blanco sin mensaje ni vuelta atrás — justo cuando
algo anda mal de verdad. Ahora los siete redirigen (303) a `/mi-vehiculo?d=1`, mismo helper
`redirigirA` que ya usa el login (`?e=1`). `Expediente` lee `?d=1` y muestra
`AvisoDescargaFallida` (componente nuevo), mismo estilo `border-aviso` que ya usa `FormularioIngreso`
para el error de login. Sigue siendo un único punto de fallo (`documentoNoDisponible()`), así que
los siete caminos producen la misma respuesta byte a byte — no se relajó la regla de
indistinguibilidad, solo cambió cuál es esa respuesta compartida. No contradice «streaming, nunca
redirect a la signed URL» (`docs/DECISIONES.md`, 2026-09-12): ese redirect es siempre al destino
fijo propio, nunca a Storage. `route.test.ts` reescrito para afirmar `303`/`location` en vez de
`404`/cuerpo vacío. Verificado a mano forzando una descarga con un id de documento inexistente
contra `pnpm dev` + Playwright headless. Detalle y alternativa descartada (una página de error
renderizada a mano, como `/vehiculos/[origen]/[slug]/not-found.tsx`) en `docs/DECISIONES.md`,
2026-09-13.

**Pendiente, del prompt siguiente (sigue sin tocarse):** los cinco Playwright que pide
`.claude/rules/portal.md` (fase 4d) — `e2e/` no se tocó en esta sesión tampoco, por instrucción
explícita del usuario.

**Fase 4, cuarta parte: descarga de documentos (fase 4c), construida (esta sesión).**
`GET /mi-vehiculo/documentos/[id]` firma la URL del bucket privado, la consume ella misma con
`fetch()` y reenvía el cuerpo por streaming — el `storage_path` nunca sale de
`infra/supabase/portal/documentos.ts`, ni siquiera en un redirect. El bucket es la constante
`vehicle-files` (verificado contra `uploadVehicleDocument` en el repo del CRM, no asumido — una
primera versión de esta misma sesión asumía que `storage_path` traía el bucket como prefijo, era
falso y ninguna descarga funcionaba; corregido antes de cerrar, ver `docs/DECISIONES.md`).
`Content-Disposition` sale de `tipo` + fecha de descarga (`entities/portal/archivo-descarga.ts`,
`nombreArchivoDescarga`), nunca del `nombre` de archivo original, que se retiró de
`DocumentoExpediente`, del mapper y de `ListaDocumentos` (texto libre de quien sube el archivo, a
veces el nombre de un proveedor). `ListaDocumentos` ahora tiene un enlace «Descargar» por documento
en vez del párrafo de `nombre`. Sin sesión, `debeCambiarClave` en `true`, `documentoId` mal formado
y las cuatro formas en que el RPC devuelve cero filas (inexistente, de otro lead, no visible, tipo
fuera de la allowlist) dan exactamente el mismo `404` sin cuerpo — `route.test.ts` lo verifica con
el cliente de servicio mockeado, incluyendo que `storage.from()` recibe `'vehicle-files'` y que
`createSignedUrl` recibe el `storage_path` completo sin recortar. Tres decisiones no obvias en
`docs/DECISIONES.md` (streaming en vez de redirect, la corrección del bucket, sin piso de tiempo).

**El fallo de bucket de arriba se detectó tarde porque todo error se tragaba en silencio, junto con los cuatro resultados de autorización.** Corregido en la misma sesión: un error del RPC, un fallo al firmar o un `fetch` que no responde `ok` ahora quedan en `console.error` con el `documentoId`, aunque la respuesta HTTP siga siendo el mismo 404 en los seis casos — un 500 distinto para el fallo de infraestructura volvería a ser oráculo de qué documentos existen. `route.test.ts` verifica las dos cosas por separado: el camino de cero filas (autorización) no loguea nada, los otros tres sí. Ver `docs/DECISIONES.md`, «fallo de autorización vs. fallo de infraestructura».

**Dos verificaciones que este trabajo NO tiene, y por qué:**

1. **Punta a punta contra datos reales.** No se puede probar contra el seed local: `05_logistica_ops.sql` deja constancia de que sus `storage_path` apuntan a objetos que no existen en el bucket. Falta que alguien con acceso al CRM suba un documento real a un lead de prueba y confirme que la descarga trae el archivo correcto — no se fabricó un archivo ni un `storage_path` de prueba para simular esto.
2. **El tipo de `portal_document_path` en `src/shared/tipos/web.ts`.** `pnpm gen:types` no corrió contra la base compartida en esta sesión (sin credenciales en el entorno): la entrada se agregó **a mano**, con la misma forma que `portal_login`. Como ese archivo está en `.gitignore` (es generado, no se commitea), el `typecheck` en verde de esta sesión midió el código contra un tipo escrito a mano, no contra la firma real de la función. **Confirmado leyendo `.github/workflows/ci.yml`: CI nunca corre `pnpm gen:types`**, ni en el job `calidad` ni en `superficie`. El job `superficie` sí corre `pnpm contrato` (`scripts/verificar-contrato.mjs`) contra `SUPABASE_DB_URL` real, pero esa lista está hardcodeada a `web.solicitar_asesor` y `web.registrar_evento` — dos RPC elegidos porque coercionan una entrada inválida en silencio en vez de fallar. `portal_document_path` no está en esa lista: **esta verificación específicamente no existe hoy en CI**, para ningún RPC del portal. Mitigante parcial: si el nombre o los parámetros estuvieran mal, `.rpc()` fallaría con un `error` en tiempo de ejecución (no una coerción silenciosa), y eso ya queda en `console.error` gracias a la corrección de arriba — pero eso se ve recién sirviendo una descarga real, no en ningún paso de CI.

**Pendiente, del prompt siguiente:** los cinco Playwright que pide `.claude/rules/portal.md`
(fase 4d) — no se tocó `e2e/` en esta sesión, por instrucción explícita.

**Fase 4, tercera parte: la pantalla del expediente en `/mi-vehiculo`, construida (esta sesión).**
Reemplaza el placeholder `Bienvenida` por `features/portal/componentes/expediente.tsx` y una
docena de componentes chicos (uno por bloque: asesor, tarjeta por vehículo, fase actual, línea de
tiempo, embarque/aduana, documentos, notas, pagos), todos Server Components, cero JavaScript propio
nuevo — `/mi-vehiculo` se queda en **52 KB**. `LaminaPortal` gana una prop `ancho` (`'formulario'`
por defecto, `'expediente'` a 768px para esta pantalla); login y cambio de clave no cambiaron.
`design/direccion-de-arte.md` documenta la pantalla nueva bajo "Las pantallas", como pide
`.claude/rules/secciones.md`.

- **Corrección de la sesión anterior: `asesor` pasa a nullable en `Expediente`.**
  `web.portal_snapshot` arma `asesor` con una subconsulta filtrada por `revoked_at is null`, y un
  lead cuyo único asesor fue revocado sin reemplazo llega con `asesor: null` — un estado real de
  negocio, no una corrupción. La sesión anterior lo había modelado obligatorio junto con `cliente`
  y `.parse()` lo trataba como el mismo fallo fatal; ahora solo `cliente` es fatal.
  `entities/portal/tipos.ts` y `mapper.ts` actualizados, cuarto fixture
  (`e2e/fixtures/portal/expediente-sin-asesor.json`) y test nuevo en `mapper.test.ts`.
  `docs/DECISIONES.md` tiene la entrada que corrige la anterior (no se edita, se agrega encima,
  mismo criterio que ya usa el archivo).
- **Los cuatro estados de la pantalla, todos tratados como diseño**: expediente con más de un
  vehículo (cada uno en su propia tarjeta, con cabecera propia para que no se lean como una
  duplicación), `fase` en null (banda de estado cae al último hito visible de la línea de tiempo vía
  `entities/portal/estado-actual.ts`, nuevo y testeado — nunca un mensaje genérico si hay un dato
  real que mostrar), cero vehículos (la lámina de "Vacíos y 404" con el tono de `Bienvenida`,
  borrada) y sin asesor asignado (aviso que señala el botón de contacto de la cabecera y el pie, sin
  inventar un canal nuevo).
- **La línea de tiempo no numera ni menciona un total** (las fases ocultas del CRM son a propósito),
  **los documentos son constancia, nunca un enlace** (abrirlos es la fase 4c, sin tocar), y ningún
  componente deriva una etiqueta del `color` ni del `orden` de una fase. `entities/portal/etiquetas.ts`
  (nuevo, testeado) es el único lugar que traduce `documento.estado` y `pago.medio`, que a diferencia
  de `fase.nombre` no llegan como `client_label` — con un tono/valor neutro de respaldo si el CRM
  agrega un valor nuevo.
- **Verificado con los cuatro fixtures reales** (`expediente-completo`, `expediente-fase-oculta`,
  `expediente-sin-vehiculos`, `expediente-sin-asesor`) contra `pnpm dev` con `picsum.photos`
  habilitado temporalmente en `next.config.ts` y revertido antes de cerrar (mismo criterio que ya
  documentaban sesiones anteriores), vía una ruta de depuración temporal borrada al terminar: los
  cuatro estados renderizan, la línea de tiempo sale en orden descendente por vehículo, ningún
  documento es un `<a>`/`<button>`, y el conteo "Tus vehículos (2)" es el único número que la
  pantalla muestra sobre la lista.
  `pnpm lint && typecheck && test (234 tests, 9 nuevos) && build && presupuesto` en verde.
  `/mi-vehiculo` se mantiene dinámico (`ƒ`), nunca prerenderizado.
- **Pendiente, del prompt siguiente:** las URLs firmadas de documentos (fase 4c) y los cinco
  Playwright que pide `.claude/rules/portal.md` (fase 4d) — ninguno de los dos se tocó, por
  instrucción explícita.

**Fase 4, segunda parte: el camino del dato del expediente, construido y verificado contra la base
compartida (sesión anterior).**
`PortalRepositorio.obtenerExpediente(leadId)` llama `web.portal_snapshot` y devuelve un `Expediente`
tipado (`entities/portal/tipos.ts`), validado con Zod en `entities/portal/mapper.ts` (`aExpediente`,
sin mocks: puro, cero I/O). Falla fuerte —lanza, no devuelve un `Resultado` con `ok`— ante un jsonb
con forma inesperada o un error del RPC: acá no aplica la regla de respuestas indistinguibles de
`ingresar`, la sesión ya está abierta y le pertenece al dueño del expediente.

- **La forma real se sacó de dos fuentes, no de la documentación de este repositorio** (que solo
  decía «`jsonb` opaco» — `docs/LEGALES-BRIEF.md:912`): el SQL vigente de `web.portal_snapshot` en
  el repositorio del CRM (`20260912160000_portal_snapshot_trims_embarque_aduana.sql`) y una llamada
  real a la función contra el Postgres compartido (`supabase_db_ip`, el mismo que usa el CRM) para
  tres leads reales. `cliente`/`asesor` se modelan obligatorios (no nullables) a propósito —
  `docs/DECISIONES.md` tiene el porqué— y el Zod del mapper va sin `.strict()` para sobrevivir un
  `ADD` de columna del CRM sin sobrevivir un `RENAME`/`DROP` (otra entrada de `docs/DECISIONES.md`).
- **Tres fixtures reales, no fabricados, en `e2e/fixtures/portal/`** (compartidos entre Vitest y los
  Playwright que faltan): `expediente-completo.json` (lead `IPV-PRUEB` de `docs/ESTADO.md`, dos
  vehículos — la Ford F-150 con fase «Alistamiento final», diez hitos, tres documentos, una nota; la
  Chevrolet Silverado con `embarque`/`aduana` en `null`), `expediente-sin-vehiculos.json` (un lead
  sin ningún vehículo, nominado `IPV-2V3MQ` porque esa fila no existe hoy en `lead_portal_access` —
  la tabla está vacía en este contenedor, se reinició y no sobrevivió la fila de prueba que ya
  documentaba esta misma página), y `expediente-fase-oculta.json` (un vehículo real con `fase: null`
  encontrado en la base — no hizo falta fabricarlo a mano, mejor que el plan B que pedía el prompt).
  **No se tocó `lead_portal_access`**: fuera de alcance de esta tarea, es una tabla de credenciales.
- `pnpm lint && typecheck && test (225 tests, 6 nuevos) && build && presupuesto` en verde. El grep de
  fuga de secretos (`docs/SUPERFICIE-PUBLICA.md` #4) sigue en cero líneas. De paso se revirtió
  `next.config.ts`: había quedado con `picsum.photos` sin comentar de una verificación manual
  anterior, sin commitear — exactamente el descuido que `next.config.test.ts` existe para atrapar.
- **Pendiente, del prompt siguiente:** la pantalla del expediente en `/mi-vehiculo`, y los cinco
  Playwright que pide `.claude/rules/portal.md` (ninguno se escribió todavía).

- **La fila de prueba no existía y se creó a mano, con autorización explícita del usuario.**
  `public.lead_portal_access` tenía **cero filas** (con 60 leads, 54 vivos): no había `IPV-PRUEB` ni
  ningún otro código. Tampoco se puede elegir el código — `public.grant_lead_portal_access` lo
  sortea de un alfabeto de 32 símbolos y exige `auth.uid()`, y el alta sigue abierta como punto 4 de
  `docs/PENDIENTES-CRM.md`. La fila que existe hoy en la **base local** es `IPV-PRUEB` /
  `clave-de-prueba-1234`, sobre el lead `c0000000-…-0001` (María Elena Mamani), con
  `is_enabled=true`, `must_change_password=true` y `failed_attempts=0` — se dejó en ese estado
  después de las pruebas, para que el prompt de Playwright la encuentre como está documentada. No
  toca producción.
- **Capas nuevas.** `entities/portal/` (`SesionPortal`, `ResultadoIngreso` con una sola forma de
  fallar, la interfaz `PortalRepositorio`); `infra/supabase/portal/` con los cuatro archivos que
  concentran los dos secretos (`cliente.ts`, `repositorio.ts`, `sesion.ts` con la firma HMAC,
  `cookie.ts` con los flags, y `sesion-actual.ts` aparte porque `proxy.ts` no puede importar
  `next/headers`); `features/portal/` con esquemas Zod, los dos casos de uso y tres Server
  Components; y `app/mi-vehiculo/` con dos páginas y tres route handlers.
- **Los handlers viven bajo `/mi-vehiculo`, no bajo `/api`**, porque `Path=/mi-vehiculo` hace que el
  navegador no mande la cookie a `/api/...`. `.claude/rules/portal.md` y `docs/DECISIONES.md` lo
  dejan escrito; `acciones.md` gana con esto su primera excepción de ubicación.
- **Cero JavaScript**: `<form method="post">` plano contra el handler, que responde `303` +
  `Set-Cookie`. `/mi-vehiculo` y `/mi-vehiculo/clave` quedan en **52 KB**, el piso compartido del
  sitio, nada propio (techo 180 KB).
- **La fuga del `42501`, cerrada.** `web.portal_login` devuelve cero filas para código inexistente,
  revocado y clave incorrecta, pero **lanza** con errcode 42501 cuando el acceso está bloqueado, y
  lo lanza antes de comparar la clave: seis intentos por código habrían revelado cuáles existen. El
  repositorio lo mapea al mismo valor de fallo. Encima va un **piso de tiempo constante de 700 ms**
  (`shared/piso-de-tiempo.ts`, en un `finally` para que una excepción también lo pague) que cubre
  también el camino que ni siquiera llega a la base. Medido contra la base local, los cinco caminos
  —inexistente, mal formado, clave incorrecta, revocado, bloqueado— entre **0,702 s y 0,705 s**, los
  cinco con `303` a `/mi-vehiculo?e=1` y sin `Set-Cookie`.
- **`src/proxy.ts` (nuevo), acotado a `/mi-vehiculo`.** Renueva la cookie y manda el 307 de los dos
  gates. Solo en `GET`, para no pelear con los `Set-Cookie` de los tres handlers. Las páginas
  conservan su propio `redirect()`: el proxy no es quien autoriza. `CLAUDE.md` («no hay `proxy.ts`»,
  en dos lugares) y el comentario de `src/app/layout.tsx` quedaron corregidos en el mismo commit.
- **Los dos huecos de la guarda de secretos, cerrados.** La regla `no-restricted-syntax` de
  `eslint.config.mjs` **no disparaba nunca** —apuntaba a `property.name`, y
  `noPropertyAccessFromIndexSignature` obliga a `process.env['X']`, donde la propiedad es un
  `Literal`—; ahora cada secreto lleva las dos notaciones. Y los cuatro greps (hook de `Stop`,
  `lefthook.yml`, CI, `verificar-superficie.sh`, más el gate documentado en
  `docs/SUPERFICIE-PUBLICA.md` y en `.claude/agents/auditor-superficie.md`) cubren también
  `CLIENT_SESSION_SECRET` y `sb_secret`. Verificado provocando la fuga a propósito en las dos
  notaciones, dentro y fuera del módulo. El secreto de prueba de los tests **tuvo que mudarse a
  `vitest.setup.ts`**: la guarda lo atrapó en `src/app/mi-vehiculo/acceso/route.test.ts`, que es
  exactamente lo que tenía que hacer.
- **La política de cookies, en el mismo commit**, como exige `.claude/rules/legales.md`. Suma la fila
  `ipv_sesion_cliente` (el nombre que `docs/LEGALES-BRIEF.md` §6.3 había reservado) y **reescribe
  cuatro secciones que quedaban falsas** con una segunda cookie: «La cookie que usa este sitio» decía
  «una sola cookie», «Por qué no está marcada HttpOnly» daba por sentado que ninguna lo estaba,
  «Para qué sirve» decía «dos cosas y nada más», y «Cómo borrarla» decía que sin la cookie el sitio
  funciona igual —falso para la de sesión—. Cambian cuatro `id` de sección, y con ellos el TOC.
  **Nada del banner de consentimiento**, que es fase 5.
- **Verificado a mano** contra `pnpm build` + `next start` con la base local: ingreso correcto (con
  el código en minúsculas y con espacios, que se normaliza antes de consultar), los cinco flags de
  la cookie en la respuesta (`HttpOnly`, `Secure`, `SameSite=lax`, `Path=/mi-vehiculo`,
  `Max-Age=7200`), el gate de `must_change_password` (307, no se puede saltear escribiendo la URL),
  cookie con la firma alterada y cookie con el `lead_id` cambiado a mano (las dos caen al formulario
  de ingreso, ninguna abre nada), los cuatro rechazos del cambio de clave, el cambio correcto con la
  cookie reemitida en `debeCambiarClave: false`, entrar con la clave nueva, que la vieja deje de
  valer, la renovación silenciosa (dos `GET` seguidos dan cookies con `exp` distinto), el cierre de
  sesión (`Max-Age=0`), y el bloqueo a los cinco intentos. `Cache-Control` de las dos páginas:
  `private, no-cache, no-store, max-age=0, must-revalidate`.
  `pnpm lint && typecheck && test (219 tests, 15 nuevos) && build && presupuesto && superficie` en
  verde (`superficie` sin las verificaciones contra la base, `SUPABASE_DB_URL` no estaba en el
  entorno, igual que en todas las sesiones anteriores).

**Descubierto sobre la marcha, en esta sesión:**

1. **`export const runtime` es error de build con `cacheComponents: true`**, igual que `dynamic`,
   `revalidate` y `fetchCache`. `.claude/rules/portal.md` pedía literalmente `runtime = 'nodejs'` en
   toda ruta del portal: no se puede escribir, y no hace falta — en ese modo Next no deja optar por
   edge en ningún segmento, así que Node.js ya es el runtime. La regla y el gotcha de `CLAUDE.md`
   quedaron corregidos.
2. **`redirect()` desde una página sale como `200`, no como 3xx.** Con `cacheComponents` el shell se
   compromete antes de que corra el componente (`x-nextjs-postponed: 1`), así que la navegación
   viaja dentro de la carga RSC y depende del router del cliente. **No es nuevo de esta fase**:
   `/comparar` ya se comportaba así, verificado. Para el portal importa, porque no carga JavaScript,
   y por eso el 307 lo manda `src/proxy.ts`.
3. **`proxy.ts` corre siempre en el servidor Node**, sin rama edge, a diferencia de `middleware.ts`
   (`next/dist/build/entries.js:231`). Por eso `node:crypto` funciona ahí sin declarar nada.
4. **Un `createClient` en el cuerpo del módulo obliga a tener la clave para compilar**: `next build`
   evalúa cada módulo de ruta en «Collecting page data». El cliente del portal se construye
   perezosamente; `supabasePublico` puede seguir como está porque sus variables siempre están.
5. **`src/proxy.ts` queda fuera del lint de capas.** `eslint-plugin-boundaries` 7.2.0 clasifica por
   carpeta y no tiene descriptores de archivo (`boundaries/files` no existe en esa versión), así que
   un archivo suelto en `src/` no pertenece a ningún elemento y la regla lo ignora. Se probó
   declararlo como elemento con `mode: "file"` y con `partialMatch: false`: las dos formas emiten
   advertencias de deprecación del propio plugin y ninguna clasifica el archivo. Queda así a
   propósito, anotado acá: es un archivo de cuarenta líneas con su rol escrito arriba, y la
   alternativa era ensuciar la configuración de todo el repositorio.

**P-33 respondida y brief del aviso legal reordenado (esta sesión, solo docs).** El dueño aprobó
los cinco slugs de `docs/LEGALES-BRIEF.md` tal como estaban propuestos — bajan a nueve las
bloqueantes abiertas. Las seis preguntas del aviso legal (P-27 a P-32) las va a responder juntas al
final: quedan en un solo bloque para completar en `docs/LANZAMIENTO.md` §1, sin nada respondido
todavía, y cada una en `LEGALES-BRIEF.md` apunta a ese bloque. De paso, `LEGALES-BRIEF.md` §12 deja
de contradecirse sobre testimonios: la pantalla de consentimiento ya existe, falta cargar un
testimonio real.

**Documentación sincronizada con el CRM, commits `1e5ce3d`..`e810ef5` de `../crm` (esta sesión, solo
docs, nada de `src/`).** El CRM construyó cuatro editores en `/configuracion/sitio-web` (ajustes
generales, preguntas, guías con portada, testimonios con consentimiento granular) y un trigger que
avisa a `/api/revalidar` cuando cambian `web_settings`/`web_faqs`/`web_articles`; también corrigió
el `WHERE`/`JOIN` de `web.guias`, `web.testimonios` y `web.faqs`, y despublicó las diez FAQ
sembradas. `docs/LANZAMIENTO.md`, `docs/LEGALES-BRIEF.md` (P-19 cerrada, P-36 a P-39 nuevas),
`docs/PENDIENTES-CRM.md` (punto 7 cerrado) y `docs/SUPERFICIE-PUBLICA.md` quedan al día — fuente:
`../crm/docs/web-publica.md` y `../crm/docs/DECISIONES.md`. **`/preguntas` en local muestra hoy el
estado vacío**: verificado contra la base compartida (`supabase_db_ip`, puerto 54342), las diez
filas de `web_faqs` están despublicadas (`0` de `10`). `pnpm gen:types:local` no tuvo diff — las
vistas conservan sus columnas y tipos, solo cambió el `WHERE`/`JOIN`/default.

**Fase 3 cerrada de verdad: las rutas de contenido (`/como-funciona`, `/preguntas`, `/guias` +
`/guias/[slug]`, las tres `/legales/*` que existen) migradas a «Casa de remate», los tres estados de
«Vacíos y 404» terminados, y el barrido final de `--regla`/`.guias`/`LaminaTecnica` en cero (esta
sesión).**

- **Las seis rutas de contenido** perdieron el hairline `border-(--regla)` (variable que ya no
  existe en `design/tokens.css` — pintaba un borde sin color, no decorativo) y el
  `<div className="guias">` sin CSS detrás. `/como-funciona`, `/preguntas` y `/guias` ganaron la
  banda `bg-tinta` con bloque rojo de 5px que ya usaba `CabeceraAsesores` (es lo que «cabecera de
  página estándar» significa hoy en este código); `/legales/*` se quedó plana, de lectura, sin banda
  de color.
- **`/como-funciona`** — las cuatro etapas pasan a rejilla de dos columnas: número en mono
  `clamp(40px,5vw,72px)` en `--cota`, y a la derecha `titulo`/`texto` de `ETAPAS_PROCESO` **sin
  tocar la fuente**, la expansión existente, y un dato nuevo en píldora `#E8F1F8` que resume la
  etapa en una línea — sacado de hechos ya validados (`home/hero.tsx`, `design/marca.md`), sin sumar
  ninguna condición comercial (P-03/P-04/P-11/P-12 de `docs/LEGALES-BRIEF.md` siguen abiertas,
  verificado con test).
- **`/preguntas`** gana el TOC pegajoso de categorías que pide el documento de diseño. Para eso,
  `categoria` entra al dominio de `Pregunta` (`entities/pregunta/tipos.ts`, nuevo
  `entities/pregunta/categoria.ts` con `etiquetaCategoriaPregunta`, mismo patrón que
  `entities/guia/categoria.ts`) — revierte una nota anterior que decía que no era dato para mostrar;
  `docs/SUPERFICIE-PUBLICA.md` y `docs/DECISIONES.md` quedan actualizados con el porqué. Las
  preguntas se agrupan por categoría conservando el orden del repositorio, cada una con su ordinal
  en mono. El resaltado de la categoría activa en el TOC es **CSS puro** (`:target` + `:has()`,
  nuevo `shared/ui/toc.tsx`), sin ningún componente cliente nuevo — verificado a mano navegando a un
  ancla y confirmando el fondo `#E8F1F8` sin JS.
- **`/guias` y `/guias/[slug]`** — cada fila del listado pasa a categoría en píldora + título/resumen
  - minutos, hover `#F6F9FC`. **Sin tarjeta destacada**: `web.guias` no tiene ninguna columna de
    curaduría editorial (a diferencia de `web.vehiculos.destacado`), así que —tal como preveía el
    propio pedido— todas las guías van como fila; razón completa en `docs/DECISIONES.md`. El detalle
    sube la portada a 760px con radio de panel (no el «10px» literal del documento: la escala cerrada
    de cuatro radios de `.claude/rules/secciones.md` manda sobre la prosa), la firma del autor a 36px,
    y `.cuerpo-guia` gana la cita con borde rojo de 3px y el `gap` de 19px.
- **`/legales/*`** gana el mismo TOC compartido, ahora ancorado a cada `<section id>` de los tres
  `Contenido*` existentes (`cookies`, `privacidad`, `accesibilidad` — `terminos` y `aviso-legal`
  siguen sin escribir, bloqueadas por el brief). La identidad legal y «Actualizado el» se consolidan
  en una sola línea mono dentro de la cabecera (antes vivían sueltas en el cuerpo). Nueva
  `CajaAviso` compartida (borde `--color-aviso` sobre `#FDF7EE`, que faltaba: las cajas de dato
  faltante no tenían fondo) para el dato faltante y para el aviso de «sin revisión de abogado» que
  pide `.claude/rules/legales.md` y que hasta ahora no existía en pantalla, solo en prosa de este
  archivo.
- **Los tres estados de «Vacíos y 404», terminados.** `CatalogoVacio` y `AsesoresVacio` (ya
  migrados) pasan a compartir `shared/ui/lamina-vacia.tsx` en vez de repetir el shell a mano; se
  suman `GuiasVacio` y `PreguntasVacio` al mismo componente, lo que deja a `LaminaTecnica` (las
  esquinas `⌐` de la dirección vieja) sin consumidores — **se borra `shared/ui/lamina-tecnica.tsx`**.
  Los tres `not-found.tsx` (vehículo, guía, asesor) pasan de texto plano a la tarjeta
  `--color-noche-media` con `404` en Archivo 800/54px al 42 % y botón invertido, vía el nuevo
  `shared/ui/pagina-no-encontrada.tsx` — **ninguno cambió una palabra de su copy** (el de vehículo
  sigue citado en `docs/LEGALES-BRIEF.md` §3.3).
- **Barrido final**: `border-(--regla)`, `var(--guia)`, `className="guias"`, `.revelar` y
  `<LaminaTecnica` quedan en **cero** en todo `src/` (confirmado por grep tras cada commit). Dos
  archivos vivos de `/vehiculos` habían quedado fuera de la migración anterior de esa ruta
  (`secciones/catalogo/cabecera-catalogo.tsx`, `secciones/catalogo/rejilla-vehiculos-cargando.tsx`):
  mismo swap mecánico `--regla` → `--linea`, sin rediseñar `/vehiculos`, que no era parte de esta
  tarea. `design/tokens.css` no tiene tokens muertos (se verificó cada uno contra su forma de
  utilidad de Tailwind — `--radius-pildora` es `rounded-pildora`, no `radius-pildora` literal — no
  solo con grep del nombre del token).
- **Pendiente, explícito, no de esta tarea**: `/legales/terminos` y `/legales/aviso-legal` siguen
  sin escribir (bloqueadas por el brief legal, sin cambio). `cabecera-guia.tsx` (detalle de guía) se
  quedó sin banda de color a propósito: el documento de diseño no describe una para esa pantalla.
  `/comparar` no tiene cabecera propia más allá de un `h1` plano — tampoco la describe el documento
  y no es parte de esta tarea.
- **Verificado** contra `pnpm build` + `pnpm start` (no `pnpm dev`, mismo motivo de siempre con
  `picsum.photos`) con datos reales de la base local, con capturas de Playwright en escritorio y
  390px de las seis rutas de contenido, los tres vacíos y los tres 404. Pasada final por las doce
  pantallas del sitio (home, `/vehiculos` en sus tres vistas, ficha, `/comparar`, `/asesores`,
  `/a/[handle]`, más las seis de esta tarea): no se encontraron restos de la dirección vieja
  (radio 0, sombra faltante, mono donde debería ir Archivo) fuera de lo ya listado arriba. Las fotos
  de vehículos y avatares del seed local siguen fuera de `remotePatterns` a propósito, así que no se
  pudo verificar visualmente el radio de las miniaturas de la galería de la ficha contra una imagen
  real — el CSS que lo fija (`rounded-(--radius)`) no cambió en esta tarea.
  `pnpm lint && pnpm typecheck && pnpm test (204 tests) && pnpm build && pnpm presupuesto &&
pnpm superficie` en verde (`superficie` sin las verificaciones contra la base, `SUPABASE_DB_URL`
  no estaba en el entorno de esta corrida, igual que ya documentaban sesiones anteriores). Todas las
  rutas de contenido quedan en 52 KB de JS (techo 180 KB).
- Esta entrada también cierra, del working tree que venía sin commitear de la sesión anterior, la
  regla de fila vacía de `/comparar` y la migración de `/asesores` + `/a/[handle]` — quedaron
  commiteadas por separado (`feat(catalogo)`, `feat(asesores)`, `fix(diseno)`) antes de empezar esta
  tarea, con su propio detalle abajo.

**Regla de fila vacía de `/comparar` corregida, y `/asesores` + `/a/[handle]` migrados a «Casa de
remate» (sesión anterior).**

- **`construirFilasComparacion` ahora oculta una fila solo cuando _ninguna_ columna tiene el dato**
  (todas en `—`): la regla anterior nunca ocultaba nada, solo pintaba fondo/peso, así que China +
  Oficina dejaba cinco filas enteras en `—` sin aportar nada que comparar. El filtro vive en la
  propia función (`filas-comparacion.ts`), como último paso tras calcular `coincide` — `usa` +
  `china` conserva la fila de daño (al menos una columna tiene el dato), `china` + `oficina` la
  oculta (ninguna la tiene). `design/direccion-de-arte.md` (sección `/comparar`) ganó la frase que
  faltaba con la regla completa; no tenía ninguna oración sobre ocultar filas, que es la causa raíz
  de por qué la primera implementación las dejaba todas visibles.
- **`/asesores`** — cabecera reconstruida como banda sólida `--color-tinta` con regla roja de 5px
  (mismo patrón que el hero de home), reemplazando la banda de borde `--regla` con
  `<div className="guias">` de la dirección anterior. El listado pasa de filas a **tarjetas**
  (`TarjetaAsesor`, nuevo) en `grid-cols-[repeat(auto-fill,minmax(285px,1fr))]`: avatar 74px, nombre
  Archivo 700/19px, cargo, `@handle · Desde <fecha>` en mono (la línea entera desaparece sin
  `desde`, no solo la fecha), píldoras de especialidad con borde `--velo` (sin especialidades no hay
  píldoras), y dos botones — `BotonContactar` en rojo con `asesorHandle` (contacto directo a esa
  persona, fuente `perfil_asesor` reutilizada, no una fuente nueva) y «Perfil» de solo borde a
  `/a/<handle>`. La composición de la acción por tarjeta vive en `app/asesores/page.tsx` (el lint de
  capas no deja que `secciones` importe `features`); `ListaAsesores` quedó como el `<ul>` de la
  retícula nada más. `AsesoresVacio` se rehizo con el círculo punteado de 62px «SIN FOTO» de
  «Vacíos y 404» en vez de `<LaminaTecnica/>`.
- **`/a/[handle]`** — nueva `CabeceraPerfilAsesor`: banda `--color-noche-media` de
  `clamp(120px,14vw,180px)` con un patrón de líneas verticales al 5 % (`repeating-linear-gradient`,
  25px de paso) y regla roja de 5px al pie; el avatar de 128px monta con un `div` propio
  (`border-[5px] border-papel`, `position:relative;z-index:1`, `margin-top:-56px`) porque
  `AvatarPersona` no expone un prop de borde — envolverlo desde afuera fue lo único que el montaje
  necesitó además de las medidas, sin tocar el componente compartido. Identidad
  (`flex:3 1 440px`) y panel de contacto directo (`flex:1 1 290px`, ahora con fondo
  `--color-papel-hondo` y kicker «Contacto directo») reemplazan el grid de 12 columnas con
  `LaminaAsesor` (borrado) que traía `--regla` y `<LaminaTecnica/>`. El inventario completo
  con los filtros del catálogo, debajo, no se tocó — ya tenía el copy correcto de «catálogo completo
  de la casa, no una selección personal».
- Las reglas de dato faltante (sin especialidades no hay píldoras, sin `desde` no hay línea) se
  verificaron por código, no en el navegador: los tres asesores del seed local tienen
  especialidades y `desde` cargados, y una prueba manual con `UPDATE` directo contra la base local
  para forzar el caso vacío no llegó a reflejarse en `pnpm start` pese a reconstruir con
  `.next/cache` borrado (sospecha: cache de datos de `'use cache'` persistente más allá del build,
  sin confirmar la causa exacta) — el cambio se revirtió en la base sin dejar rastro. Ningún asesor
  del seed quedó con la tarjeta demasiado vacía a 285px: los tres tienen cargo, especialidades y
  `desde`.
- `pnpm lint && typecheck && test (194 tests) && build && presupuesto && superficie` en verde
  (`superficie` sin las verificaciones contra la base, `SUPABASE_DB_URL` no estaba en el entorno).
  Verificado con capturas de Playwright contra `pnpm start` en escritorio y 390px: `/asesores` (tres
  tarjetas, botones y píldoras), y los perfiles de Diego Vargas y Sofía Ramos (banda, avatar
  montado, panel de contacto, inventario con filtros).

- **Retiro de «Si no se gana la subasta, no pagás nada»** — la frase ya se había sacado de la home
  (decisión 10, más abajo) porque P-04 de `docs/LEGALES-BRIEF.md` sigue `[bloqueante]` y sin
  contestar, pero seguía viva en `design/marca.md:54` como ejemplo de voz correcta, en la tabla
  frente a los antipatrones — y de ahí es de donde había vuelto a aparecer tres veces (`picsum`
  tuvo el mismo patrón). El ejemplo se reemplazó por «El plazo y las condiciones de pago se acuerdan
  por escrito antes de ofertar», el texto ya validado de `shared/etapas-proceso.ts` (etapa 03), y
  queda una línea corta en el propio manual explicando por qué se retiró y qué pregunta la bloquea.
  Un grep de la frase y sus variantes (`sin riesgo`, `100 % seguro`, `gratis si no se gana`) en
  `src/`, `design/` y `docs/` no encontró más apariciones fuera de `docs/LEGALES-BRIEF.md` (donde
  está citada como evidencia y se queda) y de las propias `docs/ESTADO.md`/`docs/DECISIONES.md` que
  documentan el retiro anterior. **`src/shared/copy-retirado.test.ts`** (nuevo) es el candado: falla
  `pnpm test` si la frase o cualquiera de sus variantes vuelve a aparecer en `src/` — mismo patrón
  que `next.config.test.ts` con `picsum.photos`.
- **`/comparar`** (nueva) — tabla de 2 o 3 lotes desde `?comparar=` (el mismo formato `` `${origen}:
${slug}` `` de la fase anterior, resuelto con el `porSlug()` que ya existía). `table-layout: fixed`
  con `<colgroup>` (160px la columna de campo, 224px cada lote) para que un nombre de modelo largo no
  ensanche su columna ni desalinee la cabecera; la portada de la cabecera lleva `height` fija
  (`h-32`), no `aspect-ratio`. Primera columna pegajosa (`sticky left-0`) con fondo explícito por
  fila (`bg-papel` o `bg-[#F6F9FC]`, igual que la propia fila) para que no quede transparente al
  desplazar. Las doce filas de campo salen de **`entities/vehiculo/filas-comparacion.ts`** (nuevo,
  puro, con test): cada una decide `coincide` comparando el texto formateado de todos los lotes —
  incluido el caso en que todos muestran `—`, que cuenta como coincidencia real, no como ausencia
  que haya que esconder — salvo que **ninguna** columna tenga el dato, caso en el que la fila se
  oculta (corregido en la sesión siguiente, ver la entrada de arriba). Comparando dos orígenes sin
  ningún lote `usa` (China + Oficina, probado a mano), cinco filas se ocultan: daño principal, daño
  secundario, código de título, enciende y anda y tiene llave — ninguna de las dos tiene ese dato, y
  no hay nada que comparar. Con menos de dos ids válidos (incluido el caso de un id que no resuelve),
  la página
  redirige a `/vehiculos`. `robots: { index: false, follow: false }`, sin entrada en `sitemap.ts`.
  **52 KB de JS.**
- **`descomponerIdComparacion`** (nueva, `entities/vehiculo/comparacion.ts`, con test) — el inverso
  de `construirIdComparacion` que la fase anterior ya anticipaba: separa origen y slug, `null` si el
  origen no es válido o falta el slug, para que la página ignore en silencio un id que no resuelve.
- **Gotcha nueva:** `export const instant = false` no alcanza para eximir `new Date()` del chequeo
  de «valor inestable» de `cacheComponents` — hace falta además `await connection()` antes, igual
  que en una ruta con Suspense. Sin eso, `pnpm build` pasa igual (la ruta nunca se prerenderiza) pero
  `next dev`/`next start` tiran 500 en cada visita. Ver «Descubierto sobre la marcha».
- `pnpm lint && typecheck && test (194 tests) && build && presupuesto && superficie` en verde
  (`superficie` sin las verificaciones contra la base, `SUPABASE_DB_URL` no estaba en el entorno).
  Verificado a mano contra `pnpm dev` (con `picsum.photos` habilitado temporalmente en
  `next.config.ts` y revertido antes de cerrar, mismo criterio que el propio
  `next.config.test.ts`) con 2 y 3 lotes, mezclando orígenes, y los redirects de menos de 2 ids y de
  un id que no resuelve.

**Desborde del panel de filtros a 390px, y ficha de vehículo completa (sesión anterior).** El
desborde que quedó anotado en la
sesión anterior era del propio `<form>` de `FiltrosCatalogo`: no tenía `flex-basis` propio (la
dirección de arte pide `flex: 1 1 250px`), así que su ancho lo fijaba el mínimo automático del
navegador para sus `<input type="number">` y `<fieldset>` — un clásico de flexbox, no un ancho fijo
a mano. Al dárselo, apareció un segundo problema, no reportado antes: la columna de resultados de
`/vehiculos` y `/a/[handle]` usaba `flex-1` (`flex-basis: 0`), así que con el panel ya bien
dimensionado el algoritmo de wrap dejaba de necesitar una segunda línea — y la rejilla
(`minmax(258px,1fr)`) desbordaba en su lugar. Las dos columnas necesitan una base en px real, no
solo una de las dos, para que el layout reflúya solo como pide `design/direccion-de-arte.md`. La
ficha (`/vehiculos/[origen]/[slug]`) se reconstruyó completa: layout de dos zonas con panel de
acción pegajoso, galería con badges y navegación por teclado, «Daño y condición» (`usa`), «Qué
estás comprando», ficha técnica en dos columnas, comparador y «Lotes parecidos» — **58 KB de JS**,
bien debajo del techo de 180 KB. Dos huecos de datos (celda de airbags, tarjeta de asesor asignado)
se resolvieron con el usuario y quedaron en `docs/DECISIONES.md`, no construidos.

- **`TablaVehiculos`** (nuevo, `features/catalogo/componentes/` — no `secciones/`, ver «Descubierto
  sobre la marcha») — doce columnas, `thead` pegajoso, scroll horizontal propio
  (`overflow-x-auto`, `tabIndex={0}`, `min-width: 1080px` por dentro) que no se propaga al layout:
  fila navegable con el patrón "stretched link" (`after:absolute after:inset-0` en el título,
  casilla de comparar y enlace de lote como hermanos con `z-10`, ninguno anidado dentro del otro).
  Las cinco columnas ordenables mapean a los seis `ORDENES_CATALOGO` que ya existían (no se tocó
  `entities/vehiculo/orden.ts`): Lote no tenía criterio propio, así que usa el único que sobraba
  (`recientes`); Precio alterna entre sus dos. El punto que late de `--color-rojo`
  (`motion-safe:animate-[latir_1.9s_infinite]`, ya usado en cabecera/barra-venta/cuenta regresiva)
  se reusa tal cual para "cierra hoy" en la columna Cierra.
- **`RejillaVehiculos`** (reescrito) y **`ListaVehiculos`** (nuevo) — mismos `Vehiculo[]`, sin
  casilla de comparar (el documento solo la pide en la tabla; Lista es explícitamente "para leer,
  no para comparar"). La tarjeta de Rejilla se extrajo a `shared/ui/tarjeta-vehiculo.tsx` (junto con
  `BadgeCierre`, mudado de `secciones/home/`) porque `secciones/catalogo` no puede importar
  `secciones/home` (el lint de capas no distingue subcarpetas dentro de un mismo tipo) — la reusan
  home y `/vehiculos` sin duplicar el JSX. `secciones/catalogo/tarjeta-vehiculo.tsx` (la vieja, con
  el token muerto `border-(--regla)`) se borró.
- **`BandejaComparacion`, `CasillaComparar`, `SelectorVista`** (nuevos,
  `features/catalogo/componentes/`) — los tres Server Components, enlaces sobre
  `alternarComparacion`/`construirIdComparacion`/`formatearIdComparacion` (dos funciones puras
  nuevas en `entities/vehiculo/comparacion.ts`, con test — único touch a esa capa, aditivo). El id
  de un lote para comparar es `` `${origen}:${slug}` ``, no el UUID solo: la bandeja puede mostrar
  una etiqueta legible (el título real si el lote está en la página actual, si no una versión
  legible del slug) sin ningún método nuevo de repositorio — `/comparar` (fase 7) va a poder
  resolver cada id con el `porSlug(origen, slug)` que ya existe.
- **`CatalogoVacio`** (reescrito, misma firma de props) — la lámina de «Vacíos y 404»: borde
  punteado en `--velo`, el `0` en mono 46px `--cota`, «Quitar filtros» + el botón de contacto
  («Buscalo por mí» en `/vehiculos`).
- `src/app/vehiculos/page.tsx` y `src/app/a/[handle]/page.tsx` suman `vista` a la desestructuración
  que ya sacaba `pagina`/`orden`/`comparar` antes de `filtrosActivos` — mecánico, obligatorio en los
  dos porque comparten `parsersFiltrosCatalogo`. `/a/[handle]` no gana selector de vista ni tabla
  (fuera de alcance), pero hereda gratis la tarjeta nueva de Rejilla.
- El botón "Ver comparación" hacia `/comparar` es un `<a href>` plano, no `next/link` — con
  `typedRoutes: true` alcanzaba para temer que rompiera `pnpm build`, pero no rompió nada (`<Link>`
  es lo único que ese plugin tipa): **no hizo falta el stub de `/comparar`**, no existe esa ruta.
- `pnpm lint && typecheck && test (163 tests) && build && presupuesto && superficie` en verde
  (`superficie` sin las verificaciones contra la base, `SUPABASE_DB_URL` no estaba en el entorno).
  Verificado con capturas de Playwright contra `pnpm start` (no `pnpm dev`: `next/image` sobre
  `picsum.photos` del seed local dispara el overlay de error de Next en dev, ver `docs/ESTADO.md`
  sesión anterior; en producción son 400 sueltos por imagen, la página sigue sirviendo) en
  escritorio y 390px, las tres vistas, el vacío filtrado, y a mano: `tabIndex` del contenedor de
  scroll alcanzable por teclado, `Enter` en una casilla de comparar marca/desmarca y actualiza la
  bandeja, casilla de comparar en 24×24 exactos dentro de la fila de 66px, `aria-pressed` del
  selector de vista y `aria-sort` de los `th` correctos.

**La primera mitad del catálogo — datos, filtros y URL (sesión anterior, mismo día)** dejó lo que
sigue, más el resto del chrome/home de esa sesión:

- **`next.config.test.ts`** (nuevo, raíz del repo) — lee `next.config.ts` como texto (mismo patrón
  que `src/shared/contraste-tokens.test.ts` con `design/tokens.css`) y falla si `picsum.photos`
  aparece en una línea activa de `remotePatterns`; una línea comentada sigue siendo válida — es la
  documentación de por qué no va ahí. El mensaje de fallo explica el porqué (seed local vs. bucket de
  Supabase) y qué hacer si hace falta en local. Tercera vez que `picsum.photos` volvía a
  `remotePatterns` después de revertirse a mano (la anterior, ver «Cierre de fase 2» más abajo); esta
  vez la defensa es un test en `pnpm test`, no un hook — `bloquear-peligrosos.sh` es `PreToolUse`
  sobre `Bash` y una edición de archivo le pasa por debajo. No hizo falta tocar `next.config.ts`: ya
  estaba con el host comentado.
- **`src/app/page.tsx` y `src/secciones/home/`** — los 6 bloques de `design/direccion-de-arte.md`
  («`/` — Home»): hero partido (`flex-wrap`, no grid, banda `--color-tinta`, regla roja de 5px, tres
  promesas con marcador cuadrado de 7px, botón rojo + fantasma con el conteo real de lotes, tarjeta
  flotante con el vehículo destacado), tira «Cierran hoy» (scroll horizontal, sin librería), rejilla
  de lotes destacados (`auto-fill minmax(272px,1fr)`, badges de origen y R&A sobre la foto, badge de
  cierre), «Cómo funciona» (banda de tinta, las 4 `ETAPAS_PROCESO` textuales), «Tres orígenes»
  (conteo real, enlace prefiltrado) y «Equipo» (4 asesores, avatar 62px, enlazan a `/asesores`).
  `hero-hoja-tecnica.tsx` e `inventario-reciente.tsx` (dirección vieja, con `border-(--regla)` y
  `<LaminaTecnica/>` que ya no existen en `design/tokens.css`) se borraron sin reemplazo directo — la
  home es la home, no hereda nombres de archivo de la dirección anterior.
- **Dato nuevo:** `VehiculoRepositorio.conteoPorOrigen()` (`entities/vehiculo/repositorio.ts`,
  `infra/repositorios/vehiculos.ts`) — conteo real por origen y total, con
  `{ count: 'exact', head: true }` por cada uno de `ORIGENES_VEHICULO` en paralelo, sin traer filas.
  Mismo perfil de caché que el resto del archivo (`cacheTag('catalogo')`, `cacheLife('hours')`). Sin
  test directo — ningún método de `vehiculos.ts` lo tiene hoy, y la home no es testeable con Vitest
  (Server Component async).
- **Dato nuevo:** `calcularBadgeCierre` (`shared/fecha.ts`, testeada) — el badge «9h 12m»/«Sin
  fecha»/«Stock» que comparten la tira «Cierran hoy» y la rejilla de destacados («El truco» del
  documento de diseño). Solo estos dos bloques necesitan `await connection()` (badges nuevas
  composiciones, `app/_composicion/cierran-hoy.tsx` y `lotes-destacados.tsx`, mismo patrón que
  `barra-venta.tsx`, cada una con su propio `<Suspense>`): el hero no lo necesita, su «cierre en rojo»
  usa `vehiculo.fechaSubasta` tal cual, un string ya formateado (razonado en `docs/DECISIONES.md`).
- **`shared/ui/badge-condicion.tsx`** (nuevo) — los tres badges de condición (`SÍ`/`NO`/`—`) de
  `design/direccion-de-arte.md`, con la misma presencia visual en los tres estados. Se aplica igual
  en los tres orígenes de vehículo (ver `docs/DECISIONES.md` sobre por qué `null` cubre "no se sabe"
  y "no aplica" con el mismo rótulo). La tabla del catálogo nuevo, todavía sin construir, lo va a
  reusar tal cual.
- Verificado a mano contra `pnpm start` con datos reales de la base local (algunos vehículos con
  `fin_subasta_utc` futuro, aunque ninguno cierra "hoy" en este entorno — la tira «Cierran hoy» no se
  renderizó en la corrida de verificación, comportamiento correcto de lista vacía, no un bug) en
  escritorio y 390px. Las fotos de vehículos y avatares del seed local salen de `picsum.photos`
  (`800×600`/`200×200`), que sigue —correctamente— fuera de `remotePatterns`: `next/image` responde
  400 para esas URLs en local, así que el peso real del hero solo se puede medir en un entorno con
  fotos del bucket de Supabase, no en este seed. `/` queda en **54 KB** de JS (techo 180 KB), la más
  liviana de las rutas con contenido real del sitio.
  `pnpm lint && typecheck && test (138 tests) && build && presupuesto && superficie` en verde
  (`superficie` sin las verificaciones contra la base, mismo motivo que ya documentaban sesiones
  anteriores: `SUPABASE_DB_URL` no estaba en el entorno de esta corrida).

**Chrome global reconstruido en la dirección «Casa de remate»: cabecera de tres bandas, pie de tres
columnas y barra de venta nueva (sesión anterior).** Fue la primera tarea que tocó `src/secciones/`
desde que se reemplazó la dirección de arte; catálogo y ficha siguen en «Hoja técnica» a propósito,
migración pendiente sección por sección.

- **`secciones/global/cabecera.tsx`** — tres bandas: tira de utilidades (`--color-noche-honda`, los
  tres orígenes a la izquierda enlazando a `/vehiculos?origen=...`, «Cómo funciona · Guías ·
  Preguntas» a la derecha; oculta bajo `sm:` porque seis enlaces cortos no entran en 34px de alto a
  390px sin partir palabras — todos siguen alcanzables desde el pie), banda principal
  (`--color-noche`, logo sobre placa de papel, nav con ruta activa subrayada en rojo, botón de
  contacto con un punto que late superpuesto). Dejó de ser `sticky` (instrucción explícita; los
  paneles pegajosos a `top: 72px` de catálogo/ficha, fase futura, cuentan con esto). El nav vive en
  `nav-principal.tsx` (`'use client'`, `usePathname()`) porque es la única pieza que necesita saber
  la ruta activa — el resto de la cabecera sigue siendo Server Component. El botón de contacto
  **no tocó** `features/contacto/boton-contactar.tsx`: el punto que late se superpone desde afuera,
  en un contenedor `relative` en `cabecera.tsx`, así que home/catálogo/ficha/asesores no cambiaron
  su botón. `<div className="guias">` (huérfano, la clase ya no existe en ningún CSS) se borró del
  único archivo de `secciones/global/` que lo tenía.
- **`secciones/global/pie.tsx`** — misma placa de logo que la cabecera, párrafo de `ajustes.lema`
  (se omite si es `null`), redes de `ajustes.facebook`/`ajustes.tiktok` en mono, tres columnas
  (Inventario, La empresa, Legal — esta última sigue leyendo `PAGINAS_LEGALES` como fuente única) y
  una barra final con año e identidad legal (`razonSocial`/`nit` o «Razón social y NIT pendientes de
  carga» si falta alguno, mismo criterio de dato faltante que `secciones/legales/identidad-legal.tsx`
  pero como una línea, no una caja de aviso). Recibe `ajustes: Ajustes | null` completo en vez de
  solo `nombre` — la firma de la prop cambió, `layout.tsx` se actualizó junto con ella.
- **Barra de venta (`secciones/global/barra-venta.tsx` + `app/_composicion/barra-venta.tsx`,
  componente nuevo)** — el primer patrón de dato "vivo" del sitio: `finSubastaUtc` cacheado por
  horas (`cacheTag('catalogo')`, `cacheLife('hours')`, nunca se baja de perfil) pero mostrado con
  precisión de segundo. `VehiculoRepositorio.proximosCierres(limite = 5)` (nuevo método) trae los
  próximos cierres; `app/_composicion/barra-venta.tsx` los lee detrás de `await connection()` (mismo
  patrón que `AnioActual`, para poder tocar `new Date()` sin romper el shell prerenderizado) y
  resuelve ahí mismo, ya del lado del servidor, el límite de "hoy" en `America/La_Paz` (offset UTC−4
  fijo, sin horario de verano — `shared/fecha.ts:finDeHoyEnLaPaz`) y el conteo de "cierran hoy": el
  cliente nunca recalcula zona horaria. La barra completa (punto, «REMATE EN CURSO», sede/hora,
  cuenta y enlace) es un único Client Component que arranca en `null` — sin esto, "si al montar no
  queda ninguno vigente, la barra no se renderiza" no se puede cumplir para sede/hora también, solo
  para el número (ver `docs/DECISIONES.md`). `shared/fecha.ts` ganó tres funciones puras y testeadas
  (`finDeHoyEnLaPaz`, `formatearTiempoRestante`, `seleccionarCierreVigente`); la cuenta regresiva de
  la ficha (`cuenta-regresiva-subasta.tsx`) se refactorizó para reusar `formatearTiempoRestante` en
  vez de duplicar el cálculo de d/h/m, sin cambio de texto. Insertada solo en home, `/vehiculos` y la
  ficha (no en el layout), cada una detrás de su propio `<Suspense fallback={null}>` — el resto de
  esas tres páginas no se tocó. El enlace «N lotes cierran hoy» va a `/vehiculos` sin parámetro de
  orden: el catálogo todavía no tiene una vista ordenable por columna "Cierra" (es del catálogo
  nuevo, no construido). Nuevo token `--color-rojo-claro` (`#ff9a9f`) en `design/tokens.css`, el
  único rojizo válido como texto sobre fondo oscuro, con su fila en
  `src/shared/contraste-tokens.test.ts`.
- Verificado a mano contra `pnpm start` con datos reales de la base local (`web.vehiculos_usa` tiene
  filas con `fin_subasta_utc` futuro en este entorno, así que la barra sí se pudo ver funcionando,
  con conteo de "cierran hoy" y cuenta regresiva reales) en escritorio y 390px, y con
  `prefers-reduced-motion` (el punto deja de latir, verificado con Playwright:
  `animation-name: none`). `pnpm lint && typecheck && test && build && presupuesto && superficie` en
  verde (130 tests, 3 nuevos en `fecha.test.ts` para el criterio de "hoy" y de cierre vigente, 1
  nuevo en `contraste-tokens.test.ts`).
- **Pendiente, no de esta tarea:** el resto de los ~40 usos de `var(--regla)` en `src/secciones/`
  fuera de `global/` (home, catálogo, ficha) sigue sin migrar, sección por sección, como ya
  documentaba la entrada de abajo.

**El CRM cerró dos deudas que este repositorio venía declarando (esta sesión):**
`/legales/privacidad` ya no dice que el mecanismo de retención está sin construir — existen dos
`pg_cron` en el CRM (uno borra `web_events` a los 12 meses, otro anonimiza el `visitor_token` de las
solicitudes nunca vinculadas), y el texto de la página se corrigió para decirlo, sin tocar la
asimetría que sigue siendo cierta: de las solicitudes de contacto no se borra ninguna fila, solo se
pierde el identificador (ver `docs/PENDIENTES-CRM.md`, punto 8, cerrado). Y se retiró la guarda de
CI que fallaba ante cualquier consulta a `testimonios` en `src/` — no porque el pendiente de
consentimiento se haya resuelto (sigue sin existir la interfaz para cargarlo), sino porque el `WHERE`
de `web.testimonios` en el CRM ahora exige consentimiento registrado: una cláusula que la base no
deja saltear vale más que un grep que sí. `docs/LEGALES-BRIEF.md` P-18 quedó marcada **cerrada** con
esa razón. **La vista sigue devolviendo cero filas** y va a seguir así hasta que exista la interfaz
del punto 7 de `docs/PENDIENTES-CRM.md` (registro de quién autorizó y cuándo) — nadie debería
construir la sección de testimonios pensando que hoy muestra algo. `docs/PENDIENTES-CRM.md` suma
además una verificación para la próxima vez que se toque el CRM: confirmar mirando la base que el
`visitor_token` centinela que comparten las solicitudes anonimizadas no es presentable ni hace
matchear muchas filas a la vez en `web.solicitar_asesor`.

**Fase actual:** 4 — Acceso de cliente, **espina de sesión y pantalla del expediente construidas**
(las URLs firmadas de documentos y los cinco Playwright son de los prompts siguientes). Fase 3 —
Legales, **cierre parcial**. `/legales/cookies`, `/legales/privacidad`,
`/legales/accesibilidad`, `/como-funciona`, `/preguntas` y `/guias` + `/guias/[slug]` están
**construidas y verificadas** (`pnpm lint && typecheck && test && build && presupuesto &&
superficie` en verde). Esta sesión, además, se blindó la frontera de Markdown de `renderizarMarkdown`
con los cuatro casos de ataque (`<script>`, `onerror=` en una imagen, un `href` `javascript:`, un
`iframe` — los cuatro escapados, ninguno ejecutable) y se fijó con test que el slug de build
`sin-guias-publicadas` (el que `generateStaticParams` inventa cuando `web.guias` está vacía) nunca
aparece en `sitemap.ts` ni en ningún enlace del sitio, y que da el mismo 404 que cualquier slug
inventado (`sitemap.test.ts`, `e2e/guias.spec.ts`).

**Las reglas de `.claude/rules/secciones.md` y `.claude/rules/medicion.md` se pusieron al día con
«Casa de remate», y se cerró el barrido de tokens retirados fuera de `src/secciones/` (esta
sesión).** `secciones.md` decía literalmente lo contrario de lo aprobado — radio 0, cero sombras,
retícula dibujada, `.revelar` — así que «Reglas duras de esta dirección» se reescribió entera: la
escala de cuatro radios (el avatar deja de ser excepción), las dos sombras (`--sombra-carta`/
`--sombra-alzada`, con el anillo de foco intocable como ya estaba), la retícula dibujada se retira
sin reemplazo (la densidad la da la tabla), el rojo pierde «las cotas del plano» de su lista de usos
y gana la regla de fondo oscuro (`--color-rojo` sobre `--color-tinta` da 1.43:1: solo bloque o fondo
de badge, nunca glifo ni texto), y los tres badges de condición (`SÍ`/`NO`/`—`) quedan como regla
dura de igual presencia. `.revelar` se retira con la clase; el párrafo de nunca `opacity: 0` como
estado base se queda, ya no atado a esa clase. La lámina técnica SVG sale de «El hero» — no existe
en la dirección vigente. Se agregó la excepción de movimiento que faltaba: `box-shadow` puede
transicionar en `:hover`/`:focus`, 160 ms, nunca en scroll, bucle o entrada — «Server Components y
movimiento» ya no prohíbe categóricamente animar `box-shadow`, la excepción queda acotada.
`medicion.md` repetía el mismo «radio 0, sin sombra» en la regla del banner de consentimiento; se
corrigió a «mismos tokens... que el resto del sitio». `.claude/skills/seccion/SKILL.md` no repetía
ninguna de las cuatro reglas retiradas — no necesitó cambios.

El barrido de tokens fuera de `src/secciones/`: **`var(--control)` desaparece del código** — 9 usos
en 7 archivos (`galeria.tsx` y `catalogo-vacio.tsx` de `secciones/`, las tres páginas
`not-found.tsx`, `pantalla-confirmacion.tsx` y los tres controles de `filtros-catalogo.tsx`) pasaron
a `var(--cota)`, un rename puro sin cambio visual, y el alias transicional de `design/tokens.css` se
borró junto con el comentario que lo justificaba. **`var(--regla)` fuera de `secciones/` tenía solo
5 call sites, no docenas**: el borde del `<dialog>` de confirmación de contacto y los dos
separadores de sección (`app/guias/[slug]/page.tsx` antes del botón final, `app/a/[handle]/page.tsx`
antes del inventario) pasaron a `--linea`; los dos anillos de `AvatarPersona` (imagen e iniciales de
respaldo) pasaron a `--velo` — es el uso que `design/direccion-de-arte.md` nombra explícito («anillo
de avatar»), no uno de los tres baldes genéricos del pedido (tarjeta/sección, fila interna, control).
**`--guia` no tenía ningún uso vivo** en `src/` — el token y la clase `.guias` ya habían quedado sin
referencias, nada que migrar. Ningún reemplazo cambió algo visible más allá del color de la línea:
los tres son azules grisáceos vecinos. El comentario de `--cota` en `design/tokens.css` ahora deja
escrito que cualquier ajuste futuro va más oscuro, nunca más claro (0.21 de margen sobre el piso de
3:1). **`src/secciones/` no se tocó**: sus ~40 usos de `var(--regla)` y la instancia de
`<LaminaTecnica/>` siguen para la migración sección por sección (ver "Descubierto sobre la marcha").
`pnpm lint && typecheck && test && build && presupuesto && superficie` en verde (`superficie` sin
las verificaciones contra la base — `SUPABASE_DB_URL` no estaba en el entorno de esta corrida, igual
que ya documentaba una sesión anterior).

**Se reemplazó la dirección de arte y sus tokens, «Hoja técnica» → «Casa de remate»** (sesión
anterior, ver `docs/DECISIONES.md` 2026-09-11): `design/direccion-de-arte.md`, `design/tokens.css` y
las fuentes de `src/app/layout.tsx` (Archivo + JetBrains Mono, en vez de IBM Plex) ya están en la
dirección nueva.

**Cerrados los dos defectos de lanzamiento que destapó `docs/LANZAMIENTO.md` (esta sesión):**
`/a/[handle]` tenía el mismo bug que ya se había resuelto en `/guias/[slug]` — con `web.asesores`
vacía, `generateStaticParams` devolvía `[]` y `next build` fallaba con `E898`
(`cacheComponents: true` exige al menos un resultado). Se revisaron **las tres** rutas dinámicas,
no solo las dos que ya tenían el patrón: `/vehiculos/[origen]/[slug]` se confirmó a salvo contra el
código fuente de Next 16.3.4 (el error solo lo lanza un segmento que define
`generateStaticParams`, y esa ruta no la tiene a propósito, usa `export const instant = false`).
La solución de `/guias/[slug]` se extrajo a `src/shared/params-estaticos.ts`
(`paramsOValorInexistente`) y ahora la comparten las dos rutas que sí lo necesitan, con el mismo
handle falso (`sin-asesores-publicados`) fijado por `sitemap.test.ts` y
`e2e/asesor-handle-falso.spec.ts`, igual que ya estaba fijado para guías. Aparte,
`NEXT_PUBLIC_SITE_URL` faltante ya no cae a `localhost:3000` en silencio: `src/shared/config.ts`
(`resolverUrlSitio`) lanza si falta en un build de producción, con el mismo tratamiento que las dos
variables de Supabase — antes era la única variable de la tabla de `docs/LANZAMIENTO.md` con una
falla silenciosa y corruptiva (corrompía el sitemap, los canónicos y cada `@id` de JSON-LD sin dar
ningún síntoma), y ya no lo es (`src/shared/config.test.ts`). `docs/LANZAMIENTO.md` quedó
actualizado con ambos cierres.

Lo que queda de la fase 3 **no es trabajo de programación pendiente: son insumos que faltan**, y
nadie los destraba escribiendo código:

- **Testimonios** — P-18 (consentimiento) ya está **cerrada**: el `WHERE` de `web.testimonios` en
  el CRM exige consentimiento registrado, así que la vista no puede devolver a un cliente sin
  permiso. Lo que sigue faltando es la interfaz para cargar ese registro (punto 7 de
  `docs/PENDIENTES-CRM.md`) — sin ella la vista devuelve **cero filas**, así que la sección no
  muestra nada aunque se construya. Ese registro lo tiene que crear el CRM, no este repositorio.
- **Aviso legal** — bloqueado por P-27 a P-31 del brief: razón social, NIT, domicilio legal y
  titular del dominio. Son datos de identidad que solo el dueño puede dar.
- **Términos y condiciones** — bloqueado por P-34: el contrato de compraventa firmado todavía no
  está disponible como insumo para redactar a qué remiten los Términos en lo comercial.

Ninguna de las tres tiene una tarea de código esperando: la plantilla legal compartida
(`secciones/legales/`) ya existe y las tres la van a reusar sin cambios el día que su insumo
llegue. `/api/revalidar` acepta ahora cinco etiquetas (`catalogo`, `asesores`, `ajustes`,
`preguntas`, `guias`) en vez de cuatro. Fase 2 — Asesores,
**cerrada y verificada**. `/asesores`
(listado) y `/a/[handle]`
(perfil) están construidos y probados a mano contra la base local, todos sus casos límite
verificados en el navegador, incluido el flujo de contacto directo real (`es_directo`, sin cuenta
regresiva). Los datos estructurados `Organization` (layout raíz) y `Person` (`/a/[handle]`) ya
están, más `BreadcrumbList` adelantado de la fase 3 en las cuatro rutas anidadas que ya existen
(`/vehiculos`, la ficha, `/asesores`, `/a/[handle]`). `/api/revalidar` ya acepta `asesores` y
`ajustes` además de `catalogo` (etiqueta opcional en el cuerpo, Zod valida contra las tres; sin
cuerpo revalida las tres, retrocompatible), y `sitemap.ts` suma `/asesores` y un handle por cada
asesor publicado. La fase 1 (home, catálogo, ficha) sigue **verificada de punta a punta**:
`pnpm test:e2e` corrió completo contra la base local del CRM y pasó (4/4, escritorio y móvil) la
última vez que se corrió.

**Cierre de fase 2 (esta sesión):**

- `next.config.ts` había vuelto a traer `picsum.photos` en `images.remotePatterns` (segunda
  reaparición después de revertirse — ver «Descubierto sobre la marcha»). Se sacó, y el job
  `superficie` de `.github/workflows/ci.yml` ahora falla si aparece un host fuera de la lista
  permitida (hoy solo `**.supabase.co`), con el motivo escrito al lado del paso.
- `pnpm test:e2e e2e/recorrido-asesor.spec.ts` corrió por primera vez: **8 passed, 2 skipped**
  (escritorio y móvil). Los dos skips son el caso «asesor publicado sin whatsapp», documentado en
  el propio spec como dependiente de un fixture que no existe en el seed local
  (`docs/PENDIENTES-CRM.md`) — no es una falla del sitio ni del spec.
- El JSON-LD de `/` (`Organization`) y de `/a/diego-vargas` (`Organization` + `Person` +
  `BreadcrumbList`) se pegaron en validator.schema.org: **0 errores, 0 advertencias** en los dos.
  En la página del asesor el validador reportó solo 2 entidades de nivel superior (`Person` y
  `BreadcrumbList`, no 3) — plegó `Organization` dentro de `Person.worksFor` porque el `@id`
  coincide, que es la confirmación de que el enlace funciona. (El validador empezó a pedir
  reCAPTCHA después de la segunda prueba automatizada; no se intentó sortearlo.)

**Lo que hereda la fase 3:**

- `ajustesRepositorio.obtener()` (`entities/ajustes/`, `infra/repositorios/ajustes.ts`) ya existe y
  expone `razonSocial` y `nit` (columnas reales de `web.ajustes`, confirmadas contra la base local),
  ambas nullable — las legales de fase 3 los leen de ahí, no los inventan ni los vuelven a mapear.
- `BreadcrumbList` ya está resuelto como constructor puro y testeado (`entities/*/jsonld.ts`); las
  rutas nuevas de fase 3 (`/guias`, `/guias/[slug]`, `/como-funciona`, `/preguntas`, las cinco
  legales) solo necesitan invocarlo, no diseñarlo.
- `ajustesRepositorio.obtener()` ya atrapa errores de mapeo además de los de red (decisión 7 más
  abajo): cualquier ruta nueva que dependa de `ajustes` hereda ese mismo comportamiento de
  degradar en silencio, no de tumbar la página.

## Funcionando

- **Fase 0 completa:** estructura de capas, tokens y fuentes montados, `metadataBase`,
  `sitemap.ts`, `robots.ts` y `opengraph-image.tsx` en su sitio, hooks verificados de verdad
  (se provocó un `any` a propósito y `PostToolUse` lo bloqueó).
- **`/`** — en la dirección «Casa de remate» (ver el bloque de arriba): hero partido con el vehículo
  destacado (o, si no hay ninguno con `destacado=true`, el más reciente de cualquier origen —
  decisión tomada con el usuario, sigue vigente), tira «Cierran hoy», rejilla de lotes destacados,
  «Cómo funciona» en 4 etapas, «Tres orígenes» con conteo real, «Equipo».
- **`/vehiculos`** — catálogo unificado de los tres orígenes, completo. Panel de seis facetas con
  casilla y contador (Origen, Marca, Daño principal, Código de título, Condición, Carrocería — las
  tres últimas solo para `usa`), multi-valor vía `parseAsArrayOf` (compatible con una URL vieja de
  un solo valor), chips de filtro activo y «QUITAR TODOS», orden de seis criterios, paginación real
  de 12 en 12, **tres vistas** (`?vista=`, default rejilla en todas las pantallas; Lista y Tabla
  se eligen con enlaces) de los mismos datos, y bandeja de
  comparación (2-3 lotes) — todo como enlaces server-rendered (`createSerializer`), sin ningún
  Client Component nuevo. El panel de filtros ya no desborda a 390px (ver «Descubierto sobre la
  marcha»). Estado vacío filtrado a cero con la lámina de «Vacíos y 404» (borde punteado, `0`
  grande, quitar filtros o contactar a un asesor).
- **`/comparar`** — tabla de 2 o 3 lotes desde `?comparar=`, `table-layout: fixed` al 100 % del
  contenedor con `<colgroup>`, primera columna pegajosa. Cuatro secciones (Precio, Disponibilidad,
  Vehículo, Condición de subasta) con `rowgroup`, desde `entities/vehiculo/filas-comparacion.ts`
  (puro, con test): «No aplica» ≠ «Sin dato», fondo y peso de fila según coincidan o no los valores,
  nunca color de texto ni puntaje. Quitar, Agregar otro vehículo y «Mostrar solo lo que cambia»
  (`:has()`), un botón de contacto por vehículo (`listado` + `vehiculoId`). `robots: { index: false,
follow: false }`, sin entrada en `sitemap.ts`. Con menos de dos lotes que resuelvan, redirige a
  `/vehiculos?comparar=<los que resolvieron>`.
- **`/vehiculos/[origen]/[slug]`** — ficha completa según `design/direccion-de-arte.md`: layout de
  dos zonas (`flex: 5 1 480px` contenido, `flex: 2 1 310px` panel pegajoso), galería con badge de
  lote/foto N de M/cierre y miniaturas navegables con flechas del teclado, «Daño y condición» (5
  celdas, solo `usa` — sin airbags, `docs/DECISIONES.md`), ficha técnica en dos columnas, «Qué estás
  comprando» (si hay `descripcion`), panel de acción con cabecera oscura + h1 + arco/cuenta
  regresiva (`CuentaRegresivaSubasta`, ahora se autooculta si `finSubastaUtc` ya venció) + precio +
  filas nullable de `compraInmediataUsd`/`valorMercadoUsaUsd` + botón de contacto + comparador
  (mismo `?comparar=` de la tabla), y «Lotes parecidos» al final. Sin tarjeta de asesor asignado
  (`docs/DECISIONES.md`). **58 KB de JS.** 404 propio que lleva de vuelta al catálogo.
- **Botón «Contactar asesor disponible»** — Server Action contra `web.solicitar_asesor`, con Zod,
  `visitor_token` en cookie propia, pantalla de confirmación (nunca `alert()`).
- **`/asesores`** — listado en bandas de ancho completo (`entities/asesor/`,
  `infra/repositorios/asesores.ts` con `cacheTag('asesores')`), fila entera como `<Link>` a
  `/a/<handle>`, avatar circular con iniciales de respaldo, especialidades y «desde» que se omiten
  en silencio si faltan, lámina vacía con marcas de esquina cuando no hay asesores publicados o
  todos quedaron sin `whatsapp`. «Asesores» ya está en el nav de `Cabecera` y en el pie.
- **`/a/[handle]`** — perfil en banda de tres zonas (lámina con avatar de 160px, identidad con hoja
  de datos, contacto), más el inventario completo de la casa con los mismos `FiltrosCatalogo` y
  `RejillaVehiculos` de `/vehiculos`. `generateStaticParams` prerenderiza los handles publicados;
  uno que no está en la lista (recién creado, o inexistente) cae a streaming bajo demanda sin
  penalizar a los que sí son estáticos. El botón dice «Contactar a `<Nombre>`» y entra con
  `asesorHandle`, así que el RPC siempre responde `es_directo: true` — probado a mano: WhatsApp del
  asesor correcto, código de referencia, sin cuenta regresiva. `CatalogoVacio` ganó una tercera
  variante (prop `asesor`) que cambia el copy y el escape a `/a/<handle>`, no a `/vehiculos`. Sin
  `bio`, sin `especialidades`/`desde` (la hoja de datos entera desaparece), o sin redes: cada bloque
  se omite en silencio, sin inventar texto. Un handle inexistente, despublicado o sin `whatsapp` da
  el mismo 404 (mismo copy, mismo código — no se puede distinguir cuál pasó).
- **El contrato con `web.solicitar_asesor` y `web.registrar_evento` está confirmado contra la base
  real** (local, `../crm`), no adivinado: `src/shared/tipos/web.ts` es generado
  (`supabase gen types`), `src/infra/repositorios/solicitudes.ts` mapea las once columnas reales del
  RPC (incluido `es_directo`/`es_respaldo` en la pantalla de confirmación, no solo tipados), y tanto
  `p_source` como `p_event` tienen su tipo unión (`FuenteSolicitud`, `TipoEvento`) y su Zod en
  `features/*/esquemas/` — un valor fuera de la lista no compila y no pasa el `safeParse`.
  `scripts/verificar-contrato.mjs` (`pnpm contrato`) lo vigila contra
  `pg_get_function_arguments` en CI para que un rename del lado del CRM no pase inadvertido.
- **`/api/revalidar`** — webhook con cabecera secreta → `revalidateTag('catalogo', 'hours')`.
- Medición propia (`page_view`, `vehiculo_view`) disparada en cliente, sin bloquear la UI.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (56 tests: `precio.test.ts`, `fecha.test.ts`,
  `breadcrumb.test.ts`, `vehiculo/mapper.test.ts`, `asesor/mapper.test.ts`, `asesor/jsonld.test.ts`,
  `ajustes/mapper.test.ts`, `ajustes/jsonld.test.ts`, `solicitar-asesor.test.ts`,
  `registrar-evento.test.ts`, `solicitud/tipos.test.ts`, `api/revalidar/route.test.ts`), `pnpm build`
  y `pnpm presupuesto` pasan en verde. Todas las rutas ≤ 62 KB de JS (techo 180 KB) — el marcado
  JSON-LD es HTML, no suma bundle:
  `/asesores` sigue en 52 KB y `/a/[handle]` en 62 KB. Confirmado a mano contra el build de
  producción (`pnpm start`) que `/`, `/a/<handle>`, `/vehiculos`, la ficha y `/asesores` sirven sus
  `<script type="application/ld+json">` reales. `pnpm test:e2e` no se corrió en esta sesión (fuera
  de alcance del prompt); la fase 1 seguía **verificada de punta a punta** (4/4) la última vez que
  se corrió.
- Auditoría de superficie (agente `auditor-superficie`) sobre todo el código nuevo: **sin GRAVE ni
  RIESGO**. Dos NOTA sin urgencia, ver «Deuda aceptada».
- **`/legales/cookies`** — la plantilla legal compartida (`secciones/legales/`) más el contenido
  propio de la página: la tabla real de una fila (`visitante`), por qué no es `HttpOnly`, las dos
  finalidades, cero terceros, cómo borrarla, y por qué hoy no hay aviso de cookies. `Article`
  (`shared/articulo.ts`) y `BreadcrumbList`. 48 KB de JS (techo 180 KB). `pnpm lint`, `typecheck`,
  `test` (16 archivos, 68 tests), `build`, `presupuesto` y `superficie` en verde; verificado a mano
  contra `pnpm start` que el aviso de dato faltante, la tabla, los tres JSON-LD y el enlace nuevo del
  pie renderizan (la base local tiene `razonSocial`/`nit` cargados, así que el camino NULL solo se
  ejerció por test unitario, no visualmente).
- **`/legales/privacidad`** — segunda página legal, misma plantilla compartida, sin variantes
  nuevas. Responde, textual, a P-13/P-14 (retención asimétrica: `web_events` se borra a los 12
  meses, `web_contact_requests` nunca se borra y solo anonimiza el `visitor_token` a los 12 meses en
  las que no se vincularon a un lead — y dice explícito que la purga automática todavía no está
  construida, para no declarar un plazo que nadie ejecuta), P-15 (procedimiento manual de borrado,
  con su motivo: la cookie no está firmada), y las nuevas P-16 (15 días hábiles **para responder**,
  no resolver) y P-17 (responde «el área de atención al cliente», un rol, no una persona). El canal
  es el WhatsApp de `web.ajustes.whatsapp`, con enlace `wa.me` real (`construirEnlaceWhatsApp`); si
  ese campo viene NULL, la sección de derechos muestra un aviso en vez de inventar un canal, mismo
  criterio que `IdentidadLegal`. **P-20 (región de Supabase/Vercel) se verificó, no se decidió**:
  ningún `config.toml`, `.env` ni configuración de Vercel de ninguno de los dos repositorios declara
  una región — sigue abierta, y la página dice que los proveedores operan fuera de Bolivia sin
  nombrar país. Sin testimonios (P-18 sigue bloqueando esa lectura, no esta página). Dos puntos
  quedan marcados `[sin verificar]` en el propio texto para el abogado: si el país exacto de
  alojamiento cambia esta sección, y si el Código de Comercio boliviano exige retener las
  solicitudes de contacto más de lo que describe la página. `EnlacesLegales` ya cruza en los dos
  sentidos (cookies → privacidad y privacidad → cookies), verificado con test y a mano. Corregido en
  el camino: `direccion` en la base local ya trae la ciudad adentro, y el primer intento de mostrar
  «domicilio» la duplicaba (`Santa Cruz de la Sierra, Santa Cruz de la Sierra`) — la función que arma
  esa línea ahora la omite si ya está incluida. 48 KB de JS (techo 180 KB). `pnpm lint`, `typecheck`,
  `test` (17 archivos, 76 tests), `build`, `presupuesto` y `superficie` en verde; verificado a mano
  contra `pnpm start` con datos reales de la base local (no solo el camino NULL).
- **Fase 2 cerrada y verificada.** `entities/ajustes/` (nueva entidad, mismo patrón que
  `entities/asesor/`) e `infra/repositorios/ajustes.ts`
  (`cacheTag('ajustes')`/`cacheLife('max')`) leen `web.ajustes` por primera vez en este repositorio,
  y exponen `razonSocial`/`nit` para cuando la fase 3 los necesite. `Organization` sale del layout
  raíz en toda ruta (se omite en silencio si `web.ajustes` no devuelve fila, o si le falta
  `nombre`); `Person` sale en `/a/[handle]`, enlazado a `Organization` por `@id` (no anidado, no
  duplicado — ver `docs/DECISIONES.md`, confirmado contra validator.schema.org) y sin `whatsapp` ni
  `sameAs`; `secciones/global/pie.tsx` ya no tiene el nombre de la empresa escrito a mano, lo recibe
  por prop desde `layout.tsx`. De paso se adelantó `BreadcrumbList` (fase 3 en `docs/PLAN.md`) a las
  cuatro rutas anidadas que ya existen — `Article` y las legales de fase 3 siguen sin tocar.
  `/api/revalidar` acepta `{ etiquetas: [...] }` (Zod contra `catalogo`/`asesores`/`ajustes`, 400
  fuera de la lista, sin cuerpo revalida las tres) y `sitemap.ts` suma `/asesores` y un handle por
  asesor publicado, sin `lastModified` inventado (`web.asesores` no tiene columna de fecha). La
  auditoría de superficie y `pnpm test:e2e e2e/recorrido-asesor.spec.ts` (8/2 passed/skipped)
  cerraron esta sesión sin encontrar nada del sitio — ver «Cierre de fase 2» arriba.

## En curso

- **Fase 3, arrancada por el insumo legal.** `docs/LEGALES-BRIEF.md` reúne el material para
  redactar las cinco páginas legales: qué obliga a decir lo que el sitio ya hace (con
  `archivo:línea`), qué obliga la normativa boliviana, y ahora 35 preguntas cerradas `P-01…P-35`
  que solo el dueño puede contestar (P-34 y P-35 son nuevas de esta sesión). **Diez siguen
  bloqueantes**, y tres de ellas —razón social (P-27), NIT (P-28) y titular del dominio (P-31)—
  bloquean las cinco páginas a la vez.
- **`/legales/cookies` y `/legales/privacidad` están construidas y publicadas**, las dos primeras
  páginas legales. Con su plantilla compartida (`secciones/legales/`, ver `docs/DECISIONES.md`),
  lista para que las otras tres la reusen cuando sus preguntas se respondan. `Article` +
  `BreadcrumbList` verificados en el build en las dos; la tabla de cookies tiene la única fila real
  (`visitante`). **El pie del sitio ya enlaza las dos**, en su propia `nav aria-label="Legal"`,
  separada de la navegación de producto, y se enlazan entre sí (`EnlacesLegales`, verificado en los
  dos sentidos). **P-33 quedó respondida por aprobación**: los cinco slugs de la sección 9 del brief
  se usan tal como estaban propuestos.
- **Privacidad ya no está bloqueada.** Sus cuatro preguntas bloqueantes (P-13, P-14, P-15, P-18)
  estaban respondidas de sesiones anteriores, y esta sesión respondió además P-16 y P-17 (no
  bloqueaban la página, pero sin ellas no había plazo de respuesta ni responsable que declarar) y
  verificó P-20 (sigue abierta — ver la entrada de `/legales/privacidad` en «Funcionando»). P-18
  sigue bloqueando **la lectura de testimonios**, no la página de privacidad: esta no los menciona.
- **`/como-funciona` está construida y publicada** (esta sesión), sin plantilla legal — no es una
  página legal. Cabecera propia (`CabeceraComoFunciona`, mismo idioma que `CabeceraAsesores`/
  `CabeceraCatalogo`) y un cuerpo de lectura que reusa el criterio de las legales (retícula apagada,
  columna de 68ch). Expande las cuatro etapas de `shared/etapas-proceso.ts` —la fuente única, que no
  se tocó— con material verificado contra `docs/SUPERFICIE-PUBLICA.md` (qué se publica de cada
  vehículo) y `../crm/docs/web-publica.md` (el reparto de turnos: cola, asignación pegada por un
  tiempo configurable —sin publicar el número, que es `web_settings` vivo—, vencimiento y reingreso
  a la cola, y que `/a/<handle>` te escribe directo a esa persona). Ninguna condición comercial
  nueva: la etapa 03 solo expande el contrato por escrito ya aprobado (P-06) sin tocar anticipo ni
  garantía, todavía abiertos. No promete el acceso de solo lectura al estado, que se retiró la
  sesión pasada por no ser universal (fase 4 sin construir). Enlaza a `/vehiculos`, `/asesores` y
  `/legales/privacidad` en línea, sin sumar el botón de contacto único del sitio: esta página explica
  el proceso, no es una ficha ni una guía. Diseño documentado primero en
  `design/direccion-de-arte.md` (sección `/como-funciona`), como exige la skill `seccion`. Sumada al
  pie (nueva `nav aria-label="Pie de página"`, no a la de «Legal») y a `sitemap.ts`
  (`changeFrequency: 'monthly'`, prioridad 0.5); **no** al nav de `Cabecera` —el prompt solo pidió
  pie y sitemap. `Article` + `BreadcrumbList`, pegados en el HTML servido y confirmados a mano junto
  al `Organization` del layout: los tres separados, ninguno duplicado. 48 KB de JS (techo 180 KB).
  `pnpm lint`, `typecheck`, `test` (20 archivos, 88 tests, 3 nuevos en
  `contenido-como-funciona.test.tsx`), `build`, `presupuesto` y `superficie` en verde; verificado a
  mano contra `pnpm start` en escritorio y móvil (390px), sin errores de consola.
- **`/preguntas` está construida y publicada** (esta sesión). La vista `web.faqs` no estaba
  documentada en `docs/SUPERFICIE-PUBLICA.md` — se confirmó columna por columna con
  `pg_get_viewdef('web.faqs'::regclass, true)` contra la base local del CRM (la migración fuente,
  `20260901030000_web_contenido.sql` de `../crm`, quedó aplastada en el `remote_schema.sql` de ese
  repositorio) y se documentó ahí: `pregunta`/`respuesta`/`categoria`/`orden`, una sola condición de
  publicación (`is_published`), sin `ORDER BY` en la vista. `src/shared/tipos/web.ts` ya traía la
  forma exacta — no hizo falta `pnpm gen:types`. Nuevo `entities/pregunta/` (mapper con
  `campoRequerido`, mismo patrón que `entities/asesor/`; `categoria` y `orden` se quedan en la fila
  del repositorio y no llegan al dominio, igual que `orden` en `asesor/mapper.ts`) e
  `infra/repositorios/preguntas.ts` con `cacheTag('preguntas')` y `cacheLife('days')` (mismo perfil
  que guías y testimonios). Esa etiqueta se sumó a `/api/revalidar` (`ETIQUETAS`,
  `PERFIL_POR_ETIQUETA`), que ahora revalida cuatro sin cuerpo, retrocompatible. Diseño documentado
  primero en `design/direccion-de-arte.md` (sección `/preguntas`, como exige la skill `seccion`):
  cabecera prestada de `CabeceraAsesores`/`CabeceraComoFunciona`, cuerpo con la retícula apagada
  (lectura, no ficha), lista plana ordenada por `orden` con cada pregunta como sección propia
  (`border-t`, idioma de `ContenidoComoFunciona`), sin acordeón ni componente cliente. El estado
  vacío (`PreguntasVacio`, mismo idioma que `AsesoresVacio`, lámina técnica + botón de cola con
  `fuente: 'boton_general'`, la misma que usa la home porque no hay un origen de cola dedicado a
  esta página) se construyó como la ruta normal, no el caso raro — pero **la base local no está
  vacía de verdad**: trae las diez preguntas sembradas por la propia migración del CRM
  (`20260901030000_web_contenido.sql`), así que se pudo verificar a mano contra `pnpm start` la
  lista con datos reales (las diez preguntas, HTML servido, sin `FAQPage`) además del estado vacío
  (por test unitario del branch `preguntas.length === 0`). No se escribió ninguna pregunta ni
  respuesta de ejemplo propia, ni siquiera como marcador de posición: todo el texto que aparece es
  el que ya sembró esa migración. `Article` + `BreadcrumbList`, nunca `FAQPage`. Sumada al pie y a
  `sitemap.ts` (`changeFrequency: 'weekly'`, prioridad 0.4); en ese momento, ni las guías ni los
  testimonios estaban construidos (las guías se construyeron después, en esta misma sesión — ver
  más arriba; los testimonios siguen bloqueados por P-18). 52 KB de JS
  (techo 180 KB). `pnpm lint`, `typecheck`, `test` (21 archivos, 92 tests, 4 nuevos en
  `pregunta/mapper.test.ts`), `build`, `presupuesto` y `superficie` en verde.
- **`/legales/accesibilidad` está construida y publicada** (esta sesión), tercera página sobre la
  plantilla compartida, sin variantes nuevas. Contenido redactado para un visitante a partir de
  `docs/ACCESIBILIDAD.md` (ese documento no se enlaza desde la página — es el insumo interno): el
  objetivo WCAG 2.2 AA, por qué no se declara conformidad, el canal de reporte (mismo WhatsApp y
  mismo plazo de 15 días hábiles para responder, no para resolver, que ya usa `/legales/privacidad`)
  arriba y no al final, la fecha y el método de la última revisión, qué se corrigió sin listarlo como
  logro, y qué sigue sin poder evaluarse de forma automática. La fecha de la revisión sale de una
  sola constante en `src/app/legales/accesibilidad/page.tsx` (`FECHA_ACTUALIZACION`), pasada tanto al
  sello «Actualizado el» de la plantilla como al cuerpo del texto — no está escrita a mano dos veces.
  `EnlacesLegales` ahora cruza en los tres sentidos (test actualizado), y el pie y `sitemap.ts` la
  suman solos porque los dos leen `PAGINAS_LEGALES`.
- **`/guias` y `/guias/[slug]` están construidas y publicadas (esta sesión).** Se verificó primero,
  sin construir nada: `web.guias` existe con catorce columnas
  (`slug`/`titulo`/`resumen`/`cuerpo`/`portada`/`categoria`/`minutos`/`seo_title`/`seo_description`/
  `publicado_en`/`orden`/`autor`/`autor_avatar`/`autor_handle`), confirmadas contra
  `pg_get_viewdef('web.guias'::regclass, true)` en la base local, una sola condición de publicación
  (`is_published`, igual que `web.faqs`) y sin `ORDER BY` en la vista — documentado en
  `docs/SUPERFICIE-PUBLICA.md`, junto con `web.testimonios` (tampoco documentada hasta ahora, sin
  construir nada sobre ella: sigue bloqueada por P-18 y la guarda de CI no se tocó). **`cuerpo` es
  Markdown** (`web_articles.body_md`, confirmado por el comentario de esa tabla en el repositorio
  del CRM), lo que frenó la construcción a mitad de sesión — es el segundo freno de la skill
  `seccion` (dependencia nueva, no el de HTML crudo). Se reportó, **el dueño delegó la elección**
  («decidilo tu»), y se resolvió con `micromark` (`^4.0.2`, única dependencia nueva), sin pasar
  `allowDangerousHtml` (su default, `false`): verificado a mano que un `<script>`, un `onclick=` o
  un `href` `javascript:` escritos en el CRM salen escapados o vacíos, nunca ejecutables — razonado
  en `docs/DECISIONES.md`. Nuevo `entities/guia/` (mapper con `campoRequerido`, más
  `categoria.ts` que traduce las cinco categorías de `web_articles_category_chk` a una etiqueta
  legible) e `infra/repositorios/guias.ts` (`cacheTag('guias')`, `cacheLife('days')`, sumada a
  `/api/revalidar`). `shared/markdown.ts` (`renderizarMarkdown`, con test que fija los tres casos
  peligrosos) es la única frontera que convierte `cuerpo` a HTML, invocada solo desde un Server
  Component (`secciones/guias/contenido-guia.tsx`, `.cuerpo-guia` en `design/tokens.css`): cero
  bytes de JS en el navegador. `AvatarAsesor` (`shared/ui/`) se renombró a `AvatarPersona` al ganar
  este tercer consumidor no-asesor (la firma de una guía), mismo criterio que ya dejó esta sección
  sobre `LaminaTecnica`. Diseño documentado primero en `design/direccion-de-arte.md` (sección
  `/guias` y `/guias/[slug]`), como exige la skill `seccion`: el listado toma el patrón de bandas de
  `/asesores` (retícula encendida, metadatos comparables en columna — a diferencia de `/preguntas`,
  que es lectura corrida), y el detalle reusa exactamente la columna de lectura de las legales, sin
  inventar una tercera. `generateStaticParams` + `generateMetadata` en el detalle, 404 propio con el
  mismo copy para una guía inexistente y una despublicada (la vista ya las trata igual). **Gotcha
  nuevo de este stack, ver «Descubierto sobre la marcha»:** con `cacheComponents: true`, un
  `generateStaticParams` que devuelve `[]` rompe el build entero — y `web.guias` arranca vacía, que
  es el estado normal. `Article` (`fechaActualizacion` real, `guia.publicadoEn`, a diferencia de las
  legales) y `BreadcrumbList` en las dos rutas. Sumadas al pie y a `sitemap.ts` (`/guias` con
  `changeFrequency: 'weekly'`, cada guía con `lastModified: guia.publicadoEn`); no al nav de
  `Cabecera`. El botón único del sitio aparece solo al final de cada guía (`fuente: 'guia'`, ya
  reservada en `FUENTES_SOLICITUD` desde antes de esta sesión) — el listado no lleva CTA, mismo
  criterio que `/preguntas`. No se escribió ninguna guía de ejemplo: la tabla sigue vacía, y el
  estado vacío del listado (`GuiasVacio`) se verificó a mano contra `pnpm start`, igual que el 404 de
  un slug inexistente y los tres `JsonLd` (`Organization` del layout, `BreadcrumbList`, `Article`),
  sin duplicados. `/guias` y `/guias/[slug]` en 52 KB de JS (techo 180 KB). `pnpm lint`, `typecheck`,
  `test` (24 archivos, 106 tests, nuevos en `markdown.test.ts`, `guia/mapper.test.ts` y
  `guia/categoria.test.ts`), `build`, `presupuesto` y `superficie` en verde.
- **La frontera de Markdown quedó blindada por test, no solo verificada a mano (esta sesión).**
  `markdown.test.ts` sumó los dos casos de ataque que faltaban —una imagen con `onerror=` y un
  `iframe`— a los dos que ya existían (`<script>`, `href` `javascript:`), así que la seguridad de
  `renderizarMarkdown` ya no depende de que nadie le pase `allowDangerousHtml: true` a micromark sin
  que un test se dé cuenta: los cuatro fijan que la salida nunca contiene la etiqueta o el atributo
  ejecutable, solo su forma escapada. Se agregó además `sitemap.test.ts` (mockea las tres
  repositorios y corre `sitemap()` con `web.guias` vacía) y `e2e/guias.spec.ts` (tres casos: el slug
  falso `sin-guias-publicadas` no aparece en `/sitemap.xml`, no aparece como enlace en `/guias`, y da
  el mismo 404 que un slug inventado) para que esa separación —`sitemap.ts` lee
  `guiaRepositorio.listar()` directo, nunca `generateStaticParams`— quede fijada, no solo sea cierta
  hoy por accidente. `pnpm test` (25 archivos, 109 tests) y `pnpm test:e2e e2e/guias.spec.ts` (6/6,
  escritorio y móvil) en verde.
- **Las otras dos páginas legales siguen sin escribir**: Términos (P-01, P-02, P-04, P-08, P-09,
  P-27, P-28, P-29, P-31) y Aviso legal (P-27 a P-32) siguen bloqueadas por el resto del brief.
  **Ninguna de las tres construidas pasó por abogado todavía**, como exige
  `.claude/rules/legales.md:73-76` — y dentro de `/legales/privacidad` quedan además dos afirmaciones
  marcadas `[sin verificar]` en el propio texto, a la espera de esa revisión.
- **Primera auditoría de accesibilidad real, `docs/ACCESIBILIDAD.md`** (esta sesión): axe-core +
  Chromium contra las siete rutas que existen (`/`, `/vehiculos`, una ficha, `/asesores`, un perfil
  de asesor, `/legales/cookies`, `/legales/privacidad`), con datos reales de la base local, más
  revisión manual de cada sección. Se corrigió lo mecánico: enlace «Saltar al contenido» + `<main
id="contenido">` nuevo en el layout raíz, el salto de encabezado `h1→h3` de la home (`Cómo
funciona`/`Inventario reciente` pasan de `<p>` a `<h2>`), el área táctil de los enlaces de
  navegación (cabecera, pie, «Ver todo el catálogo», enlaces legales cruzados — medían 15px de alto,
  ahora ≥24px sin mover nada visualmente), y un bug real de contraste: el botón «Contactar asesor
  disponible» y «Abrir WhatsApp» mostraban `--color-tinta` sobre `--color-rojo` (1.42:1) en vez del
  `--color-papel` que el código pedía, por un bug de capas CSS (`.etiqueta` fuera de `@layer` le
  gana a cualquier utilidad de Tailwind sin `!`) — ver `docs/DECISIONES.md`. **No se tocó ningún
  valor de la dirección de arte.** **P-25 y P-26 del brief legal quedaron respondidas**: no se
  declara conformidad WCAG 2.2 AA mientras haya incumplimientos abiertos (se declara el objetivo), y
  el plazo de una barrera reportada es 15 días hábiles para responder, mismo canal de WhatsApp que
  privacidad. `/legales/accesibilidad` **todavía no se escribió** — es la página que va a consumir
  este documento, y no era parte de esta tarea.
- **Las tres escaladas de esa auditoría, cerradas en la misma sesión** (`docs/ACCESIBILIDAD.md`,
  «Las tres escaladas, cerradas»; `docs/DECISIONES.md`): `--regla` **no se tocó** — sigue en 1.80:1
  contra `--papel`, y sigue siendo correcto porque es un separador decorativo, no un control; se
  agregó `--control` (`design/tokens.css`), un token nuevo y separado (`--color-tinta` sólido,
  8.07:1) para los bordes que sí son límites de un componente de interfaz (selects, campos, botones
  de solo borde) — la lista cerrada que pidió la tarea, nada más. `--tenue` tampoco se tocó (4.66:1
  sigue cumpliendo 4.5:1); se corrigió el comentario falso de `design/tokens.css:14`, y de paso se
  encontró que los otros tres números del mismo comentario (`carbon/papel`, `tinta/papel`,
  `rojo/papel`) tampoco coincidían con lo medido — los cuatro se corrigieron, no solo uno.
  `src/shared/contraste-tokens.test.ts` recalcula `--tenue` y `--control` desde los tokens reales en
  cada `pnpm test`. El modal de contacto (`pantalla-confirmacion.tsx`) pasó a `<dialog>` nativo con
  `showModal()`: trampa de foco, fondo inerte y `Escape` los da el elemento; lo único escrito a mano
  fue devolver el foco al botón que lo abre (se deshabilita mientras la acción está pendiente, así
  que pierde el foco antes de que el modal se cierre). `e2e/recorrido-contacto.spec.ts` suma el
  recorrido completo solo con teclado. **P-25 se reafirmó sin cambiar de respuesta** — cerrar estos
  tres no acerca a declarar conformidad, y `docs/ACCESIBILIDAD.md` deja escrito por qué (axe-core
  cubre una fracción, y no hubo auditoría independiente) para que nadie lo reabra pensando que
  alcanza con tachar hallazgos de una lista.
- **P-06, P-03 y P-11 se respondieron esta sesión** (`docs/LEGALES-BRIEF.md`): siempre hay contrato
  escrito y los Términos remiten a él para lo comercial (P-06); el anticipo antes del remate depende
  del contrato de cada operación, no es un número publicable (P-03, abre P-35 sobre qué lo
  determina); la garantía sigue sin decidir a propósito (P-11). **P-34, nueva**, quedó respondida
  pero sigue bloqueando Términos: el contrato firmado todavía no está disponible como insumo, así
  que esa página no se escribe hasta que la empresa lo entregue.
- **P-18 bloqueaba la fase 3 entera, no solo su página:** `web.testimonios` expone nombre, ciudad y
  foto de clientes reales y ya está abierta a `anon`. Hay que confirmar que existe consentimiento
  **antes** de que la primera ruta la lea. **Cerrada 2026-09-11** — ver la entrada al principio de
  este archivo: el `WHERE` de la vista ya lo exige, así que deja de ser un bloqueo de esta fase para
  pasar a ser un bloqueo de datos (punto 7 de `docs/PENDIENTES-CRM.md`).
- **Las siete discrepancias de la sección 4 del brief ya están cerradas o escaladas** (sesión
  anterior). `.claude/rules/legales.md` y `acciones.md` ya coinciden con el código: una cookie,
  `visitante` (D-1, D-2, D-7 — decisión en `docs/DECISIONES.md`). `bloque-precio.tsx` tenía un bug
  real: mostraba el precio en bolivianos sin mirar `mostrar_bob` — corregido, con test que cubre
  `mostrarBob=false` con `precioBob` presente (D-3). El enlace de WhatsApp de la confirmación ya
  lleva `noreferrer` (D-6, parcial: el contenido del mensaje lo sigue redactando el CRM, sin
  auditoría posible desde acá). D-4 y D-5 quedan escaladas sin cambio de código, ver P-15 y
  P-13/P-14 del brief.
- **Guarda que hubo en CI, retirada 2026-09-11:** el job `superficie` falló, mientras P-18
  (consentimiento) estuvo abierta, si aparecía una consulta a `testimonios` en `src/` —
  `web.testimonios` ya es legible por `anon`. Se retiró cuando el `WHERE` de la vista pasó a exigir
  consentimiento registrado (ver la entrada al principio de este archivo), no porque el pendiente de
  la columna de consentimiento se haya resuelto. El grant en sí solo se revoca desde el repositorio
  del CRM; anotado en `docs/PENDIENTES-CRM.md`.

## Pendiente de decidir

- **Nada bloquea el cierre de la fase 2**, ya cerrada. El único ajuste hecho a la dirección de arte
  durante la construcción fue pragmático, no una decisión de diseño nueva: el caso «sin
  especialidades y sin desde» dice textualmente que «la zona 2 se ensancha a las columnas 4–12»,
  pero esas son las columnas de la zona de contacto (9–12) también — literalmente no pueden
  convivir ambas zonas en esa fila. Se implementó sin el ensanche (la zona 2 se queda en 4–8, la
  zona 3 nunca se mueve): es más importante que el botón de contacto tenga siempre su columna
  propia, visible sin scroll, que aprovechar el espacio que deja un `dl` vacío. Si alguien quiere el
  ensanche literal, hay que decidir primero qué pasa con la zona de contacto en ese caso.

## Descubierto sobre la marcha

_(esta sección es la más valiosa del archivo: es lo que evita que el próximo prompt repita un
supuesto que ya sabemos falso.)_

- **`export const instant = false` no exime a `new Date()` del chequeo de «valor inestable» —
  descubierto esta sesión, construyendo `/comparar`.** El gotcha de `CLAUDE.md` sobre `new Date()`
  rompiendo el build habla de meterlo "tras `<Suspense>` con `await connection()`", y con una ruta
  bloqueante (`instant = false`, el patrón de `vehiculos/[origen]/[slug]/page.tsx`) parecía razonable
  asumir que ya no hacía falta ese paso — total, la ruta nunca se prerenderiza. Falso: `pnpm build`
  pasa igual (no hay nada que prerenderizar), pero `next dev`/`next start` tiran 500 en cada visita
  real, porque `cacheComponents` sigue validando la pureza del render en el momento en que ocurre,
  no solo en el intento de prerender. La única forma de eximir `new Date()` sigue siendo un
  `await connection()` explícito antes de llamarlo, con o sin `instant = false`. Conclusión práctica:
  **`pnpm build` solo prueba que una ruta bloqueante no rompe el prerender — no prueba que sirva una
  sola visita real.** Verificar una ruta nueva con `new Date()`, `Date.now()` o `Math.random()`
  contra `pnpm dev`/`pnpm start`, nunca solo contra `pnpm build`.
- **`FiltrosCatalogo` desbordaba a 390px por faltarle `flex-basis`, no por un ancho fijo — resuelto
  esta sesión.** El `<form>` no tenía ningún `flex: 1 1 250px` propio (lo que pide
  `design/direccion-de-arte.md`): como flex item con el `flex: 0 1 auto` por defecto, su ancho lo
  fijaba el mínimo automático del navegador para sus `<input type="number">` de `CampoPrecio` (dos
  uno al lado del otro, sin `min-width: 0`) y sus `<fieldset>` (que tienen su propio mínimo de
  navegador, ajeno a `flex-shrink`, si no se les pone `min-width: 0` a mano). Se le dio
  `flex-[1_1_250px] min-w-0` al `<form>`, `min-w-0` a los `<fieldset>` y al `<label>` de
  `CampoNumero`, y `w-full min-w-0` a los `<input>`. El `sticky top-6` pasó a `md:sticky md:top-6`
  (no hace falta pegajoso en mobile).
  **Efecto colateral que apareció al arreglarlo, no reportado antes:** con el panel ya bien
  dimensionado, el algoritmo de wrap de `flex-wrap` dejó de necesitar una segunda línea a 390px (el
  panel con `flex-basis: 250px` + la columna de resultados con `flex-1` → `flex-basis: 0` "entraban"
  los dos en la primera línea según el cálculo de wrap, que usa el `flex-basis`, no el tamaño final
  renderizado) — y entonces la rejilla (`minmax(258px,1fr)`) desbordaba en su lugar, en
  `/vehiculos` **y** en `/a/[handle]` (mismo patrón, mismo archivo repetido). Se le dio
  `flex-[1_1_320px]` a esa columna en los dos archivos: las dos zonas de un layout de `flex-wrap`
  necesitan una base en px real, no alcanza con que la tenga una sola.
- **La vista Lista no entra en 390px con foto fija de 150px y precio sin envolver.** Con las tres
  zonas a ancho fijo (foto 150px + bloque de precio `shrink-0`), la zona central (título) quedaba en
  0px de ancho — el título directamente no se veía, no solo se truncaba de más. Se resolvió con
  tamaños responsivos: foto `w-20` (80px) bajo `sm:`, `sm:w-37.5` (150px) desde ahí; bloque de precio
  `w-24` (96px) bajo `sm:`, `sm:w-32` (128px) desde ahí, dejando que el precio envuelva a dos líneas
  cuando hace falta (columna angosta, mono, se lee bien en dos líneas). El foto/precio 150px del
  documento de diseño es la lectura de escritorio; a 390px, sin este ajuste, la vista es directamente
  inutilizable, no solo apretada.
- **Con `cacheComponents: true`, un `generateStaticParams` que devuelve `[]` rompe el build
  entero**, no solo esa ruta: «When using Cache Components, all `generateStaticParams` functions
  must return at least one result» (`E898`, ver
  `node_modules/next/dist/shared/lib/errors/empty-generate-static-params-error.js`). Pasa porque
  Next necesita renderizar al menos una combinación de params en build time para validar que la
  ruta no tiene accesos dinámicos fuera de un `Suspense` — sin ninguna fila, no tiene qué renderizar
  y tira el error en vez de asumir que está bien. Apareció al construir `/guias/[slug]`: `web.guias`
  arranca vacía, que es el estado normal de lanzamiento (`docs/SUPERFICIE-PUBLICA.md`), así que
  `guiaRepositorio.listar()` devuelve `[]` y el build de producción fallaría siempre hasta que
  exista al menos una guía publicada. **No hay una opción de configuración por ruta para
  desactivarlo** (no es lo que hace `export const instant`, que es para prefetch; y
  `dynamic`/`fetchCache`/`revalidate` ya están prohibidos por `cacheComponents` de por sí) — se
  revisó el código fuente de Next 16.3.4 para confirmarlo antes de improvisar una solución.
  **Solución:** cuando la lista viene vacía, `generateStaticParams` devuelve un único slug que no
  existe de verdad (`sin-guias-publicadas`); esa combinación se prerrenderiza y cae directo a
  `notFound()` dentro del componente, sin publicar nada ni aparecer en el sitemap o el listado. En
  cuanto haya una guía real, deja de usarse solo. Ver `src/app/guias/[slug]/page.tsx`. **Este mismo
  riesgo existe hoy, sin resolver, en `/a/[handle]`** (`asesorRepositorio.listar()` también podría
  devolver `[]` si algún día no hay ningún asesor publicado con `whatsapp`) — no se tocó porque está
  fuera del alcance de esta tarea, pero el día que `/asesores` se vacíe de verdad en producción, el
  build va a fallar con el mismo error hasta que se le aplique el mismo parche.
- **`psql` no viene en el PATH de este sandbox** (confirmado de nuevo esta sesión, en un entorno
  distinto al que dejó la nota original más abajo): se armó un shim de una línea en el directorio de
  scratchpad de la sesión, que descarta el primer argumento si es una connection string y ejecuta
  `docker exec -i supabase_db_ip psql -U postgres -d postgres "$@"`. `SUPABASE_DB_URL` tampoco
  estaba en el entorno del shell (aunque `.env.local` la tenga, `bash` no la carga sola); se exportó
  a mano con el puerto real del contenedor (`docker port supabase_db_ip` → `54342`) antes de correr
  `pnpm superficie`. Es el mismo problema que ya documentaba la entrada de abajo sobre este mismo
  tema — persiste porque el shim vive en un directorio de sesión, no en el repositorio.
- **`.env.local` ya apunta a la base local del CRM** (`../crm`, `supabase status`) y
  `NEXT_PUBLIC_SITE_URL=http://localhost:3001` — **3001, no 3000**: el CRM ya tiene el 3000 tomado
  con su propio dev server, y `pnpm dev`/`pnpm start` de este repositorio bindean `-p 3001`
  (`package.json`). `pnpm gen:types` sigue pegando contra la API de gestión del proyecto remoto
  (`--project-id`); para regenerar contra la base local existe `pnpm gen:types:local`
  (`--db-url "$SUPABASE_DB_URL"`). Detalle de ambos en `docs/DECISIONES.md`.
- **Playwright no carga `.env.local` solo.** `playwright.config.ts` leía
  `process.env['NEXT_PUBLIC_SITE_URL']` directo, pero ese archivo lo ejecuta el CLI de Playwright,
  sin el loader de entorno de Next (`next dev`/`build` sí lo cargan automático). Sin esto, `BASE`
  caía siempre al valor hardcodeado y `webServer.reuseExistingServer` terminaba reusando lo que sea
  que responda en ese puerto — en este equipo, el dev server del CRM en el 3000 — en vez de levantar
  el sitio real. Se agregó `process.loadEnvFile('.env.local')` (nativo de Node, sin dependencia
  nueva) al principio de `playwright.config.ts`, condicionado a que el archivo exista (en CI no
  existe; las variables llegan por `env:` del job).
- **Un proceso `pnpm start` manual que quedó corriendo de una sesión de depuración anterior
  enmascaró el fix de `z.guid()` durante un buen rato**: con `reuseExistingServer: true`,
  `pnpm test:e2e` seguía sirviendo ese build viejo (con `z.uuid()` todavía) en vez de reconstruir.
  Si `pnpm test:e2e` falla de una forma que no tiene sentido con el código actual, lo primero es
  `ss -ltnp | grep 3001` y matar cualquier proceso que no haya arrancado Playwright en esta corrida.
- **`src/shared/tipos/web.ts` ya está generado**, no escrito a mano, y confirmó que la hipótesis
  anterior tenía cuatro nombres de parámetro mal: `solicitar_asesor` usa `p_vehiculo_id`/`p_origen`
  (no `p_vehicle_id`/`p_origin`) y le faltaba mandar `p_source` (por eso la atribución caía siempre
  en `boton_general`); `registrar_evento` usa `p_event`/`p_path` (no `p_type`/`p_source_path`) y
  `p_ref_id` (no `p_vehicle_id`). Ninguno de los dos RPC falla con un valor inválido — coercionan o
  descartan en silencio — así que ahora `p_source` y `p_event` tienen tipo unión + Zod en el código,
  y `scripts/verificar-contrato.mjs` vigila los nombres reales en CI.
- **Los tipos generados de `web.vehiculos` marcan casi todas las columnas `| null`**, incluidas
  `id`, `slug`, `titulo`, `destacado`, `publicado_en` y `actualizado_en` — Postgres no propaga el
  `NOT NULL` de las tablas base a través de una vista, aunque en la práctica esas columnas nunca son
  null. `entities/vehiculo/mapper.ts` las valida con `campoRequerido()` (lanza si alguna llega null
  de verdad) en vez de asumirlas con un `!`. Si se regenera el archivo de nuevo, revisar que
  `FilaVehiculo` siga coincidiendo con la nulidad real del `Row` generado.
- **`z.uuid()` era más estricto que lo que Postgres exige, y era un bug de este repositorio.**
  El tipo `uuid` de Postgres acepta cualquier valor de 128 bits con la forma correcta; el versionado
  RFC 4122 (nibble de versión 1-8, variante 8/9/a/b) es una convención de cómo se _genera_ un uuid,
  no una restricción de la base. `z.uuid()` de Zod 4 sí lo exige, y rechazaba `vehiculoId` de
  vehículos reales de la semilla local (formato `d0000000-…-000000000070`, nibble de versión `0`) —
  un id determinista o un import viejo en producción habría tenido el mismo problema. Se cambió a
  `z.guid()` (valida forma, no versión) en los dos esquemas que reciben un id que viene de la base.
  Razonado en `docs/DECISIONES.md`, con un test que fija la decisión para que no se revierta.
- **La factoría de Server Actions que proponía el plan no compila.** Next.js exige que una Server
  Action sea una función de nivel superior estáticamente analizable; una función devuelta por una
  fábrica de inyección de dependencias falla en build con «Functions cannot be passed directly to
  Client Components». Por eso `solicitarAsesor` y `registrarEvento` viven como funciones de nivel
  superior en `src/app/_composicion/acciones.ts` (con `'use server'` a nivel de archivo), no como
  fábricas en `features/**/acciones/**`. La validación con Zod sigue en `features/*/esquemas/`.
  Razonado en `docs/DECISIONES.md`.
- **`eslint-plugin-boundaries` instaló v7**, que renombró `rules` a `policies` y los selectores
  planos (`from: "app"`) a selectores de entidad (`from: { element: { type: "app" } } }`) — la
  sintaxis vieja no tira error, tira **warning de deprecación que igual rompe `--max-warnings 0`**.
  `eslint.config.mjs` ya está en la sintaxis nueva. Además: el patrón `src/infra/*` (y `src/app/*`)
  trata cada subcarpeta como una instancia distinta del mismo tipo, así que `infra/repositorios/`
  importando `infra/supabase/` —el flujo que describe el propio diagrama de
  `docs/ARQUITECTURA.md`— necesitó una política explícita `infra→infra` (y `app→app`, para que las
  rutas importen `_composicion/acciones.ts`). `entities→entities` sigue bloqueado a propósito: por
  eso `OrigenVehiculo` vive en `shared/tipos/dominio.ts` y no en `entities/vehiculo/`.
- **Un `Database` de Supabase con categorías vacías necesita `{ [_ in never]: never }`, no
  `Record<string, never>`.** Este último tiene `keyof` = `string`, así que `.from('vehiculos')`
  matcheaba el overload de `Tables` (inexistente) en vez del de `Views`, y el tipo de fila colapsaba
  a `never` en silencio (typecheck pasaba, pero `data` quedaba tipado `never[] | null`). Costó una
  sesión de depuración; está comentado en `src/shared/tipos/web.ts`.
- **`nuqs` tiene dos paquetes con las mismas funciones y no son intercambiables.** Los parsers que
  se comparten entre servidor y cliente (`createSearchParamsCache` + `useQueryStates`) tienen que
  importarse de `nuqs/server`, no de `nuqs`: el paquete `nuqs` tiene un guard en tiempo de ejecución
  que tira si se evalúa desde el servidor. Además hace falta `<NuqsAdapter>` (de
  `nuqs/adapters/next/app`) envolviendo el layout raíz — sin él, nuqs tira en build.
- **`useSearchParams()` (y todo lo que lo usa por dentro, como `useQueryStates`) necesita su propio
  `<Suspense>`**, no alcanza con envolver solo la parte que lee `searchParams` en el servidor.
  `/vehiculos` tiene dos boundaries de Suspense independientes: uno para los filtros (cliente) y
  otro para los resultados (servidor).
- **Una página dinámica por `params` (la ficha, sin `generateStaticParams`) necesita
  `export const instant = false`** o el build falla con «Next.js encountered uncached or runtime
  data during prerendering». Ojo: **el `notFound()` de esa ruta responde con status 200, no 404**,
  porque el layout raíz igual hace streaming (el año del pie de página usa `connection()` detrás de
  Suspense) y el código de estado ya se mandó antes de que se resuelva el `notFound()`. Es un
  límite conocido de Next con Partial Prerendering, no un bug de esta ruta — documentarlo si
  Search Console lo marca.
- **`scripts/presupuesto.mjs` (de la semilla) apuntaba a `.next/app-build-manifest.json`, que
  Turbopack ya no genera.** Se reescribió para leer `page_client-reference-manifest.js` por ruta
  bajo `.next/server/app/**` (el campo `entryJSFiles`), que es el reemplazo real en este Next 16.
- **Este entorno de sandbox no tiene `psql` en el PATH**, aunque la base local del CRM sí corre (en
  Docker, contenedor `supabase_db_ip`, puerto host `54342`). `pnpm superficie` con `SUPABASE_DB_URL`
  fallaba solo en las tres verificaciones que llaman a `psql` directo. `psql` sí existe _dentro_ del
  contenedor (`docker exec supabase_db_ip which psql`); un shim de una línea en un directorio propio
  del PATH que reescribe el host:puerto de `SUPABASE_DB_URL` (`127.0.0.1:54342` → `localhost:5432`,
  el puerto interno del contenedor) y hace `exec docker exec -i supabase_db_ip psql "$@"` destrabó
  las cuatro verificaciones. No se instaló ningún paquete del sistema.
- **El backend de la web pública YA EXISTE** en el repositorio del CRM, en migraciones `20260901*`.
  Antes de escribir cualquier consulta nueva, leer `docs/SUPERFICIE-PUBLICA.md`.
- **`web.vehiculos_usa` devuelve cero filas hasta que alguien marque `is_public_listing = true`.**
  Arranca en `false` para todos a propósito. Cero filas ahí es correcto, no es un bug.
- **Un asesor sin `public_whatsapp` no entra en la cola**, aunque tenga `is_public_profile`.
  `web.asesores` no exige `public_whatsapp` para listar a alguien, pero `solicitar_asesor` sí lo
  exige para asignarle un turno — un asesor puede aparecer en `/asesores` (fase 2) y no recibir
  nunca un contacto. **Resuelto (2026-09-10):** el sitio agrega esa sexta condición por su cuenta —
  sin `whatsapp` el asesor no se lista y su `/a/<handle>` da 404. Razonado en `docs/DECISIONES.md`;
  el filtro va en el repositorio de asesores, porque lo necesitan cuatro consumidores (listado,
  perfil, `generateStaticParams` y `sitemap`).
- **TypeScript 6, no 7**, a propósito: TS 7 rompe el typed linting. Razón completa en
  `docs/DECISIONES.md`.
- **Las cinco cosas que faltan en la UI del CRM** están en `docs/PENDIENTES-CRM.md`. Sin la número 1
  (el botón «Contacté»), la cola se atasca en producción a los pocos días.
- **La pantalla de confirmación no anteponía el `#` al código de referencia.** El RPC devuelve
  `ref` como `"WEB-684A"`, sin `#`; `.claude/rules/acciones.md` documenta el formato de
  presentación como `#WEB-XXXX`. `pantalla-confirmacion.tsx` ahora antepone el `#` al renderizar,
  no lo pide el RPC.
- **`e2e/recorrido-contacto.spec.ts` tenía un locator ambiguo**: `getByRole('link', { name:
'Vehículos' })` sin `exact: true` matchea por substring, así que también encontraba el link del
  logo del header (`"El Importador de vehículos — inicio"`, contiene «vehículos»), que aparece
  antes en el DOM y ganaba el `.first()`. Nunca se había ejercitado hasta correr el spec de punta a
  punta contra datos reales.
- **`eslint-plugin-boundaries` trata todo `src/secciones/*` como un solo tipo**, y su política solo
  permite `secciones → entities, shared` — no incluye `secciones → secciones`. Un bloque nuevo no
  puede importar un componente de otro bloque, ni siquiera algo tan neutro como el SVG de marcas de
  esquina. Se movió `LaminaTecnica` de `secciones/home/` a `shared/ui/` (que `shared/README.md` ya
  reservaba para esto y no existía todavía) para que `secciones/asesores/` pudiera reusarlo. Criterio
  para la próxima vez que un bloque necesite algo de otro: mover a `shared/ui/` recién en el segundo
  consumidor real, no antes. **Se cumplió al construir `/a/[handle]`:** `AvatarAsesor` (88px en el
  listado) necesitó una segunda instancia a 160px en el perfil, y en ese momento —no antes— se movió
  de `secciones/asesores/` a `shared/ui/avatar-asesor.tsx` con un prop `tamano` (default 88).
- **`typedRoutes: true` no deja hacer `<Link href={...}>` a una ruta que no existe todavía**, ni con
  una plantilla dinámica — y los tipos de una ruta nueva (estática o dinámica) no se conocen hasta
  correr `next dev` o `next build` una vez. Si `pnpm typecheck` se queja de un `href` a una ruta que
  sí existe en el código, correr un build primero antes de sospechar del código. El cast temporal
  `href={`/a/${handle}` as Route}` que usaba `secciones/asesores/banda-asesor.tsx` para linkear a
  `/a/<handle>` antes de que esa ruta existiera **ya se sacó**: apenas se construyó `/a/[handle]` y
  se corrió un build, el `href` de plantilla directo volvió a tipar sin cast.
- **`web.asesores.especialidades` nunca llega `null` en la práctica**, aunque el tipo generado diga
  `string[] | null`: la columna real (`profiles.public_specialties`) tiene
  `NOT NULL DEFAULT '{}'::text[]`, así que "sin especialidades" es un arreglo vacío, no un nulo. El
  chequeo por truthiness (`especialidades ? ... : null` sobre el string ya unido) cubre los dos
  casos sin distinguir, pero si algún consumidor futuro compara contra `=== null` en vez de longitud,
  va a fallar en silencio con datos reales.
- **Una ruta dinámica CON `generateStaticParams` tiene un problema distinto al de la ficha de
  vehículo (que no tiene ninguno).** Los handles conocidos prerenderizan bien, pero un handle que no
  está en la lista (recién publicado, o inexistente) fuerza un render bajo demanda, y ese acceso a
  `params` fuera de un `<Suspense>` dispara el mismo error de «runtime data during prerendering» que
  documenta la entrada de la ficha — con la diferencia de que acá **la solución no es
  `export const instant = false`**: eso volvería bloqueante la ruta entera, perdiendo el prerender
  estático de los handles que sí se conocen. La solución correcta (la que el propio overlay de
  Next sugiere como «Stream») es mover todo el cuerpo que depende de `params` a un componente async
  envuelto en `<Suspense>`, dejando el `export default function Page` como un simple wrapper. Con
  eso, los handles estáticos siguen sirviéndose prerenderizados y solo el que falta cae a streaming
  bajo demanda. Ver `src/app/a/[handle]/page.tsx`.
- **Un handle sin `generateStaticParams` que además no existe también da el mismo bug de status 200
  ya documentado para la ficha de vehículo** (el `notFound()` de una ruta envuelta en `Suspense`
  bajo el layout raíz que ya hace streaming responde 200, no 404, porque el código de estado se
  manda antes de que el `Suspense` resuelva el `notFound()` interno). Verificado a mano: el body es
  el 404 correcto, el status HTTP es 200. Es el mismo límite de Next, no un bug nuevo — no perseguir.
- **El seed local (`../crm`) usa avatares de `picsum.photos`, no de Supabase Storage**, así que
  `next/image` los rechaza con el mismo error que cualquier host fuera de `remotePatterns` («Invalid
  src prop... hostname not configured»). No es un bug de este repositorio ni hay que agregar
  `picsum.photos` a `next.config.ts`: en producción los avatares salen del bucket de Supabase, que
  ya está en `remotePatterns`. Para verificar visualmente el avatar con foto contra la semilla local,
  agregar `picsum.photos` a `remotePatterns` **temporalmente**, revertirlo antes de cerrar la
  sesión. Ya reapareció sin revertir dos veces; desde el cierre de fase 2 el job `superficie` de CI
  falla el build si queda adentro, así que un olvido ya no llega a `main`.
- **No había ningún dato estructurado (JSON-LD) en el sitio, en ninguna ruta.** La fase 2 (ver
  arriba) daba a `Organization` por resuelta de antemano y no lo estaba: no existía ni siquiera una
  lectura de `web.ajustes` en este repositorio — solo el tipo generado en `src/shared/tipos/web.ts`.
  Se agregó `entities/ajustes/` (mismo patrón que `entities/asesor/`) e
  `infra/repositorios/ajustes.ts`, y los tres constructores de JSON-LD (`Organization`, `Person`,
  `BreadcrumbList`) como funciones puras testeadas. Detalle de las decisiones no obvias en
  `docs/DECISIONES.md`.
- **`design/direccion-de-arte-v2.md` existía como borrador separado del canónico**, con su propio
  encabezado diciendo que lo reemplazaba — no era un simple "léelo antes de tocar nada" como asumía
  el pedido de la tarea de tokens. Quedó resuelto (promovido y borrado) en esa misma tarea.
- **`--regla` tenía mucho más blast radius del que parecía al planear la migración de tokens**: no
  eran solo los usos de `src/secciones/` — había 5 call sites también en `src/app/` (páginas de
  ficha y guía) y `src/shared/ui/avatar-persona.tsx`. **Resuelto fuera de `secciones/` el
  2026-09-11** (ver el barrido de tokens al principio de este archivo): esos 5 ya están en
  `--linea`/`--velo`. Dentro de `src/secciones/` siguen los ~40 usos, sección por sección.
- **`--control` (borde de botones e inputs) quedó como alias transicional a `--cota`** — ver
  `docs/DECISIONES.md` 2026-09-11 para el detalle y por qué se desvió del plan aprobado en ese
  momento. **El alias se retiró el 2026-09-11**: los 9 usos ya dicen `var(--cota)` directamente, en
  `secciones/`, `features/` y `app/` por igual — a diferencia de `--regla`, no era una migración por
  sección, era un rename puro sin cambio visual.
- **`.claude/rules/secciones.md` quedó desactualizado, corregido el 2026-09-11**: documentaba "radio
  0 en todo", "cero sombras" y la retícula dibujada como reglas duras, que «Casa de remate» retira
  explícitamente. Ver el barrido de reglas al principio de este archivo.
- **La contingencia de `.guias` en `pnpm build` no hizo falta**: una clase sin regla CSS no rompe
  `next build` (el div huérfano solo queda sin estilo, no genera error), así que no se agregó el
  `display: none` que preveía el pedido — la clase simplemente se borró de `tokens.css`.

## Deuda aceptada

- **La service key vive en este repositorio** para el acceso de cliente, aislada en
  `src/infra/supabase/portal/` (fase 4, todavía no escrita) y vigilada por un job de CI. Razonada
  en `docs/DECISIONES.md`.
- **`ALTER DEFAULT PRIVILEGES` del esquema `web`** quedaba dando `SELECT` automático a `anon` sobre
  cualquier tabla futura. La migración `20260902020000` lo revoca y pasa a grants explícitos por
  vista. Cada vista nueva necesita su `GRANT` a mano, a propósito.
- **Resuelta (2026-09-11):** `vehiculoRepositorio.listar()` sin límite. Ahora pagina de verdad
  (`opciones.pagina`, `{ datos, total }`, `count: 'exact'` + `.range()`), pero solo cuando se le pasa
  `pagina` — sin ella trae todo, así que la home (`lotes-destacados.tsx`) y `sitemap.ts` no cambiaron
  de comportamiento, solo de forma de retorno.
- **Nueva (2026-09-11):** `anio`, `combustible` y `transmision` salen del panel de filtros del
  catálogo (el documento de diseño solo lista seis facetas y ninguna es esta), pero el parser y el
  filtrado en `construirConsulta` siguen intactos — hay URLs marcadas que los usan. Ver
  `docs/DECISIONES.md`.
- **`Asesor.whatsapp` viaja completo hasta `LaminaAsesor`, `IdentidadAsesor`, `ContactoAsesor` y
  `BandaAsesor`**, que reciben la entidad entera aunque solo usan nombre/handle/avatar/cargo/bio/
  especialidades/desde y nunca lo imprimen. Hoy no filtra nada (las cuatro son Server Components, y
  `web.asesores.whatsapp` ya es público por contrato — ver `.claude/rules/superficie-publica.md`),
  pero es un campo sensible viajando por inercia. **Disparador para resolverlo:** el día que
  cualquiera de esas cuatro secciones necesite `'use client'`, primero se le estrechan las props (el
  subconjunto de campos que de verdad usa, no `Asesor` completo) y **después** se agrega la
  directiva — nunca al revés, porque una vez que es cliente el campo ya viajó en el payload de
  Flight antes de que alguien lo note.

## Últimas decisiones nuevas (todas ya en `docs/DECISIONES.md`)

1. Filtro de precio: un vehículo con `precio_usd = NULL` nunca se oculta por el filtro de rango.
2. Hero sin `destacado=true`: cae al vehículo publicado más reciente de cualquier origen.
3. `/api/revalidar` se construyó en esta fase, no se pospuso.
4. **(2026-09-10)** Un asesor sin `public_whatsapp` no se lista y su `/a/<handle>` da 404.
5. **(2026-09-10)** `/a/[handle]` reusa los parsers de `nuqs` y el `<FiltrosCatalogo>` de
   `/vehiculos`, no una copia.
6. **(2026-09-10)** `/a/[handle]` es la única ruta con una etiqueta de botón distinta: «Contactar a
   <Nombre>».
7. **(2026-09-10)** `ajustesRepositorio.obtener()` atrapa también los errores de mapeo (no solo los
   de red): alimenta el layout raíz, no puede tumbar el sitio entero.
8. **(2026-09-10)** El `Person` de cada asesor no lleva `sameAs`: el formato de
   `web.asesores.facebook`/`.tiktok` no está confirmado como URL.
9. **(2026-09-10)** `Organization` y `Person` se enlazan por `@id` en `<script>` separados, no se
   anidan ni se duplican.
10. **(2026-09-10)** Se corrigieron las tres afirmaciones de «Cómo funciona» que
    `docs/LEGALES-BRIEF.md` §10 señalaba sin validar: el plazo de 45-70 días pasó de ofertado a
    típico, «si no se gana la subasta no pagás nada» se retiró (era falso, P-03) y se reemplazó por
    la mención al contrato escrito, y «acceso de solo lectura al estado» se retiró porque hoy no lo
    reciben todos los clientes (`docs/PENDIENTES-CRM.md`, punto 9). El array de las cuatro etapas se
    movió a `src/shared/etapas-proceso.ts` para que la futura página `/como-funciona` lo comparta.
11. **(2026-09-11)** «Daño y condición» de la ficha queda con 5 celdas, sin airbags: el dato no
    existe en `web.vehiculos` ni se documenta en `docs/SUPERFICIE-PUBLICA.md`, y agregarlo es una
    migración cruzada con el repo del CRM, fuera de alcance.
12. **(2026-09-11)** La ficha no muestra tarjeta de asesor asignado: `web.vehiculos` no tiene
    columna de asesor a propósito, y el reparto por turno es un RPC transaccional pegado al
    visitante, no al vehículo — no se puede previsualizar sin consumir un cupo real.
13. **(2026-09-11)** El panel de acción no lleva la línea de "qué pasa si no ganás la subasta": la
    encontré ya retirada de la home por falsa (decisión 10, arriba) y P-04 de
    `docs/LEGALES-BRIEF.md` sigue bloqueante — no se escribe ninguna política de devolución hasta
    que se responda.
14. **(2026-09-11)** El ejemplo de voz «Si no se gana la subasta, no pagás nada» de
    `design/marca.md:54` se reemplaza por «El plazo y las condiciones de pago se acuerdan por
    escrito antes de ofertar» (el texto ya validado de `shared/etapas-proceso.ts`, etapa 03) en vez
    de por una frase nueva: la misma decisión 10 ya la validó, y escribir una segunda versión sin
    revisión es el mismo riesgo que se le atribuye a la frase original. No se contestó P-03 ni P-04
    de cuenta propia ni se escribió una política de devolución sustituta — la instrucción explícita
    era omitir el tema mientras la pregunta siga abierta.
15. **(2026-09-11)** `/comparar` reusa `calcularBadgeCierre` (`shared/fecha.ts`) tal cual para la
    fila «Cierre del lote», en vez de una versión propia sin el punto que late: así China y Oficina
    muestran «Stock» (una respuesta real, no un «—») en lugar de aparentar que no hay dato, y el
    texto de la subasta vigente coincide con el que ya se ve en la tabla del catálogo — descartada
    una fila con temporizador en vivo porque `design/direccion-de-arte.md` no lo pide para esta
    pantalla y el arco trazado ya es "el único que se dibuja" en toda la ficha.
16. **(2026-09-15)** El sitio deja de confiar en que el HTML de una guía sea seguro solo porque el
    CRM ya lo sanitizó al guardar: `shared/html-guia.ts` es una segunda allowlist, de seguridad
    ("nada que ejecute"), no de edición — más ancha que la del CRM y a propósito, porque el sitio no
    tiene CSP. `eslint-plugin-boundaries` fuerza que solo `shared` pueda importar `sanitize-html`,
    para que no aparezca una segunda instancia con su propio allowlist en otra capa.
17. **(2026-09-17)** Las fotos de vehículos y avatares pasan de `next/image` a `<img>` nativo: con
    AVIF ya desactivado (GHSA-2xp9-vwfh-vxw4) el optimizador no aportaba nada sobre WebP servido
    directo desde Supabase Storage. `images.remotePatterns` se elimina de `next.config.ts` junto
    con su candado (`next.config.test.ts`, que ya no tenía nada que vigilar) porque next/image
    ya no procesa esas URLs — el logo local es lo único que sigue usando `next/image`.
