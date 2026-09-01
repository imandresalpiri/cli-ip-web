# Estado

> Este archivo es la fuente de verdad de "en qué vamos". Claude Code lo actualiza al cerrar cada
> tarea; la skill `piloto-prompts` lo lee para saber qué pedir después. Si está desactualizado, el
> siguiente prompt va a asumir cosas falsas. Manténlo corto y cierto.

**Última actualización:** 2026-09-01
**Fase actual:** 1 — Home, catálogo y ficha. Terminada, pausada antes de la fase 2.

## Funcionando

- **Fase 0 completa:** estructura de capas, tokens y fuentes montados, `metadataBase`,
  `sitemap.ts`, `robots.ts` y `opengraph-image.tsx` en su sitio, hooks verificados de verdad
  (se provocó un `any` a propósito y `PostToolUse` lo bloqueó).
- **`/`** — cabecera con retícula, hero en hoja técnica (vehículo destacado o, si no hay ninguno
  con `destacado=true`, el más reciente de cualquier origen — decisión tomada con el usuario),
  bloque «cómo funciona» en 4 etapas, tira de inventario reciente.
- **`/vehiculos`** — catálogo unificado de los tres orígenes, filtros por origen/marca/año/
  carrocería/combustible/transmisión/precio en la URL (`nuqs`), estado vacío que ofrece quitar
  filtros o contactar a un asesor.
- **`/vehiculos/[origen]/[slug]`** — ficha con galería, tabla técnica por origen, bloque de subasta
  con la cuenta regresiva trazada (SVG, `stroke-dashoffset`, un solo lugar del sitio), rango de
  precio, botón de contacto. 404 propio que lleva de vuelta al catálogo.
- **Botón «Contactar asesor disponible»** — Server Action contra `web.solicitar_asesor`, con Zod,
  `visitor_token` en cookie propia, pantalla de confirmación (nunca `alert()`).
- **`/api/revalidar`** — webhook con cabecera secreta → `revalidateTag('catalogo', 'hours')`.
- Medición propia (`page_view`, `vehiculo_view`) disparada en cliente, sin bloquear la UI.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (13 tests: `precio.test.ts`, `mapper.test.ts`),
  `pnpm build` y `pnpm presupuesto` pasan en verde. Todas las rutas ≤ 62 KB de JS (techo 180 KB).
- Auditoría de superficie (agente `auditor-superficie`) sobre todo el código nuevo: **sin GRAVE ni
  RIESGO**. Dos NOTA sin urgencia, ver «Deuda aceptada».

## En curso

_(nada: la fase 1 está cerrada. La sesión para acá, sin empezar la fase 2, por instrucción del
plan.)_

## Pendiente de decidir

- **Nada bloquea la fase 2** desde el código. Sí falta, para probar la fase 1 de punta a punta,
  todo lo de «Descubierto sobre la marcha» de abajo.

## Descubierto sobre la marcha

_(esta sección es la más valiosa del archivo: es lo que evita que el próximo prompt repita un
supuesto que ya sabemos falso.)_

- **El esquema `web` seguía sin exponerse en PostgREST** durante toda la sesión, y `.env.local`
  quedó con los valores de `.env.example` sin completar (no se puede leer ni editar: está en el
  deny-list de `.claude/settings.json`, y **`NEXT_PUBLIC_SITE_URL` ahí apunta al dominio real de
  producción**, no a `localhost`). Consecuencia práctica: **no se corrió `pnpm gen:types` ni
  `pnpm test:e2e`** en esta sesión — correr el segundo con esa variable sin corregir mandaría
  tráfico de prueba al dominio real. Antes de la próxima sesión: completar `.env.local` a mano
  (credenciales del Supabase del CRM + `NEXT_PUBLIC_SITE_URL=http://localhost:3000` para desarrollo
  local) y hacer el paso 0 de `docs/PENDIENTES-CRM.md`.
- **`src/shared/tipos/web.ts` está escrito a mano**, no generado. Las columnas de `web.vehiculos`,
  `web.asesores` y `web.ajustes` están confirmadas contra las migraciones SQL, pero los nombres de
  parámetros de `solicitar_asesor` y `registrar_evento` (`p_visitor_token`, `p_source_path`,
  `p_vehicle_id`, `p_origin`, `p_asesor_handle`, `p_type`) son una **hipótesis** basada en
  `.claude/rules/acciones.md`. Hay que confirmarlos contra el tipo real en cuanto `pnpm gen:types`
  pueda correr, y ajustar `src/infra/repositorios/solicitudes.ts` y `eventos.ts` si no coinciden.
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
- **El backend de la web pública YA EXISTE** en el repositorio del CRM, en migraciones `20260901*`.
  Antes de escribir cualquier consulta nueva, leer `docs/SUPERFICIE-PUBLICA.md`.
- **`web.vehiculos_usa` devuelve cero filas hasta que alguien marque `is_public_listing = true`.**
  Arranca en `false` para todos a propósito. Cero filas ahí es correcto, no es un bug.
- **Un asesor sin `public_whatsapp` no entra en la cola**, aunque tenga `is_public_profile`.
- **TypeScript 6, no 7**, a propósito: TS 7 rompe el typed linting. Razón completa en
  `docs/DECISIONES.md`.
- **Las cinco cosas que faltan en la UI del CRM** están en `docs/PENDIENTES-CRM.md`. Sin la número 1
  (el botón «Contacté»), la cola se atasca en producción a los pocos días.

## Deuda aceptada

- **`pnpm test:e2e` no se corrió en esta sesión** (ver arriba: `.env.local` sin completar de forma
  segura para local). El spec `e2e/recorrido-contacto.spec.ts` existe y cubre el recorrido de
  `docs/PLAN.md`, incluida la prueba de que dos visitantes reciben asesores distintos, pero está
  sin ejecutar.
- **La service key vive en este repositorio** para el acceso de cliente, aislada en
  `src/infra/supabase/portal/` (fase 4, todavía no escrita) y vigilada por un job de CI. Razonada
  en `docs/DECISIONES.md`.
- **`ALTER DEFAULT PRIVILEGES` del esquema `web`** quedaba dando `SELECT` automático a `anon` sobre
  cualquier tabla futura. La migración `20260902020000` lo revoca y pasa a grants explícitos por
  vista. Cada vista nueva necesita su `GRANT` a mano, a propósito.
- **El job `superficie` de CI se salta las tres verificaciones contra la base si `SUPABASE_DB_URL`
  no está seteada**, en vez de fallar (`.github/workflows/ci.yml`). Hallazgo del auditor de
  superficie: si el secreto de CI falta o se rota, el job queda verde igual sin haber verificado
  nada contra la base real. No se tocó en esta sesión (es CI, no código de la fase 1) — arreglarlo
  es hacer que ese paso falle en `push` a `main` si la variable está vacía, en vez de omitirse.
- **`vehiculoRepositorio.listar()` sin límite** se usa en la home para armar la tira de «inventario
  reciente» (se trae todo el catálogo filtrable y se recorta a 6 en JS). Sin urgencia hoy —el
  catálogo es chico—, pero no escala. Se resuelve agregando paginación real a `listar()`, tarea de
  una sesión futura y no de esta.

## Últimas tres decisiones nuevas (no estaban en `docs/DECISIONES.md`, agregadas ahí)

1. Filtro de precio: un vehículo con `precio_usd = NULL` nunca se oculta por el filtro de rango.
2. Hero sin `destacado=true`: cae al vehículo publicado más reciente de cualquier origen.
3. `/api/revalidar` se construyó en esta fase, no se pospuso.
