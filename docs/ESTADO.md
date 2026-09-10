# Estado

> Este archivo es la fuente de verdad de "en qué vamos". Claude Code lo actualiza al cerrar cada
> tarea; la skill `piloto-prompts` lo lee para saber qué pedir después. Si está desactualizado, el
> siguiente prompt va a asumir cosas falsas. Manténlo corto y cierto.

**Última actualización:** 2026-09-10
**Fase actual:** 2 — Asesores, **en progreso**. `/asesores` (el listado) está construido y probado a
mano contra la base local, con sus tres casos límite verificados en el navegador. Falta
`/a/[handle]` (el perfil individual), `generateStaticParams`, `revalidateTag('asesores', 'hours')`
en `/api/revalidar` y los datos estructurados `Person` — a propósito no se tocaron en esta sesión,
son el siguiente prompt. La fase 1 (home, catálogo, ficha) sigue **verificada de punta a punta**:
`pnpm test:e2e` corre completo contra la base local del CRM y pasa (4/4, escritorio y móvil).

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
- **`/asesores`** — listado en bandas de ancho completo (`entities/asesor/`,
  `infra/repositorios/asesores.ts` con `cacheTag('asesores')`), fila entera como `<Link>` a
  `/a/<handle>` (todavía 404 genérico: esa ruta es la tarea siguiente), avatar circular con
  iniciales de respaldo, especialidades y «desde» que se omiten en silencio si faltan, lámina vacía
  con marcas de esquina cuando no hay asesores publicados o todos quedaron sin `whatsapp`. «Asesores»
  ya está en el nav de `Cabecera` y en el pie.
- **El contrato con `web.solicitar_asesor` y `web.registrar_evento` está confirmado contra la base
  real** (local, `../ip`), no adivinado: `src/shared/tipos/web.ts` es generado
  (`supabase gen types`), `src/infra/repositorios/solicitudes.ts` mapea las once columnas reales del
  RPC (incluido `es_directo`/`es_respaldo` en la pantalla de confirmación, no solo tipados), y tanto
  `p_source` como `p_event` tienen su tipo unión (`FuenteSolicitud`, `TipoEvento`) y su Zod en
  `features/*/esquemas/` — un valor fuera de la lista no compila y no pasa el `safeParse`.
  `scripts/verificar-contrato.mjs` (`pnpm contrato`) lo vigila contra
  `pg_get_function_arguments` en CI para que un rename del lado del CRM no pase inadvertido.
- **`/api/revalidar`** — webhook con cabecera secreta → `revalidateTag('catalogo', 'hours')`.
- Medición propia (`page_view`, `vehiculo_view`) disparada en cliente, sin bloquear la UI.
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (30 tests: `precio.test.ts`, `fecha.test.ts`,
  `vehiculo/mapper.test.ts`, `asesor/mapper.test.ts`, `solicitar-asesor.test.ts`,
  `registrar-evento.test.ts`, `solicitud/tipos.test.ts`), `pnpm build`, `pnpm presupuesto` y
  **`pnpm test:e2e` (4/4, escritorio y móvil)** pasan en verde. Todas las rutas ≤ 62 KB de JS
  (techo 180 KB); `/asesores` no suma bundle nuevo (52 KB, la banda es un `<Link>` sin componente
  cliente propio).
- Auditoría de superficie (agente `auditor-superficie`) sobre todo el código nuevo: **sin GRAVE ni
  RIESGO**. Dos NOTA sin urgencia, ver «Deuda aceptada».

## En curso

- **Fase 2, mitad hecha.** `/asesores` (listado) está construido y verificado. Falta `/a/[handle]`
  (el perfil), `generateStaticParams`, `revalidateTag('asesores', 'hours')` en `/api/revalidar`, y
  los datos estructurados `Person`. La sesión paró ahí por instrucción del plan — no seguir sin
  reportar primero.

## Pendiente de decidir

- **Nada bloquea el resto de la fase 2**, ni desde el código ni desde el diseño.
  `design/direccion-de-arte.md` ya describe `/a/[handle]` completo: retícula de tres zonas,
  tratamiento del avatar a 160px, la excepción de etiqueta del botón (ya en `docs/DECISIONES.md`),
  y los cuatro casos límite que le tocan (sin bio, sin redes, catálogo filtrado a cero dentro del
  perfil, handle inexistente o despublicado con el mismo copy de 404).

## Descubierto sobre la marcha

_(esta sección es la más valiosa del archivo: es lo que evita que el próximo prompt repita un
supuesto que ya sabemos falso.)_

- **`.env.local` ya apunta a la base local del CRM** (`../ip`, `supabase status`) y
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
  consumidor real, no antes.
- **`typedRoutes: true` no deja hacer `<Link href={...}>` a una ruta que no existe todavía**, ni con
  una plantilla dinámica. `secciones/asesores/banda-asesor.tsx` linkea a `/a/<handle>` a propósito
  (la tarea siguiente construye esa ruta) — se resolvió con `href={`/a/${handle}` as Route}`
  (`import type { Route } from 'next'`), el escape hatch que el propio paquete documenta. Además,
  los tipos de rutas estáticas nuevas (`/asesores` en el nav) no se conocen hasta correr `next dev`
  o `next build` una vez — si `pnpm typecheck` se queja de un `href` a una ruta que sí existe,
  correr un build primero antes de sospechar del código.
- **`web.asesores.especialidades` nunca llega `null` en la práctica**, aunque el tipo generado diga
  `string[] | null`: la columna real (`profiles.public_specialties`) tiene
  `NOT NULL DEFAULT '{}'::text[]`, así que "sin especialidades" es un arreglo vacío, no un nulo. El
  chequeo por truthiness (`especialidades ? ... : null` sobre el string ya unido) cubre los dos
  casos sin distinguir, pero si algún consumidor futuro compara contra `=== null` en vez de longitud,
  va a fallar en silencio con datos reales.

## Deuda aceptada

- **La service key vive en este repositorio** para el acceso de cliente, aislada en
  `src/infra/supabase/portal/` (fase 4, todavía no escrita) y vigilada por un job de CI. Razonada
  en `docs/DECISIONES.md`.
- **`ALTER DEFAULT PRIVILEGES` del esquema `web`** quedaba dando `SELECT` automático a `anon` sobre
  cualquier tabla futura. La migración `20260902020000` lo revoca y pasa a grants explícitos por
  vista. Cada vista nueva necesita su `GRANT` a mano, a propósito.
- **`vehiculoRepositorio.listar()` sin límite** se usa en la home para armar la tira de «inventario
  reciente» (se trae todo el catálogo filtrable y se recorta a 6 en JS). Sin urgencia hoy —el
  catálogo es chico—, pero no escala. Se resuelve agregando paginación real a `listar()`, tarea de
  una sesión futura y no de esta.

## Últimas decisiones nuevas (todas ya en `docs/DECISIONES.md`)

1. Filtro de precio: un vehículo con `precio_usd = NULL` nunca se oculta por el filtro de rango.
2. Hero sin `destacado=true`: cae al vehículo publicado más reciente de cualquier origen.
3. `/api/revalidar` se construyó en esta fase, no se pospuso.
4. **(2026-09-10)** Un asesor sin `public_whatsapp` no se lista y su `/a/<handle>` da 404.
5. **(2026-09-10)** `/a/[handle]` reusa los parsers de `nuqs` y el `<FiltrosCatalogo>` de
   `/vehiculos`, no una copia.
6. **(2026-09-10)** `/a/[handle]` es la única ruta con una etiqueta de botón distinta: «Contactar a
   <Nombre>».
