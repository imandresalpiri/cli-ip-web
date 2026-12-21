# Decisiones

Registro ligero. Una entrada por decisión que costaría entender de nuevo dentro de tres meses.
No documentes lo obvio.

Formato:

## AAAA-MM-DD — decisión en una línea

**Contexto:** qué problema había.
**Decisión:** qué se eligió.
**Alternativas:** qué se descartó y por qué.
**Consecuencia:** qué se vuelve fácil y qué se vuelve difícil por haber elegido esto.

---

## 2026-09-01 — Repositorio, dominio y despliegue propios sobre el mismo Supabase que el CRM

**Contexto:** el sistema interno ya existe, en producción, con su CI y su ritmo de cambios.
**Decisión:** dos repositorios, dos despliegues, dos dominios; un solo proyecto de Supabase.
**Alternativas:** meter la web dentro del repositorio del CRM — descartado porque el ritmo de
cambios de una vitrina no tolera pasar por el CI del sistema, y porque un error de marketing no
puede tumbar la operación. Un segundo proyecto de Supabase con réplica — descartado por costo y
porque la sincronización sería la fuente de bugs número uno.
**Consecuencia:** la web se despliega veinte veces al día sin tocar la operación. A cambio, no hay
sesión compartida entre dominios y el enlace «soy del equipo» simplemente lleva al dominio del CRM.

## 2026-09-01 — Vistas del esquema `web` con `security_invoker = false`

**Contexto:** el esquema ya venía escrito así desde el CRM.
**Decisión:** se mantiene. Las vistas corren con los permisos de su dueño; `anon` recibe `USAGE`
sobre `web` y `SELECT` sobre cada vista, y **cero** sobre el esquema `public`.
**Alternativas:** `security_invoker = true` con RLS en las tablas base y grants a nivel de columna.
Es igual de seguro si nadie se equivoca nunca, pero acopla el sitio público a las políticas del
sistema interno y deja a `anon` con acceso directo a la tabla vía PostgREST, no solo a la
proyección.
**Consecuencia:** la cláusula `WHERE` de cada vista **es** la frontera de seguridad; no hay RLS
debajo que salve un filtro mal escrito. Por eso cada columna está justificada en
`docs/SUPERFICIE-PUBLICA.md` y hay un job de CI que verifica los grants.
**Nota para el futuro:** el linter de Supabase marca estas vistas con el aviso
`security_definer_view`. **Es esperado y no hay que "arreglarlo"** — hacerlo rompería el sitio
entero.

## 2026-09-01 — Se revoca el `ALTER DEFAULT PRIVILEGES` del esquema `web`

**Contexto:** la migración original dejó
`ALTER DEFAULT PRIVILEGES IN SCHEMA web GRANT SELECT ON TABLES TO anon`. Cualquier tabla o vista
que alguien cree en `web` de ahí en adelante queda legible por internet sin que nadie lo decida.
**Decisión:** revocarlo (migración `20260902020000`) y pasar a `GRANT SELECT` explícito por vista.
**Alternativas:** dejarlo, confiando en que nadie cree una tabla en `web`. Descartado: una frontera
de seguridad tiene que fallar cerrada, no depender de que nadie se distraiga.
**Consecuencia:** cada vista nueva necesita su `GRANT` a mano. Es fricción a propósito. Si una
vista nueva devuelve «permission denied», falta el grant — está documentado en la propia migración.

## 2026-09-01 — El precio se muestra siempre como rango, calculado en código

**Contexto:** el negocio no quiere publicar un precio fijo, porque el precio final depende del
remate, del tipo de cambio y de la negociación.
**Decisión:** `web.vehiculos.precio_usd` (que escribe un humano en el CRM) se convierte en un rango
en `src/shared/precio.ts`, con los márgenes como constantes exportadas de ese módulo — **no** en la
base de datos y **no** en una pantalla de configuración. Arranca en −10 % / +12 %, redondeado a
centenas. Sin `precio_usd`, «Consultar precio».
**Alternativas:** guardar `precio_min`/`precio_max` en la base — descartado porque obliga a una
migración y a que alguien mantenga dos números por vehículo. Una pantalla de configuración —
descartado porque el usuario pidió explícitamente que se ajuste desde el código.
**Consecuencia:** cambiar la política de rangos es editar dos constantes y desplegar. El módulo
lleva test obligatorio: es la función que más caro sale equivocar en todo el sitio.

## 2026-09-01 — La service key existe en este repositorio, aislada, solo para el acceso de cliente

**Contexto:** `web.portal_login` y `web.portal_snapshot` están otorgadas **únicamente** a
`service_role` — a propósito, porque `portal_snapshot` recibe el `lead_id` por parámetro y
cualquiera con un uuid leería el expediente ajeno. La regla general de un sitio de marketing es que
la service key no exista en el repositorio.
**Decisión:** hacer la excepción, acotada: la clave se lee en un único directorio,
`src/infra/supabase/portal/`, nunca en una variable `NEXT_PUBLIC_*`, solo en route handlers con
runtime Node.js, y un job de CI falla si aparece importada desde cualquier otro sitio.
**Alternativas:** (a) dejar el portal en el dominio del CRM, que ya tiene sesión — la mejor opción
técnica, descartada porque el pedido de producto es explícito: el acceso de cliente va en la web.
(b) Otorgar `portal_login` a `anon` — descartado: convierte el código `IPV-XXXXX` en un espacio de
búsqueda atacable desde internet, y el bloqueo de 5 intentos no alcanza contra tráfico distribuido.
**Consecuencia:** el sitio deja de ser puramente anónimo y hereda una superficie que hay que
cuidar. Es la parte más delicada del proyecto y por eso es la fase 4, no la 1, y tiene su propia
regla en `.claude/rules/portal.md`.

## 2026-09-01 — TypeScript 6.0.3 y no 7.0.2

**Contexto:** TS 7 es el port en Go, unas diez veces más rápido, y es el `latest` de npm.
**Decisión:** fijar la mayor 6.
**Alternativas:** TS 7 — descartado porque **no expone la API programática del compilador**, y
`typescript-eslint@8.69.0` declara peer `typescript >=4.8.4 <6.1.0`. Con TS 7 se pierde todo el
typed linting (`no-floating-promises`, `no-misused-promises`, `await-thenable`), que es justamente
la parte del andamiaje que atrapa los bugs de async que la IA genera con más frecuencia.
**Consecuencia:** `tsc` es más lento y no importa: el typecheck completo corre en el hook de `Stop`
y en CI, no en cada tecla. **Revisar cuando salga TS 7.1**, que devuelve la API.

## 2026-09-01 — Server Actions con Zod, sin `next-safe-action`

**Contexto:** el sitio tiene exactamente tres escrituras: pedir asesor, registrar evento, e ingresar
al portal.
**Decisión:** Server Actions escritas a mano, validando con Zod al entrar.
**Alternativas:** `next-safe-action` — excelente librería, descartada aquí porque para tres acciones
agrega una dependencia y un patrón que hay que aprender, y este repositorio tiene un presupuesto de
JS por ruta que defender.
**Consecuencia:** cada action valida su entrada explícitamente. Está escrito como regla en
`.claude/rules/acciones.md` para que no se olvide en la cuarta.

## 2026-09-01 — Sin `@supabase/ssr` y sin `proxy.ts`

**Contexto:** el patrón habitual de Supabase con Next incluye cliente de servidor con cookies y un
proxy que refresca la sesión.
**Decisión:** ninguno de los dos. El sitio es anónimo; el único cliente es
`createClient(url, publishableKey, { db: { schema: 'web' }, auth: { persistSession: false } })`.
**Consecuencia:** menos dependencias, menos superficie de error y ninguna cookie de Supabase. El
acceso de cliente usa **su propia** cookie firmada, que no tiene nada que ver con Supabase Auth.

## 2026-09-01 — Analítica: propia siempre, GA4 y Meta solo con consentimiento

**Contexto:** el negocio quiere medir campañas de Facebook y TikTok, y a la vez cumplir con una
política de cookies honesta.
**Decisión:** `web.registrar_evento` (primera parte, agregada, sin identificar a nadie) corre
siempre y se declara como medición técnica. GA4 y Meta Pixel se cargan **solo** después de aceptar,
con Consent Mode v2 arrancando en denegado. El pixel de TikTok queda escrito y apagado.
**Alternativas:** cargar todo siempre — descartado, es lo que hace que la política de cookies sea
mentira. Solo medición propia — descartado, el negocio corre pauta.
**Consecuencia:** la home carga sin un solo script de terceros hasta que alguien acepte, lo que
además protege el presupuesto de rendimiento. A cambio, los números de GA4 subrepresentan el
tráfico real, y hay que saberlo al leerlos.

## 2026-09-01 — Páginas legales como archivos del repositorio

**Contexto:** existe `web_articles`, que podría alojarlas.
**Decisión:** archivos en `src/app/legales/`, versionados en git.
**Alternativas:** en base de datos — descartado: un texto legal necesita historial de cambios y
revisión por diff, que es exactamente lo que git da y un CMS no.
**Consecuencia:** cambiar una cláusula es un commit y un despliegue. Correcto para algo que cambia
dos veces al año y que puede acabar en una disputa.

## 2026-09-01 — Filtro de precio del catálogo: nunca oculta lo que no tiene precio

**Contexto:** al implementar el filtro de rango de precio de `/vehiculos`, un `gte`/`lte` puro sobre
`precio_usd` excluye en Postgres cualquier fila con esa columna en `NULL` — y la mayoría de los
lotes de subasta no tienen `precio_usd` cargado (son «Consultar precio»).
**Decisión:** el filtro se traduce a `precio_usd.is.null OR (precio_usd.gte.X AND precio_usd.lte.Y)`.
Un vehículo sin precio nunca desaparece del catálogo por poner un rango.
**Alternativas:** excluir los `NULL` (comportamiento por defecto de un filtro numérico) — descartado
por el usuario: esconder buena parte del inventario de subasta sin avisar es peor que mostrar de
más. No implementar el filtro de precio en fase 1 — descartado, no había motivo para posponerlo.
**Consecuencia:** `infra/repositorios/vehiculos.ts` usa `.or()` de postgrest-js en vez de
`.gte()`/`.lte()` encadenados cuando hay rango de precio.

## 2026-09-01 — Hero sin vehículo destacado: cae al más reciente, nunca a un hero sin datos

**Contexto:** `design/direccion-de-arte.md` no describe qué mostrar en el hero cuando ningún
vehículo tiene `destacado=true` — hoy mismo el caso real, porque `web.vehiculos_usa` da cero filas.
**Decisión:** sin destacado, el hero usa el vehículo publicado más reciente de cualquier origen.
Solo si el catálogo entero está vacío (ningún vehículo en ningún origen) cae a una variante
institucional sin ficha técnica real.
**Alternativas:** hero institucional siempre que no haya destacado — descartado por el usuario:
tener datos reales y no mostrarlos contradice la tesis de transparencia del sitio.
**Consecuencia:** `vehiculoRepositorio` expone `masReciente()` además de `destacados()`.

## 2026-09-01 — `/api/revalidar` se construye en la fase 1, no se pospone

**Contexto:** `docs/ARQUITECTURA.md` describe el webhook de revalidación como parte del mecanismo de
caché, pero no estaba en la lista de tareas de ninguna fase de `docs/PLAN.md`.
**Decisión:** se construye en la fase 1, junto con el resto de la lectura del catálogo que ya usa el
mismo `cacheTag('catalogo')`.
**Alternativas:** posponerlo — descartado por el usuario: sin él, un cambio del CRM tarda hasta una
hora en reflejarse (el perfil `'hours'` es el respaldo, no el mecanismo).
**Consecuencia:** `src/app/api/revalidar/route.ts` exige la cabecera `x-secreto` contra
`REVALIDATE_SECRET` y llama `revalidateTag('catalogo', 'hours')`.

## 2026-09-01 — Las Server Actions de `features/` viven en `app/_composicion/`, no en `features/**/acciones/`

**Contexto:** el plan original proponía que cada Server Action fuera una **fábrica** en
`features/<x>/acciones/` (`crearSolicitarAsesor(repo)`) para que esa capa nunca importara `infra`,
inyectando el repositorio concreto desde `app/_composicion/acciones.ts` con `.bind()`. Al buildear,
Next.js tira «Functions cannot be passed directly to Client Components unless you explicitly expose
it by marking it with "use server"»: una función devuelta por una fábrica no es estáticamente
analizable por el compilador de Server Actions, así que nunca se registra como una referencia de
acción válida, aunque lleve `'use server'` en el cuerpo.
**Decisión:** `solicitarAsesor` y `registrarEvento` son funciones de nivel superior en
`src/app/_composicion/acciones.ts`, con `'use server'` a nivel de archivo, importando `infra`
directamente. La validación con Zod sigue en `features/*/esquemas/` (esos módulos no tocan `infra`
y el archivo de acciones los importa desde `app`, que sí puede).
**Alternativas:** relajar `eslint-plugin-boundaries` para permitir `features/**/acciones/** → infra`
— descartado: la fábrica no era solo una preferencia de estilo, directamente no compila; relajar el
lint no resuelve el error de build. Dejar la acción completa (validación incluida) en `app/` sin
esquemas en `features/` — descartado: perdía la reutilización del schema entre `app` y un eventual
test de `features/contacto`.
**Consecuencia:** `features/contacto/acciones/` y `features/medicion/acciones/` no existen; solo
quedan `esquemas/` y `componentes/` en esos dos features. `.claude/rules/acciones.md` describe el
patrón ideal pero no el único posible con las restricciones reales de Next.js — si se vuelve a leer
esa regla, hay que leer también esta entrada.

## 2026-09-01 — `eslint-plugin-boundaries` en v7: sintaxis `policies`, y `infra`/`app` se permiten a sí mismos

**Contexto:** `setup.sh` instala `eslint-plugin-boundaries` sin fijar versión; resolvió v7.2.0, que
renombró la opción `rules` a `policies` y los selectores planos (`from: "app"`) a selectores de
entidad (`from: { element: { type: "app" } } }`). La sintaxis vieja sigue funcionando pero emite un
warning de deprecación que `--max-warnings 0` trata como fallo. Además, el patrón de un solo nivel
(`src/infra/*`, `src/app/*`) hace que cada subcarpeta sea una instancia distinta del mismo tipo, así
que `infra/repositorios/` importando `infra/supabase/publico.ts` —el flujo que muestra el propio
diagrama de `docs/ARQUITECTURA.md`— violaba la regla tal cual estaba escrita, igual que
`app/vehiculos/page.tsx` importando `app/_composicion/acciones.ts`.
**Decisión:** migrar `eslint.config.mjs` a la sintaxis `policies`, y agregar políticas explícitas
`infra→infra` y `app→app`. `entities→entities` y `features→features` siguen bloqueados a propósito
(por eso `OrigenVehiculo` vive en `shared/tipos/dominio.ts`, no en `entities/vehiculo/`, y el
`visitor_token` en `shared/visitante.ts`, no en `features/contacto/`).
**Consecuencia:** la frontera real que importa —`secciones`/`features` nunca tocan `infra`— sigue
intacta. Lo que se relaja es que un módulo pueda usar a sus hermanos dentro de la misma capa
(`infra` con `infra`, `app` con `app`), que es justo cómo está diseñado el resto del repositorio.

## 2026-09-01 — Tipos de Supabase escritos a mano: `{ [_ in never]: never }`, no `Record<string, never>`

**Contexto:** el esquema `web` no estaba expuesto en PostgREST durante la fase 1, así que
`pnpm gen:types` no podía correr. Se escribió `src/shared/tipos/web.ts` a mano, siguiendo el patrón
de `Database['web']['Views'|'Tables'|'Functions']` que exige `@supabase/postgrest-js`. Usar
`Tables: Record<string, never>` para «no hay tablas expuestas, solo vistas» compila sin error, pero
tiene `keyof` = `string`: `.from('vehiculos')` matcheaba el overload de `Tables` en vez del de
`Views`, y el tipo de fila colapsaba a `never` en silencio — `pnpm typecheck` pasaba igual, porque
`never` es asignable a cualquier cosa.
**Decisión:** las categorías vacías (`Tables`, `Enums`, `CompositeTypes`) usan
`{ [_ in never]: never }`, que es el patrón real que emite `supabase gen types` y tiene `keyof` =
`never`, así que no compite con el overload de `Views`.
**Consecuencia:** cuando el esquema se exponga y `pnpm gen:types` reemplace este archivo, no debería
hacer falta ningún cambio en `src/infra/repositorios/`: la forma coincide con la que genera la CLI.
**Verificado (2026-09-01):** con la base local del CRM ya expuesta y sembrada, se regeneró el
archivo de verdad. `Tables`/`Enums`/`CompositeTypes` siguen usando `{ [_ in never]: never }` — la
predicción se cumplió, `src/infra/repositorios/` no necesitó cambios de forma. Lo que **sí** cambió,
y no estaba previsto acá: `Database['web']['Views']['vehiculos']['Row']` generado marca casi todas
las columnas `| null` (Postgres no propaga el `NOT NULL` de las tablas base a través de una vista),
así que `FilaVehiculo` en `entities/vehiculo/mapper.ts` se amplió a juego y `mapearBase()` ahora
valida con `campoRequerido()` los campos que en la práctica nunca son null (`id`, `slug`, `titulo`,
`publicado_en`, `actualizado_en`) en vez de asumirlos.

## 2026-09-01 — Tipos generados desde `--db-url`, no desde `--project-id`, para la base local

**Contexto:** `pnpm gen:types` (`package.json`) corre
`supabase gen types typescript --project-id "$SUPABASE_PROJECT_ID" --schema web`, que pega contra la
API de gestión del proyecto remoto vía login del CLI. La base local del CRM (`../crm`,
`supabase start`) no se genera contra eso: es una base Postgres corriendo en Docker con sus propios
puertos, sin relación con el flujo de `--project-id`.
**Decisión:** para regenerar `src/shared/tipos/web.ts` contra la base local se corrió una vez, a
mano, `supabase gen types typescript --db-url "$SUPABASE_DB_URL" --schema web` (con el `DB_URL` que
imprime `cd ../crm && npx supabase status`), en vez de tocar el script de `package.json`.
**Alternativas:** cambiar `gen:types` para usar `--db-url $SUPABASE_DB_URL` siempre — descartado: ese
script está pensado para el flujo real de despliegue, donde la fuente de verdad es el proyecto de
Supabase de producción (compartido con el CRM), no la base local de un desarrollador; forzarlo a
depender de `SUPABASE_DB_URL` le quita sentido en CI y en cualquier máquina sin la base local
levantada.
**Consecuencia:** `pnpm gen:types` tal cual sigue sirviendo para regenerar contra producción. Para
desarrollo local con la base del CRM levantada, hay que regenerar a mano con `--db-url` — no hay
script para eso todavía porque es una operación ocasional, no algo que corra en cada sesión.
**Actualizado (2026-09-01):** sí terminó haciendo falta un script — se agrega `gen:types:local` con
`--db-url "$SUPABASE_DB_URL"` junto al `gen:types` de producción, documentado en `README.md` para
que quede claro cuál se usa cuándo.

## 2026-09-01 — `z.guid()` en vez de `z.uuid()` para ids que vienen de la base

**Contexto:** `pnpm test:e2e` fallaba porque `z.uuid()` (Zod 4) rechazaba `vehiculoId` de vehículos
reales de la semilla local del CRM, con formato `d0000000-0000-0000-0000-000000000070`. El tipo
`uuid` de Postgres acepta cualquier valor de 128 bits con la forma correcta — el versionado RFC 4122
(nibble de versión 1-8, variante 8/9/a/b) no es una restricción de la base, es una convención de
cómo se _genera_ un uuid (`gen_random_uuid()` sí produce v4, pero un id determinista, un import
viejo o una migración no tienen por qué). `z.uuid()` sí exige ese versionado; `z.guid()` valida la
forma sin exigirlo.
**Decisión:** `vehiculoId` en `features/contacto/esquemas/solicitar-asesor.ts` y
`features/medicion/esquemas/registrar-evento.ts` usa `z.guid()`, con un test que fija explícitamente
que un id con nibble de versión `0` se acepta — para que nadie lo revierta a `z.uuid()` sin leer
esta entrada.
**Alternativas:** arreglar el dato de la semilla local para que use `gen_random_uuid()` — descartado:
la validación tenía que ser correcta contra lo que la base realmente exige, no contra una convención
más estricta que la nuestra propia inventó; un id real de producción no generado por
`gen_random_uuid()` habría tenido el mismo problema en cualquier momento.
**Consecuencia:** `visitor_token` (`REGEX_VISITOR_TOKEN` en `shared/visitante.ts`) no se toca: esa
sí es una validación que el RPC exige literalmente (`^[A-Za-z0-9_-]{16,64}$`), no una convención de
generación de uuid.

## 2026-09-10 — Un asesor sin `public_whatsapp` no se lista, y su `/a/<handle>` da 404

**Contexto:** `docs/ESTADO.md` dejó la trampa anotada y sin resolver desde la fase 1.
`web.asesores` **no** exige `public_whatsapp` para listar a alguien —le alcanza con
`is_public_profile`, `is_active`, `not is_blocked`, `handle` no nulo y `role = 'advisor'`—, pero
`web.solicitar_asesor` **sí** lo exige para asignarle un turno. Sin decidir nada, un asesor podía
aparecer en `/asesores`, tener perfil propio, y no recibir jamás un contacto.
**Decisión:** el sitio agrega esa sexta condición por su cuenta. Un asesor sin `public_whatsapp` no
aparece en `/asesores`, no aparece en `generateStaticParams` ni en el `sitemap`, y su
`/a/<handle>` responde 404 con el mismo copy que un handle inexistente.
**Alternativas:** mostrarlo sin botón de contacto —descartado: un perfil que no convierte es un
callejón sin salida, y el visitante que llegó ahí buscando hablar con alguien se va sin entender
por qué esa persona no tiene botón; peor todavía si llegó desde un enlace compartido por WhatsApp.
Mostrarlo con el botón de cola genérico —descartado: promete a esa persona y entrega a otra, que es
justo lo contrario de lo que `/a/<handle>` existe para hacer.
**Consecuencia:** no existe el estado «asesor sin botón» en ninguna de las dos rutas, y por lo tanto
no hay que diseñarlo ni testearlo. A cambio, el filtro por `whatsapp` no nulo hay que repetirlo en
cuatro lugares (listado, perfil, `generateStaticParams`, `sitemap`), así que vive en el repositorio
de asesores y no en cada consumidor. Un asesor que apaga su WhatsApp público desaparece del sitio
sin previo aviso: es correcto, y el CRM es donde tiene que verse esa consecuencia.

## 2026-09-10 — `/a/[handle]` reusa la maquinaria de filtros de `/vehiculos`, no una copia

**Contexto:** el perfil de cada asesor muestra **todo** el inventario de la casa —`web.vehiculos`
no tiene columna de asesor, y esa ausencia es la garantía del producto—. Ese catálogo completo es
igual de largo que el de `/vehiculos`, así que necesita los mismos filtros.
**Decisión:** los mismos `parsersFiltrosCatalogo` de `features/catalogo/esquemas/filtros.ts` y el
mismo `<FiltrosCatalogo>`, con el mismo `createSearchParamsCache` en el servidor. Ni un parser
paralelo ni un componente gemelo.
**Alternativas:** el perfil sin filtros —descartado: deja al visitante frente a la lista entera sin
manera de acotarla, justo después de haber elegido a una persona, que es el momento de mayor
intención de todo el sitio. Un juego propio de parsers para no acoplar las rutas —descartado: dos
fuentes de verdad para los mismos parámetros de URL, el doble de bundle cliente, y la garantía de
que en seis meses `/vehiculos` filtre por algo que el perfil no.
**Consecuencia:** `/a/<handle>?marca=Toyota&anio=2019` se comparte por WhatsApp exactamente igual
que una búsqueda del catálogo, y cualquier filtro nuevo aparece en las dos rutas sin tocarlas. El
acoplamiento es real y está aceptado: cambiar los parsers cambia las dos rutas a la vez, que es lo
que queremos. `CatalogoVacio` gana una variante que conoce el nombre del asesor, porque el escape
de un filtro sin resultados dentro de un perfil tiene que devolver al perfil y no a `/vehiculos`.

## 2026-09-10 — `/a/[handle]` rompe la regla de etiqueta única del botón de contacto

**Contexto:** `docs/CONVERSION.md` fija una sola etiqueta de llamado a la acción para todo el sitio,
«Contactar asesor disponible», precisamente para que el botón nunca se lea como presión de venta. En
el perfil de un asesor (`/a/[handle]`, fase 2) el visitante ya eligió a la persona antes de tocar el
botón: el RPC `solicitar_asesor` responde con `es_directo: true` cuando se manda `asesorHandle`, así
que no hay cola ni riesgo de que le toque otro asesor.
**Decisión:** en `/a/[handle]`, y solo ahí, la etiqueta cambia a «Contactar a `<Nombre>`».
**Alternativas:** mantener «Contactar asesor disponible» también en el perfil — descartado: insinúa
que puede tocarle otro asesor, justo lo contrario de lo que pasa con `es_directo`, y le miente al
visitante sobre a quién le va a escribir. Una tercera etiqueta genérica, tipo «Contactar ahora» —
descartado: pierde el nombre, que es el motivo por el que el visitante entró al perfil.
**Consecuencia:** el sitio tiene una única excepción documentada a la regla de etiqueta única — no
dos, no "depende del contexto". `pantalla-confirmacion.tsx` ya oculta la cuenta regresiva cuando
`es_directo` es verdadero, así que no hace falta tocarla para que el perfil se comporte bien.

## 2026-09-10 — `ajustesRepositorio.obtener()` atrapa también los errores de mapeo, no solo los de red

**Contexto:** al agregar `entities/ajustes/` para los datos estructurados `Organization`, el mapper
sigue el mismo patrón que `entities/asesor/mapper.ts`: `campoRequerido()` lanza si `nombre` (o
`mostrar_bob`) llegan `null`. `asesorRepositorio` solo atrapa errores de Supabase y deja que un
mapeo roto se propague, porque alimenta rutas concretas (`/asesores`, `/a/[handle]`) donde un 500
queda acotado. `ajustesRepositorio.obtener()` en cambio alimenta el **layout raíz**: se llama en
cada request, en cada ruta del sitio.
**Decisión:** `obtener()` envuelve la llamada a `mapearFilaAjustes()` en un `try/catch` y devuelve
`null` si lanza, además de devolver `null` si Supabase responde con error o sin fila.
**Alternativas:** dejar que el mapper lance sin atrapar, igual que `asesores.ts` — descartado: un
campo que el CRM todavía no cargó (o una fila de `web.ajustes` corrupta) tumbaría el layout raíz y,
con él, cada ruta del sitio. Hacer `nombre` opcional en el dominio para que el mapper nunca lance —
descartado: pierde la validación de `campoRequerido()` que ya usan `asesor` y `vehiculo`, y el
`try/catch` en el repositorio resuelve lo mismo sin debilitar el tipo de dominio.
**Consecuencia:** si `web.ajustes` devuelve una fila sin `nombre`, el sitio se sigue sirviendo —el
`<script>` de `Organization` simplemente no se imprime y el pie de página cae al nombre
hardcodeado— en vez de un 500 en toda la vitrina.

## 2026-09-10 — `Person` no incluye `sameAs`, aunque `Organization` sí

**Contexto:** `web.ajustes.facebook`/`.tiktok` son URL completas de verdad — la migración
`20260902030000` las mapea desde `facebook_url`/`tiktok_url` — así que `Organization.sameAs` se
arma directo con esos valores. `web.asesores.facebook`/`.tiktok` no tienen esa garantía: la única
otra superficie del sitio que los toca (`secciones/perfil-asesor/contacto-asesor.tsx`) los usa como
etiqueta de texto (`<span>Facebook</span>`), nunca como `href`, y el fixture de test existente
(`entities/asesor/mapper.test.ts`) usa un valor con forma de _handle_ (`'ana.perez'`), no de URL.
**Decisión:** `construirPersonJsonLd()` no emite `sameAs`. Solo imprime `name`, `url`, `jobTitle`,
`description`, `image` y `worksFor`.
**Alternativas:** construir la URL a mano (`https://facebook.com/${asesor.facebook}`) — descartado:
es una suposición sin respaldo sobre el formato real del dato, y publicar una URL rota en
`sameAs` es peor que omitir el campo.
**Consecuencia:** el `Person` de cada asesor queda sin redes hasta que se confirme el formato real
de `web.asesores.facebook`/`.tiktok` (o se documente en `docs/SUPERFICIE-PUBLICA.md`). Cuando se
confirme, es un cambio de una línea en `entities/asesor/jsonld.ts`.

## 2026-09-10 — `Organization` y `Person` se enlazan por `@id`, no se anidan ni se duplican

**Contexto:** el prompt pedía "`Person` por asesor dentro de esa `Organization`" en `/a/[handle]`.
La `Organization` ya se imprime en el layout raíz (una sola vez, en cada ruta); repetirla completa
dentro del `Person` de cada asesor duplicaría `legalName`/`taxID`/`address` en cada perfil, y
anidarla como propiedad de `Person` no es cómo schema.org modela la relación.
**Decisión:** `Organization` lleva su propio `@id` (`${urlSitio}#organizacion`, armado una sola vez
por `shared/config.ts#idOrganizacion`); `Person.worksFor` es una referencia a ese `@id`
(`{ '@id': urlOrganizacion }`), en un `<script>` separado. Es el mismo patrón que usan herramientas
como Yoast: varios bloques `application/ld+json` en la misma página, unidos por `@id`, que Google
procesa como un grafo implícito.
**Alternativas:** anidar el objeto `Organization` completo dentro de `Person.worksFor` — descartado:
duplica los datos legales en cada perfil de asesor y los desincroniza si `web.ajustes` cambia.
Envolver todo en un único `@graph` explícito — descartado: acopla el layout raíz (dueño de
`Organization`) con cada página que emite `Person`/`BreadcrumbList`, cuando hoy cada uno se resuelve
donde vive su dato sin que un componente necesite conocer al otro.
**Consecuencia:** cualquier página nueva que necesite referenciar a la organización (guías, fase 3)
solo importa `idOrganizacion(urlSitio)`, no la entidad `Ajustes` completa.

## 2026-09-10 — El NIT se queda en `Organization` de toda ruta, aunque el `COMMENT` de la columna diga «solo legales»

**Contexto:** la auditoría de superficie de la fase 2 marcó que `entities/ajustes/jsonld.ts` imprime
`taxID` dentro del `Organization` que `layout.tsx` pone en cada página, y que eso contradice
literalmente el `COMMENT ON COLUMN "public"."web_settings"."tax_id"` de
`supabase/migrations/publico/20260902030000_web_settings_legal.sql`: «Solo para las páginas
legales».
**Decisión:** el código se queda como está. El NIT ya es un dato público (por eso `web.ajustes` lo
expone sin autenticación) y `taxID` dentro de `Organization` es exactamente su lugar en schema.org,
no una filtración. Lo que quedó desactualizado es el comentario de la columna, escrito antes de que
existiera `Organization`, y no se puede editar en una migración ya aplicada contra producción.
**Alternativas:** restringir `taxID`/`legalName` a las rutas de `/legal/*` — descartado: fragmenta el
`Organization` según la ruta sin que schema.org lo pida, y Google ya no lo vería en el layout raíz
para el resto del sitio.
**Consecuencia:** la próxima migración que toque `web_settings` corrige el `COMMENT` de `tax_id`
(anotado en `docs/PENDIENTES-CRM.md`); hasta entonces, el comentario de la columna es el que está
viejo, no el código.

## 2026-09-10 — Las legales no citan Ley 164 art. 56 como norma que obligue a este sitio

**Contexto:** la plantilla legal boliviana de uso corriente cita el Artículo 56 de la Ley 164 como
si fuera la norma de protección de datos aplicable a cualquier sitio web, porque Bolivia no tiene
ley de protección de datos personales —verificado en septiembre de 2026: los anteproyectos de
AGETIC y de InternetBolivia.org siguen sin sancionarse—. Al preparar `docs/LEGALES-BRIEF.md` había
que decidir si seguir esa costumbre.
**Decisión:** no se cita como fuente de obligaciones. El texto del artículo dirige el deber a «los
operadores de redes públicas y proveedores de servicios de telecomunicaciones y tecnologías de
información y comunicación», y esta empresa importa y vende vehículos: es usuaria de servicios de
TIC, no proveedora de ellos. Se puede mencionar como antecedente normativo del tratamiento de datos
en Bolivia, nunca como norma que la alcance. Lo que sí se cita: CPE art. 21 inc. 2, CPE art. 130
(Acción de Protección de Privacidad, que alcanza a bancos de datos **privados**) y Ley 453 art. 40
inc. f, que es un deber general de todo proveedor.
**Alternativas:** citarla como hace la plantilla — descartado: encuadrar el sitio bajo una norma
cuyo supuesto de hecho no cumple es inventar una obligación, y el brief prohíbe exactamente eso.
Omitir toda referencia normativa hasta que hable un abogado — descartado: la Constitución y la Ley
453 sí aplican y verificarlas era el trabajo.
**Consecuencia:** la política de privacidad se apoya en la Constitución y en Ley 453, no en
telecomunicaciones. Y como el art. 130 reconoce el derecho a obtener la eliminación de datos en
bancos privados, queda expuesto que el sitio no tiene con qué cumplirlo: no existe ruta ni RPC para
borrar un `visitor_token`. Es P-15 del brief, y es una tarea de producto, no de redacción.

## 2026-09-10 — La tabla de cookies de `legales.md` muestra solo la cookie `visitante` que existe hoy, no las cinco planeadas

**Contexto:** la auditoría del brief legal (`docs/LEGALES-BRIEF.md` sección 4, D-1 y D-2) encontró
que `.claude/rules/legales.md` describía una tabla de cinco cookies (`ipv_visitante`,
`ipv_consentimiento`, `ipv_sesion_cliente`, `_ga`/`_ga_*`, `_fbp`), pero el código de fase 2 solo
pone una: `visitante` (`src/shared/visitante.ts`), sin el prefijo `ipv_`. El resto (banner de
consentimiento, portal de cliente, GA4/Meta) todavía no existe.
**Decisión:** la regla se recorta a lo que el código pone hoy — una fila, con el nombre real
`visitante` — y las demás se agregan en el mismo commit que las implemente, siguiendo el patrón que
la propia regla ya tenía para el pixel de TikTok.
**Alternativas:** dejar la tabla de cinco como estaba, documentada como diseño objetivo —
descartado: la regla la presenta como «la tabla real de lo que el sitio pone, y solo eso», y ella
misma llama «política falsa» a una tabla desactualizada. Publicar esa tabla en la página de cookies
declararía cuatro cookies que no existen.
**Consecuencia:** quien redacte la política de cookies hoy solo tiene una fila que escribir; no hace
falta inventar fechas de vigencia para cookies que no se pusieron todavía. De paso responde P-23:
no se renombra `visitante`, se publica con el nombre que ya tiene en código.

## 2026-09-10 — Plantilla compartida de las cinco páginas legales, hoy construida solo para cookies

**Contexto:** `docs/LEGALES-BRIEF.md` sección 7 describe una sola plantilla para las cinco páginas
legales (cabecera, identidad con aviso de dato faltante, fecha, enlaces cruzados), con dos
excepciones declaradas (cookies y accesibilidad). Solo se construyó `/legales/cookies` en esta
sesión; las otras cuatro siguen bloqueadas por preguntas del brief sin responder.
**Decisión:** las piezas compartidas viven en `secciones/legales/` (`cabecera-legal.tsx`,
`identidad-legal.tsx`, `enlaces-legales.tsx`, compuestas por `plantilla-legal.tsx`), y dos
utilidades genéricas nuevas en `shared/`: `shared/articulo.ts` (el JSON-LD `Article`, al mismo nivel
que `shared/breadcrumb.ts` — ninguno de los dos es una entidad de dominio) y
`shared/paginas-legales.ts` (el registro de qué páginas legales existen de verdad, que lee tanto
`EnlacesLegales` como `secciones/global/pie.tsx`, para que las dos listas nunca se desincronicen).
El registro solo lista páginas que ya son una ruta real: hoy, una fila (`cookies`). Cuando se
escriba la próxima, entra al registro en el mismo commit — nunca antes, siguiendo el mismo criterio
que ya rige la tabla de cookies (ver la decisión anterior en este archivo).
**Alternativas:** duplicar la cabecera/identidad/enlaces en cada página legal a medida que se
escriban — descartado, es exactamente el trabajo que la plantilla evita y multiplica por cinco el
lugar donde corregir un bug del aviso de dato faltante. Poner el registro de páginas legales en
`entities/` — descartado: no hay I/O ni regla de dominio, es configuración estática de rutas, el
mismo tipo de dato que ya vive en `shared/config.ts`.
**Consecuencia:** las cuatro páginas que faltan (`terminos`, `privacidad`, `accesibilidad`,
`aviso-legal`) solo necesitan escribir su contenido y sumar su fila a `shared/paginas-legales.ts` —
la cabecera, el aviso de dato faltante y los enlaces cruzados ya están resueltos. Los enlaces a
slugs que no existen todavía usan `href={... as Route}` en `enlaces-legales.tsx` y en `pie.tsx`,
porque `typedRoutes` no genera un patrón `/legales/${string}` para una ruta estática (a diferencia
de `/a/${handle}`, que sí es dinámica): el cast se queda mientras las rutas legales sean archivos
estáticos independientes, no es un pendiente a remover como el de `banda-asesor.tsx`.

## 2026-09-10 — La política de cookies no explica en el sitio por qué no hay banner, solo que no lo hay

**Contexto:** `docs/LEGALES-BRIEF.md` §5.4 razona por qué hoy no hace falta un banner de
consentimiento (cookie técnica de primera parte, cero cookies de terceros) y agrega que Bolivia no
tiene una norma equivalente al art. 5.3 de la ePrivacy europea que lo exija — pero esto último está
marcado `[fuera de alcance]`/`[sin verificar]` en el propio brief: es una posición razonada para que
la confirme un abogado, no una certeza legal.
**Decisión:** la página pública (`secciones/legales/contenido-cookies.tsx`, sección «Por qué no hay
un aviso de cookies») solo publica el hecho verificado —no hay cookies de terceros ni analítica
externa, por eso no hay nada que aceptar— y **no** afirma la comparación con la norma boliviana. Esa
segunda parte del razonamiento queda únicamente acá, marcada `[sin verificar]`, para que la revise
un abogado antes del lanzamiento (`.claude/rules/legales.md` «Advertencia»).
**Alternativas:** publicar el razonamiento completo, incluida la comparación normativa — descartado:
imprimir en una página legal pública una conclusión de derecho que el propio brief marca como no
verificada es exactamente el tipo de certeza inventada que `docs/LEGALES-BRIEF.md` prohíbe en su
regla de apertura.
**Consecuencia:** si el abogado determina que la comparación normativa no sostiene, no hay nada que
corregir en el sitio — la página nunca la afirmó. Si la confirma, se puede agregar como una oración
más en esa misma sección, en un commit aparte.

## 2026-09-10 — Auditoría de accesibilidad: qué se corrige solo, qué se mide y se para

**Contexto:** primera auditoría real de accesibilidad sobre las siete rutas que existen
(`docs/ACCESIBILIDAD.md`), pedida con un límite explícito: arreglar solo lo mecánico (etiquetas,
orden de encabezados, idioma, foco visible, área táctil, salto de contenido, alt) y no mover ningún
valor de la dirección de arte sin decisión del dueño, incluidos los dos candidatos señalados
(`--regla` contra 1.4.11, `--tenue` contra 1.4.3).
**Decisión:** medir los dos tokens contra el píxel real que pinta el navegador, no contra el valor
de origen del `color-mix()` — se resolvió con Playwright + Chromium: leer el color que Chromium ya
resuelve (`oklab(L a b / alfa)`, confirmando que mezclar con `transparent` en OKLab solo cambia el
alfa, no el tono), componerlo sobre el fondo real en un `<canvas>`, y aplicar la fórmula de
luminancia de WCAG sobre el píxel resultante. Con eso: `--regla`/papel da 1.80:1 (bajo el 3:1 de
1.4.11) y `--tenue`/papel da 4.66:1 (pasa el 4.5:1 de 1.4.3, pero no coincide con el 5.9:1 que
documenta `design/tokens.css:14`) — los dos quedaron anotados en `docs/ACCESIBILIDAD.md` con su
medición y su criterio, sin tocar ningún valor. Aparte, se encontró y se corrigió un bug real que no
era de diseño: `.etiqueta` (`design/tokens.css`) fija `color` fuera de cualquier `@layer`, así que
le gana a cualquier utilidad de Tailwind que intente cambiar ese color (`text-[color:...]`) sin
importar el orden ni la especificidad — el botón de contacto y «Abrir WhatsApp» llevaban meses
mostrando `--color-tinta` sobre `--color-rojo` (1.42:1) en vez del `--color-papel` que el código
pedía. Se corrigió con el modificador `!` de Tailwind, que sí compite en el nivel de `!important`.
El enlace nuevo de «Saltar al contenido» usa `--color-carbon`, no `--color-rojo`: evita introducir
un uso nuevo del acento reservado a «lo que está vivo» sin que nadie lo haya decidido.
**Alternativas:** calcular los contrastes a mano con la fórmula de alpha-blending en sRGB —
descartado antes de usarlo: el resultado coincidió por casualidad con lo que dio Chromium en este
caso puntual, pero no hay garantía de que `color-mix(in oklab, …)` siempre se reduzca a un blend
lineal en sRGB, y medir mal exactamente los dos valores que esta tarea pidió medir con cuidado
habría sido el peor lugar posible para atajar. Reordenar `@import` en `globals.css` para que
Tailwind cargue después de `tokens.css` — descartado: es un cambio de alcance global que puede
invertir la cascada en cualquier otro componente que dependa hoy de que `.etiqueta` gane, no un
arreglo quirúrgico de los dos botones rotos.
**Consecuencia:** el sitio no declara conformidad WCAG 2.2 AA (responde P-25 en el brief legal como
«objetivo declarado», no logrado) mientras `--regla` y el resto de lo anotado en
`docs/ACCESIBILIDAD.md` sigan abiertos. Cualquier otro lugar del código que combine `.etiqueta` con
una utilidad de color de Tailwind tiene el mismo bug latente si no lleva `!`; vale la pena
grepear `etiqueta.*text-\[color` antes de dar por buena una combinación nueva.

## 2026-09-10 — Cerrar las tres escaladas de accesibilidad: token nuevo, no valor nuevo; `<dialog>`, no trampa a mano

**Contexto:** `docs/ACCESIBILIDAD.md` dejó tres cosas abiertas para que el dueño de la dirección de
arte decidiera: `--regla` bajo el 3:1 de 1.4.11 en bordes de control, un comentario de `--tenue`
que no coincidía con lo medido, y el modal de contacto sin trampa de foco ni `Escape`. El pedido de
cierre fue explícito en los tres puntos: no mover `--regla`, no dar nada por arreglado sin
remedirlo, y usar `<dialog>` antes que escribir una trampa de foco propia.
**Decisión:** (1) `--control` es un token nuevo (`var(--color-tinta)`, sólido, sin `color-mix`) que
vive al lado de `--regla` en `design/tokens.css` con un comentario cruzado explicando por qué son
dos cosas distintas — un separador decorativo y el límite de un control real — que llegan al mismo
tono por coincidencia. Se aplicó solo a la lista cerrada que pidió la tarea (selects, campos,
botones de solo borde), no a todo lo que hoy usa `--regla`. (2) Al corregir el comentario de
`--tenue` (5.9:1 documentado → 4.66:1 medido) se encontró que los otros tres números del mismo
comentario (`carbon/papel`, `tinta/papel`, `rojo/papel`) tampoco coincidían con una medición real —
se verificó primero que la fórmula propia no fuera la que estaba mal (negro/blanco da 21:1 exacto)
antes de tocar los números documentados, y se corrigieron los cuatro, no solo uno. Se agregó
`src/shared/contraste-tokens.test.ts`, que lee `design/tokens.css` con una regex y recalcula el
contraste real de `--tenue` y `--control` en cada `pnpm test` — es una aproximación en JS puro (sin
motor de render), pero el margen sobre los mínimos (4.5:1 y 3:1) es demasiado grande para que una
diferencia de redondeo de un par de centésimas cambie el resultado. (3) El modal de contacto pasó
de un `<div role="dialog">` posicionado a mano a un `<dialog>` nativo con `showModal()` en un
`useEffect` de montaje: trampa de foco, fondo inerte y cierre con `Escape` los da el elemento, no
código nuevo. Lo único escrito a mano fue devolver el foco al botón que abre el modal
(`BotonContactar` guarda una `ref` y la enfoca al cerrar), porque ese botón se deshabilita mientras
la acción está pendiente y un elemento deshabilitado pierde el foco — para cuando el diálogo se
cierra, el navegador ya no tiene a dónde devolverlo por su cuenta.
**Alternativas:** oscurecer `--regla` para que cumpliera 3:1 en todos sus usos — descartado porque
es exactamente la decisión de dirección de arte que la tarea pidió no tomar por mi cuenta, y porque
la mayoría de los usos de `--regla` son separadores donde 1.4.11 no exige nada. Escribir la trampa
de foco a mano (guardar el elemento anterior, interceptar `Tab`/`Shift+Tab`, gestionar `inert` en el
resto del árbol) — descartado explícitamente por la tarea: es más código que `<dialog>` y reproduce
peor algo que el navegador ya da correcto. Un test de contraste que dependiera de renderizar de
verdad en un navegador (Playwright dentro de Vitest) — descartado por costo: la aproximación en JS
puro alcanza para vigilar los dos umbrales reales sin necesitar un navegador en cada corrida de
`pnpm test`.
**Consecuencia:** un cambio futuro a `--color-tinta`, `--color-papel` o al porcentaje de `--tenue`
que tire cualquiera de los dos mínimos bajo su umbral rompe `pnpm test` antes de llegar a
producción, en vez de esperar a la próxima auditoría manual. `<dialog>` tiene un detalle de
comportamiento nativo de Chromium que no es un bug propio: al ciclar el foco de un extremo al otro
del modal, pasa de forma transitoria por `document.body` antes de volver al primer control — no es
una fuga a contenido real de la página (verificado con Playwright), pero un futuro checker de foco
más estricto que asuma «el foco siempre está contenido en el diálogo, sin excepción» va a marcar un
falso positivo ahí; documentado en `docs/ACCESIBILIDAD.md` para que no se lea como una regresión.
P-25 del brief legal se reafirmó sin cambiar de respuesta: cerrar estas tres cosas no acerca a una
declaración de conformidad, porque lo que falta (cobertura más allá de axe-core, una auditoría
independiente) no se resuelve arreglando hallazgos uno por uno.

## 2026-09-10 — Corregir tres afirmaciones de «Cómo funciona» que no se sostenían

**Contexto:** `docs/LEGALES-BRIEF.md` §10 señalaba tres frases publicadas en
`como-funciona.tsx` sin validar contra el dueño ni contra el estado real del producto: un plazo de
entrega ofertado sin salvedad, una condición de pago sin definir, y una promesa de acceso de
cliente que no existe para todos.
**Decisión:** las tres se reemplazan por texto validado con el dueño, uno por uno. «Entre 45 y 70
días desde el remate hasta tu garaje» pasa de plazo ofertado a lo típico: «La mayoría de las
unidades llega entre 45 y 70 días desde el remate», y se agrega que el plazo y el pago de cada
operación se acuerdan por escrito antes de ofertar. «Si no se gana la subasta, no pagás nada» se
retira completo: es falso — el anticipo depende del vehículo (P-03) — y no se reemplaza por una
condición equivalente, sino por la mención al contrato escrito, que sí es universal. «Acceso de
solo lectura al estado de tu vehículo» (etapa 04) se retira: hoy solo algunos clientes lo reciben
(`docs/PENDIENTES-CRM.md`, punto 4), no todos como decía la home. La etapa 04 queda descrita por lo
que el asesor sí hace siempre: informar en qué etapa está el vehículo sin que el cliente tenga que
preguntar.
**Alternativas:** acotar el plazo con salvedades legales en vez de bajarlo a «lo típico» —
descartado porque el dueño no validó causales de prórroga (P-01, P-02 siguen abiertas) y una
salvedad inventada es tan arriesgada como la promesa original. Reemplazar «no pagás nada» por una
frase sobre el monto exacto del anticipo — descartado porque el anticipo varía por vehículo y no
hay una cifra única que publicar en la home.
**Consecuencia:** las tres frases de `docs/LEGALES-BRIEF.md` §10 quedan resueltas: esa sección pasa
de recomendación a hecho. El array de las cuatro etapas se movió de estar escrito a mano dentro de
`como-funciona.tsx` a `src/shared/etapas-proceso.ts`, para que la futura página `/como-funciona`
describa el mismo proceso sin poder desincronizarse — mismo patrón que `PAGINAS_LEGALES`. Cuando el
acceso de cliente se otorgue a todo comprador por defecto, la etapa 04 puede volver a mencionarlo
(`docs/PENDIENTES-CRM.md`, punto 9).

## 2026-09-11 — El botón de cola de `/preguntas` usa `fuente: 'boton_general'`, no una fuente propia

**Contexto:** `FUENTES_SOLICITUD` (`entities/solicitud/tipos.ts`) y el `CHECK
web_contact_requests_source_chk` de la base son la misma lista cerrada de seis valores
(`boton_general`, `ficha_vehiculo`, `perfil_asesor`, `listado`, `guia`, `portal_cliente`), y ninguno
describe el botón de cola del estado vacío de `/preguntas`. Agregar un séptimo valor exige una
migración sobre una tabla de `public` que además es del CRM, no de este repositorio —
`.claude/rules/superficie-publica.md` lo prohíbe fuera de `supabase/migrations/publico/`, y esa
tabla ni siquiera está en ese árbol.
**Decisión:** reusar `boton_general`, la misma fuente que ya usa el botón único de la home. Es
literalmente el mismo caso: un botón de cola sin una página de origen específica en la lista
cerrada.
**Alternativas:** pedir la migración al CRM para sumar `'preguntas'` — descartado por
desproporcionado, una columna de atribución interna no vale bloquear la sección a una migración
cruzada; usar `'guia'` porque `/preguntas` también es contenido editorial — descartado porque
`guia` ya identifica una fuente real y distinta (`/guias/[slug]`, sin construir todavía) y
mezclarlas rompe la métrica el día que esa página exista.
**Consecuencia:** en `web_queue_status`/`web_funnel_diario` los contactos que salen del estado vacío
de `/preguntas` se cuentan junto con los de la home bajo `boton_general`. Es una pérdida de
granularidad aceptada, no un bug: si alguna vez importa distinguirlos, la migración que agregue
`'preguntas'` a la lista es un cambio de una línea en el `CHECK` y en `FUENTES_SOLICITUD`, no un
rediseño.

## 2026-09-11 — `micromark` para renderizar `web.guias.cuerpo` (Markdown)

**Contexto:** al verificar `web.guias` antes de construir `/guias` (skill `seccion`), `cuerpo`
resultó ser Markdown, no texto plano: la columna fuente es `web_articles.body_md`, y el comentario
de esa tabla en el repositorio del CRM lo dice sin ambigüedad («body_md es Markdown, se renderiza en
el servidor de Next»). La skill frena la construcción ante ese hallazgo — meter un renderizador es
una dependencia nueva que el proyecto no agrega sin que el dueño la discuta. Se reportó y el dueño
delegó la elección de vuelta («decidilo tu»).
**Decisión:** `micromark` (`^4.0.2`, única dependencia nueva), con sus opciones por defecto —
**sin pasar `allowDangerousHtml`**, que por defecto es `false`. Se verificó a mano contra tres casos
antes de decidir: un `<script>alert(1)</script>` crudo en el Markdown sale escapado como texto
(`&lt;script&gt;…`), un bloque `<div onclick="…">` crudo sale igual de escapado, y un enlace
`[texto](javascript:alert(1))` sale con `href=""` — el destino se vacía en vez de ejecutarse. Corre
entero en `shared/markdown.ts`, invocado solo desde un Server Component
(`secciones/guias/contenido-guia.tsx`): cero bytes de JS en el navegador, no compite con el
presupuesto de la ruta.
**Alternativas:** pedirle al CRM que guarde texto plano en vez de Markdown — descartado por
desproporcionado, cambia el editor que ya usa el equipo de contenido por un problema de este
repositorio. `react-markdown`/`remark` (el ecosistema completo alrededor de `micromark`) —
descartado por más pesado de lo que este sitio necesita: no hace falta un AST manipulable ni plugins,
solo Markdown → HTML de una sola pasada, que es exactamente lo que expone el paquete base.
`marked` — descartado porque por defecto no distingue HTML crudo del Markdown que genera (haría
falta una lista blanca de etiquetas aparte para lograr lo que `micromark` ya hace con una opción que
ni siquiera hace falta tocar).
**Consecuencia:** una dependencia nueva en `package.json`, sin transitivas de peso (paquete propio,
sin runtime dependencies fuera de sus propios módulos `micromark-*`). Si una guía futura necesita
tablas o texto tachado (GFM), hace falta sumar `micromark-extension-gfm` aparte — no viene incluido
a propósito, y hoy ninguna guía lo necesita. `AvatarAsesor` (`shared/ui/`) se renombró a
`AvatarPersona` al ganar este tercer consumidor que no es un asesor (la firma de una guía): mismo
componente, mismo criterio de "mover/renombrar recién en el segundo consumidor real" que ya dejó
`docs/ESTADO.md` sobre `LaminaTecnica`.

## 2026-09-11 — Reemplazar la dirección de arte y sus tokens: «Hoja técnica» → «Casa de remate»

**Contexto:** `design/direccion-de-arte-v2.md` existía como borrador separado del archivo canónico
`design/direccion-de-arte.md` (que seguía con la dirección vieja), con su propio encabezado
diciendo "reemplaza por completo" al canónico. Además, el pedido original de esta tarea nombraba
tokens `--control`, `--apagado` y `--hueco` que ese documento ya no tiene: los dos últimos fueron
una primera versión de la tabla de derivados con un error de contraste medible (`#7C90A2` da
3.21:1, `#B5C3CF` da 1.80:1, ninguno cumple 4.5:1 como texto — y `#B5C3CF` pintaba casi invisible el
"NO" de una condición mientras el "SÍ" llevaba badge verde a contraste pleno), y el documento
vigente los reemplaza por `--cota` y `--velo`.
**Decisión:** se promovió `direccion-de-arte-v2.md` a `design/direccion-de-arte.md` (y se borró el
archivo v2) y se aplicaron sus tokens de color, tipografía, radios y sombras a
`design/tokens.css` y `src/app/layout.tsx`. Mapeo de qué reemplaza a cada token retirado:

- `--regla` (separador de contenido) → `--linea` (separador visible: borde de tarjeta, sección) o
  `--linea-2` (separador interno tenue: fila de tabla, fila de `dl`), según el caso.
- `--guia` (retícula dibujada) → sin reemplazo, la retícula se elimina junto con `.guias`.
- `--control` (borde de componente interactivo) **no se eliminó**, a diferencia de `--regla` y
  `--guia`: tiene 9 usos ya en producción (`galeria.tsx` de la ficha, `filtros-catalogo.tsx`,
  `catalogo-vacio.tsx`, `pantalla-confirmacion.tsx` y las tres páginas `not-found.tsx`) fuera de
  `src/secciones/`/`src/features/`, en botones e inputs muy visibles — borrarlo les hubiera quitado
  el borde hasta la próxima migración. Queda como alias transicional, `--control: var(--cota)`, con
  el valor corregido (3.21:1) en vez del viejo `--color-tinta` sólido.
  **Alternativas:** usar los nombres literales `--control`/`--apagado`/`--hueco` del pedido original
  tal cual — descartado porque el documento fuente los declara una versión rota. Eliminar `--control`
  igual que `--regla` y `--guia`, siguiendo el plan aprobado al pie de la letra — descartado al
  descubrir en la implementación que tiene un blast radius mayor y más visible (botones, no
  separadores decorativos) del que se había estimado al planear.
  **Consecuencia:** queda fácil construir componentes nuevos con radios, sombras y chrome oscuro ya
  definidos. Queda pendiente, para una tarea de migración por sección: los ~40 usos de
  `var(--regla)`/`border-(--regla)` en `src/secciones/`, `src/features/`, `src/app/` y
  `src/shared/ui/` (más amplio de lo que parecía al planear — no se limita a secciones/features)
  quedan sin resolver (borde `currentColor` por defecto) hasta que se migren; y los 9 usos de
  `border-(--control)` quedan funcionando vía el alias, pero hay que migrarlos a `--cota` y borrar el
  alias cuando se haga.

## 2026-09-11 — Barrido de tokens retirados fuera de `src/secciones/`: `--regla` no siempre es `--linea`

**Contexto:** al migrar los 5 usos de `var(--regla)` que quedaban fuera de `src/secciones/`, el
pedido daba tres baldes genéricos —borde de tarjeta o separador de sección → `--linea`; separador
interno de fila → `--linea-2`; borde de control interactivo → `--cota`— pero dos de los cinco no
encajaban en ninguno de los tres: los dos `ring-(--regla)` de `shared/ui/avatar-persona.tsx` (imagen
y respaldo de iniciales) son el anillo alrededor de un avatar circular, no un borde de tarjeta ni un
separador.
**Decisión:** `avatar-persona.tsx` pasa a `--velo`, no a `--linea`. `design/direccion-de-arte.md`
nombra ese uso explícito en la fila de `--velo` («borde punteado de lámina vacía, **anillo de
avatar**, píldora de bandera») — no hacía falta inventar un cuarto balde, el documento ya lo había
decidido. Los otros tres call sites sí entraron en el balde previsto: el borde del `<dialog>` de
`pantalla-confirmacion.tsx` (panel de una tarjeta, no un separador) y los dos `border-t` de
`app/guias/[slug]/page.tsx` (antes del botón final) y `app/a/[handle]/page.tsx` (antes del
inventario) —ambos separadores de sección— pasaron a `--linea`. Ninguno cayó en `--linea-2`
(separador interno de fila) ni necesitaba `--cota` (ninguno es un control interactivo).
**Alternativas:** forzar los anillos de avatar a `--linea` por ser el balde "por defecto" del
pedido — descartado: el documento de dirección de arte ya asigna ese uso a un token distinto y
puntual, y seguir el balde genérico habría sido ignorar una decisión de diseño ya tomada, por
conveniencia de categorización.
**Consecuencia:** de los 5 call sites fuera de `secciones/`, 3 fueron a `--linea` y 2 a `--velo`;
ninguno a `--linea-2` ni a `--cota`. `--guia` no tenía ningún uso vivo en `src/` — no hubo nada que
migrar para ese token. `var(--control)` se resolvió aparte, como rename puro a `var(--cota)` en los
9 usos que tenía (dentro y fuera de `secciones/`, sin distinción: no era una decisión de diseño por
sección, era corregir un nombre), y el alias transicional de `design/tokens.css` se borró. Dentro de
`src/secciones/` los ~40 usos de `--regla` siguen sin tocar, sección por sección — mismo criterio de
tres baldes aplica ahí, más `--velo` si aparece otro anillo o borde punteado.

## 2026-09-11 — La barra de venta es un único Client Component, no solo su contador

**Contexto:** el próximo cierre de subasta se lee cacheado por horas (`cacheLife('hours')`, y el
perfil no se puede bajar sin sacar la ruta del prerender). El pedido de la barra de venta decía dos
cosas a la vez: "el servidor manda los cinco próximos y el cliente elige el primero que siga en el
futuro. Si al montar no queda ninguno vigente, la barra no se renderiza" y, por separado, "solo el
contador es Client Component". Tomadas literalmente, son incompatibles: si únicamente el número
ticking es cliente, un componente hijo no puede ocultar a sus hermanos servidos (sede, hora, el
enlace "N lotes cierran hoy") cuando a esos cinco candidatos se les venció el margen de una hora de
caché antes de que el visitante real cargara la página.
**Decisión:** `secciones/global/barra-venta.tsx` es un único `'use client'` que recibe los cinco
candidatos (`finSubastaUtc`/`ubicacion`/`fechaSubasta`) y el conteo de "cierran hoy" ya resuelto por
el servidor. Arranca en `null` — nada visible, ni siquiera un "Calculando…" — y un `useEffect` con
`setInterval` decide cada segundo, vía `seleccionarCierreVigente` (`shared/fecha.ts`, testeada por
separado), cuál mostrar; si ninguno sigue en el futuro, se queda en `null` y la barra entera
desaparece. "Solo el contador es cliente" se interpretó como "la única pieza que necesita el reloj
del visitante es esta, y por eso es la única marcada `'use client'`" — no como "el resto del bloque
tiene que venir servido y el número solo se inserta al lado".
**Alternativas:** dividir en un Server Component que sirve sede/hora/enlace con el candidato
`[0]` (asumiendo que la consulta ya filtró "futuro" al momento de generarse) y un Client Component
chico solo para el número — descartado porque no puede cumplir "si al montar no queda ninguno
vigente, la barra no se renderiza": para cuando el visitante carga una página con hasta una hora de
antigüedad de caché, el candidato `[0]` puede haber cerrado ya, y un hijo cliente no puede esconder
marcado que ya generó y sirvió su padre servidor.
**Consecuencia:** sin JS (o antes de hidratar), la barra nunca aparece — es una pérdida aceptada
porque es contenido efímero (un cierre de subasta) que de cualquier forma no tendría sentido indexar
con una antigüedad de hasta una hora. El conteo de "cierran hoy" y el límite de "hoy" en
`America/La_Paz` sí viajan ya resueltos desde el servidor (`finDeHoyEnLaPaz`, offset UTC−4 fijo): el
cliente nunca vuelve a calcular una zona horaria, solo compara timestamps ya resueltos.

## 2026-09-11 — El botón de contacto de la cabecera no toca `features/contacto/`, y usa `rutaOrigen: 'cabecera'`

**Contexto:** la cabecera es chrome global — vive en `layout.tsx`, se renderiza en cada ruta, y este
sitio no tiene `proxy.ts` que le exponga la ruta actual del lado del servidor. `.claude/rules/acciones.md`
prohíbe que el cliente elija `rutaOrigen`: "lo pone el servidor". Además, la tarea prohibía tocar
home/catálogo/ficha más allá de insertar la barra de venta, y esas tres páginas comparten
`features/contacto/componentes/boton-contactar.tsx`.
**Decisión:** el botón de la cabecera reusa `BotonContactar` tal cual, con
`solicitarAsesor.bind(null, { fuente: 'boton_general', rutaOrigen: 'cabecera' })` compuesto en
`layout.tsx` — mismo patrón que ya usa `app/page.tsx`. `'boton_general'` ya es el valor para botones
sin contexto de página específico (lo reusa también `CatalogoVacio` en `/a/[handle]` cuando no hay
asesores). El punto que late no se agregó dentro de `BotonContactar`: se superpone desde
`cabecera.tsx`, envolviendo `{botonContacto}` en un contenedor `relative` con un `<span>` absoluto —
cero cambios en `features/contacto/`.
**Alternativas:** exponer la ruta actual vía un Client Component con `usePathname()` que arme el
contexto y lo mande al invocar la acción — descartado porque el cliente terminaría decidiendo
`rutaOrigen`, justo lo que la regla prohíbe (aunque el dato en sí no sea sensible, la regla no hace
esa excepción). Agregar un prop `conPunto` a `BotonContactar` para que dibuje su propio punto —
descartado porque hubiera exigido tocar un componente compartido por cuatro páginas para un detalle
visual que solo pide la cabecera.
**Consecuencia:** la analítica de la cabecera queda agrupada bajo un solo `rutaOrigen` fijo
("cabecera"), no por página — es correcto porque la cabecera es la misma en todas, pero significa
que no se puede saber desde qué ruta exacta se abrió el botón del chrome, solo que salió del chrome.

## 2026-09-11 — El enlace "N lotes cierran hoy" va a `/vehiculos` sin ordenar por cierre

**Contexto:** la dirección de arte nueva describe una columna "Cierra" ordenable en la tabla del
catálogo — pero esa tabla es parte del catálogo nuevo (`/vehiculos` con vista tabla/rejilla/lista),
que todavía no está construido. El catálogo de hoy sigue en la dirección "Hoja técnica" y no tiene
ningún mecanismo de orden.
**Decisión:** el enlace de la barra de venta apunta a `/vehiculos` sin ningún query param de orden.
**Alternativas:** inventar un query param (`?orden=cierre`) que el catálogo actual ignoraría en
silencio — descartado por ser un enlace que promete un comportamiento que el destino no cumple.
**Consecuencia:** cuando se construya el catálogo nuevo con su columna "Cierra" ordenable, hay que
volver a este enlace y sumarle el parámetro correspondiente — queda anotado acá para que esa tarea
no lo pase por alto.

## 2026-09-11 — Home «Casa de remate»: qué necesita `connection()` y qué no

**Contexto:** al reconstruir la home con la dirección «Casa de remate», dos bloques nuevos («Cierran
hoy» y «Lotes destacados») muestran un badge de tiempo restante («9h 12m») que depende de "ahora", lo
mismo que ya resuelve `barra-venta.tsx` con `await connection()`. El hero también muestra un dato de
cierre («cierre en rojo» sobre la tarjeta flotante), y hacía falta decidir si también necesitaba ese
mismo mecanismo.
**Decisión:** el hero usa `vehiculo.fechaSubasta` tal cual —un string ya formateado que trae la fila
de la base, igual que ya hace `BarraVenta` con `cierre.fechaSubasta`—, así que no calcula tiempo
restante y no necesita `connection()`: se resuelve junto con el resto del hero, directo en
`page.tsx`. «Cierran hoy» y «Lotes destacados» sí lo necesitan, porque su badge es un cálculo de
diferencia contra "ahora" (`calcularBadgeCierre`, nueva función pura en `shared/fecha.ts`) — cada uno
tiene su propia composición en `app/_composicion/` (`cierran-hoy.tsx`, `lotes-destacados.tsx`), cada
una con su propio `await connection()`, en vez de una sola composición combinada.
**Alternativas:** una única composición conectada que resolviera los tres bloques (hero incluido) de
una vez — descartada porque hubiera sacado el hero del prerender estático sin necesidad, siendo que
el elemento LCP de la página vive justo ahí. Combinar «Cierran hoy» y «Lotes destacados» en una sola
composición — descartada porque cada uno ya tiene su propio `<Suspense>` en `page.tsx`, mismo patrón
que `BarraVentaConectada`, y así uno puede streamear sin esperar al otro.
**Consecuencia:** `calcularBadgeCierre` devuelve `null` cuando el cierre ya pasó (nunca un contador
en cero) y un texto fijo («Sin fecha»/«Stock», sin badge rojo) cuando no hay `finSubastaUtc` — el
token `--apagado` que nombraba el documento de diseño para ese caso ya no existe, se usa `--tenue`.

## 2026-09-11 — Home: «Equipo» enlaza a `/asesores`, no a `/a/<handle>`; R&A uniforme en los tres orígenes; «Tres orígenes» siempre muestra las tres tarjetas

**Contexto:** tres detalles del bloque de home que el documento de diseño no fija con precisión de
pixel y que hacía falta decidir para construir.
**Decisión:** (1) las cuatro tarjetas de `Equipo` son un teaser hacia el listado completo — cada una
enlaza a `/asesores`, no al perfil individual (`/a/<handle>` que ya usa `BandaAsesor` en esa misma
página). (2) `BadgeCondicion` (nuevo, `shared/ui/`) se aplica igual sin mirar el origen del vehículo:
`enciendeYAnda`/`tieneLlave` en `null` da `—` tanto si es "no se sabe" (subasta) como si "no aplica"
(China/oficina, donde el campo ni existe) — el mismo rótulo cubre honestamente los dos casos, sin
inventar un cuarto estado. (3) las tres tarjetas de `TresOrigenes` se muestran siempre, incluida una
con conteo 0: son una terna fija, no una lista de datos variable, así que "lista vacía → no se
renderiza" no aplica tarjeta por tarjeta — solo al bloque entero, si los tres orígenes dan 0.
**Alternativas:** enlazar cada tarjeta de equipo a su propio `/a/<handle>` — descartado porque el
prompt de la tarea pidió explícitamente `/asesores` para este bloque. Ocultar la tarjeta de un origen
en 0 — descartado porque deja un grid de dos o una tarjeta suelta sin ninguna razón visual.
**Consecuencia:** ninguna de las tres es reversible sin tocar código — si se prefiere otro criterio
(perfiles individuales en Equipo, u ocultar un origen en 0), es un cambio de una línea en cada
componente (`secciones/home/equipo.tsx`, `secciones/home/tres-origenes.tsx`), no una reescritura.

## 2026-09-11 — Paneles pegajosos a `top: 24px`, no 72px

**Contexto:** `design/direccion-de-arte.md` describía el panel de filtros del catálogo, el panel de
la ficha y los TOC de `/preguntas` y `/legales` como pegajosos a `top: 72px`. Ese número salió de una
maqueta que tenía su propia barra fija arriba; este sitio no tiene ninguna — la cabecera dejó de ser
`sticky` (ver la entrada del 2026-09-10/11 sobre el chrome global).
**Decisión:** los cuatro paneles quedan pegajosos a `top: 24px`, el margen de página
(`--spacing-margen` en su valor mínimo), no a 72px.
**Alternativas:** dejar 72px y aceptar el hueco vacío arriba de cada panel — descartado, es un
defecto visual sin ninguna razón funcional detrás una vez que la cabecera no reserva esa altura.
**Consecuencia:** si el chrome global vuelve a tener una barra fija algún día, hay que revisar estas
cuatro menciones otra vez — no se corrigen solas.

## 2026-09-11 — Catálogo nuevo: `anio`, `combustible` y `transmision` salen del panel pero no del código

**Contexto:** el documento de diseño («Casa de remate») lista exactamente seis facetas para el panel
de `/vehiculos` — Origen, Marca, Daño principal, Código de título, Condición, Carrocería — y no
incluye `anio`, que sí tenía control en el panel viejo («Hoja técnica»), ni `combustible`/
`transmision`, que tampoco lo tuvieron nunca en el documento nuevo.
**Decisión:** los tres pierden su control visible en `<FiltrosCatalogo>`, pero el parser en
`parsersFiltrosCatalogo` y el filtrado en `construirConsulta` (`infra/repositorios/vehiculos.ts`)
siguen intactos — una URL vieja o marketing con `?anio=2020`, `?combustible=...` o
`?transmision=...` sigue filtrando igual, solo que ya no hay forma de originarla desde el panel.
**Alternativas:** mantener `anio` en el panel por ser un dato que sí importa a un comprador —
descartado tras confirmar con el usuario que la lectura más fiel al documento es sacarlo, igual que
combustible/transmisión.
**Consecuencia:** deuda visible, no un olvido. Si el documento de diseño vuelve a sumar estas tres
facetas al panel, es agregar de nuevo el control en `filtros-catalogo.tsx`, no reconstruir el parser
ni el filtrado.

## 2026-09-11 — Catálogo nuevo: `origen` pasa a selección múltiple

**Contexto:** el documento de diseño agrupa las seis facetas del panel bajo «con casilla y contador
por opción», incluyendo Origen junto a Marca/Daño/Código de título/Condición/Carrocería — todas
tratadas igual, ninguna como excluyente.
**Decisión:** `FiltrosVehiculo.origen` pasa de `OrigenVehiculo | null` a `OrigenVehiculo[] | null`,
con checkbox + contador como las demás facetas, en vez del `<select>` de valor único que tenía antes.
**Alternativas:** dejarlo excluyente (un único origen a la vez) — es la lectura literal de "no
excluyente vs. excluyente" que dejaba abierta la tarea; se descartó porque el documento no distingue
a Origen del resto de las seis facetas con casilla.
**Consecuencia:** `?origen=usa` suelto sigue funcionando (mismo mecanismo de compatibilidad de
`parseAsArrayOf` que `marca`/`carroceria`), pero ahora también es válido `?origen=usa,china` para ver
dos orígenes a la vez — antes era imposible.

## 2026-09-11 — Catálogo nuevo: orden, paginación y chips son enlaces server-rendered, no un `<select>` cliente

**Contexto:** el documento de diseño describe un `<select>` de seis criterios de orden y paginación
numérica, pero también dice explícitamente que «la bandeja de comparación y el selector de vista son
los únicos componentes cliente nuevos» del catálogo completo (5a+5b combinados).
**Decisión:** `SelectorOrden`, `PaginacionCatalogo` y `ChipsFiltroActivo` son Server Components que
arman sus hrefs con `createSerializer(parsersFiltrosCatalogo)` de `nuqs/server` — enlaces `<a>`, cero
JavaScript nuevo. Confirmado con el usuario antes de construir.
**Alternativas:** un `<select onChange>` real, más fiel al texto literal del documento — descartado
por sumar un Client Component fuera de los dos que el documento reserva explícitamente, y porque el
patrón de enlaces ya lo usaban los chips de filtro activo de cualquier forma.
**Consecuencia:** `/vehiculos` se queda en 67 KB de JS (medido con `pnpm presupuesto`), muy por debajo
del techo de 180 KB, sin sumar nada al único Client Component que ya existía (`FiltrosCatalogo`). Si
alguna vez se prefiere un `<select>` real, es un componente nuevo, no un cambio de los tres actuales.

## 2026-09-11 — Catálogo nuevo: `opcionesDisponibles()` y `contadoresFaceta()` comparten una sola proyección cacheada

**Contexto:** el panel nuevo necesita, además de la lista de valores por faceta (para no esconder
opciones en contador 0), el conteo por opción con los demás filtros aplicados — dos lecturas
distintas de las mismas columnas mínimas del inventario.
**Decisión:** una función privada `proyeccionFaceta()` en `infra/repositorios/vehiculos.ts`
(`'use cache'`, `cacheTag('catalogo')`, `cacheLife('hours')`) trae una sola vez las columnas de
faceta de todo el inventario visible (26 filas en el seed local); `opcionesDisponibles()` y el nuevo
`contadoresFaceta(filtros)` derivan sus resultados de esa misma proyección en memoria, sin repetir la
consulta. El conteo en sí (`calcularContadoresFaceta`, `entities/vehiculo/facetas.ts`) es una función
pura y testeada: cuenta cada faceta con los demás filtros aplicados y sin el de la propia faceta.
**Alternativas:** una consulta por opción de faceta — descartada explícitamente por la tarea (N+1
sobre un inventario de ~150 filas). Fusionar `opcionesDisponibles()` y `contadoresFaceta()` en un
solo método con forma de retorno doble — descartada porque son dos preguntas distintas (qué opciones
existen vs. cuántas hay ahora) con ciclos de vida de caché distintos (`contadoresFaceta` varía por
`filtros`, `opcionesDisponibles` no).
**Consecuencia:** quedan dos métodos en la interfaz de `VehiculoRepositorio`, cada uno con su propia
forma, en vez de uno que devuelva ambas cosas — más fácil de cachear y de testear por separado.

## 2026-09-11 — `vehiculoRepositorio.listar()` pagina solo cuando se le pide

**Contexto:** `listar()` cambia de firma (`FiltrosVehiculo[]` multi-valor, `{ datos, total }`,
`opciones.pagina`/`opciones.orden`) para el catálogo nuevo, pero `sitemap.ts` y
`lotes-destacados.tsx` (home) siguen necesitando "traer todo" — el primero para generar todas las
URLs del catálogo, el segundo para poder excluir el vehículo del hero antes de recortar a 6.
**Decisión:** sin `opciones.pagina`, `listar()` no aplica `.range()` y devuelve todas las filas que
matchean los filtros (con `total` igual a la cantidad devuelta) — el mismo comportamiento de siempre,
solo expuesto bajo la forma nueva `{ datos, total }`. Sin `opciones.orden`, ordena igual que siempre
(`destacado` desc, `publicado_en` desc): el default de "cierre más próximo" es una decisión del
catálogo (vive en el parser `orden.withDefault('cierre')`), no del repositorio.
**Alternativas:** forzar paginación siempre, con la home y el sitemap pidiendo página tras página
hasta agotar el catálogo — descartado, es más código y más consultas para un catálogo de ~150 filas
que hoy cabe entero en una sola lectura.
**Consecuencia:** la deuda de "`listar()` sin límite" que registraba `docs/ESTADO.md` (Deuda
aceptada) queda resuelta con la firma nueva, sin que la home ni el sitemap tuvieran que cambiar de
comportamiento — solo de forma de retorno (`{ datos: [...] }` en vez de `[...]`).

## 2026-09-11 — Catálogo nuevo: la columna «Lote» de la tabla ordena por `recientes`

**Contexto:** el documento de diseño pide cinco columnas ordenables en la tabla —Lote, Año, Km,
Cierra, Precio— pero también fija el orden en exactamente seis criterios
(`entities/vehiculo/orden.ts`, ya construido en la sesión anterior): `cierre`, `precio_asc`,
`precio_desc`, `anio`, `km`, `recientes`. No hay un criterio de orden llamado ni parecido a "lote".
**Decisión:** Año↔`anio`, Km↔`km`, Cierra↔`cierre`, Precio↔`precio_asc`/`precio_desc` (alternando en
el mismo enlace) agotan cinco de los seis criterios sin ambigüedad; a «Lote» le queda el único que
sobra, `recientes` («Recién publicados»). No se tocó `entities/vehiculo/orden.ts` ni se agregó un
séptimo criterio.
**Alternativas:** agregar `orden: 'lote'` que ordene por la columna `lote` de la vista — descartado
sin consultarlo porque tocaba la capa de datos de la sesión anterior (fuera del alcance explícito de
esta tarea) para un criterio que además no aplica a `china`/`oficina` (`lote` es `null` ahí), y
porque el documento fija "seis criterios" para el `<select>` de orden: un séptimo lo contradice.
**Consecuencia:** clickear el encabezado «Lote» deja la URL en `?orden=recientes`, igual que elegir
«Recién publicados» en el selector de orden — es el mismo criterio con dos entradas, no dos cosas
distintas. Si el negocio pide más adelante ordenar la tabla realmente por número de lote, es sumar
un criterio nuevo a `orden.ts` (aditivo), no cambiar esta decisión.

## 2026-09-11 — Catálogo nuevo: el id de un lote para comparar es `origen:slug`, no el UUID

**Contexto:** la bandeja de comparación necesita mostrar una etiqueta legible por lote — y no solo
para los lotes de la página actual: `?comparar=` puede acumular selecciones de varias páginas del
catálogo, y la bandeja no tiene forma de re-consultar el repositorio salvo que se le agregue un
método nuevo (`porIds`/`porLotes`), algo que la tarea pide evitar salvo necesidad real.
**Decisión:** el id que viaja en `?comparar=` es `` `${origen}:${slug}` `` — autodescriptivo, ya
sigue el formato de ejemplo que traía `comparacion.test.ts` de la sesión anterior (`'usa:a'`). Dos
funciones puras nuevas en `entities/vehiculo/comparacion.ts` (`construirIdComparacion`,
`formatearIdComparacion`) lo arman y le dan una etiqueta de respaldo. La bandeja intenta primero el
título real (si el vehículo está en la página que se está mostrando) y solo cae al slug legible para
ids de otra página.
**Alternativas:** el UUID solo (`vehiculo.id`) — descartado porque una bandeja que solo puede
mostrar "sin nombre" para cualquier lote fuera de la página actual es peor UX sin ahorrar nada; un
método nuevo de repositorio (`porIds`) que resuelva todos los ids reales — descartado para esta
tarea porque `/comparar` (fase 7) puede resolver cada id con el `porSlug(origen, slug)` que **ya
existe**, en paralelo, sin necesitar ese método nuevo tampoco.
**Consecuencia:** cero cambios a `entities/vehiculo/repositorio.ts` ni a `infra/repositorios/
vehiculos.ts` en esta tarea. `/comparar` puede construirse con lo que ya existe.

## 2026-09-11 — Catálogo nuevo: la tarjeta de Rejilla se extrae a `shared/ui/`, no se duplica

**Contexto:** el documento pide que la vista Rejilla de `/vehiculos` reuse "la tarjeta de la home"
tal cual. La tarjeta vivía inline dentro de `secciones/home/lotes-destacados.tsx`, y el lint de
capas (`boundaries/dependencies`, `eslint.config.mjs`) solo deja que `secciones` importe
`entities`/`shared` — nunca a otro `secciones/*`, ni siquiera a una carpeta hermana como
`secciones/home`.
**Decisión:** la tarjeta (y `BadgeCierre`, su única dependencia no trivial) se mudan a
`shared/ui/tarjeta-vehiculo.tsx` y `shared/ui/badge-cierre.tsx`. `secciones/home/lotes-destacados.tsx`
y la nueva `secciones/catalogo/rejilla-vehiculos.tsx` importan la misma implementación.
`ETIQUETAS_ORIGEN` se queda duplicado localmente en cada archivo que lo necesita (patrón ya
establecido en este repositorio: es copy de sección, no contrato de dominio).
**Alternativas:** duplicar el JSX de la tarjeta en `secciones/catalogo/` (lo que ya existía,
`tarjeta-vehiculo.tsx` con `border-(--regla)`, un token muerto) — es exactamente lo que la tarea pide
evitar ("no lo dupliques"), y hereda deuda visual de la dirección de arte anterior.
**Consecuencia:** un solo lugar define cómo se ve una tarjeta de lote en todo el sitio.
`secciones/catalogo/tarjeta-vehiculo.tsx` (la vieja) se borró.

## 2026-09-11 — Ficha de vehículo: «Daño y condición» queda con 5 celdas, sin airbags

**Contexto:** `design/direccion-de-arte.md` pide seis celdas en la rejilla de "Daño y condición",
la sexta siendo "airbags". El dato no existe en ningún lado de la capa de datos: no está en
`web.vehiculos` (ni en `_usa`/`_china`/`_oficina`), no está en `entities/vehiculo/mapper.ts`, y
`docs/SUPERFICIE-PUBLICA.md` no lo documenta. Agregarlo exige primero confirmar que la columna
existe en `public.vehicles` del CRM (otro repositorio, otro equipo) y, si existe, una migración en
`supabase/migrations/publico/` que agregue la columna a las tres vistas base y se aplique contra
producción desde el repo del CRM (`.claude/rules/migraciones.md`).
**Decisión:** la rejilla se construye con las cinco celdas que sí tienen dato real (daño principal,
daño secundario, código de título, enciende y anda, tiene llave). No se escribió ninguna migración.
**Alternativas:** escribir la migración igual, asumiendo que el CRM tiene el dato — descartado por
el usuario: excede el alcance de la tarea (que no mencionaba tocar migraciones) y arriesga aplicar
contra producción un cambio cuyo dato de origen nadie confirmó que existiera.
**Consecuencia:** si el negocio confirma más adelante que el CRM sí tiene el dato de airbags, sumar
la sexta celda es aditivo: una migración, `pnpm gen:types`, un campo nuevo en `VehiculoUsa`, una
fila más en `dano-condicion.tsx`. No hace falta deshacer nada de esta decisión.

## 2026-09-11 — Ficha de vehículo: sin tarjeta de asesor asignado

**Contexto:** `design/direccion-de-arte.md` pide una tarjeta del "asesor asignado" debajo del panel
de acción, con enlace a su perfil. `web.vehiculos` no tiene columna de asesor a propósito — la
decisión de 2026-09-10 sobre `/a/[handle]` ya lo documenta como "garantía del producto". El reparto
real es `web.solicitar_asesor`, un RPC transaccional que consume cupo de verdad y queda pegado al
`visitor_token` (cookie), no al vehículo ni a la ruta; no existe ningún método de solo lectura para
"espiar" a quién le toca el turno sin gastarlo. La ficha es un Server Component con
`cacheLife('hours')`, servido igual a todos los visitantes — no puede saber, al momento de
generarse, quién la va a abrir.
**Decisión:** la ficha no muestra ninguna tarjeta de asesor. El único camino a un asesor sigue
siendo `BotonContactar`, sin tocar.
**Alternativas:** mostrar un asesor cualquiera del roster como "cara visible" — descartado por el
usuario porque corre el riesgo real de mostrar una persona y asignar otra al contactar, exactamente
lo que la decisión de 2026-09-10 ya rechazó para `/a/[handle]` ("promete a esa persona y entrega a
otra"). Una tarjeta con copy genérico sin nombre ni foto — descartada porque no cumple "con enlace
al perfil" que pide la tarea, y no aporta nada que `BotonContactar` no diga ya.
**Consecuencia:** vincular un vehículo a un asesor fijo seguiría siendo la única forma legítima de
construir este bloque, y esa vinculación está descartada por diseño en `web.vehiculos`. Si el
negocio decide que sí quiere un asesor fijo por vehículo, es una decisión de producto previa a
cualquier cambio de UI acá.

## 2026-09-11 — Panel de acción: sin línea de "qué pasa si no se gana la subasta"

**Contexto:** la especificación de la ficha pedía, al final del panel de acción, "la línea de qué
pasa si no se gana la subasta". La escribí primero como «Si el lote no se remata a tu favor, no
pagás nada» — y al actualizar este mismo archivo encontré la decisión de 2026-09-10 (más arriba,
«Se corrigieron las tres afirmaciones de "Cómo funciona"…»): esa frase, calcada, ya se retiró de la
home por ser **falsa** — el anticipo depende del vehículo (`docs/LEGALES-BRIEF.md` P-03) — y
`docs/LEGALES-BRIEF.md` P-04 (bloqueante: "si no se gana la subasta, ¿se devuelve el 100 % de lo
entregado?") sigue sin respuesta, con la instrucción explícita de "mientras siga abierta: no se
escribe ninguna política de devolución".
**Decisión:** el panel de acción no lleva esa línea. Nada la reemplaza: no hay una versión
"suavizada" de la misma promesa que no requiera resolver P-04 primero.
**Alternativas:** una frase más genérica tipo "las condiciones se acuerdan por escrito antes de
ofertar" — descartada porque no responde lo que P-04 pregunta (qué pasa si no ganás), y agregarla
igual sería sugerir que el tema está resuelto cuando la pregunta bloqueante sigue abierta.
**Consecuencia:** cuando P-04 tenga respuesta, sumar esta línea a `panel-accion.tsx` es un cambio de
una sola oración, sin tocar estructura. Hasta entonces, el panel de acción termina en el control de
comparador.

## 2026-09-11 — `design/marca.md`: reemplazar el ejemplo de voz retirado, no escribir uno nuevo de cero

**Contexto:** `design/marca.md:54` seguía listando «Si no se gana la subasta, no pagás nada» como
ejemplo de voz correcta, en la columna de «así sí» frente a los antipatrones — aunque la misma frase
ya se había retirado de la home el 2026-09-10 por falsa (ver la decisión de esa fecha, más arriba).
El manual de marca no se actualizó en ese momento, así que quedó como la única fuente que seguía
recomendando la frase, y de ahí volvió a aparecer al menos tres veces en distintas sesiones — el
mismo patrón que `picsum.photos` reapareciendo en `next.config.ts` después de revertirse a mano.
**Decisión:** el ejemplo se reemplaza por «El plazo y las condiciones de pago se acuerdan por
escrito antes de ofertar», el texto exacto ya validado en `shared/etapas-proceso.ts` (etapa 03) el
2026-09-10. Se deja una línea corta en `marca.md`, justo debajo de la tabla, explicando por qué se
retiró el ejemplo anterior y qué pregunta (P-04) lo bloquea, para que quien busque un ejemplo de voz
no lo reescriba "porque suena bien". Se agrega `src/shared/copy-retirado.test.ts`, que falla
`pnpm test` si la frase o sus variantes (`sin riesgo`, `100 % seguro`, `gratis si no se gana`)
reaparecen en `src/` — el mismo candado que ya existe para `picsum.photos`.
**Alternativas:** escribir un ejemplo de voz nuevo sin reusar texto existente — descartada porque
introduce una segunda frase sin el mismo nivel de revisión que ya tuvo la de `etapas-proceso.ts`, y
el objetivo es tener un solo texto validado que se cita en dos lugares, no dos textos parecidos que
puedan divergir. Usar la mención al contrato escrito de importación (P-06, contestada) en vez del
texto sobre plazo y pago — descartada porque el texto de `etapas-proceso.ts` ya combina las dos
ideas (plazo y pago se acuerdan por escrito) en una sola oración que cabe mejor en la columna de la
tabla.
**Consecuencia:** el ejemplo de voz y el copy real de la home citan ahora el mismo texto fuente
(`shared/etapas-proceso.ts`), así que no pueden divergir. Ninguna de las dos preguntas que bloqueaban
la frase original (P-03, P-04) se contestó como parte de este cambio, y no se escribió ninguna
política de devolución sustituta.

## 2026-09-11 — `/comparar`: reusar `calcularBadgeCierre` para "Cierre del lote", sin cuenta regresiva en vivo

**Contexto:** el comparador necesita una de las doce filas de campo para el cierre del lote, y el
catálogo ya resuelve ese mismo dato con `calcularBadgeCierre` (`shared/fecha.ts`), que para `usa`
con `finSubastaUtc` futuro da el tiempo restante y para el resto de los casos (China, Oficina, o una
subasta ya vencida) da un texto fijo o `null`.
**Decisión:** `/comparar` reusa `calcularBadgeCierre` tal cual, con `ahoraMs` calculado una sola vez
en `page.tsx` (`await connection()` antes de `new Date()` — ver «Descubierto sobre la marcha» en
`docs/ESTADO.md`) y pasado a la tabla. Cuando el badge es `null` (auction ya cerrada) la celda muestra
`—`, igual que cualquier otro campo sin dato. No se agrega el punto rojo que late ni ninguna otra
señal de urgencia en esta pantalla.
**Alternativas:** una cuenta regresiva en vivo (cliente) por columna — descartada porque
`design/direccion-de-arte.md` describe el sistema de cuenta regresiva en cuatro escalas fijas (barra
de venta, badge de tarjeta, columna del catálogo, arco de la ficha) y no incluye `/comparar` como
una quinta; agregarla convierte una pantalla de solo servidor en una con JS nuevo sin que el
documento de diseño lo pida. Un texto propio de esta pantalla en vez de `calcularBadgeCierre` —
descartada porque duplicaría la lógica de "Stock" vs. tiempo restante que ya vive en `shared/fecha.ts`
y podría divergir del texto que se ve en la tabla del catálogo para el mismo lote.
**Consecuencia:** China y Oficina muestran «Stock» en la fila de cierre en vez de `—`, que es
correcto (no es que falte el dato, es que no hay remate) y coincide con lo que ya se ve en la columna
«Cierra» del catálogo para esos mismos orígenes.

## 2026-09-11 — `/preguntas`: `categoria` entra al dominio para el TOC, revierte la nota anterior

**Contexto:** `design/direccion-de-arte.md` pide para `/preguntas` un «TOC pegajoso de categorías a
la izquierda». `entities/pregunta/mapper.ts` descartaba `categoria` a propósito, con un comentario
explícito: «organiza la carga en el CRM y no es dato para mostrar» (repetido en
`docs/SUPERFICIE-PUBLICA.md`). Esa nota era cierta mientras `/preguntas` era una lista plana sin
agrupar; deja de serlo con el TOC. `web.faqs.categoria` tiene un enum real y acotado (`general · usa
· china · oficina · pagos · legal`), no texto libre de carga, así que mostrarlo no arriesga publicar
algo que el CRM escribió para uso interno.
**Decisión:** `categoria` entra a `Pregunta` (`entities/pregunta/tipos.ts`), ya traducida a etiqueta
legible por `etiquetaCategoriaPregunta()` (nuevo `entities/pregunta/categoria.ts`, mismo patrón que
`entities/guia/categoria.ts`). El comentario de `mapper.ts` y la fila de `docs/SUPERFICIE-PUBLICA.md`
se corrigen para dejar de decir que no se muestra.
**Alternativas:** agrupar el TOC por algo calculado en el cliente (primera palabra de la pregunta,
longitud, etc.) — descartada: inventa una taxonomía que no es la que cargó el CRM y puede no
coincidir con cómo el negocio piensa sus propias preguntas. Dejar `/preguntas` sin TOC, solo lista
plana — descartada porque contradice explícitamente el documento de diseño para esta ruta.
**Consecuencia:** si el CRM agrega una séptima categoría, `etiquetaCategoriaPregunta()` la capitaliza
en vez de romper la página (mismo comportamiento que su par de guías); el TOC la muestra sin tocar
código.

## 2026-09-11 — `/guias`: sin tarjeta destacada en el listado, no hay dato que la dispare

**Contexto:** `design/direccion-de-arte.md` describe, para el listado de `/guias`, «una guía
destacada como tarjeta partida... badge rojo DESTACADA · CATEGORÍA, y el resto como filas». El
propio prompt que pidió esta migración ya prevé el caso: «si no hay guía marcada como destacada, no
inventes una: van todas como filas». `web.guias` no tiene ninguna columna de curaduría editorial
—a diferencia de `web.vehiculos.destacado` (`public_highlight`)—, confirmado contra
`docs/SUPERFICIE-PUBLICA.md`: ni `orden` ni ninguna otra columna distinguen «esta guía es la
destacada» de «esta guía va primera».
**Decisión:** el listado de `/guias` renderiza siempre todas las guías como fila (`BandaGuia`
restyleada: categoría en píldora, título y resumen, minutos a la derecha), sin construir la tarjeta
partida. No se escribió ninguna migración para agregar la columna.
**Alternativas:** tratar la primera guía por `orden` como si fuera la destacada — descartada porque
`orden` ya controla el orden de aparición normal; tratarlo también como bandera de curaduría le da un
significado doble a una sola columna, y cualquier reordenamiento futuro correría el riesgo de
"destacar" una guía sin que nadie lo haya decidido así. No escribir nada y dejar la sección a medio
construir — descartada, el criterio del propio repositorio (ver la decisión de «Daño y condición»
sin airbags, 2026-09-11) es construir con el dato real que existe, documentar el hueco, y no bloquear
la tarea por un dato que otro repositorio tendría que agregar.
**Consecuencia:** si el negocio confirma más adelante que quiere curar manualmente una guía
destacada, sumar la columna (`public_highlight` o similar) y la tarjeta partida es aditivo: una
migración, `pnpm gen:types`, un campo en `Guia`, una rama condicional en `ListaGuias`. No hace falta
deshacer nada de esta decisión.

## 2026-09-12 — Los route handlers del portal viven bajo `/mi-vehiculo`, no bajo `/api`

**Contexto:** `.claude/rules/acciones.md` ubica los route handlers en `src/app/api/**`, y así está
`/api/revalidar`. Pero `.claude/rules/portal.md` fija la cookie de sesión con `Path=/mi-vehiculo`, y
un navegador no manda una cookie a una ruta fuera de su `Path`: el handler de cambio de clave, que
necesita leerla para saber de qué lead es la sesión, nunca la vería.
**Decisión:** los tres handlers del portal son `/mi-vehiculo/acceso`, `/mi-vehiculo/nueva-clave` y
`/mi-vehiculo/salida`. El `Path` de la cookie queda intacto.
**Alternativas:** poner `Path=/` — descartado, es uno de los cinco flags que la regla fija y
ampliarlo haría que la cookie de sesión viajara en las doce rutas públicas del sitio, incluidas las
que sirven imágenes. Dejar solo el login en `/api` (no necesita leer la cookie, solo escribirla) y el
cambio de clave bajo `/mi-vehiculo` — descartado: dos handlers del mismo flujo en dos lugares
distintos, por una razón que no se ve leyendo ninguno de los dos.
**Consecuencia:** `acciones.md` gana una excepción escrita. Cualquier handler futuro del portal
—descargar un documento con `createSignedUrl()`, por ejemplo— tiene que nacer del mismo lado.

## 2026-09-12 — Piso de tiempo constante en el ingreso, 700 ms

**Contexto:** `.claude/rules/portal.md` exige que código inexistente, acceso revocado y clave
incorrecta tarden **lo mismo**. La base sola no alcanza: los cuatro caminos de fallo tardan distinto
por naturaleza. Un código mal formado lo rechaza Zod y ni siquiera sale a la red; una clave
incorrecta paga el bcrypt de `crypt()` (coste 6, ~6 ms medidos en la base local); un acceso bloqueado
corta _antes_ de comparar la clave. Sin corregirlo, el reloj dice lo que el mensaje calla.
**Decisión:** todo intento de ingreso pasa por `shared/piso-de-tiempo.ts`, que mide y espera la
diferencia hasta 700 ms. El piso va en un `finally`, así que una excepción también tarda lo mismo.
**Alternativas:** igualar los caminos a mano (hacer un bcrypt falso cuando el código no existe) —
descartado: hay que acordarse de cada rama nueva, y la que falta es justamente la que filtra. Un
piso más chico, de 150 ms — descartado: deja poco margen sobre la variación real de la red, y 700 ms
además vuelve inviable sondear un espacio de códigos de 32⁵ en línea.
**Consecuencia:** entrar al portal tarda siempre 0,7 s, también cuando la clave es correcta. Medido
contra la base local, los cinco caminos —inexistente, mal formado, clave incorrecta, revocado y
bloqueado— quedan entre 0,702 s y 0,705 s.

## 2026-09-12 — `src/proxy.ts` existe, acotado a `/mi-vehiculo`

**Contexto:** `CLAUDE.md` decía «no hay `proxy.ts`», y era cierto mientras el sitio fuera solo
vitrina. La primera parte del acceso de cliente pide dos cosas que un Server Component no puede hacer
en este stack: renovar la cookie mientras haya actividad (en Next 16 una cookie solo se escribe desde
un route handler, una Server Action o el proxy) y redirigir con un 3xx de verdad (con
`cacheComponents`, el shell se compromete antes de que corra el componente, así que un `redirect()`
sale como 200 con la navegación dentro de la carga RSC — comprobado: `/comparar` ya se comportaba
así). El portal está hecho sin una línea de JavaScript propio, y una redirección que necesita el
router del cliente para ocurrir no sirve.
**Decisión:** un `src/proxy.ts` con `matcher: ['/mi-vehiculo', '/mi-vehiculo/:path*']`, que renueva
la cookie y manda el 307. Solo en `GET`: los tres handlers son `POST` y manejan la cookie ellos
mismos, y renovar ahí emitiría dos `Set-Cookie` en la misma respuesta —el cierre de sesión
dependería de cuál gane—. **Las páginas conservan igual su propio `redirect()`**: el proxy hace que
la redirección funcione, no es quien autoriza.
**Alternativas:** renovar solo en los POST y no tener proxy — descartado: la sesión vencería a las
dos horas exactas aunque la persona estuviera usando el portal, que es justo lo que la regla pide
evitar. Un Client Component que pinguea un handler de renovación — descartado: suma el primer
JavaScript del portal para resolver algo que es de servidor. Mover toda la autorización al proxy —
descartado: dos copias de una regla de acceso terminan diciendo cosas distintas, y la del proxy
desaparece si alguien toca el `matcher`.
**Consecuencia:** la vitrina sigue sin capa de sesión delante —ninguna ruta pública atraviesa el
proxy—, pero el repositorio ya no puede decir «no hay proxy.ts». `CLAUDE.md` y el comentario de
`src/app/layout.tsx` quedaron corregidos en el mismo commit. Nota: `proxy.ts` corre **siempre** en el
servidor Node, a diferencia de `middleware.ts`, así que `node:crypto` está disponible sin declarar
`runtime` (verificado en `next/dist/build/entries.js`).

## 2026-09-12 — El portal no carga JavaScript: formularios HTML planos contra route handlers

**Contexto:** el repositorio no tenía ni un formulario con submit real —el único `<form>` es el de
filtros del catálogo, que escribe en la URL—, así que no había patrón que copiar. La regla de
`acciones.md` es que el ingreso va por route handler, no por Server Action.
**Decisión:** `<form method="post" action="/mi-vehiculo/...">` contra un handler que responde `303`
más `Set-Cookie`. Los errores vuelven como `?e=...` y los renderiza un Server Component. Ningún
`'use client'` en todo el árbol del portal.
**Alternativas:** un Client Component con `useTransition` y `fetch`, como `BotonContactar` —
descartado: el botón de contacto necesita cliente porque lee el `visitor_token` de `document.cookie`,
y acá no hay nada equivalente. `useActionState` con Server Action — descartado: contradice
`acciones.md`, y una Server Action hace POST contra la URL de la página, lo que además complica el
reparto de responsabilidades con el handler.
**Consecuencia:** `/mi-vehiculo` y `/mi-vehiculo/clave` quedan en 52 KB de JS, el piso compartido del
sitio: cero propio. El formulario funciona con JavaScript apagado. Que el mensaje de error viaje en
la URL no revela nada, porque los cuatro fallos comparten un solo mensaje.

## 2026-09-12 — La cookie de sesión lleva el nombre del cliente, firmada y sin cifrar

**Contexto:** la pantalla de bienvenida saluda por nombre, y `web.portal_login` ya lo devuelve. La
alternativa era guardar solo el `lead_id` y volver a pedirle el nombre a la base en cada request.
**Decisión:** el payload de la cookie es `{ lid, n, c, exp }` —lead, nombre, si debe cambiar la
clave, y vencimiento— firmado con HMAC-SHA256 sobre `CLIENT_SESSION_SECRET`, en base64url y sin
cifrar.
**Alternativas:** cifrar el payload — descartado: el único dato que lleva es el nombre de la persona
que está mirando la pantalla, o sea el dato que el sitio le está por mostrar. Cifrarlo no protege de
nadie y esconde qué hay adentro cuando haya que depurar. Guardar solo el `lead_id` y leer el nombre
de `portal_snapshot` — descartado para esta parte: obligaría a llamar a la base con la service key
solo para saludar, en una pantalla que todavía no muestra ningún dato del expediente.
**Consecuencia:** lo que la firma garantiza no es confidencialidad sino integridad, que es lo que
hace falta: nadie puede cambiar el `lid` por el de otra persona, que es la única forma de que
`portal_snapshot` sirva un expediente ajeno. Si más adelante hiciera falta meter algo que sí sea
sensible, hay que cifrar, no estirar este formato.

## 2026-09-12 — La regla de ESLint contra la fuga de secretos no disparaba nunca

**Contexto:** el repositorio tiene cinco capas contra que la service key salga de
`src/infra/supabase/portal/`: cuatro greps (hook de `Stop`, `lefthook.yml`, CI y
`verificar-superficie.sh`) y una regla `no-restricted-syntax`. Al construir la fase 4 se verificó una
por una. Las cuatro primeras funcionan. La quinta no: su selector apunta a `property.name`, que en el
AST solo existe con notación de punto, y `tsconfig.json` tiene `noPropertyAccessFromIndexSignature`,
que **obliga** a escribir `process.env['X']` — ahí la propiedad es un `Literal` (`.value`).
`publico.ts` ya usaba corchetes. La regla llevaba desde la fase 0 sin poder dispararse.
**Decisión:** cada secreto lleva dos selectores, uno por notación, generados con un `flatMap` para
que no se puedan desincronizar. Y los cuatro greps pasan a cubrir también `CLIENT_SESSION_SECRET` y
`sb_secret`, que ninguno miraba.
**Alternativas:** apuntar la regla a `process.env` entero — descartado por el motivo que ya estaba
escrito al lado de la regla: grita en cada uso legítimo y se termina desactivando. Dejarlo para un
commit aparte — descartado: es la guarda del código que este mismo commit introduce, y
`CLIENT_SESSION_SECRET` no tenía ninguna.
**Consecuencia:** verificado provocando la fuga a propósito en las dos notaciones, dentro y fuera del
módulo del portal. El secreto de prueba de los tests tuvo que mudarse a `vitest.setup.ts`, en la raíz
del repositorio: los greps miran `src/` entero y un test no es excepción.

## 2026-09-12 — El cliente de servicio del portal se construye perezosamente

**Contexto:** `src/infra/supabase/publico.ts` crea su cliente en el cuerpo del módulo, y funciona
porque sus dos variables están siempre presentes. Copiar ese patrón en el portal rompió `next build`:
la fase «Collecting page data» evalúa cada módulo de ruta para leer su configuración, así que un
`createClient` de nivel superior obliga a tener la clave de servicio para **compilar**.
**Decisión:** `clientePortal()`, una función que construye el cliente la primera vez que se la llama
y lo memoriza, con un error explícito si falta la URL o la clave.
**Alternativas:** exigir la clave en el build — descartado: la vitrina se construye y despliega sin
acceso de cliente, y atar el build de todo el sitio al secreto más delicado que tiene es exactamente
al revés. Un `?? ''` para que el build pase — descartado: convierte un error de configuración en un
fallo silencioso en producción.
**Consecuencia:** sin las dos variables, el sitio entero construye y sirve igual; lo único que se cae
es `/mi-vehiculo`, y lo dice. `docs/LANZAMIENTO.md` quedó corregido: esas dos filas decían que no
había código que las leyera.

## 2026-09-12 — `Expediente` modela `cliente` y `asesor` como obligatorios, no nullables

**Contexto:** `web.portal_snapshot` arma `cliente` y `asesor` con subconsultas escalares —si el lead
está borrado o se quedó sin ningún asesor con `revoked_at is null`, esa clave sale en `null` en vez
de faltar. `.claude/rules/portal.md` pide que el expediente falle fuerte ante una forma inesperada
en vez de renderizar un dato faltante, y el prompt que armó el mapper solo listó `fase`, `embarque`,
`aduana` y las cuatro listas como nullables/vacíos válidos — ninguno de los dos objetos.
**Decisión:** `ClienteExpediente` y `AsesorExpediente` van sin `| null` en `Expediente`. Si la base
alguna vez devuelve `cliente: null` o `asesor: null` (lead borrado, o revocado su único asesor con la
sesión ya abierta), `entities/portal/mapper.ts` lanza al parsear en vez de devolver un expediente a
medias.
**Alternativas:** modelarlos nullables «por las dudas» — descartado: es exactamente el dato faltante
que el prompt no pidió cubrir, y agregar un caso no verificado contra la base invita a que la
pantalla siguiente lo trate como un estado normal en vez de un error real.
**Consecuencia:** un lead que llegue a esta función sin lead activo o sin asesor asignado hace que
`obtenerExpediente` lance. Es el comportamiento correcto mientras no exista evidencia de que ese
estado ocurre con una sesión de portal ya abierta; si aparece, se revisa acá, no en la pantalla.

## 2026-09-12 — El esquema Zod de `portal_snapshot` no usa `.strict()`

**Contexto:** el jsonb de `web.portal_snapshot` no tiene contrato tipado — es la única función del
repositorio con `Returns: Json` opaco, y su forma cambió dos veces el mismo día en el CRM
(`20260912100000` y `20260912160000`). Validarlo con Zod es obligatorio (`.claude/rules/portal.md`),
pero un `.strict()` en cada nivel también fallaría ante una clave **nueva** que el CRM agregue sin
que este repositorio la use todavía — un `ADD` inocuo se volvería indistinguible de un `RENAME`/`DROP`
que sí rompe algo.
**Decisión:** `entities/portal/mapper.ts` usa `z.object({...})` plano, sin `.strict()`, en todos los
niveles. Cada clave que el mapper sí consume se valida con su tipo exacto (incluida la nulabilidad
verificada contra `information_schema.columns`), así que un `RENAME`/`DROP` de una clave usada sigue
haciendo fallar `.parse()` fuerte.
**Alternativas:** `.strict()` en todo — descartado por lo de arriba. Tolerar además claves faltantes
con `.optional()` — descartado: la base nunca omite una clave del snapshot (siempre existe, aunque su
valor sea `null` o `[]`), así que un `.optional()` disimularía justo el tipo de fuga que el prompt
pidió no disimular.
**Consecuencia:** el CRM puede sumar campos al snapshot sin avisar y este repositorio sigue sirviendo
`/mi-vehiculo`; si en cambio renombra o quita una clave que sí se usa, `pnpm test` lo iba a atrapar
con los fixtures reales antes de llegar a producción, y en producción el propio `.parse()` lanza.

## 2026-09-12 — `asesor` deja de ser obligatorio en `Expediente`: revocado sin reemplazo es un estado real

**Contexto:** la entrada anterior («`Expediente` modela `cliente` y `asesor` como obligatorios, no
nullables») agrupó los dos campos bajo la misma justificación, pero al construir la pantalla del
expediente quedó claro que no son el mismo caso. `web.portal_snapshot` arma `asesor` con una
subconsulta escalar sobre `lead_advisors` filtrada por `revoked_at is null`: un lead cuyo único
asesor tuvo su acceso revocado sin que el CRM le asigne uno nuevo llega con `asesor: null` de
forma legítima — es una acción que el CRM permite hacer hoy, no una fila borrada ni una corrupción
de datos. Tratarlo como el mismo fallo fatal que un `cliente` ausente rompía `obtenerExpediente`
para un cliente real con sesión legítima, exactamente el costo que la decisión original quería
evitar para el caso de `cliente`.
**Decisión:** `AsesorExpediente` pasa a `AsesorExpediente | null` en `Expediente`, y
`EsquemaAsesor` gana `.nullable()` en `entities/portal/mapper.ts`. `cliente` se queda como estaba:
sigue sin ningún camino de negocio documentado que lo deje en `null` con una sesión abierta, así
que su ausencia sigue siendo fatal. La pantalla del expediente trata `asesor: null` como uno de sus
cuatro estados de diseño (junto con el expediente lleno, la fase sin marcar visible y el expediente
sin vehículos), con copy propio que señala los dos canales de contacto que ya existen en toda
página del sitio (el botón de la cabecera y los datos del pie) en vez de dejar un hueco.
**Alternativas:** asignar automáticamente un asesor de reemplazo al revocar el anterior —
descartado: es una decisión de producto del CRM, no de este repositorio, y no estaba pedida.
Mantener `asesor` obligatorio y tratar este caso como bug a corregir en el CRM — descartado: revocar
sin reemplazo es un flujo intencional del CRM, no un error a evitar; el sitio tiene que poder
mostrar algo razonable mientras tanto.
**Consecuencia:** `obtenerExpediente` ya no lanza para este caso — solo lanza ante un `cliente`
ausente o una forma realmente inesperada del jsonb. El cuarto fixture,
`e2e/fixtures/portal/expediente-sin-asesor.json`, cubre el caso en `mapper.test.ts`.

## 2026-09-12 — Descarga de documentos: streaming por el servidor, nunca un redirect a la signed URL

**Contexto:** `.claude/rules/portal.md` dice que el archivo «se sirve con `createSignedUrl()` desde
el servidor», pero no dice qué hace el servidor con esa URL. Un `NextResponse.redirect()` hacia
ella es la lectura más corta del texto, pero deja el `storage_path` —con el nombre del bucket y la
ruta interna— a la vista en la barra de direcciones del navegador durante el 3xx: contradice «nunca
`storage_path`» tan en la letra como en el espíritu, aunque `DocumentoExpediente` nunca lo haya
traído a la pantalla.
**Decisión:** `web.portal_document_path(p_lead_id, p_document_id)` (RPC del CRM, ya aplicada) firma
una URL de vida muy corta (60 s); `infra/supabase/portal/documentos.ts` la consume él mismo con
`fetch()` y `src/app/mi-vehiculo/documentos/[id]/route.ts` reenvía ese cuerpo por streaming. El
`storage_path` muere dentro de `documentos.ts` — ni la ruta ni el navegador lo ven nunca, ni
siquiera un instante en un `Location`.
**Alternativas:** redirect a la signed URL — descartado por lo de arriba. Descargar el archivo
completo a un buffer antes de responder — descartado sin necesidad: `Response.body` ya es un
`ReadableStream`, reenviarlo tal cual evita cargar el archivo entero en memoria del proceso de Next
para algo que solo va a reenviarse.
**Consecuencia:** el `Content-Disposition` se arma en el servidor a partir de `tipo` (dato que la
pantalla ya muestra) y la fecha de descarga —nunca del `nombre` original del archivo, que además se
retiró de `DocumentoExpediente` y del mapper por ser texto libre de quien lo subió
(`entities/portal/archivo-descarga.ts`, `nombreArchivoDescarga`).

## 2026-09-12 — Descarga de documentos: el bucket sale de partir `storage_path` en el primer `/`

**Contexto:** `web.portal_document_path` devuelve `storage_path` y `tipo`, pero el bucket de
Storage (`vehicle-files` o `quote-files`) no viene como columna aparte, y `createSignedUrl()`
necesita el nombre del bucket por separado de la ruta del objeto dentro de él.
**Decisión:** el valor de `storage_path` ya viene como `"<bucket>/<resto-de-la-ruta>"` — se
confirmó con quien pidió la tarea, no se dedujo del código. `infra/supabase/portal/documentos.ts`
parte el string en el primer `/`; es el único lugar del repositorio que lo hace.
**Alternativas:** asumir siempre `vehicle-files` porque hoy `DocumentoExpediente` solo modela
`vehicle_documents` — descartado: `quote-files` existe en la regla por algo, y hardcodear el
bucket habría sido silenciosamente incorrecto el día que un documento de cotización entre al
expediente.
**Consecuencia:** si `storage_path` llegara sin `/` (una fila con forma inesperada), la función
devuelve `null` — el mismo 404 que un documento inexistente, no una excepción distinta que
delataría el caso.

## 2026-09-12 — Corrección: el bucket es la constante `vehicle-files`, no un prefijo de `storage_path`

**Contexto:** la entrada anterior («el bucket sale de partir `storage_path` en el primer `/`») se apoyó en una respuesta del usuario a una pregunta de planificación, sin verificar contra el código que efectivamente escribe esa columna. Al revisar el repositorio del CRM, `uploadVehicleDocument` (`features/vehiculos/queries/vehicle-documents.client.ts`) sube siempre con `BUCKET = 'vehicle-files'` y guarda `storage_path` como `${vehicleId}/${Date.now()}-${file.name}` — sin ningún prefijo de bucket. Con la función anterior (`separarBucket`), el primer segmento del path (el uuid del vehículo) se tomaba como nombre de bucket, `createSignedUrl` fallaba siempre, el `catch` lo convertía en `null`, y la ruta contestaba el mismo 404 que un documento ajeno: ninguna descarga funcionaba y nada lo delataba, porque en ese momento todo fallo colapsaba al mismo silencio (ver también la corrección de logging más abajo).
**Decisión:** se retira `separarBucket`. El bucket es la constante `BUCKET_DOCUMENTOS = 'vehicle-files'` en `infra/supabase/portal/documentos.ts`, y la clave dentro del bucket es `storage_path` completo, sin recortar. El archivo deja escrito de dónde sale esa constante y que, si el CRM cambia esa convención o algún tipo de documento empieza a subirse a `quote-files`, esto vuelve a romperse — la única salvaguarda ahora es el `console.error` de un fallo de firma.
**Alternativas:** ninguna — es la corrección del hecho, no una decisión de diseño. Queda como recordatorio de que una respuesta del usuario en modo plan describe una intención, no reemplaza leer el código fuente cuando el dato en juego viene de otro repositorio.
**Consecuencia:** el test de la ruta (`route.test.ts`) ahora afirma explícitamente que `storage.from()` recibe `'vehicle-files'` y que `createSignedUrl` recibe el `storage_path` completo sin modificar — es el test que habría detectado este error antes de comitearlo.

## 2026-09-12 — Descarga de documentos: fallo de autorización vs. fallo de infraestructura, distintos puertas adentro

**Contexto:** el `try/catch` original de `obtenerArchivoDocumento` tragaba cualquier error —RPC,
firma, `fetch`— y lo convertía en el mismo `null` silencioso que un documento inexistente. Eso
cumplía la letra de «respuestas indistinguibles» pero de más: escondía también un storage roto o
una función de la base con la firma cambiada, sin dejar ningún rastro en los logs del servidor. El
bug de la entrada anterior (bucket mal calculado) habría tardado mucho más en notarse con ese
silencio total.
**Decisión:** se distinguen dos familias puertas adentro. **Resultado de autorización** —
`web.portal_document_path` devuelve cero filas sin `error`— sigue silencioso: es la conflación que
la propia base hace a propósito entre inexistente/de otro lead/no visible/tipo no permitido, y no
hay nada anormal que reportar. **Fallo de infraestructura** —el RPC devuelve `error`, la firma
falla, o el `fetch` no responde `ok` o llega sin cuerpo— pasa por `console.error` con el
`documentoId` y el detalle del fallo antes de devolver el mismo `null`. La respuesta HTTP de
`GET /mi-vehiculo/documentos/[id]` es el mismo 404 en los dos casos: un 500 para el segundo grupo
volvería a ser oráculo de qué documentos existen.
**Alternativas:** no loguear nada (el estado original) — descartado: un storage roto se vería
exactamente igual que "nadie tiene acceso a este documento", sin forma de que el equipo lo note.
Loguear también el resultado de autorización — descartado: generaría una entrada de log por cada
intento de acceder a un documento ajeno, que no es un evento anormal digno de investigarse, es
exactamente lo que la regla de indistinguibilidad espera que pase.
**Consecuencia:** `route.test.ts` espía `console.error` y afirma que el camino de cero filas NO
loguea nada, mientras que el error de RPC, el fallo de firma y el `fetch` no-ok sí.

## 2026-09-12 — Descarga de documentos: sin piso de tiempo constante

**Contexto:** `ingresar()` tiene un piso de 700 ms porque el código de acceso es corto y dictable
por teléfono (32⁵ combinaciones): sin el piso, el tiempo de respuesta delata qué códigos existen.
**Decisión:** la ruta de descarga (`GET /mi-vehiculo/documentos/[id]`) no lleva piso de tiempo.
**Alternativas:** ninguna considerada seriamente — se documenta la ausencia para que no se lea como
un descuido. El `documentoId` es un uuid y hace falta sesión abierta para intentarlo: no hay un
espacio de búsqueda chico que proteger, a diferencia del código de acceso.
**Consecuencia:** sin sesión, `debeCambiarClave`, un `documentoId` mal formado y un RPC sin filas
sí devuelven la misma respuesta (mismo `404`, mismo cuerpo vacío) pero no necesariamente el mismo
tiempo — no hace falta, porque ninguno de esos caminos expone información que valga la pena
cronometrar.

## 2026-09-13 — Descarga de documentos: el fallo redirige al expediente, no un 404 seco

**Contexto:** los siete caminos de fallo de `GET /mi-vehiculo/documentos/[id]` (sin sesión,
`debeCambiarClave`, id mal formado, RPC sin filas, error de RPC, fallo de firma, `fetch` no-ok)
devolvían `new NextResponse(null, { status: 404 })`. El cliente hace clic en «Descargar» desde un
`<a>` normal (`ListaDocumentos`, navegación de página completa, no `fetch`), así que ese 404 vacío
navegaba el navegador a una pantalla en blanco sin mensaje ni forma de volver — justo el momento en
que algo anda mal de verdad (Storage caído, firma que falla) es cuando menos hay que dejar al
cliente mirando eso.
**Decisión:** el mismo punto único de fallo (antes `respuestaNoEncontrada()`, ahora
`documentoNoDisponible()`) pasa a `redirigirA(request, '/mi-vehiculo?d=1')` — el helper 303 que ya
usa `acceso/route.ts` para el error de login (`?e=1`), mismo patrón, mismo archivo compartido
(`app/mi-vehiculo/_http.ts`). La página `/mi-vehiculo` (con sesión) lee `?d=1` y le pasa
`descargaFallida` a `Expediente`, que renderiza `AvisoDescargaFallida` — mismo estilo
`border-aviso`/`bg-[#FDF7EE]` que ya usa `FormularioIngreso` para «El código o la clave no
coinciden»: el tono de «no pudimos hacer esto ahora» ya estaba establecido en el portal, no hace
falta uno nuevo.
**Por qué esto NO contradice la entrada de arriba** («streaming, nunca un redirect a la signed
URL»): esa decisión prohíbe redirigir a la URL firmada de Storage (expondría `storage_path` en la
barra de direcciones). Este redirect es siempre al mismo destino fijo y propio,
`/mi-vehiculo?d=1` — cero información de Storage, cero diferencia entre los siete motivos de fallo.
**Alternativas:** una página de error renderizada a mano dentro del mismo route handler (el patrón
que ya usa `/vehiculos/[origen]/[slug]/not-found.tsx` para un 404 de ficha) — descartada porque ese
patrón resuelve "no hay contexto al que volver" (un visitante anónimo llegó por un enlace viejo),
mientras que acá el clic siempre sale de dentro del propio expediente del cliente: hay un lugar
mejor al que volver que cualquier pantalla nueva, y ya existe.
**Consecuencia:** `route.test.ts` ya no puede afirmar «404 con cuerpo vacío»: ahora afirma
`status === 303` y `location === '/mi-vehiculo?d=1'` en los siete caminos, y que siguen siendo
indistinguibles entre sí byte a byte (mismo test `las respuestas de fallo son indistinguibles...`,
ahora comparando también `location`). Sin sesión, el redirect cae en el formulario de login (no hay
expediente al que mostrarle el aviso) — no es una fuga nueva: ya se sabe si se tiene sesión antes
de intentar la descarga.

## 2026-09-13 — «Última actualización visible» se distingue de «Estado actual» apagando el color, no con un tono de alerta

**Contexto:** `FaseActual` (`fase-actual.tsx`) tiene tres ramas — sin información, último hito de
`linea_tiempo` cuando la fase actual no está marcada visible, y la fase actual visible — pero las
dos últimas compartían exactamente la misma caja: mismo `bg-papel-hondo`, mismo tamaño, misma
`etiqueta` en `--color-tinta`. Distinguir «esto es de hace dos semanas» de «esto es de hoy»
dependía de leer el texto de la etiqueta, y en un vistazo rápido se confundían — con IPV-HDN29 (el
quinto acceso de prueba del portal, ver `../crm/docs/DECISIONES.md` del CRM,
2026-09-12 «Quinto acceso de prueba del portal») como caso reproducible: su Jeep Grand Cherokee
está en «Reservado», sin `client_label`, y cae siempre a este caso.
**Decisión:** la caja de «Última actualización visible» apaga el color en vez de prender uno de
alerta: la etiqueta y el título pasan de `--color-tinta`/`carbon` (el tono "vivo" que sigue usando
«Estado actual») a `--tenue` — el mismo gris que la fecha y la descripción ya usaban ahí abajo — más
una franja izquierda en `--linea`, el mismo token con el que `LineaTiempo` marca cada hito
individual: es literalmente el hito más reciente de esa lista, mostrado por adelantado, así que
toma prestado su lenguaje visual en vez de inventar uno.
**Alternativas:** `--color-aviso` (el ámbar de `CajaAviso`/`FormularioIngreso`) — descartado
explícitamente: ese token significa "advertencia", y no lo es — es una actualización real que
todavía no llegó, no una mala noticia. `--cota` para la franja izquierda — descartado:
`design/tokens.css` documenta que `--cota` es el borde de un elemento CON el que se interactúa
(`select`, `input`, chip) y pide explícitamente no usarlo como separador de contenido decorativo;
`--linea` es el token correcto para eso y además es el que ya usa `LineaTiempo`.
**Consecuencia:** verificado a mano contra la base local (`IPV-HDN29` para el caso apagado,
`IPV-PRUEB` para «Estado actual» de comparación, ambos con `pnpm dev` + Playwright headless): las
dos cajas se distinguen a simple vista sin leer el texto. Ningún token nuevo — los cuatro que se
usan (`--tenue`, `--linea`, `--color-tinta`, `carbon`) ya existían y ya se usaban en este mismo
componente o en `LineaTiempo`.

## 2026-09-13 — `scripts/verificar-contrato.mjs` compara nombres de columna de salida y grants, no solo parámetros

**Contexto:** el script solo comparaba nombres de parámetro de `web.solicitar_asesor` y
`web.registrar_evento`. No cubría ninguna de las cuatro funciones del portal, y ya había costado
caro una vez (fase 4c: `pnpm gen:types` no corrió, se parchó `web.ts` a mano, y el `typecheck` en
verde midió contra un tipo escrito a mano, no contra la firma real — ver `docs/ESTADO.md`,
fase 4c). Un rename de columna de salida (`portal_login` devuelve `lead_id`, `nombre`,
`debe_cambiar_clave`; `portal_document_path` devuelve `storage_path`, `tipo`) rompe en silencio
porque el repositorio las lee por nombre (`fila.lead_id`, `fila.storage_path`), y un `GRANT EXECUTE`
corrido a mano sobre `portal_snapshot` hacia `anon` abriría el expediente de cualquier lead a quien
tenga su uuid — sin ninguna verificación que lo detecte hoy.
**Decisión:** la lista de nombres de función ya no está hardcodeada dos veces (en `CONTRATO` y en
el `proname in (...)` de la consulta): el `IN` se arma a partir de `Object.keys(CONTRATO)`. Se
agregaron las cuatro funciones del portal con su firma real (confirmada contra la base local, no
asumida). Se agregaron dos dimensiones: (1) para toda función que devuelve `TABLE(...)`, se compara
también el nombre de cada columna vía `pg_get_function_result` — se aplicó no solo a las dos nuevas
que lo pedían (`portal_login`, `portal_document_path`) sino también a `solicitar_asesor`, que ya
devolvía `TABLE` y ya se leía por nombre de columna en `infra/repositorios/solicitudes.ts`, el mismo
riesgo que motivó la dimensión; para las que devuelven un escalar (`portal_change_password`,
`portal_snapshot`, `registrar_evento`) alcanza con comparar el tipo de retorno tal cual. (2) para las
cuatro del portal se compara el conjunto de roles con `GRANT EXECUTE`, excluyendo al dueño de la
función (`proowner`): Postgres siempre incluye al dueño en el ACL en cuanto existe un grant
explícito sobre la función, así que compararlo tal cual habría exigido hardcodear `postgres` (o
quien sea el dueño en cada entorno) en `CONTRATO`, acoplando el script a un detalle de quién corrió
la migración en vez de a la regla real de `portal.md` («otorgadas únicamente a `service_role`»).
**Alternativas:** decodificar también el jsonb de `portal_snapshot` campo por campo — descartado:
`entities/portal/mapper.ts` ya es la única función que conoce esa forma y ya tiene test; duplicar
esa validación acá es la clase de abstracción prematura que el proyecto evita, y el propio mapper
revienta con una excepción visible si la forma cambia. Comparar tipos de parámetro y
`DEFAULT` — descartado, mismo criterio que ya tenía el script: un parámetro nuevo al final con
`DEFAULT` no rompe una llamada existente.
**Consecuencia:** verificado contra la base local (`supabase_db_ip`): las seis funciones en verde.
Se rompió a propósito dos veces, cada vez revertido al terminar: un `GRANT EXECUTE ... TO anon`
sobre `portal_snapshot` (revocado después) y un `DROP`+`CREATE` de `portal_login` renombrando
`lead_id` a `id_lead` (restaurado con la definición original completa, vía
`pg_get_functiondef`, después). Las dos veces el script lo marcó en rojo con el detalle correcto;
al revertir, volvió a verde. `psql` no está en el `PATH` de este sandbox — se usó el mismo shim que
ya documentaba una entrada anterior de `docs/ESTADO.md` (`docker exec -i supabase_db_ip psql ...`),
vive en el directorio de scratchpad de la sesión, no en el repositorio.

## 2026-09-14 — Los tres Playwright de /mi-vehiculo (fase 4d) se excluyen del job `e2e` de CI

**Contexto:** al escribir los tests obligatorios 1, 2 y 4 de `.claude/rules/portal.md`
(`e2e/portal-ingreso.spec.ts`, `e2e/portal-ingreso-fallido.spec.ts`,
`e2e/portal-cookie-manipulada.spec.ts`), y antes de agregar las variables que parecían faltarle al
job `e2e` de `.github/workflows/ci.yml` (`CLIENT_SESSION_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`), se
encontró que ese job corre `pnpm test:e2e` con `NEXT_PUBLIC_SUPABASE_URL`/
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` apuntando al proyecto de Supabase **real** (los mismos
secretos que usa el job `calidad` para el build de producción), no a una base local reseteada. Los
seis códigos de prueba del portal (`IPV-PRUEB` y compañía) solo existen ahí: el bloque 4 de
`../crm/supabase/seed/08_web_publica.sql` corre nada más que en un `supabase db reset` local, y a
propósito nunca contra producción (`CLAUDE.md`: «Nunca... consultar una tabla del esquema `public`
desde el sitio» es sobre lectura, pero el principio de fondo —nada de datos de prueba en
producción— es el mismo que ya regía ese seed). Agregar solo las dos variables de entorno no
arreglaba nada: el servidor las necesitaría igual para no tirar en cada request a `/mi-vehiculo`,
pero los tres specs seguirían fallando porque esos códigos de acceso, sencillamente, no existen del
otro lado.

**Decisión:** los tres specs se excluyen del job `e2e` cuando `process.env.CI` está presente,
vía `testIgnore` en `playwright.config.ts` (arreglo `SOLO_LOCAL`, vacío fuera de CI). No se tocó
`.github/workflows/ci.yml`: sin estos tres specs corriendo ahí, el job no necesita
`CLIENT_SESSION_SECRET` ni `SUPABASE_SERVICE_ROLE_KEY` — las rutas de `/mi-vehiculo` son 100%
dinámicas (`ƒ`, nunca prerenderizadas), así que su ausencia no rompe `next build` tampoco.

**Alternativas:** (1) agregar las dos variables al `env:` del job igual, dejando que los specs
fallen contra la base real — descartado, es el rojo permanente que la propia guarda `hay_specs` de
ese job ya existe para evitar («la gente aprendería a ignorar el rojo»). (2) hacer que los specs
detecten con un `fetch` si `IPV-PRUEB` existe y usen `test.skip` si no (mismo patrón que
`buscarAsesorPublicadoSinWhatsapp` en `recorrido-asesor.spec.ts`) — descartado para este caso: ese
patrón sirve para un dato de negocio real que puede faltar por azar del seed; acá la ausencia es
estructural y permanente contra producción, así que un `test.skip` silencioso escondería para
siempre una categoría entera de test, no un caso raro. (3) levantar una Supabase local efímera
dentro del job `e2e` (`supabase start` + aplicar migraciones + seed) — es la solución real para que
estos tres tests corran en CI, pero es un cambio de infraestructura más grande que esta tarea, que
además tiene que decidirse junto con el repositorio del CRM (dueño de las migraciones y el seed).
Queda pendiente, no descartada.

**Consecuencia:** los tres specs solo corren en local por ahora (`pnpm test:e2e`, contra la base
reseteada de `../crm`) — verificado: los 6 casos (2 de ingreso × 2 proyectos, más los 2 de servidor
solo en `escritorio`) pasan contra un build de producción real (`pnpm build && pnpm start`).
`CI=true pnpm exec playwright test --list` confirma que el job de CI no los lista. El resto de la
suite de e2e (asesores, contacto, guías) sigue corriendo en CI sin cambios. Se pierde cobertura de
regresión automática de estos tres tests en cada PR hasta que exista la base efímera de la
alternativa (3); mientras tanto, quien toque `src/app/mi-vehiculo/**` tiene que acordarse de correr
`pnpm test:e2e` a mano contra la base local antes de mergear.

## 2026-09-14 — `e2e/portal-db.ts`: el arnés de Playwright puede leer (y escribir) `public` por psql

**Contexto:** el test obligatorio 5 de `portal.md` («un documento no visible no aparece, y su URL
firmada no se genera») necesita el `id` real del «Checklist de alistamiento» de la F-150 de
`IPV-PRUEB` — un documento con `is_client_visible = false` a propósito. Por diseño ese id no puede
salir de `web.portal_snapshot()` (el documento no aparece ahí), así que no hay ninguna llamada al
sitio que lo devuelva. `scripts/verificar-contrato.mjs` ya establece el precedente de hablarle
directo a la base local por `psql`/`SUPABASE_DB_URL`, pero solo lee catálogo (`pg_proc`), nunca una
tabla de datos de `public`.

**Decisión:** `e2e/portal-db.ts` (nunca bajo `src/`) usa el mismo mecanismo (`execFileSync('psql',
[dbUrl, ...])`) para leer `public.vehicle_documents`/`document_types` directo. El criterio que
decide si esto choca con `.claude/rules/superficie-publica.md` y con la regla de `CLAUDE.md` de no
tocar el esquema `public` no es «¿lee o escribe?», es «¿esto se despliega alguna vez?»: esas dos
reglas gobiernan la superficie del PRODUCTO — el código bajo `src/`, lo que se compila, empaqueta y
sirve a un visitante anónimo real. `portal-db.ts` no se importa desde `src/`, no entra a ningún
build, y exige `SUPABASE_DB_URL` (que solo tiene sentido apuntando a la base local reseteada,
nunca a producción) — igual que `verificar-contrato.mjs`. El comentario largo del archivo deja esto
por escrito para que la próxima persona no tenga que rederivarlo.

**Alternativas:** (1) conseguir el id llamando a algo del sitio — descartado, es imposible por
diseño: si hubiera una forma de que el sitio revelara el id de un documento invisible, el test 5
mismo estaría fallando. (2) hardcodear el uuid del documento como constante en el spec, leído una
vez a mano — descartado: es un dato que vive en el seed de `../crm`, no en este repositorio, y un
`supabase db reset` que reordene el seed lo dejaría desincronizado en silencio (el mismo motivo por
el que `seed-storage-fixtures.ts`, del lado del CRM, resuelve su `storage_path` en vivo en vez de
hardcodearlo).

**Consecuencia:** el criterio se extiende a test 3 (fase siguiente, pausada): ese test necesita
además ESCRIBIR — devolver un acceso bloqueado a su estado inicial entre corridas — y el mismo
razonamiento aplica sin cambios (sigue sin ser el sitio quien escribe, es el arnés contra su propia
base local, deshaciendo lo que él mismo hizo). `idDocumentoPorTipo`/`storagePathDeDocumento` son las
dos únicas funciones hoy; ambas de solo lectura, con interpolación de literales fijos del propio
test, nunca de una respuesta HTTP.

## 2026-09-14 — `pnpm test:e2e:portal` pide confirmación interactiva, no una bandera, antes de `supabase db reset`

**Contexto:** los cinco Playwright del portal (arriba) necesitan una base local reseteada y
sembrada, y hasta ahora eso era una secuencia manual en dos repositorios (`supabase db reset` +
`pnpm seed:storage` en `../crm`, después `pnpm test:e2e` acá) que nadie dejaba escrita —
`docs/LANZAMIENTO.md` §8 lo señala como pendiente. `scripts/portal-e2e.mjs` la encadena en un solo
comando. El problema: `supabase db reset` BORRA la base a la que apunte, y aunque en la práctica el
CLI de Supabase resetea siempre el stack local salvo que se le pase `--linked` explícito (que este
script nunca pasa), la consecuencia de equivocarse de base algún día es lo bastante grave —
destruir datos reales— como para no depender solo de ese comportamiento por defecto.

**Decisión:** dos capas, no una. (1) Barandilla dura, sin bypass: el script resuelve la base real
del CRM con `supabase status` (nunca confía en una variable que alguien pudo dejar mal exportada) y
aborta si el host no es `127.0.0.1`/`localhost` — el mismo criterio que ya usa
`scripts/seed-storage-fixtures.ts` del CRM sobre `NEXT_PUBLIC_SUPABASE_URL`. (2) Confirmación
humana: antes de correr `supabase db reset`, el script imprime en voz alta qué va a destruir (en
qué ruta, qué comando, qué se pierde) y exige escribir la palabra `si` a mano — no alcanza con
Enter. Existe `--si` para saltar solo esta segunda capa desde otro script propio; nunca salta la
primera.

**Alternativas:** una bandera obligatoria (`--confirmar-borrado`) en vez de un prompt interactivo —
descartada como único mecanismo: una bandera es algo que un alias de shell, un script de CI futuro
o un dedo apurado repite sin leer el aviso cada vez, exactamente el mismo riesgo que `CLAUDE.md` ya
nombra al prohibir `--no-verify`. Sin confirmación de ningún tipo (confiar solo en el chequeo de
127.0.0.1) — descartado porque el chequeo protege contra apuntar a la base equivocada, no contra
correr el comando por accidente sabiendo que sí es la base correcta (p. ej. un doble Enter en el
historial de la shell).

**Consecuencia:** correr el comando sin supervisión (otro script, un hook) requiere pasar `--si` a
propósito — es fricción intencional, igual que el `GRANT` explícito por vista de la entrada de
2026-09-01 más arriba. El chequeo de host no tiene ninguna bandera que lo salte: si algún día
`RUTA_CRM` apunta a algo que `supabase status` no resuelve como local, el comando aborta siempre,
sin excepción posible desde la línea de comandos. Verificado esta sesión: dos corridas completas
seguidas en verde (11/11 cada vez) y una tercera con `RUTA_CRM` apuntando a un directorio
inexistente, que abortó con el mensaje esperado sin tocar la base ni el contenedor de Supabase.

## 2026-09-14 — `pnpm test:e2e:portal` verifica `psql` y los navegadores de Playwright antes del reset

**Contexto:** `scripts/portal-e2e.mjs` (entrada de arriba) verificaba que la base fuera local antes
de destruirla, pero no verificaba que los tests pudieran correr después. En una máquina sin cliente
de Postgres del sistema — la que se usó para verificar el comando la primera vez—, el runner
llegaba hasta el final igual: `supabase db reset` borraba la base, `pnpm seed:storage` la
resembraba, y recién en el paso 3 `e2e/portal-db.ts` fallaba con `psql ENOENT` (tests 3 y 5, que lo
necesitan para leer/escribir la base local directo). El resultado práctico es destruir la base para
nada — exactamente lo que la barandilla de host quiere evitar, pero desde un ángulo distinto: no
"¿es la base correcta?" sino "¿el comando puede terminar lo que promete?".

**Decisión:** un paso 0 de prerrequisitos, verificado antes de la confirmación interactiva y antes
de `supabase db reset`: (1) `psql` en el PATH (`spawnSync('psql', ['--version'])`, se interpreta
`ENOENT` como ausente); (2) los navegadores de Playwright, verificados lanzando Chromium de verdad
con `chromium.launch()` de `@playwright/test` y cerrándolo — es la única forma confiable, a
diferencia de `psql` no hay un flag `--dry-run` que distinga "instalado" de "no instalado"
(`npx playwright install --dry-run` imprime lo mismo en los dos casos). Los mensajes de error
explican para qué se necesita cada uno y cómo instalarlo, incluyendo el dato que se hubiera perdido
si no quedaba escrito en algún lado: en esta máquina se resolvió con `brew install libpq` (queda
keg-only en Homebrew/Linuxbrew, no se symlinkea solo al PATH).

**Alternativas:** dejar que el runner fallara en el paso 3 y documentar el prerrequisito solo en el
README — descartado porque no evita el daño, solo lo explica después de que ya ocurrió, que es
justo el problema que se estaba corrigiendo. Verificar los navegadores mirando si existe
`~/.cache/ms-playwright` — descartado: ese path no es estable (depende de `PLAYWRIGHT_BROWSERS_PATH`
y de la versión instalada) y no confirma que el binario realmente funcione, solo que algo se
descargó alguna vez.

**Consecuencia:** el paso 0 ahora tarda ~1 segundo más (lanzar y cerrar Chromium), aceptable frente
al costo de un reset + seed desperdiciados. Verificado provocando la falla de verdad: con `psql`
sacado del PATH, el comando abortó antes de llamar a `supabase status` o a `db reset`, y
`public.leads`/`public.lead_portal_access` quedaron con el mismo conteo y los mismos
`failed_attempts` que antes de la corrida.

## 2026-09-14 — El número de lote y el VIN parcial se retiran de la vitrina, quedan solo en el mapper

**Contexto:** pedido explícito del dueño: ni el número de lote ni el VIN (aunque ya viajaba
enmascarado, `left(vin,3) ‖ '·····' ‖ right(vin,4)`) se publican más en el sitio — nada de los dos
puede llegar al HTML ni al payload de Flight de ninguna ruta. Los puntos de entrada eran la columna
«Lote» de la vista Tabla del catálogo (`tabla-vehiculos.tsx`/`tabla-vehiculos-encabezado.tsx`), el
badge de `galeria.tsx` (`'use client'`, recibía `lote` como prop — la deuda de `Asesor.whatsapp`
que anota `docs/ESTADO.md` (Deuda aceptada), pero pagándose de verdad), la cabecera de
`panel-accion.tsx`, las filas «Lote»/«VIN» de `tabla-tecnica.tsx`, y dos más encontrados en el
barrido: la tarjeta flotante de `home/hero.tsx` y la cabecera de columna de `comparar/tabla-
comparacion.tsx`.
**Decisión:** `lote` y `vinParcial` salen enteros de `Vehiculo` (las tres variantes, `entities/
vehiculo/tipos.ts`) y de `entities/vehiculo/mapper.ts` — el único archivo del repositorio que conoce
los nombres de columna de `web.vehiculos` —, no solo de los componentes que los mostraban. No se
tocó la migración: la vista sigue devolviendo `lote`/`vin_parcial` a nivel de base, el mapper
simplemente deja de leerlos.
**Alternativas:** dejar los dos campos en `Vehiculo` y confiar en que cada Server/Client Component
nuevo recuerde no imprimirlos — descartado explícitamente, es la misma forma de deuda que ya paga
`Asesor.whatsapp` (campo sensible viajando por inercia hasta que alguien lo nota), y acá `galeria.tsx`
ya demostraba el riesgo real: al ser `'use client'`, `lote` viajaba en el payload de Flight aunque
solo se usara para un badge de texto. Sacar el campo del dominio es más simple que auditar cada
componente presente y futuro, y hace la garantía verificable por TypeScript: un componente que
intente leer `vehiculo.lote` ya no compila, en vez de depender de que alguien lo note en review.
**Consecuencia:** la columna «Lote» de la tabla desaparece con su encabezado. Era el único punto de
entrada a `orden: 'recientes'` desde un `<th>` (`docs/DECISIONES.md`, 2026-09-11, «la columna "Lote"
de la tabla ordena por `recientes`»); ese criterio sigue alcanzable sin cambios desde `SelectorOrden`
(el `<select>` de orden, que ya lista los seis criterios de forma independiente), así que no hay
pérdida de funcionalidad, solo un encabezado de tabla menos. El candado nuevo,
`src/shared/lote-vin-retirado.test.ts`, vigila `entities/vehiculo/tipos.ts` y `mapper.ts` en vez de
grepear la palabra «lote» en todo `src/`: esa palabra también es el término genérico del sitio para
"un vehículo del catálogo" (`LoteVehiculo`, "48 lotes"...) y una búsqueda amplia solo daría falsos
positivos; el portal (`entities/portal/`), fuera de alcance de esta tarea, sigue mostrando los dos
campos a su propio cliente autenticado. `docs/SUPERFICIE-PUBLICA.md`, `.claude/rules/superficie-
publica.md` y la línea de «Nunca» de `CLAUDE.md` sobre el VIN quedan actualizados en el mismo
commit para no declarar publicable lo que ya no se publica.

## 2026-09-14 — `esDispositivoMovil()`: `user-agent`, no un hecho, y por qué es aceptable acá

**Contexto:** `vista` (tabla/rejilla/lista) y el panel de filtros (lateral/drawer) necesitan un
default que dependa del dispositivo, y el servidor no tiene viewport. `headers()` es la única señal
disponible del lado del servidor antes del primer paint — no hay forma de preguntarle al navegador
el ancho de pantalla sin JavaScript, y `.claude/rules/secciones.md` pide justo lo contrario a un
`resize` en cliente: no renderizar dos variantes y esconder una.
**Decisión:** `shared/dispositivo.ts` matchea `user-agent` contra
`/Android|iPhone|iPod|Mobile|Windows Phone/i`. Un iPad queda del lado de "escritorio" a propósito
— iPadOS reporta un UA de escritorio desde la versión 13, así que tratarlo como móvil sería
inconsistente con lo que Apple ya decidió. Un `?vista=` explícito en la URL manda siempre, en
cualquier pantalla — la heurística **nunca** le gana a una elección real del visitante, solo llena
el silencio de cuando no hay ninguna.
**Alternativas:** `sec-ch-ua-mobile` (User-Agent Client Hints) — descartada porque Safari y Firefox
no la mandan, así que la cobertura real sería peor que `user-agent`, no mejor. Renderizar las dos
variantes (panel de escritorio + drawer, tabla + rejilla) y esconder una con CSS — la opción que
`.claude/rules/secciones.md` prohíbe explícitamente para `vista` acá, y que se descartó también
para el panel de filtros por el mismo motivo: son dos Client Components con sus propios hooks, no
solo dos bloques de HTML — montar los dos duplica JS de verdad, no solo bytes de marcado.
**Consecuencia:** un navegador de escritorio con un `user-agent` inusual (o spoofeado) puede recibir
la variante equivocada — sin forma de arreglarlo sin JS, ese es el techo de cualquier heurística de
servidor. La degradación es leve: el panel de escritorio sigue siendo usable en una pantalla angosta
(ya lo era antes de esta tarea, con `flex-wrap`), y la tabla sigue siendo legible con scroll
horizontal. Verificado que `headers()` no empeora el prerender: `/vehiculos` y `/a/[handle]` siguen
`◐` (Partial Prerender) antes y después del cambio — `headers()` solo se llama dentro de los mismos
límites de `Suspense` que ya dependían de `searchParams` y ya eran dinámicos, nunca en el shell
estático de la página.

## 2026-09-14 — El drawer de filtros descarta lo pendiente al cerrar, desmontando el formulario

**Contexto:** el panel de filtros (sesión anterior) acumula ediciones en un estado local
(`useFiltrosPendientes`) que solo llega a la URL con «Ver resultados». Dentro de un `Drawer` que se
abre y cierra repetidas veces sin desmontarse, ese mismo estado sobreviviría a un cierre por Escape
o por tocar el fondo — reabrir el drawer mostraría un cambio a medio hacer de la vez anterior, no la
URL real.
**Decisión:** `filtros-catalogo-movil.tsx` solo monta `ContenidoDrawerFiltros` (que es quien llama
a `useFiltrosPendientes`) mientras `abierto` es `true` — `{abierto && <ContenidoDrawerFiltros ... />}`
como hijo del `Drawer`. Cada apertura es un montaje nuevo del hook, así que `pendiente` siempre
arranca igual a la URL aplicada en ese momento, sin importar qué había pendiente la vez anterior.
**Alternativas:** una `key` que cambie en cada apertura, sobre un `ContenidoDrawerFiltros` montado
siempre — funciona igual pero es más código para el mismo resultado: el montaje condicional ya
fuerza el remonte por sí solo, no hace falta la `key` además. Sincronizar con un `useEffect` que
resetee `pendiente` al detectar `abierto: true → false` — descartado por el mismo motivo que la
sesión anterior descartó un `useEffect` para sincronizar `pendiente` con la URL: el patrón de
"ajustar estado durante el render" (o acá, "no montar el estado") es más simple y no depende de que
el efecto corra antes de que el visitante reabra.
**Consecuencia:** el `<dialog>` en sí (`shared/ui/drawer.tsx`) nunca se desmonta — solo su
contenido —, así que la transición de salida (`transform`, `@starting-style`/`allow-discrete`) sigue
jugando sobre un elemento real. El contenido desaparece al inicio de esa transición, no al final
(el evento nativo `close` es inmediato, no espera a que termine la animación CSS): una caja vacía
sigue deslizándose los ~240ms restantes. Se aceptó el trade-off — no vale la complejidad de retrasar
el desmontaje hasta `transitionend` por una diferencia visual menor a un cuarto de segundo.

## 2026-09-14 — La bandeja de comparación se apila sobre el botón «Filtros» con un offset fijo, no medido

**Contexto:** en móvil, la bandeja de comparación (`BandejaComparacion`, ya `fixed inset-x-0
bottom-0`) y el disparador nuevo del drawer de filtros (`fixed inset-x-0 bottom-0`, `h-12`) quieren
el mismo borde de la pantalla cuando conviven (2 o 3 lotes marcados). Son Server y Client Components
en subárboles distintos de la página — no hay forma directa de que uno sepa la altura real del otro
sin JS.
**Decisión:** el botón «Filtros» tiene una altura fija que nunca cambia (`h-12`, una sola línea de
texto, sin wrap posible). `BandejaComparacion` pasa de `bottom-0` a `bottom-12 md:bottom-0` — apilada
exactamente esa altura arriba del botón en cualquier ancho menor a `md:`, sin necesidad de medir
nada en el cliente ni de coordinar los dos componentes entre sí.
**Alternativas:** `:has()` con combinador de hermano siguiente (`.disparador:has(~ .bandeja)`) para
que el disparador reaccione a la presencia de la bandeja — descartada: los dos viven en subárboles
del servidor distintos (el disparador en `FiltrosCatalogoConOpciones`, la bandeja adentro de
`ResultadosCatalogo`), no son hermanos reales en el DOM, así que el selector no aplicaría sin
reestructurar el layout de la página. Medir la altura de la bandeja en el cliente
(`ResizeObserver`) y pasársela al disparador — descartada por invertir la dependencia (el elemento
más simple, de altura fija, terminaría dependiendo del más variable) y por sumar JavaScript a un
botón que hoy no necesita ninguno más que abrir el drawer.
**Consecuencia:** si algún día el botón «Filtros» cambia de alto (dos líneas de texto, por ejemplo),
hay que actualizar el `bottom-12` de `BandejaComparacion` a mano — no hay ninguna prueba que lo
detecte solo. Es un acoplamiento implícito entre dos archivos, documentado en el comentario de
ambos y acá. `/a/[handle]` no tiene bandeja de comparación, así que no hereda este acoplamiento.

## 2026-09-14 — La cabecera móvil se pliega con CSS puro (`md:`), no con la heurística de dispositivo del catálogo

**Contexto:** el drawer de filtros del catálogo (esta misma sesión, entrada anterior) elige panel de
escritorio o drawer en el servidor llamando a `shared/dispositivo.ts` (`headers()`). La cabecera
vive en el layout raíz, fuera de cualquier `Suspense` — un acceso dinámico ahí saca del prerender no
una ruta, sino el sitio entero, porque el layout raíz envuelve a todas.
**Decisión:** el nav y la tira de utilidades se ocultan con clases `hidden md:block`/`md:hidden`
— el mismo mecanismo que ya usaba la tira de utilidades (antes en `sm:`) — sin llamar a
`esDispositivoMovil()` ni a `headers()` desde `cabecera.tsx` ni desde `app/layout.tsx`. El `Drawer`
de `MenuMovil` es un componente cliente nuevo, pero su contenido cerrado no pesa HTML: un `<dialog>`
sin `[open]` no se pinta.
**Alternativas:** reusar `shared/dispositivo.ts` como en el catálogo, para que el servidor decida de
entrada qué chrome mandar — descartada explícitamente por el motivo de arriba: ahí el costo es una
ruta, acá sería el sitio entero. Ninguna alternativa real: el layout raíz es la excepción donde la
heurística de dispositivo no aplica, así de simple.
**Consecuencia:** en un teléfono ancho en horizontal (≥768px, poco común pero existe) la cabecera
muestra el chrome de escritorio completo en vez del botón de menú — no es una degradación: a esa
anchura el nav de tres enlaces, la tira de utilidades y el texto completo del botón de contacto
entran sin envolver, así que no hace falta el drawer. A diferencia de la heurística de
`user-agent` del catálogo, acá no hay ningún desajuste posible entre "lo que se sirve" y "lo que se
ve": el corte es real CSS respondiendo al ancho real del viewport, no una adivinanza del servidor.

## 2026-09-14 — El botón de contacto no entra al drawer de la cabecera

**Contexto:** con el nav y la tira de utilidades plegados en `MenuMovil`, había que decidir si el
botón de contacto (el único CTA del sitio) lo acompañaba adentro del drawer o se quedaba en la banda
principal.
**Decisión:** se queda en la banda principal, visible a cualquier ancho. Bajo `md:` el texto visible
se acorta a «Contactar» (antes «Contactar asesor») para que quepa junto al logo y al botón de menú
sin que la banda envuelva — mismo botón, mismo `accion`, solo cambia qué `span` muestra `md:hidden`/
`hidden md:inline`. `boton-contactar.tsx` pasa su prop `etiqueta` de `string` a `ReactNode` para
poder recibir esos dos `span` sin duplicar el componente ni tocar ningún otro lugar que lo usa con
un `string` simple (que sigue siendo válido: `ReactNode` lo incluye).
**Alternativas:** meter el botón de contacto dentro del drawer, junto al nav — descartada: es el
único CTA del sitio, y esconderlo detrás de una pulsación adicional en el escenario donde más
importa (alguien que llegó por el celular y quiere contactar ya) va en contra del propósito del
botón. Acortar el texto en vez de mover el botón resuelve el problema real (que no entraba en la
fila) sin pagar ese costo.
**Consecuencia:** el punto que late (`aria-hidden`, `absolute -top-1 -right-1`) sigue ancorado al
mismo botón sin cambios — no hay un segundo lugar que sincronizar. `boton-contactar.tsx` ahora acepta
nodos arbitrarios como etiqueta, así que un futuro llamador podría pasar algo que rompa el contraste
o el tono de voz del sitio si no tiene cuidado — no hay una guarda de tipos para eso, queda a
criterio de quien lo use, igual que ya pasaba con el `string`.

## 2026-09-15 — El cuerpo de las guías deja de renderizarse: el CRM cambió a HTML, el sitio pasa a imprimir

**Contexto:** el CRM (`../crm`) movió `web_articles.body_md` (Markdown) a `body_html`: el editor pasa
a ser un WYSIWYG (Tiptap) que sanitiza y guarda HTML al confirmar, no texto para convertir en
lectura. `web.guias` acompaña el cambio — `cuerpo` se renombra a `cuerpo_html` — y además reemplaza
el `category` de texto libre por un catálogo (`web_article_categories`): la vista suma `categoria`
(slug) y `categoria_etiqueta` (label), y deja de tener sentido el mapa `ETIQUETAS` hardcodeado que
vivía en `entities/guia/categoria.ts`. Migración y razonamiento completo del lado del CRM en
`../crm/docs/DECISIONES.md` (2026-09-15, «Cuerpo de las guías: HTML sanitizado en origen…») — no se
duplica acá, solo lo que cambia de este lado.
**Decisión:** `shared/markdown.ts` (`micromark`) se borra — el sitio ya no convierte nada, imprime
`cuerpo` con `dangerouslySetInnerHTML` tal cual llega. Pero **no confía** en que ese HTML sea seguro:
la clave de servicio, un `psql` o un bug del CRM no pasan por el sanitizador de escritura, y el sitio
no tiene CSP. `shared/html-guia.ts` (`sanitizarCuerpoGuia`) es una segunda pasada, con su propia
allowlist — `sanitizeHtml.defaults.allowedTags` más `h1`/`h2`/`img`, sin `class` ni `style` en ningún
tag, esquemas acotados a `http`/`https`/`mailto`/`tel` — que es de **seguridad** ("nada que ejecute"),
no de edición: más ancha que la del CRM y mucho más estable, no se toca cuando el CRM suma un botón.
`entities/guia/categoria.ts` se borra entero: `mapper.ts` toma `categoria_etiqueta` de la vista
directo como `Guia.categoria`, y `categoria` (el slug) no se baja al dominio, igual que `orden` —
viaja en la vista para cuando la biblioteca filtre por categoría, pero hoy nadie lo usa.
`eslint.config.mjs` gana una policy de `eslint-plugin-boundaries`: solo `shared` puede importar el
paquete `sanitize-html`, para que no aparezca una segunda instancia del sanitizador con su propio
allowlist en otra capa.
**Alternativas:** mantener el editor apuntando a Markdown y sumar GFM en los dos repos — descartada
del lado del CRM (ver su entrada), y acá hubiera significado seguir manteniendo un renderizador que
la decisión de origen elimina a propósito. Aceptar el HTML del CRM tal cual, sin re-sanitizar —
descartada: el sanitizador de escritura protege contra el editor, no contra `service_role` ni un
`psql` directo, y este sitio es exactamente el que sirve esos bytes a un visitante anónimo sin CSP
de por medio. Envolver las tablas en un `<div>` con `overflow-x` — descartada porque exigiría sumar
`div`+`class` al allowlist solo para eso; el desborde en móvil se resuelve con
`.cuerpo-guia table` bajo un `@media` en `design/tokens.css`, sin ampliar superficie del sanitizador.
**Consecuencia:** la relación «allowlist de edición (CRM) ⊆ allowlist de seguridad (acá)» es una
invariante que ningún test de este repositorio puede verificar contra el otro — no hay forma de leer
un archivo de `../crm` desde acá. Si el CRM algún día se sale del superconjunto, el modo de falla es
que una etiqueta desaparece en el sitio y no en la vista previa del CRM: ruidoso y visible, nunca un
XSS silencioso, pero tampoco algo que esta suite detecte sola. Las imágenes intercaladas del cuerpo
nunca pasan por `next/image` (son `<img>` crudas dentro del HTML guardado, como ya pasaba con el
Markdown) — `next.config.ts` no necesitó ningún cambio, su `remotePatterns` ya cubre cualquier bucket
público de Storage por patrón, y de cualquier forma no aplica a `<img>` fuera del optimizador.

## 2026-09-16 — «Puesto en Bolivia» ya es `precio_usd`: la tarjeta de dos niveles no necesita ninguna migración

**Contexto:** el rediseño de la tarjeta de lote pide dos niveles de precio — el de origen chico y
en gris arriba, el costo final puesto en Bolivia grande y en negro abajo, con la etiqueta antes del
número. Hoy `shared/ui/tarjeta-vehiculo.tsx` imprime un solo `formatearPrecioUsd(precioUsd)` sin
etiqueta, y no estaba escrito en ningún lado de qué columna sale cada nivel. Hacía falta contestarlo
contra el esquema del CRM antes de tocar el componente, no después.

**Decisión:** tres respuestas, todas contra las migraciones de `../crm` y contra la base local.

1. **`precio_usd` ya es el costo puesto en Bolivia, en los tres orígenes.** No es el precio en
   origen y no hay que derivarlo de nada. Lo dice el esquema, columna por columna:

   | Origen    | `precio_usd` mapea a                | Qué significa en `public`                                                                                                                                         |
   | --------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `usa`     | `vehicles.public_price_usd`         | Comentario de la columna, literal: «Precio "puesto en Bolivia" que se muestra en la web, en USD. NULL = la ficha dice "Cotizar" […] lo escribe un asesor o admin» |
   | `china`   | `catalog_vehicles.public_price_usd` | «Precio de venta al público en USD. NO confundir con `fob_usd` ni `purchase_price_china`, que son costo y jamás salen de `public`»                                |
   | `oficina` | `office_vehicles.price_usd`         | La tabla es «vehículos que ya están físicamente en la oficina y se venden en plaza»: el vehículo ya está nacionalizado, el precio es en Bolivia por construcción  |

   Los datos lo corroboran: las cuatro filas `usa` con `precio_nota` dicen «Precio estimado, puesto
   en Santa Cruz», y la única fila con `compra_inmediata_usd` la tiene en 18.810 contra un
   `precio_usd` de 30.200 — el puesto en Bolivia está por encima del martillo, que es justo lo que
   tiene que pasar. Entonces el número ancla de la tarjeta es
   `formatearPrecioUsd(vehiculo.precioUsd)` con la etiqueta «Puesto en Bolivia» delante, y se acabó.

2. **El nivel de origen es condicional, no estructural, y solo existe para `usa`.** El único dato
   de precio en origen publicable es `compra_inmediata_usd` (`vehicles.buy_now_price`, el precio de
   compra inmediata de la subasta, ya público en Copart/IAAI). China y oficina **no tienen ninguno**:
   el suyo es `fob_usd`, `purchase_price_china` y `min_price_usd`, las tres en «Lo que nunca sale»
   de `docs/SUPERFICIE-PUBLICA.md`. Así que en esos dos orígenes la tarjeta se queda con un solo
   nivel, y no se inventa uno. `valor_mercado_usa_usd` **tampoco** sirve de nivel de origen: es
   `estimated_retail_value`, lo que cuesta un equivalente sano en el mercado minorista de EE. UU.,
   no lo que cuesta este lote — sigue siendo dato de la ficha, etiquetado como lo que es, no un
   precio.

3. **Sin `precio_usd`, «Consultar precio» ocupa el lugar del ancla**, al tamaño y en el color del
   número que reemplaza. No se promueve el rango de subasta al ancla. En la base local las 8 filas
   `usa` publicadas tienen precio, pero eso es el seed siendo prolijo: de las 66 filas vivas de
   `public.vehicles`, 58 están en un estado con `is_public_listing = false` y **ninguna de esas 58
   tiene `public_price_usd`**. El día que alguien marque un estado más como publicable, el NULL pasa
   a ser el caso mayoritario del catálogo, no la excepción.

4. **El buscador de texto no necesita migración.** `.or()` con tres `ilike` sobre `titulo`, `marca`
   y `modelo` corre en **1,26 ms** de ejecución contra las 26 filas reales — y la planificación de
   la vista unión sola cuesta **5,41 ms**, cuatro veces más que todo lo demás junto. El predicado
   además **baja a las tablas base** (se ve en el `EXPLAIN`: `Filter: (name ~~* '%…%' OR brand ~~*
… OR model ~~* …)` dentro del `Seq Scan on vehicles`), así que un índice sería _utilizable_; es
   que no hace falta. Medido aparte sobre 50.000 filas sintéticas, los tres `ilike` cuestan 56 ms
   en total: ~1 µs por fila. Este inventario está tres órdenes de magnitud lejos de que el filtro
   sea el costo.

5. **Los datos de China y de oficina que pide la tarjeta nueva son copy fijo por origen, salvo
   uno.** Columna por columna:

   | Dato pedido        | Origen  | ¿Existe?                                                                                                                                                                                                                         |
   | ------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | 0 km               | china   | **Sí, derivable de una columna que ya sale.** `condicion` (`catalog_vehicles.condition`) vale `new`/`used`; con `new` la vista fuerza `km` a NULL por un `CASE`. Las 4 filas china son `new`. Es `condicion === 'new'`, no copy  |
   | Garantía           | china   | **No existe.** Ni columna en `catalog_vehicles`, ni campo en `web.ajustes`, ni en `web_settings`. Solo `custom_fields` (jsonb libre), que ninguna vista expone y que está vacío en las 12 filas                                  |
   | Tiempo de llegada  | china   | **No existe.** Ninguna columna de ETA ni de lead time en ninguna de las tres tablas base. `dimensions` y `qty_per_40hq` son datos de contenedor, no de plazo, y no salen                                                         |
   | Revisión           | oficina | **No existe** como columna de inspección. Lo más cercano es `has_plates` (si ya está placado/nacionalizado), que la vista **no** expone                                                                                          |
   | Disponibilidad hoy | oficina | **Sí, pero como filtro de la vista, no como columna.** `web.vehiculos_oficina` exige `status = 'available'`: toda fila que el sitio ve está disponible por construcción. La tarjeta no necesita ningún dato nuevo para afirmarlo |

   O sea: «0 km» sale de `condicion`, «disponible» lo garantiza el `WHERE` de la vista, y garantía,
   tiempo de llegada y revisión son copy fijo por origen escrito en el componente. Ninguno de los
   tres justifica una migración hoy: son promesas del negocio iguales para todo el origen, no
   atributos por vehículo, y meterlos en la base antes de que varíen por vehículo es inventar una
   columna para guardar una constante.

**Alternativas:** _Recalcular el puesto en Bolivia en el sitio_ a partir del precio de subasta —
descartada de entrada por `.claude/rules/precios.md`: correr la fórmula de importación acá publica
el margen, y el motor (`quote_formula_versions`) existe justamente para no hacerlo a mano. _Dejar el
rango de subasta como ancla cuando no hay `precio_usd`_ — descartada: poner `compra_inmediata_usd`
en el lugar del número grande es usarlo «como si fuera el precio», que es la prohibición textual de
la misma regla, y encima le enseña al visitante un número que no incluye flete, aduana ni póliza en
el único renglón que la tarjeta dedica a decir que sí los incluye. _Índice trigram en las tablas
base del CRM_ — descartada por innecesaria a este volumen, y de paso no sería gratis: `public.vehicles`
ya tiene `idx_vehicles_search_trgm`, pero sobre `f_unaccent(lower(name || ' ' || lot))`, una
expresión que un `titulo ilike '%x%'` de PostgREST no puede aparear, así que no se reusa; y el
`titulo` de `web.vehiculos_china` es un `COALESCE`/`CASE` sobre `brand`/`model`/`description`, que
exigiría un índice de expresión calcado. Serían tres índices nuevos en el esquema `public` —
justo lo que este repositorio no puede tocar — para ahorrar un milisegundo. _Columnas nuevas para
garantía, plazo de llegada y revisión_ — descartada por ahora: son migraciones del CRM, y hasta que
el negocio diga que varían por vehículo, el valor es el mismo para todo el origen.

**Consecuencia:** la tarjeta nueva se puede construir **sin tocar la base, sin tocar el mapper y sin
tocar el repositorio**: `Vehiculo` ya trae `precioUsd`, `precioNota`, `compraInmediataUsd`,
`condicion` y `origen`, que es todo lo que los dos niveles necesitan. A cambio, el nivel superior
aparece hoy en **1 de cada 8 lotes `usa`** y en ninguno de los otros dos orígenes (15 de 66 en la
tabla base), así que la tarjeta de dos niveles va a verse como una de un nivel la mayor parte del
tiempo: el diseño tiene que leerse bien sin el renglón de arriba, no tratarlo como el caso normal.
Y queda una deuda anotada: el día que garantía o plazo de llegada dejen de ser iguales para todo el
origen, el copy fijo se vuelve mentira en algunas fichas sin que nada falle ni avise — no hay test
que pueda detectarlo desde este repositorio.

## 2026-09-16 — La tarjeta de lote suma `valorMercadoUsaUsd` al nivel de referencia, y `china` gana color propio

**Contexto:** la entrada anterior de este mismo día decidió que `valorMercadoUsaUsd` **no** entraba
a la tarjeta ("es dato de la ficha, etiquetado, no un precio"). El pedido de esta sesión lo pide
explícitamente ahí, etiquetado «Valor de mercado en EE. UU.», junto a `compraInmediataUsd`
(«Compra inmediata en subasta») — ambos como nivel de referencia, nunca como si fueran el precio del
lote. Medido contra la base local: `valorMercadoUsaUsd` está en 8 de 8 lotes `usa` publicados,
`compraInmediataUsd` en 1 de 8; ninguno de los dos existe en `china` ni en `oficina`.

**Decisión:** se revierte ese punto puntual de la entrada anterior. El nivel de referencia pasa a
admitir hasta dos renglones (uno por dato presente, mismo tratamiento tipográfico para los dos), y
`LoteVehiculo` (`shared/ui/tarjeta-vehiculo.tsx`) suma `valorMercadoUsaUsd`, `compraInmediataUsd`,
`precioNota` y `condicion` — los cuatro ya viven en `Vehiculo` sin ninguna migración, igual que ya
concluía la entrada original. El resto de esa entrada (que `precio_usd` ya es el costo puesto en
Bolivia, y que garantía/plazo/revisión son copy fijo sin confirmar) sigue vigente sin cambios.

De paso, el origen deja de ser un chip gris uniforme: `design/direccion-de-arte.md` («La tarjeta de
lote») define un color por origen (`usa` → `--color-tinta`, ya el default de `.etiqueta`; `oficina`
→ `--color-ok`, reusado del badge afirmativo porque "disponible" es la misma idea que "sí"; `china`
→ `--color-violeta`, token nuevo — medido antes de escribirlo: 8.14:1 sobre papel, mismo orden que
`--color-tinta`) y un chip por origen en la esquina de la foto que antes ocupaban, sin sentido, los
badges de condición de `china`/`oficina` (siempre `null` ahí): «0 km» cuando `condicion === 'new'`
para China, «Disponible» siempre para oficina (garantizado por el `status = 'available'` de la
vista). Los badges de condición de `usa`, que sí llevan dato real, pasan de «SÍ»/«NO» a
`✓ Enciende y anda`/`✕ No enciende` y `✓ Con llave`/`✕ Sin llave` — solo en esta tarjeta; la tabla y
la ficha siguen con el rótulo genérico, que sigue siendo el default de `shared/ui/badge-condicion.tsx`
cuando no se le pasan las etiquetas nuevas (props opcionales, sin romper a nadie más).

**Alternativas:** _Mantener `valorMercadoUsaUsd` fuera de la tarjeta_ — descartada por el pedido
explícito del dueño, y porque a diferencia de `compraInmediataUsd` (1/8) es el dato más común de
`usa` (8/8): dejarlo fuera de la tarjeta y solo en la ficha ocultaba el dato que más a menudo hay
para mostrar. _Un color de origen improvisado sin medir contraste_ — descartado, es exactamente lo
que la sesión de accesibilidad de 2026-09-10 ya identificó como el error a no repetir ("medido, no
recordado"). _Cambiar el rótulo de `BadgeCondicion` globalmente_ — descartado: la tabla
(`tabla-vehiculos.tsx`) y la ficha (`dano-condicion.tsx`) están fuera de alcance de este prompt, y el
componente ya sirve a las dos formas con dos props opcionales en vez de una condicional interna.

**Encontrado de paso, sin tocar:** `.etiqueta` sigue fijando su color fuera de cualquier `@layer`
(`docs/DECISIONES.md`, 2026-09-10, «Cerrar las tres escaladas de accesibilidad»), así que cualquier
combinación `etiqueta` + `text-(--tenue)` **sin** el modificador `!` pierde contra el color por
defecto (`--color-tinta`) sin avisar. El código nuevo de esta sesión usa `!` donde hace falta (la
etiqueta «Puesto en Bolivia») o evita `.etiqueta`/`.dato` por completo con utilidades sueltas (las
cifras de precio) para no depender del orden de capas. El bug preexistente en el estado `null` de
`BadgeCondicion` (`etiqueta text-(--tenue)` sin `!`, así que el guion «—» se pinta en tinta, no en
tenue) y en `badge-cierre.tsx`/`lista-vehiculos.tsx`/otros no se tocó: son consumidores fuera de
alcance de este prompt («Dónde parar»), el defecto es sutil (tinta igual pasa 4.5:1 contra papel, no
es un fallo de accesibilidad) y arreglarlo cambia el render de superficies que el prompt pidió no
tocar.

**Consecuencia:** `shared/promesa-origen.ts` nace con una sola entrada real (`china`); `usa` y
`oficina` quedan en `null` hasta que el dueño confirme garantía, plazo o el contenido real de una
revisión de oficina — sumar cualquiera de los tres es editar esa constante. Cualquier futura sesión
que toque `BadgeCondicion` o el patrón `etiqueta` + color debería grepear `etiqueta.*text-\(--`
primero, no solo `etiqueta.*text-\[color`, que es lo que ya advertía la entrada de 2026-09-10.

## 2026-09-16 — El buscador escapa el valor para PostgREST en vez de sanearlo, y los conteos de faceta suman título y modelo

**Contexto:** el catálogo suma un campo de búsqueda de texto libre sobre `titulo`, `marca` y
`modelo`, con un solo `.or()` de `ilike` (medido en la entrada anterior de este mismo día: 1,26 ms
al volumen real, sin necesitar el índice trigram del CRM, que además es inusable desde PostgREST
por estar sobre una expresión con `f_unaccent`). Dos problemas reales antes de escribir la consulta.

**Decisión 1 — escapar, no sanear.** El valor que tipea el visitante entra crudo en la sintaxis
`or=(columna.operador.valor,...)` de PostgREST: una coma abre una condición nueva, un punto se
confunde con el separador `columna.operador.valor`, y un paréntesis abre o cierra un grupo. En vez
de despojar esos caracteres del término de búsqueda (lo que le cambiaría el significado a quien
busca «Corolla, 2019» o «modelo (importado)»), `entities/vehiculo/busqueda.ts` envuelve **siempre**
el valor en comillas dobles y escapa `\` y `"` adentro — la gramática de escape que la propia
documentación de PostgREST define para esto. Se envuelve siempre, no solo cuando aparece un
caracter especial: es más simple de razonar y un término común como `corolla` da exactamente el
mismo resultado envuelto o no.
**Alternativas:** stripear `,`, `.`, `(`, `)` y `'` del término — descartada, cambia lo que la
persona buscó sin avisarle. Codificar el valor con `encodeURIComponent` antes de mandarlo —
descartada, resuelve el URL-encoding de la petición HTTP (que `fetch`/postgrest-js ya hacen solos)
y no toca el problema real, que es la sintaxis interna de `or=(...)` una vez decodificada.
**Consecuencia:** `titulo.ilike."%a,b%"` es una condición válida y única, sin importar qué ponga el
visitante entre las comillas — verificado con test para coma, paréntesis, punto y comilla doble
(`entities/vehiculo/busqueda.test.ts`). `ilike` sigue sin ignorar acentos (`Camión` no aparece al
buscar `Camion`): es una limitación conocida de Postgres, no de este código, y no se corrige acá —
arreglarla exigiría `unaccent()` en la vista, que es una migración de `../crm` fuera de esta tarea.

**Decisión 2 — el conteo de cada faceta también filtra por `q`.** `contadoresFaceta()` calcula sus
números sobre `proyeccionFaceta()`, una proyección aparte de columnas que no traía `titulo` ni
`modelo` porque ninguna faceta del panel los necesitaba hasta hoy. Sin ellos, activar una búsqueda
dejaría los contadores del panel calculados sobre el inventario completo — mostrando, por ejemplo,
«Toyota (12)» cuando la búsqueda ya bajó el total a 3. Se agregan `titulo` y `modelo` a esa
proyección (`infra/repositorios/vehiculos.ts`) y a `FilaFaceta`/`mapearFilaFaceta`, y
`calcularContadoresFaceta()` filtra cada fila con `coincideBusqueda()` — la misma función de
`entities/vehiculo/busqueda.ts`, evaluada en memoria con `.includes()` en vez de `ilike` en SQL,
pero exactamente el mismo criterio (substring, sin distinguir mayúsculas, sin ignorar acentos): las
dos superficies tienen que estar de acuerdo en qué es "coincidir", o los conteos y los resultados se
contradicen por una razón distinta a la que este cambio arregla.
**Alternativas:** no tocar la proyección y dejar que el panel muestre conteos sin `q` aplicado —
descartada, es exactamente la contradicción que el prompt pidió resolver: un conteo nunca promete un
resultado que el filtro aplicado no va a devolver. Recalcular los conteos con una consulta a la base
en vez de en memoria — descartada, `contadoresFaceta()` ya trae toda la proyección de una sola vez
por diseño (`docs/ESTADO.md`) y bifurcar ese camino solo para `q` duplica el patrón sin necesidad.
**Consecuencia:** `proyeccionFaceta()` trae dos columnas más por fila del inventario completo —
costo despreciable frente al resto de la proyección, y sigue siendo una sola lectura cacheada
(`'use cache'`, `cacheTag('catalogo')`). `q` nunca aparece como una faceta del panel (no tiene
casillas que contar): participa del cálculo de cada faceta existente como un filtro más, igual que
ya hacían `enciendeYAnda`/`tieneLlave`, nunca como el `excluir` de ninguna.

**`vistaEfectiva()` se muda de `app/vehiculos/page.tsx` a `app/_composicion/vista-catalogo.ts`,** y
el interruptor Tabla/Rejilla/Lista (antes una función local `VistaResultados` en la misma página) a
`app/_composicion/vista-resultados.tsx` — los dos ahora tienen dos consumidores (`/vehiculos` y
`/a/[handle]`). Ninguno podía mudarse a `shared/` (que solo puede importar `shared/`, y los dos
dependen de tipos de `features/catalogo/esquemas/filtros.ts`) ni a `features/`/`secciones/` (el
interruptor necesita `TablaVehiculos`/`CasillaComparar`, de `features/`, **y**
`RejillaVehiculos`/`ListaVehiculos`, de `secciones/` — ninguna de las dos capas puede importar a la
otra, así que solo `app/`, la raíz de composición, puede armar los dos). `VistaResultados` gana
`conComparador?: boolean` (default `false`): arma la fábrica de `CasillaComparar` una sola vez y se
la pasa a `TablaVehiculos`/`RejillaVehiculos` solo cuando `/vehiculos` la pide — `/a/[handle]` no
pasa nada y las dos vistas se renderizan sin casilla, tal como pedía el prompt.
**Consecuencia:** `tabla-vehiculos.tsx` deja de importar `CasillaComparar` directamente y pasa a
recibir la misma fábrica opcional que ya usaba `RejillaVehiculos` — mismo contrato en las dos vistas,
y la columna/celda de comparar desaparece del todo (no solo se vacía) cuando nadie la pasa.

## 2026-09-16 — El filtro de precio del panel deja de contradecir a la tarjeta

**Contexto:** el rango de precio del panel filtraba `precio_usd` — el mismo dato que la tarjeta
rediseñada ya muestra etiquetado «Puesto en Bolivia» (`docs/DECISIONES.md`, entrada de la tarjeta) —
pero el panel lo seguía llamando «Precio (USD)», sin decir que es el mismo número. Peor: por
`docs/DECISIONES.md` (2026-09-01, «Filtro de precio del catálogo: nunca oculta lo que no tiene
precio»), un lote sin `precio_usd` nunca se oculta por el rango — decisión que sigue siendo correcta,
la mayoría del inventario de subasta no tiene precio cargado — pero nada en el panel avisaba que
pasaba, así que quien pedía «hasta $us 15.000» recibía lotes en «Consultar precio» sin poder saber
por qué.

**Decisión 1 — renombrar la faceta y su chip.** «Precio (USD)» pasa a «Puesto en Bolivia (USD)» en
`facetas-usa.tsx`, y el chip de `chips-filtro-activo.tsx` antepone la misma etiqueta al rango
(`Puesto en Bolivia: $us X – Y`) en vez de mostrar solo el número. Es el mismo criterio que ya usan
la tarjeta y las etiquetas de orden de precio (`docs/DECISIONES.md`, sesión anterior): si dos
lugares del sitio muestran el mismo dato, lo nombran igual.

**Decisión 2 — una casilla explícita, no un texto ni un ocultamiento.** Se agrega
`incluirSinPrecio?: boolean | null` a `FiltrosVehiculo`/`EstadoUrlCatalogo`
(`parseAsBoolean`, sin `.withDefault()`): `null` (ausente de la URL) sigue significando "incluir" —
ningún comportamiento por defecto cambia, ninguna URL vieja con un rango puesto cambia de resultado
— y solo `false` excluye los lotes sin precio. En el panel aparece como «Incluir lotes sin precio
publicado», tildada por defecto, y solo cuando `precioMin` o `precioMax` está puesto (sin rango, la
pregunta no tiene sentido: todos los lotes se muestran igual). `aplicarRangoPrecio()`
(`infra/repositorios/vehiculos.ts`) bifurca: con `incluirSinPrecio !== false` arma el mismo
`precio_usd.is.null OR (rango)` de siempre; con `false`, aplica `gte`/`lte` puros, que excluyen los
`NULL` por comportamiento nativo de Postgres.
**Alternativas:** una línea de texto que declare que los lotes sin precio están incluidos, sin
casilla — descartada, informa pero no le da control a quien de verdad quiere ver solo lotes con
precio cargado. Ocultar los lotes sin precio del rango — no es una alternativa válida, contradice
`.claude/rules/precios.md` y la decisión de 2026-09-01 directamente. Un chip propio para esta
casilla — descartado: es un modificador del rango, no un filtro independiente, así que quitar el
chip de precio también limpia `incluirSinPrecio` (`chipDePrecio` en `chips-filtro-activo.tsx`); un
chip aparte podría quedar activo sin rango que lo justifique.
**Consecuencia:** `pendientesIguales()` y `CAMPOS_A_LIMPIAR` (`usar-filtros-pendientes.ts`) suman el
campo nuevo para que «LIMPIAR» y "aplicar sin cambios" seguir funcionando igual que con cualquier
otro campo del panel.

**Decisión 3 — separador de miles en los campos de precio, sin tocar `type="number"` en el resto
del sitio.** `<input type="number">` no puede mostrar «15.000»: el navegador exige un string
numérico crudo sin puntuación. Se agrega `CampoPrecioNumero` (`campos-filtro.tsx`), un `input`
`type="text"` `inputMode="numeric"` que muestra `formatearMiles()` (ahora exportada de
`shared/precio.ts`, antes privada del módulo) y descarta todo lo que no sea dígito al escribir.
`CampoNumero` (el genérico, sin formato) queda sin tocar por si algún filtro futuro no monetario lo
necesita.
**Alternativas:** formatear también en el `onBlur` en vez de en cada tecla — descartado por
simplicidad; el campo es corto (como mucho siete dígitos) y el salto de cursor al cruzar un millar
no justifica la complejidad de preservar la posición del caret.
**Consecuencia:** un mínimo mayor que el máximo ya no produce cero resultados en silencio — aparece
un aviso (`El mínimo no puede ser mayor que el máximo.`) bajo los campos mientras la condición sea
cierta, sin bloquear ni cambiar el copy de «Ver resultados» (pendiente de otra decisión, fuera de
esta tarea).

## 2026-09-16 — Lista y Tabla se convierten en variantes de densidad de la tarjeta, no en diseños propios

**Contexto:** el pedido de esta sesión era que Lista y Tabla dejaran de tener su propia idea de
«precio» y de «origen» y pasaran a compartir el ancla de precio, el sistema de color por origen y
los badges declarativos que ya definió la sesión de la tarjeta (`docs/DECISIONES.md`, dos entradas
de 2026-09-16 arriba). Eso obligaba tres decisiones puntuales que no estaban escritas en ningún lado.

**Decisión 1 — el pie de precio se parte en dos piezas exportables, no una sola.** La tarjeta y
Lista muestran referencia+ancla como un bloque contiguo (`BloquePrecioLote`), pero la Tabla los
necesita en dos columnas separadas («Valor en origen», «Puesto en Bolivia»). En vez de duplicar la
lógica de `formatearPrecioUsd`/`formatearMontoUsd` y el caso «Consultar precio» en la Tabla,
`shared/ui/precio-lote.tsx` exporta las dos mitades (`ReferenciaPrecioLote`, `AnclaPrecioLote`) y
el compuesto (`BloquePrecioLote = <><ReferenciaPrecioLote/><AnclaPrecioLote/></>`) para quien no
necesita partirlas.

**Decisión 2 — `ChipEstadoOrigen` también sale de la tarjeta, aunque el prompt solo nombraba el
precio y los badges.** Point 1 del prompt no lo mencionaba explícitamente, pero point 2 (Lista lee
el origen «por color y por su chip de estado») y point 3 (Tabla no muestra «—» en columnas que no
aplican, «igual que la tarjeta») lo requieren los dos. Dejarlo duplicado en tres archivos era
exactamente el error que el prompt pedía evitar («tres implementaciones del mismo precio... dicen
cosas distintas»). Se extrae a `shared/ui/origen-vehiculo.tsx` junto con `ETIQUETAS_ORIGEN` y
`COLOR_ORIGEN`, que ya no hace falta duplicar a propósito en cada consumidor.

**Decisión 3 — en la Tabla, R&A y Llave se funden en una celda con `colSpan={2}` para China y
oficina, no se dejan como dos celdas con «—».** Son estructuralmente `null` ahí (mismo caso que ya
resolvió `.claude/rules/superficie-publica.md` para la ficha). La tarjeta resuelve esto mostrando
un solo chip (`ChipEstadoOrigen`) en el lugar de los dos badges; la Tabla necesita las dos columnas
de todos modos porque `usa` sí tiene dos datos reales, así que se fusionan solo en las filas donde
no aplican, en vez de introducir una columna nueva.
**Alternativas:** repetir el mismo chip en las dos celdas — descartado, dos copias del mismo dato
invitan a que diverjan si alguna vez uno de los dos cambia de condición. Dejar «—»/«—» — es
exactamente lo que el prompt pedía evitar.

**Encontrado y corregido durante la pasada visual, no antes:** el primer intento de evitar que un
badge declarativo (`✓ Enciende y anda`, más largo que el viejo «SÍ») se partiera a mitad de palabra
en la Tabla agregó `whitespace-nowrap` directo en `shared/ui/badge-condicion.tsx`, el componente
compartido. Funcionaba en la Tabla (que tiene scroll horizontal propio para absorber el ancho
extra), pero rompía la Lista a 390px: la columna de identidad ahí mide ~126px, más angosta que un
solo badge sin poder envolver, así que el badge se salía de su caja y se superponía visualmente al
bloque de precio vecino — solo visible con Playwright real, invisible en los tests de componente
(jsdom no mide overflow). Revertido del componente compartido; `whitespace-nowrap` quedó solo en
las dos `<td>` de `CeldasCondicionUsa` (`tabla-vehiculos.tsx`), donde SÍ es seguro.
**Consecuencia:** si algún otro consumidor futuro de `BadgeCondicion` con etiquetas declarativas
vive en un contenedor angosto sin scroll horizontal, tiene el mismo riesgo — el `whitespace-nowrap`
no es una propiedad del componente, es una decisión de cada lugar que lo usa según si puede
absorber el overflow o no.

## 2026-09-16 — El panel de filtros pasa a ancho fijo, y la Tabla pierde la columna «Ubicación»

**Contexto:** a 1440px el panel declaraba `flex-[1_1_250px]` (base 250px, pero con `flex-grow: 1`)
y terminaba ocupando 617.8px de 1440 — le ganaba el reparto a los resultados, que quedaban en
687.8px. La Tabla, con trece columnas sin presupuesto explícito, forzaba `min-width: 1320px` y
«Puesto en Bolivia» quedaba siempre fuera de pantalla sin scrollear, incluso en escritorio grande.
Medido con Playwright antes de tocar nada.
**Decisión:** panel a ancho fijo de 270px (`w-67.5 shrink-0`, sin `flex-grow`). Presupuesto
explícito de columnas para la Tabla (nueve en vez de trece, `table-fixed` + `<colgroup>`), con una
regla dura: «Puesto en Bolivia» nunca se sacrifica. Año y Km se funden en la ficha bajo el título
(pierden columna y flecha de orden propia); Daño y Código de título se funden en «Condición»; R&A y
Llave se funden en una celda. **Ubicación se elimina de la Tabla** — no se funde, se saca — porque
«Puesto en Bolivia» ya incluye flete, aduana y póliza sin importar el estado de origen del lote, así
que ese dato no cambia la decisión de compra a esta densidad, y porque la vista Lista tampoco lo
muestra hoy (la Tabla quedaba como la única vista con esa asimetría).
**Alternativas:** fundir Ubicación en otra celda (por ejemplo, junto a «Cierra») — descartado, son
dos datos sin relación semántica y combinarlos hubiera sido forzado. Mantener las trece columnas y
aceptar que la Tabla siempre scrollee en escritorio — es exactamente lo que el prompt pedía evitar,
y con `min-width: 1320px` tampoco resolvía el problema real (el panel elástico).
**Consecuencia:** Ubicación sigue disponible en la ficha del vehículo y en la tarjeta de Rejilla; si
el dueño la pide de vuelta en la Tabla, es sumar una columna al presupuesto ya documentado en
`design/direccion-de-arte.md`, no reabrir el diseño. Ordenar por Año, Km o «Recién publicados» ya no
tiene encabezado de columna con flecha — solo el `<summary>` de `SelectorOrden`, que además dejó de
ser una lista de seis enlaces en línea (no cabía junto al buscador y el selector de vista en una
sola fila) y pasó a `<details>`/`<summary>` nativo, mismo patrón que cada faceta del panel, cero
`'use client'` nuevo.

## 2026-09-17 — Las fotos de vehículos y avatares dejan `next/image` por `<img>` nativo

**Contexto:** AVIF ya está desactivado en `next.config.ts` por el parche de seguridad de agosto de
2026 (GHSA-2xp9-vwfh-vxw4), así que el optimizador de `next/image` ya solo servía WebP — lo mismo
que sirve Supabase Storage directo, sin el costo de la ruta de optimización de Next ni la necesidad
de mantener `images.remotePatterns` abierto hacia ese bucket.
**Decisión:** las fotos de catálogo (`hero`, `TarjetaVehiculo`, galería de ficha, tabla, comparador,
guías, portal) y los avatares de asesor pasan a `<img loading="lazy" decoding="async">` (o `eager`/
`fetchPriority="high"` en el LCP del hero). `images.remotePatterns` se elimina de `next.config.ts`
porque ya no hay nada que optimizar de forma remota, y con él se elimina
`next.config.test.ts`: el candado existía para que `picsum.photos` no reapareciera fuera del gate
de desarrollo dentro de `remotePatterns`, y sin `remotePatterns` no hay nada que vigilar.
`eslint.config.mjs` apaga `@next/next/no-img-element` en consecuencia. El logo (asset local, no
Supabase) es lo único que sigue en `next/image`.
**Alternativas:** mantener `next/image` con `remotePatterns` solo para el bucket de Supabase —
descartado porque no había ninguna ganancia real sin AVIF, y mantenía superficie de proxy abierto
que auditar.
**Consecuencia:** una fila menos de presupuesto que vigilar a mano (el optimizador de Next dejó de
estar en la ruta), pero las imágenes de catálogo ya no tienen `srcset` automático — si el
presupuesto de imagen empieza a fallar por dispositivo, hay que revisar si conviene generar
variantes de tamaño a mano en vez de reintroducir el optimizador.

## 2026-09-17 — Precio público como rango real (`precio_hasta_usd`/`precio_bob_hasta`), filtro por solapamiento

**Contexto:** el CRM (`../crm`) migró `web.vehiculos` para que `precio_usd` pase a ser el PISO de un
rango real (sellado contra fórmula y tipo de cambio) y sume `precio_hasta_usd` (techo, NULL sin
rango) y `precio_bob`/`precio_bob_hasta` en los tres orígenes (antes solo oficina). El interruptor
`web_settings.show_price_ranges` vive en la base, apagado hoy: mientras esté apagado, las dos
columnas `_hasta` llegan NULL y `precio_usd` sigue significando lo mismo que antes de esta tarea —
confirmado contra la base local, no solo contra el contrato escrito.
**Decisión:** cuatro piezas no obvias.

1. **El filtro de precio del panel deja de comparar contra un solo valor y compara SOLAPAMIENTO de
   intervalos** (`entities/vehiculo/filtro-precio.ts`, nuevo): `precio_usd <= precioMax` (el piso no
   supera el tope pedido) `AND` `precio_hasta_usd >= precioMin` (el techo no queda debajo del
   mínimo pedido). Cuando `precio_hasta_usd` es NULL (switch apagado, o un vehículo cuyo sello no
   coincide), el propio `precio_usd` hace de techo — sin este `OR` de reserva, apagar el switch
   habría roto el filtro `precioMin` para el 100 % del catálogo hoy mismo.
2. **La función vive en `entities/`, no en `infra/repositorios/vehiculos.ts`, aunque solo la usa la
   consulta.** Es pura (recibe `FiltrosVehiculo`, devuelve strings de filtro PostgREST, cero I/O), y
   `infra/repositorios/vehiculos.ts` importa `supabasePublico` a nivel de módulo — testearla desde
   ahí instancia el cliente de Supabase y explota en Vitest por falta de credenciales. Sacarla a
   `entities/` la vuelve testeable sin mocks y sigue la regla del proyecto ("toda función exportada
   de `entities/` lleva test").
3. **`precioBob`/`precioBobHasta` se mueven a `VehiculoBase`** en vez de seguir declarados por
   separado en `VehiculoUsa`/`VehiculoChina`/`VehiculoOficina`: con bolivianos en los tres orígenes
   ya no hay diferencia de tipo entre ellos (antes `usa`/`china` forzaban `precioBob: null` a mano
   en el mapper, que ahora sería directamente incorrecto para dos de los tres).
4. **`compraInmediataUsd` se elimina del dominio entero** (`Vehiculo`, `FilaVehiculo`,
   `DatosPrecioLote`, `LoteVehiculo`, `LoteCierraHoy` y su renglón en `precio-lote.tsx`/
   `panel-accion.tsx`), no solo se deja de mapear. `web.vehiculos.compra_inmediata_usd` pasa a NULL
   siempre en todas las filas — un campo que estructuralmente nunca puede traer dato es código
   muerto, no una rama que "por las dudas" queda funcionando; la columna sigue en la vista (nadie
   tocó la migración) pero ya no tiene ningún lector en este repositorio.
   **Alternativas:** dejar `compraInmediataUsd` en el dominio tipado como `null` en vez de borrarlo —
   descartado, revivir el dato el día que el negocio lo pida es un `git revert`, y mientras tanto es
   una superficie más para desalinear (tipos, fixtures de test, tres componentes) sin ningún beneficio.
   Probar el solapamiento contra la base local de `ip` insertando una fila de prueba o prendiendo el
   switch — descartado: el prompt pide explícitamente no tocar `ip` ni prender el switch, y una
   función pura con un intérprete mínimo del subconjunto de sintaxis PostgREST usado
   (`filtro-precio.test.ts`) fija la semántica sin tocar ninguna base compartida.
   **Consecuencia:** con el switch apagado (hoy) el sitio no cambia una sola línea visible — verificado
   con Playwright contra `pnpm build && pnpm start` con datos reales de la base local. El día que el
   dueño prenda `show_price_ranges`, el sitio ya sabe pintar el rango real y filtrar por solapamiento
   sin ningún otro cambio de código en este repositorio.

## 2026-10-09 — Un error de lectura de asesores se lanza; no se cachea como «no hay asesores»

**Contexto:** `asesorRepositorio.listar()` devolvía `[]` cuando Supabase respondía con error, dentro
de una función con `'use cache'` (`hours`). Una falla momentánea (red, clave mal puesta, vista
inexistente tras una migración) quedaba guardada horas como un equipo vacío y la página mostraba el
estado vacío como si fuera un dato. `porHandle` hacía lo mismo y cacheaba un 404.
**Decisión:** `listar()` y `porHandle()` lanzan `ErrorDeAsesores` (`entities/asesor/errores.ts`) y no
atrapan nada dentro de la función cacheada. Next 16.3.4 cierra el stream de la entrada con el error y
el handler por defecto lo descarta sin guardarlo (`use-cache-wrapper.js#collectResult`,
`cache-handlers/default.js`, el `catch` del `set`), así que la próxima lectura vuelve a consultar.
Quien consume atrapa **fuera** de la función cacheada:

- `/asesores` y el bloque «Equipo» de home (ahora `_composicion/equipo.tsx`, tras su `<Suspense>`)
  muestran `<AsesoresError>`: «No pudimos cargar al equipo en este momento.» + «Reintentar». Distinto
  del vacío real. Antes del mensaje, `await connection()` saca el bloque del shell prerenderizado: sin
  eso, una falla durante el build se congelaría en el HTML estático.
- `generateStaticParams` de `/a/[handle]` atrapa y devuelve `[]`: un error de lectura no tumba el
  build, y cada perfil se resuelve a pedido.
  **Alternativas:** devolver un valor del dominio (`{ ok: false }`) en vez de lanzar — descartado por
  pedido explícito: dentro de `'use cache'` un valor se cachea igual que un `[]`. `error.tsx` global —
  descartado, el proyecto no tiene ninguno y una falla de asesores no justifica tumbar el home.
  **Consecuencia:** `sitemap.ts` y `/a/[handle]` (perfil y metadata) no atrapan: con la base caída
  responden 500 en vez de una respuesta vacía cacheada, y un `next build` contra una base caída falla
  en el sitemap. Es lo buscado, pero cambia el comportamiento. Los demás repositorios con el mismo
  patrón (`ajustes`, `guias`, `preguntas`, `vehiculos`) no se tocaron; ver `docs/ESTADO.md`.

## 2026-10-09 — La vista del catálogo es Rejilla para todos y no se recuerda entre visitas

**Contexto:** sin `?vista=`, el servidor elegía Rejilla o Tabla según el `user-agent`
(`vistaEfectiva()`). Una misma URL de `/vehiculos` devolvía HTML distinto a Googlebot móvil y a un
navegador de escritorio, el esqueleto de carga (una rejilla) no coincidía con la tabla que llegaba
en escritorio, y las pruebas e2e de escritorio y de móvil verificaban cosas distintas para la misma
URL. El dueño pidió Rejilla como vista por defecto y se preguntó si convenía recordar la elección.
**Decisión:** `vista` es `parseAsStringLiteral(VISTAS_CATALOGO).withDefault('rejilla')` y
`app/_composicion/vista-catalogo.ts` desaparece. La vista **no se recuerda**: ni cookie ni
`localStorage`. `createSerializer` de nuqs omite el valor por defecto, así que ningún enlace del
sitio escribe `vista=rejilla`; una URL que llega con él se acepta y se pinta igual, sin redirección.
**Alternativas:** cookie leída en el servidor — vuelve a meter una entrada oculta en el HTML de
resultados (misma URL, HTML distinto según la persona), obliga a escribirla desde una Server Action
o desde `proxy.ts` (acotado a `/mi-vehiculo` a propósito) y pide revisar la política de cookies.
`localStorage` — el servidor no lo ve: la página llegaría en Rejilla y un componente cliente la
cambiaría tras hidratar (salto visible, JS nuevo, una navegación de más), peor que no recordar.
Redirigir `?vista=rejilla` a la URL limpia — un viaje más en móvil para no cambiar nada visible.
**Consecuencia:** misma URL, mismo HTML para cualquier navegador; quien prefiere Lista o Tabla la
elige en cada visita (el tráfico llega de Facebook, TikTok y enlaces de WhatsApp a fichas: la segunda
visita al catálogo es la excepción). `esDispositivoMovil()` queda con un solo uso, el panel de
filtros lateral o en drawer. Si algún día la persona pide que se recuerde, la opción menos mala es
una cookie escrita desde una Server Action con su aviso en la página de cookies, no `localStorage`.

## 2026-10-09 — `/vehiculos` declara una sola canónica, sin query, para todas sus combinaciones

**Contexto:** `/vehiculos` no tenía canónica ni metadata propia: cada combinación de `vista`,
`pagina`, `orden`, `comparar` y filtros era una URL indexable distinta con el mismo inventario
(o un subconjunto de él), y el sitio no tiene todavía páginas de aterrizaje por origen o marca que
justifiquen que un filtro sea contenido propio.
**Decisión:** `<link rel="canonical">` apunta siempre a `/vehiculos`, sin parámetros — los de
presentación (`vista`, `pagina`, `orden`, `comparar`) **y** los filtros (`origen`, `marca`, …). Es
`alternates.canonical` estático en `app/vehiculos/page.tsx`; el dominio sale de `metadataBase`.
**Alternativas:** canonicalizar solo los parámetros de presentación y dejar que cada filtro sea su
propia canónica — descartado: son combinaciones libres de texto (`q`, rangos de precio) que
multiplicarían URLs casi vacías sin una página que las respalde. Leer `searchParams` en
`generateMetadata` para decidir caso por caso — descartado: saca la metadata del shell prerenderizado
y no hay nada que decidir mientras la regla sea «todo a `/vehiculos`».
**Consecuencia:** la señal de indexación se concentra en una URL. La contrapartida es que ninguna
vista filtrada (por ejemplo «Toyota en subasta») puede posicionarse sola: cuando existan páginas de
aterrizaje por origen o marca, esas rutas llevarán su propia canónica y este archivo se revisa.
`/a/[handle]` y las demás rutas no se tocaron.

## 2026-10-09 — El patio de la subasta de EE. UU. se muestra solo en Lista y en la ficha

**Contexto:** la tarjeta de lote pintaba `ubicacion` bajo el título para todos los orígenes. En
`usa` es el patio donde está el vehículo en la subasta (dato ya público en el sitio de la subasta,
`docs/SUPERFICIE-PUBLICA.md`); en `oficina` es la ciudad, y en la Rejilla ya iba además en el chip.
El dueño decidió (decisión 6 de `design/arquitectura-informacion-catalogo.md`) dónde debe verse el
patio.
**Decisión:** el patio de `usa` se muestra en la vista Lista y en la ficha, y en ningún otro
lugar. Se retira de la tarjeta de lote (Rejilla, «Lotes destacados» de la home, «Lotes parecidos»)
y no se agrega a la Tabla. La ciudad de `oficina` sí va siempre, dentro del chip de estado
(«Disponible · Santa Cruz») en las cuatro superficies, y no se repite en otra línea.
**Alternativas:** dejarlo en la tarjeta — descartado: es un dato que no cambia el precio puesto en
Bolivia y ocupaba la línea de contexto que ahora usa la condición. Subirlo también a Tabla — el
presupuesto de columnas ya sacrificó «Ubicación» en esa vista y la regla es no volver a gastar
ancho ahí.
**Consecuencia:** quien explora en la Rejilla ya no ve el patio sin abrir la ficha o cambiar a Lista.
La tarjeta compartida cambió también en la home y en «Lotes parecidos», que la reusan: es un
efecto colateral buscado, no un olvido.

## 2026-10-09 — La vista Lista también lleva casilla de comparar

**Contexto:** `design/direccion-de-arte.md` decía «Lista es para leer, no para comparar» y la fila
entera era un `<Link>`. Quien lee en Lista —sobre todo en el teléfono, donde es la vista con más
datos por lote— tenía que cambiar a Rejilla o Tabla para marcar un lote. Era la decisión 4 de
`design/arquitectura-informacion-catalogo.md`.
**Decisión:** Lista lleva la casilla de comparar, con 44×44 de área de toque, igual que Rejilla y
Tabla. Para que la casilla no quede anidada, la fila deja de ser un `<Link>` y pasa a un enlace
estirado en el título (`after:absolute after:inset-0`) con la casilla como hermana. `/a/[handle]`
sigue sin bandeja de comparación y su Lista no recibe casilla.
**Alternativas:** dejar Lista sin casilla — descartado por lo dicho arriba. Mantener la fila como
`<Link>` y poner la casilla fuera de la fila — rompe la alineación en estrecho, donde la casilla va
al pie junto al precio.
**Consecuencia:** el enlace estirado se ancla a la fila (`li` posicionado), no a una celda: tocar el
precio o la condición abre la ficha, como antes. La casilla es un enlace de servidor (cero JS nuevo:
`/vehiculos` se mantiene en 75 KB). Se tocó una decisión escrita en el documento de dirección de
arte, corregida en el mismo commit.

## 2026-10-09 — Las subastas vencidas se mandan al final del catálogo como «Cerrada»

**Contexto:** no se pudo determinar si `web.vehiculos` deja de publicar un lote `usa` cuando pasa su
`fin_subasta_utc`. Con el orden por cierre ascendente, un lote vencido sale **primero** del
catálogo, delante de las subastas que sí se pueden pujar. La base demo local lo confirma: 4 de 8
subastas están vencidas. Era la decisión 5 de `design/arquitectura-informacion-catalogo.md`.
**Decisión:** con `orden = cierre` cada página se agrupa con `agruparPorRemate()` (función pura
sobre `estadoRemate`) en «Subastas abiertas», «Inventario sin remate» y «Subastas cerradas», y un
lote vencido va siempre al último grupo, con el texto «Cerrada» en `--tenue` y sin cuenta regresiva.
Un grupo vacío no se muestra y con un solo grupo no hay encabezado. Con cualquier otro orden no se
agrupa. Se le pide al CRM que la vista los excluya; mientras tanto el sitio se defiende solo.
**Alternativas:** dejarlos donde los pone el orden del servidor — descartado, el catálogo abre con
lotes imposibles de pujar. Ocultarlos en el sitio — un lote que el CRM sigue publicando y la
persona ve en la ficha desaparecería del catálogo sin explicación. Dos listados con paginación
propia — romperían el conteo, los filtros y el orden por precio, y duplicarían la consulta.
**Consecuencia:** el reparto es **por página**, no global: con 12 o más vencidas, la primera página
sigue siendo solo «Subastas cerradas» y las abiertas quedan en las páginas siguientes, porque es el
orden del servidor. Mientras el CRM no las excluya y haya menos de una página de vencidas, el
catálogo abre con subastas abiertas; si crece el rezago, la salida es del repositorio (ordenar
vencidas al final en la consulta), no de la vista.

## 2026-10-09 — Sacar el user-agent de la elección de vista no cambia la caché: la heurística vive en los huecos dinámicos

**Contexto:** antes de decidir la Rejilla por defecto se midió qué ganaba el sitio al dejar de leer
`headers().get('user-agent')` en `vistaEfectiva()`. `/vehiculos` es prerender parcial: cabecera,
`CabeceraCatalogo` y la franja «Puesto en Bolivia» van en el shell estático; filtros, controles y
resultados son huecos dinámicos porque ya esperan `searchParams`. En producción el shell sale de la
CDN (`x-vercel-cache: HIT`, `age` de horas, `vary` sin `user-agent`).
**Decisión:** la vista deja de depender del user-agent **por coherencia, no por caché**: misma URL,
mismo HTML de resultados, esqueleto de carga igual a lo que llega, y una lectura de `headers()` menos.
`esDispositivoMovil()` se queda en el panel de filtros (drawer o panel lateral, pedido explícito del
dueño: nunca los dos a la vez).
**Alternativas:** mantener la heurística «móvil = Rejilla, escritorio = Tabla» — descartada por lo
anterior y porque Googlebot móvil y un navegador de escritorio recibían marcado distinto para la
misma URL. Un `<meta>`/ancho de ventana medido en cliente — peor: JS nuevo y un salto visible.
**Consecuencia:** quien revise «¿esto simplifica la caché?» ya tiene la respuesta medida: no. El
costo de caché de `/vehiculos` no cambió (los huecos siguen siendo dinámicos por `searchParams`).
Si algún día los resultados pasan a cachearse por URL con `'use cache'`, la vista ya no es una
dimensión oculta de la clave. Complementa a «La vista del catálogo es Rejilla para todos…».

## 2026-10-09 — Las tres vistas del catálogo responden al ancho de la columna de resultados, no al de la ventana

**Contexto:** el panel lateral de filtros de 270 px aparece según el user-agent, no según el ancho.
La columna de resultados mide 338 px a 375, **403 a 768**, 874 a 1280 y 1034 a 1920 (medido). Una
media query sobre la ventana no sabe si el panel está: a 768 una tableta con panel tiene menos sitio
que un teléfono sin él.
**Decisión:** Rejilla, Lista, Tabla y el comparador usan container queries nativas (`@container` de
Tailwind v4, sin plugin) sobre la columna, con cuatro tramos: estrecho < 640, medio 640–859, amplio
860–1023, muy amplio ≥ 1024. En el resto de la documentación «móvil / tableta / escritorio» se lee
como esos tramos.
**Alternativas:** breakpoints de ventana con ajustes por «hay panel» — descartado: dos dimensiones
que mantener sincronizadas y un caso (tableta con panel) que nunca cae bien. Medir en cliente con
`ResizeObserver` — JS nuevo para algo que el CSS ya sabe hacer.
**Consecuencia:** una tabla no se parte cuando el panel aparece o desaparece. Los tramos no son los
de `sm:`/`md:` del resto del sitio: quien toque estas vistas razona en ancho de contenedor. Un
elemento que quiera responder al contenedor tiene que ser descendiente del `@container`, no el
elemento mismo (por eso `/comparar` pone el `@container` en un envoltorio, no en la región con scroll).

## 2026-10-09 — La Tabla se ofrece en el teléfono: scroll horizontal con Vehículo fijo y el precio segundo

**Contexto:** a 375 px la Tabla medía 860 px dentro de 338 y «Puesto en Bolivia» quedaba fuera de
pantalla, sin ninguna pista. La decisión previa del dueño era «la tabla sigue existiendo en el
teléfono para quien la pida». Era la decisión 3 de `design/arquitectura-informacion-catalogo.md`.
**Decisión:** cuatro columnas en el mismo orden en todos los anchos — **Vehículo** (fija a la
izquierda, con casilla, miniatura desde medio y título), **Puesto en Bolivia** (segunda, derecha),
**Estado** y **Condición**. «Valor en origen» deja de ser columna y baja, etiquetado, a la celda de
precio; «Condición» y «R&A / Llave» se funden y «Estado» absorbe el chip de stock. En estrecho y
medio la tabla desplaza con una sombra interior de 12 px en el borde derecho (CSS, sin JS); desde
860 px cabe y el `thead` se pega a la ventana. **Ordenar por columna ordena el catálogo entero**: el
encabezado escribe el mismo `?orden=` que el selector y vuelve a la página 1.
**Alternativas:** convertir las filas en tarjetas bajo cierto ancho — duplica la Lista con otra
marca y cambiar `display` de `tr`/`td` le borra la semántica de tabla a VoiceOver. Ocultar la opción
bajo cierto ancho — contradice la decisión del dueño y deja sin destino un `?vista=tabla` compartido
desde un escritorio.
**Consecuencia:** una sola tabla con una sola semántica (caption, `scope`, `rowgroup`) en todos los
anchos, y el dato que decide (vehículo y precio) siempre a la vista. El precio, en estrecho, puede
partirse tras el guion; desde medio, no. El `thead` **no** se pega en estrecho y medio: el contenedor
necesita `overflow-x: auto` y `sticky` se ancla a él, no a la ventana; se acepta, son 12 filas por
página.

## 2026-10-09 — `p { text-wrap: pretty }` de `tokens.css` anula `whitespace-nowrap`: lo que no se parte va en un `div`

**Contexto:** medido en la Tabla (paso 6): el rango de precio seguía partiéndose en dos renglones
con `whitespace-nowrap` en el `<p>`. `design/tokens.css` declara `p { text-wrap: pretty }` **sin
capa**, y una regla sin capa le gana a cualquier utilidad de Tailwind (que vive en `@layer
utilities`), incluida `whitespace-nowrap`. Es el mismo mecanismo que ya se documentó para
`.etiqueta` y el color (2026-09-10).
**Decisión:** el texto que no debe partirse (la cifra del rango, el precio de `/comparar`) va en un
`<div>` o un `<span>`, nunca en un `<p>`. `AnclaPrecioLote` y `CeldaPrecio` ya lo hacen, con su
comentario.
**Alternativas:** quitar `text-wrap: pretty` de `tokens.css` — es el archivo de tokens compartido con
la marca, y `pretty` es lo correcto para párrafos. Usar `!whitespace-nowrap` — funciona pero deja una
trampa para el próximo `<p>` que alguien escriba.
**Consecuencia:** un `<p>` con `nowrap` es un defecto silencioso (no falla ningún test de jsdom, que
no mide texto). La medición real es en navegador; ver `e2e/vistas-catalogo.spec.ts`.

## 2026-10-09 — El enlace estirado de la Tabla cubre solo la celda de Vehículo

**Contexto:** en Lista el enlace estirado del título (`after:absolute after:inset-0`) se ancla a la
fila porque el `<li>` es el ancestro posicionado más cercano, y tocar el precio abre la ficha. En la
Tabla el `<th>` de Vehículo es `sticky` —y por eso posicionado—, así que el pseudo-elemento se ancla
a esa celda y no a la `<tr>`.
**Decisión:** se acepta: en la Tabla, el área que abre la ficha es la celda de Vehículo (foto,
título y línea mono), no la fila entera. Las celdas de precio, estado y condición no son un enlace.
**Alternativas:** poner `position: relative` en el `<tr>` — no ayuda: el bloque contenedor del
pseudo-elemento es el ancestro posicionado **más cercano**, y ese es la propia celda `sticky`. Para
cubrir la fila habría que sacar el enlace de la celda fija, y entonces ya no es el título quien
se estira. Un `onClick` por fila — JS de cliente en una tabla que es Server Component, para un
beneficio chico.
**Consecuencia:** quien toca el precio en la Tabla no abre la ficha; sí lo hace en Lista y en
Rejilla. La casilla de comparar y el enlace conviven porque son hermanos, nunca anidados (verificado
en el HTML crudo por `e2e/vistas-catalogo.spec.ts`).

## 2026-10-09 — El patio de la subasta va en todos los tramos de la Lista, no solo en el muy amplio

**Contexto:** `design/arquitectura-informacion-catalogo.md`, C.4 decía que el patio «va como parte de
la línea 3 en muy amplio». Al construir la Lista (paso 7) la línea 3 es una sola, la misma en los
cuatro tramos, y envuelve renglón a renglón.
**Decisión:** el patio de `usa` es el último segmento de la línea mono (año · km · transmisión ·
combustible · patio) en **todos** los tramos de la Lista. No se hizo una variante «solo muy amplio».
**Alternativas:** ocultarlo bajo 1024 px con una clase por tramo — complica el marcado para
esconder un dato que ya cabe en dos renglones, y quien lee en el teléfono es justamente quien más
se beneficia de la transparencia que motivó la decisión.
**Consecuencia:** consistente con «Lista muestra más datos por lote que la Rejilla en cualquier
ancho». Corrige la letra del documento; la intención (solo Lista y ficha) no cambia.

## 2026-10-09 — La agrupación por remate es por página, y tiene un límite conocido

**Contexto:** con `orden = cierre` el catálogo agrupa en «Subastas abiertas», «Inventario sin
remate» y «Subastas cerradas». La paginación es del servidor (12 por página) y el orden ascendente
por cierre pone primero a los vencidos.
**Decisión:** `agruparPorRemate()` agrupa **la página que llegó**, no el inventario completo. Si una
página empieza a mitad de un grupo, su encabezado se repite: cada página es una lectura completa.
**Alternativas:** dos listados con paginación propia — rompen el conteo, los filtros y el orden por
precio, y duplican la consulta. Ordenar las vencidas al final **en la consulta** — es la salida
correcta si el rezago crece, pero cambia el repositorio y su `'use cache'`.
**Consecuencia:** con 12 o más subastas vencidas, la primera página es solo «Subastas cerradas» y las
abiertas quedan en las siguientes. Hoy (4 vencidas en la base demo) no ocurre. La solución de fondo
es la decisión 5 del dueño: pedirle al CRM que no publique subastas vencidas (ver `docs/ESTADO.md`).

## 2026-10-09 — `/comparar` en cuatro secciones, «No aplica» distinto de «Sin dato», y cuatro campos técnicos nuevos

**Contexto:** el comparador tenía doce filas planas. Un lote de oficina mostraba «—» en «Daño
principal» junto a uno de subasta y se leía «no sabemos», cuando en realidad no existe. El precio
aparecía dos veces (cabecera y última fila) y «Fotos publicadas» no ayudaba a decidir. Era la
decisión 7 del dueño (cuatro campos técnicos nuevos), con recomendación «sí».
**Decisión:** secciones **Precio**, **Disponibilidad**, **Vehículo** y **Condición de subasta**,
cada una un `<tbody>` con `<th scope="rowgroup">`. Un campo estructuralmente nulo por origen dice
«No aplica» y uno que el origen tiene y vino vacío dice «Sin dato». Una fila se oculta cuando **ningún**
lote tiene el dato (todos en «No aplica» o «Sin dato», mezclados o no); una sección sin filas se
oculta. Se suman transmisión, combustible, tracción y motor, que ya existían en el dominio. El
precio sale de la cabecera y vive en la sección Precio; «Fotos publicadas» pasa a la cabecera como
«Ver las N fotos en la ficha». Reglas de borde no obvias: la ubicación de un lote de China es «No
aplica» (no tiene), y un lote de China nuevo sin kilometraje dice «0 km», el mismo criterio que el
chip del catálogo.
**Alternativas:** dejar «—» para todo — es lo que confundía. Texto distinto pero mismo estilo — se
resolvió con el mismo `--tenue` para los dos y la diferencia en la palabra, para no inventar un
tercer tono. Traducir tracción y motor — no hay enum que traducir: en China ya llegan en español
desde la vista del CRM y en subasta/oficina son texto libre («AWD», «2.5L I4»); inventar una
traducción sería peor que mostrarlos tal cual.
**Consecuencia:** las celdas son `{ texto, tipo, urgente }`, no strings: el componente no compara
texto para saber qué estilo usar. `coincide` sigue calculándose sobre el texto formateado, así que
«Sin dato» contra «No aplica» no es una coincidencia. «Ningún valor técnico llega sin traducir» vale
para transmisión y combustible (`etiquetaTransmision`/`etiquetaCombustible`); tracción y motor son
del CRM tal cual.

## 2026-10-09 — `/comparar` en el teléfono: una sola tabla con la columna de etiquetas fija, no un apilado por campo

**Contexto:** con tres lotes a 375 px la tabla mide 448 px en 338. Había que decidir qué hace en
estrecho. Era E.3 del documento de arquitectura de información.
**Decisión:** columna de etiquetas de 112 px fija a la izquierda (`sticky`) y columnas de vehículo
de 112 px mínimo; con 2 lotes (el caso común) cabe sin desplazar, con 3 desplaza y una línea dice
«Deslizá para ver los 3 vehículos». Una sola tabla con la misma semántica en todos los anchos.
**Alternativas:** apilar por campo (etiqueta arriba, valores debajo en una mini-rejilla) — necesita
otra marca para el teléfono o `headers` celda por celda, cuyo soporte en lectores de pantalla es
desparejo. Cambiar `display` de `tr`/`td` — borra la semántica de tabla.
**Consecuencia:** la columna «Agregar otro vehículo» (con menos de 3 lotes) es una columna real de
la tabla, de ancho 0 en estrecho (`<col class="w-0 @min-[640px]:w-auto">`) para que cada `colspan`
siga cuadrando; ahí el enlace pasa al pie. **No se implementaron** la sombra de scroll ni el
`thead` pegado vertical del documento (E.2/E.3): las filas llevan fondo opaco, que tapa la sombra, y
el contenedor con `overflow-x: auto` ancla el `sticky` vertical a sí mismo. Quedan anotados en
`docs/ESTADO.md`.

## 2026-10-09 — El contacto desde `/comparar` es por vehículo, con fuente `listado` y `vehiculoId`, sin migración

**Contexto:** `/comparar` tenía un solo botón de contacto al pie, con `fuente: 'listado'` y sin
vehículo: el asesor recibía el contacto sin saber qué se estaba comparando. `FUENTES_SOLICITUD` es
una lista cerrada que también vive en un `CHECK` del CRM, así que una fuente nueva «comparar» exige
una migración de su lado. Era la decisión 8 del dueño.
**Decisión:** un `BotonContactar` por columna, en una fila `<tfoot>`, ligado a `vehiculoId` **y**
`origen` con `fuente: 'listado'` y `rutaOrigen: '/comparar'`. El esquema `ContextoServidor` y el
RPC `web.solicitar_asesor(p_vehiculo_id, p_origen)` ya lo admiten: verificado contra la migración
del CRM (`../crm/supabase/migrations/20261007120000_esquema.sql`), sin tocarla. `BotonContactar`
gana `ancho="columna"` (llena su celda y deja envolver la etiqueta).
**Alternativas:** fuente `comparar` — migración en `../crm`, descartada por el dueño. Un botón por
fila de la tabla — repetiría el contacto y no diría cuál es el lote.
**Consecuencia:** el RPC resuelve el lote contra `web.vehiculos` (necesita `p_origen` **y**
`p_vehiculo_id`) y arma el mensaje con su nombre; el asesor no ve «comparar» como origen, ve
`listado` con un vehículo. **Límite del lado del CRM, sin tocar:** si el visitante ya tiene una
solicitud abierta, el RPC la reutiliza y devuelve el mensaje con el lote nuevo, pero **la
solicitud guardada conserva el primer vehículo**. Quien contacte por dos columnas seguidas deja
registrado solo el primero. Se anotó en `docs/ESTADO.md` para el CRM.

## 2026-10-09 — La foto de cabecera del comparador se pide inmediata, con dimensiones y con respaldo «Sin foto»

**Contexto:** se vio una foto en blanco en la cabecera de `/comparar` (el Frontier) que **no se pudo
reproducir**: las tres fotos responden 200, `image/webp`, y cargan en Chromium a 375, 768 y 1280. No
se pudo probar WebKit ni listar los despliegues. Causas posibles, de más a menos probable: carga
diferida dentro de un contenedor con overflow en Safari de iPhone; una versión anterior a
`254dab1` con el optimizador de `next/image`; una foto reemplazada mientras `porSlug` seguía
apuntando a la URL vieja. Era la decisión 9 (no bloquea).
**Decisión:** no se espera a reproducirla: el diseño elimina las tres causas a la vez. La foto es
`loading="eager"` y `decoding="auto"` (son tres como máximo y están en la primera pantalla), lleva
`width`/`height` del recorte (128×96), y sin `imagen` se dibuja la lámina punteada con «Sin foto» en
vez de una caja oscura que parece rota. `e2e/comparador.spec.ts` falla si una foto de cabecera no
carga (`naturalWidth > 0`).
**Alternativas:** esperar un dispositivo y una captura para depurar — dejaría el defecto en
producción sin necesidad. Volver a `next/image` — se retiró a propósito (`254dab1`).
**Consecuencia:** si reaparece, el test e2e la habría atrapado en Chromium; en WebKit sigue sin
cobertura automatizada (falta una dependencia del sistema en esta máquina). Queda abierta en
`docs/ESTADO.md` por si alguien la ve de nuevo con navegador, hora y captura.

## 2026-10-09 — Las fotos de Storage se sirven con `no-cache`: se le pide al CRM un `cache-control` largo, no se resuelve acá

**Contexto:** Supabase Storage entrega las fotos de los vehículos con `cache-control: no-cache`
(`cf-cache-status: MISS` en cada pedido): cada visita revalida cada foto. No rompe nada, pero
encarece el LCP de la Rejilla y de la ficha. Era el hallazgo 18 y la decisión 10.
**Decisión:** no se «arregla» en este repositorio. Se le pide al CRM, dueño de los buckets
públicos, que suba las fotos con `cache-control` largo (los nombres de archivo llevan hash, así que
una foto cambiada es otra URL y no hay riesgo de servir una vieja).
**Alternativas:** servir las fotos por un proxy propio con `cache-control` largo — es exactamente
lo que `next/image` hacía y se retiró (2026-09-17), y duplica el ancho de banda. Añadir un
parámetro de versión a la URL — no cambia la cabecera que manda el bucket.
**Consecuencia:** hasta que el CRM lo haga, el LCP móvil de las rutas con foto paga una
revalidación por imagen. Es pendiente del CRM, no de este repositorio (`docs/ESTADO.md`).

## 2026-10-09 — «Mostrar solo lo que cambia» es CSS puro: una casilla nativa y `:has()`

**Contexto:** el comparador necesitaba ocultar las filas donde todos los lotes coinciden, sin sumar
JS (`/comparar` pesa 54–55 KB y el techo es 180).
**Decisión:** una `<input type="checkbox">` nativa dentro de un `<label>` de 44 px de alto, apagada
de entrada, y reglas en `globals.css` sobre `.comparador:has(.solo-cambios:checked)` que ocultan las
filas `[data-coincide]` y los `<tbody>` donde ya no queda ninguna fila que difiera (la fila del
rótulo lleva `data-seccion`). Si coinciden todas, una línea lo dice. Apagada, las filas que
coinciden se siguen distinguiendo por fondo y peso.
**Alternativas:** un Client Component con estado — JS nuevo para algo que el CSS resuelve. Un
parámetro de URL — una navegación por una preferencia de lectura. Ocultar solo las filas y dejar los
rótulos de sección huérfanos — una sección con título y nada debajo parece rota.
**Consecuencia:** cero bytes de JS (el paso no toca ningún módulo cliente) y funciona sin
hidratar. Depende de `:has()`, soportado por todos los navegadores actuales; en uno que no lo
soporte la casilla no hace nada y la tabla queda completa, que es un fallo seguro. Verificado en
jsdom contra las reglas reales de `globals.css` y en Chromium por Playwright.

## 2026-10-09 — `text-wrap: pretty` baja a `@layer base`; `max-width` de `p` se queda donde está

**Contexto:** la entrada «`p { text-wrap: pretty }` de `tokens.css` anula `whitespace-nowrap`» (arriba)
resolvió el bug esquivándolo: lo que no debe partirse iba en un `div`. La dirección «Hoja de remate»
pone precios y cifras en muchos `<p>` y `<dd>`, y esa trampa se iba a repetir.
**Decisión:** en `design/tokens.css`, `text-wrap: pretty` va dentro de `@layer base`. Sin capa le
ganaba a toda utilidad; en la capa base pierde contra `whitespace-nowrap`, `truncate`, `text-balance`
y compañía, y un `<p>` sin utilidades sigue en `pretty`. **Reemplaza** la decisión anterior: un `<p>`
con `nowrap` ya es válido. `max-width: 68ch` de la misma regla **no** se movió.
**Alternativas:** mover el bloque `p` entero — `max-width` pasaría a perder contra `max-w-prose`
(65ch) en 14 `<p>` y se verían 3ch más angostos, un cambio visible que este paso no pedía. Usar
`text-wrap-style: pretty` sin capa — no pisa `text-wrap-mode`, pero deja cualquier `text-balance` o
`text-wrap` del autor perdiendo contra la regla suelta. Quitar la regla — `pretty` es lo correcto
para párrafos.
**Consecuencia:** `max-w-*` sobre un `<p>` sigue sin efecto (los 68ch ganan). Cuando se quiera
arreglar, hay que decidir si esos 14 `<p>` quedan en 65ch. Los tres `div` que esquivaban el bug
funcionan igual y están listados en `docs/ESTADO.md`. La prueba que lo cuida es
`e2e/estilos-base.spec.ts`, en navegador: jsdom no mide texto.

## 2026-10-09 — Colores de condición sobre noche y piso de texto sobre tinta: medidos, sin ajuste

**Contexto:** «Hoja de remate» (`design/ficha-hoja-de-remate.md`) agrega `--ok-sobre-noche` (#8FD9B4)
y `--aviso-sobre-noche` (#F2C77E) para los badges de «Subastas abiertas» y pide medirlos antes de
usarlos; también fija que el texto sobre tinta sale de `--sobre-tinta` (.86) y no del .62 de noche.
**Decisión:** los cuatro tokens entran a `design/tokens.css` con los valores de la ficha, sin
ajustar ningún color: todos llegan a 4.5:1. Medido con la fórmula de WCAG sobre el color compuesto
(canales redondeados a 8 bits, lo que pinta el navegador):

| Texto                 | Fondo                        | Contraste |
| --------------------- | ---------------------------- | --------- |
| `--ok-sobre-noche`    | `--color-noche`              | 11.18:1   |
| `--ok-sobre-noche`    | su color al 24 % sobre noche | 6.36:1    |
| `--ok-sobre-noche`    | su color al 28 % sobre noche | 5.68:1    |
| `--aviso-sobre-noche` | `--color-noche`              | 11.61:1   |
| `--aviso-sobre-noche` | su color al 24 % sobre noche | 6.60:1    |
| `--aviso-sobre-noche` | su color al 28 % sobre noche | 5.90:1    |
| `--sobre-tinta` (.86) | `--color-tinta`              | 6.42:1    |
| papel al .62          | `--color-tinta`              | 4.15:1 ✗  |
| papel al .62          | `--color-noche`              | 7.32:1    |

El .62 **no** alcanza sobre tinta (necesita al menos .66): la ficha tenía razón, y
`contraste-tokens.test.ts` lo deja afirmado para que un cambio de tinta lo avise.
**Hallazgo de paso:** el comentario de `--sobre-tinta` decía «6.9:1 sobre --color-tinta» y el valor
compuesto es 6.42:1 (el 6.9 no corresponde a ninguna pareja de estos tokens). Se corrigió en
`tokens.css`. La tabla de `design/direccion-de-arte.md` (línea 48) repite el 6.9: se corrige en el
paso que la reemplaza por la ficha.
**Alternativas:** subir `--sobre-tinta` a 1 — innecesario con 6.42:1 de margen.
**Consecuencia:** la maqueta usa fondos de badge distintos de los de la ficha: verde de marca
(`rgba(22,112,74,.28)`) para «sí» y `rgba(242,199,126,.12)` para el título. Con el texto de estos
tokens dan 8.78:1 y 9.16:1, también válidos; cuál se construye se decide cuando se hagan las filas,
no aquí.

## 2026-10-09 — Archivo con eje de ancho: woff2 local recortado al español, y el texto sale ~2–3 % más angosto

**Contexto:** «Hoja de remate» necesita `font-stretch` (62..125 %) en los titulares y fija un tope de
110 KB para las fuentes de una ruta. `next/font/google` sí acepta `axes: ['wdth']` para Archivo
(con `weight` omitido), pero Google ignora el recorte de rangos: cualquier `wdth,wght@…` devuelve el
mismo archivo `latin` de 90 104 B (probado con cinco rangos). Con JetBrains Mono (31 340 B) son
121,4 KB, 11 KB sobre el tope.
**Decisión:** `src/app/fonts/archivo-wdth-wght-es.woff2` (78 468 B), cargado con `next/font/local`:
el archivo de Google recortado a los glifos del español (ASCII, Latin-1, comillas, rayas, viñeta,
elipsis, euro, ™, flechas, menos) y a `wght 400..900` × `wdth 62..125`. Total medido de la home:
109 808 B transferidos = **107,2 KB** (antes 64,7 KB). Licencia SIL OFL 1.1 en `OFL.txt`, receta de
regeneración en `LEEME.md`. El recorte es idéntico al archivo de Google: mismas medidas de texto a
siete combinaciones de peso y ancho (razón 1,0000), así que no se pierde kerning.
**Respaldo:** `adjustFontFallback: false` y caras `local()` a mano en `design/tokens.css`. El
respaldo que calculó next/font para el archivo local salió con `size-adjust: 102.8 %` y, además, un
solo ancho; ahora hay uno por ancho (62 %, 80 %, 108 %, medidos) y el de ancho normal con cara
regular y cara en negrita. Ver el comentario de `tokens.css` para las razones.
**Alternativas:** dejar `next/font/google` y aceptar 121,4 KB — rompe el criterio medible del paso.
Recortar también JetBrains Mono — fuera de alcance y ahorra poco. Conservar el archivo viejo
(solo `wght`) para ancho normal y sumar uno con `wdth` para titulares — 144 KB, peor.
**Consecuencias, declaradas:**

- **Cambio visible en todo el sitio.** La versión de Archivo con eje `wdth` es otra que la de solo
  `wght` que servía next/font: a igual peso el texto mide **2,3 % a 3,1 % menos** (el titular de
  `/preguntas` a 700 y 43,5 px: 431,9 → 418,9 px; a 400: 395,9 → 386,9). Hay renglones que cambian
  y varias páginas quedan más bajas: `/` a 1280 px 1733 → 1704; `/como-funciona` a 375 px 3844 → 3760. No se puede tener el eje sin este cambio.
- **Glifos fuera de Latin-1** (`Š` de Škoda, `Ł`, `ő`…) caen al respaldo glifo por glifo; antes
  llegaban con el archivo `latin-ext` bajo demanda. Si aparece una marca con esos glifos, se suma
  un segundo archivo con su `unicode-range`.
- **CLS** (Slow 4G, CPU 4×, mediana de corridas): home igual, 0 en móvil y 0,0002 en escritorio.
  `/vehiculos` en escritorio sube de 0,0009 a 0,0136 (con `Arial` resolviendo, 0,0072 → 0,0216):
  un bloque pierde un renglón al cambiar del respaldo a Archivo. Cuatro variantes del respaldo
  dieron lo mismo ±0,0002, así que no es calibrable por ahí. Sigue muy bajo el 0,1.
- En Android no hay `Arial`: `local(Arial)` falla y el respaldo es `sans-serif` sin `size-adjust`.
  Es así desde antes y no lo cambia este paso.

## 2026-10-09 — La ficha «Hoja de remate» entra a `direccion-de-arte.md` conservando las tablas base

**Contexto:** la ficha dice que «reemplaza» la cabecera, «Tokens», «Movimiento», «El truco»,
«Rupturas declaradas» y «Presupuesto». Pero sus propias frases remiten a lo anterior: «la escala de
siempre» (radios y sombras), «los de siempre» (hover), «mismos valores de `tokens.css`».
**Decisión:** esas seis secciones se reescriben con el contenido de la ficha, y de las tablas
anteriores se conserva lo que la ficha da por vigente y que otras reglas citan: la tabla de colores
y derivados (con los roles de la ficha en la columna de uso), los tres badges de condición, las
alfas sobre fondo oscuro, la escala de radios y sombras, los diámetros de avatar, los hover y el
drawer. La estructura de la home de la ficha sustituye a la lista de bloques anterior, salvo
«cómo funciona», «orígenes» y «equipo», que la ficha dice sin cambios. `--display` sigue rigiendo
los h1 interiores; el titular del hero tiene su rol propio.
**Alternativas:** reemplazar a ciegas — se perdería la tabla de badges, que `.claude/rules/
secciones.md` cita, y los números de contraste que el test recalcula.
**Consecuencia:** la ficha queda marcada «integrada» y no se edita; `direccion-de-arte.md` es la
única fuente. Cinco discrepancias entre la ficha y reglas vigentes quedan abiertas, sin resolver
(ver `docs/ESTADO.md`).

## 2026-10-09 — `--spacing-margen` pasa a `clamp(16px, 3vw, 40px)` en todo el sitio (decisión del dueño)

**Contexto:** el margen lateral tenía tres valores: `clamp(1.1rem, 4vw, 3.2rem)` en el código, 24 px
en el documento anterior y `clamp(16px, 3vw, 40px)` en la ficha «Hoja de remate». Era la
discrepancia (b) de `docs/ESTADO.md`.
**Decisión (del dueño):** el de la ficha, en todo el sitio. Es un solo token: `px-margen` lo usan 37
contenedores y ninguno lo recalcula. Queda 16 px a 375 (antes 17,6), 23 px a 768 (30,7),
38,4 px a 1280 (51,2) y 40 px desde 1334 px (antes 51,2 hasta el máximo).
**Medido** (base demo, Chromium, capturas en `coverage/capturas-home/margen-antes|despues/`): `/`,
`/vehiculos`, `/comparar` con dos lotes, `/asesores`, `/guias` y una guía individual, a 375 y 1280.
Ningún desborde horizontal antes ni después; todos los `px-margen` de cada página dan el mismo
valor; los bordes izquierdos del texto caen en el margen o en el padding interno de un componente
(el único texto en x = 16 a 1280 es «Saltar al contenido», oculto fuera de foco). Las páginas
cambian de alto por reflujo: `/` 7433 → 7382 px a 375; `/vehiculos` 4407 → 4445 a 1280.
**No verificado con datos:** la base demo no trae guías, así que `/guias` y la guía individual se
capturaron en su estado vacío.
**Alternativas:** dejarlo solo en la home — dos márgenes en un mismo sitio desalinean la cabecera
(global) con el hero.
**Consecuencia:** en escritorio el contenido gana 25,6 px de ancho útil; en móvil, 3,2 px.

## 2026-10-09 — El cuerpo se queda en `line-height: 1.7` (decisión del dueño)

**Contexto:** la ficha «Hoja de remate» pedía 1.6 para el cuerpo; el `body` global va en 1.7.
Discrepancia (c) de `docs/ESTADO.md`.
**Decisión (del dueño):** 1.7. Guías y preguntas son lectura larga. Se corrigió la tabla de la
ficha (con una nota: es su única edición después de integrada), la de `direccion-de-arte.md` y la
clase `remate-cuerpo` de `design/tokens.css`, que pasa de 1.6 a 1.7 para no dejar dos interlineados
de cuerpo; ningún componente la usaba, así que no cambia nada en pantalla.
**Alternativas:** 1.6 solo en la hoja de condición — dos interlineados de cuerpo para el mismo rol.
**Consecuencia:** un solo interlineado de cuerpo en todo el sitio.

## 2026-10-09 — `secciones.md` admite la sombra de la hoja, los documentos de 0–4 px y el precio ancla en Archivo (decisión del dueño)

**Contexto:** `.claude/rules/secciones.md` decía «dos sombras y ninguna más», «radios de la escala
de cuatro» y «los datos van en mono»; la ficha agrega una sombra propia de la hoja, documentos casi
rectos con marcas de esquina y un precio ancla en Archivo. Discrepancia (d) de `docs/ESTADO.md`.
**Decisión (del dueño):** se permiten las tres, acotadas: la sombra solo para la hoja, como token
`--shadow-hoja` en `@theme` (así un `shadow-[…]` suelto sigue siendo infracción visible); 0–4 px con
marcas de esquina solo para el plano y la hoja (y marcas de 16 px en la foto de la tarjeta compacta);
Archivo solo para la cifra ancla con `remate-precio-ancla`.
**Alternativas:** describirlas solo en `direccion-de-arte.md` — `revisar` y quien lea la regla las
marcaría como infracción.
**Consecuencia:** la regla nombra las sombras como `--sombra-*` y el código como `--shadow-*`
(ya era así antes); se dejó como estaba.

## 2026-10-09 — La primera mitad de la home sale de una elección cacheada por minutos, no de `connection()`

**Contexto:** el hero, el plano y la franja del reloj dependen de "ahora" (qué subasta sigue
abierta, cuántas cierran hoy). Con `cacheComponents`, leer la hora por request exige
`await connection()` y saca el bloque del shell prerenderizado: el hero —el LCP— pasaría a llegar
en streaming.
**Decisión:** `app/_composicion/portada.ts` (`portadaHome`) lee `listar()` y llama a
`elegirPortada(datos, Date.now())` **dentro** de `'use cache'` con `cacheLife('minutes')` (se
regenera al minuto, vence a la hora), igual que `proximosCierres` ya usaba `new Date()` dentro de su
caché. Devuelve también ese `ahoraMs`, para que el reloj de la franja haga su primer render con el
mismo instante que el servidor. La ruta `/` pasa de 1 h / 1 d a 1 min / 1 h en el build.
**Alternativas:** `connection()` en el hero — LCP en streaming y un hueco de Suspense en la primera
pantalla (CLS). `cacheLife('hours')` — el conteo del hero podría hablar durante una hora de una
subasta ya cerrada. `'seconds'` está prohibido (expira en menos de 5 min y saca la ruta del
prerender).
**Consecuencia:** el conteo del hero puede tener hasta un minuto de antigüedad con tráfico (y hasta
una hora para el primer visitante tras un rato sin visitas: stale-while-revalidate). Lo que no puede
equivocarse no depende de eso: el reloj recibe los instantes absolutos de cierre y salta solo al
siguiente.

## 2026-10-09 — El hero deja las tres promesas; el texto chico va sobre bloque sólido

**Contexto:** `direccion-de-arte.md` decía que las tres promesas en mono «siguen siendo el lugar
donde se declara qué se publica»; la maqueta las quita y el plano lleva cuatro rótulos (Daño,
Título, Condición, Precio). La regla de `--reticula` prohíbe texto de menos de 18 px sobre la
retícula sin bloque sólido, pero la maqueta pone referencia, bajada y botones sobre ella.
**Decisión:** se sigue la maqueta en la estructura (referencia, titular, bajada, dos botones) y la
regla en la ejecución: referencia, bajada y pie del plano llevan `remate-bloque` (tinta sólida con
8 px de aire), y el botón fantasma tiene fondo tinta. El punto vivo del conteo usa
`--color-rojo-claro`, como la maqueta: `--color-rojo` sobre tinta (1.43:1) no se ve.
**Alternativas:** conservar las promesas — suma ~90 px a un hero que ya no entra en la primera
pantalla a 375 px, y repite lo que dicen los rótulos.
**Consecuencia:** la retícula se interrumpe detrás de los textos chicos; a propósito, como una
etiqueta pegada sobre papel milimetrado.

## 2026-10-09 — En la home, la franja del reloj sustituye a la barra de venta (decisión del dueño)

**Contexto:** la barra de venta y la franja mostraban el mismo dato (el próximo cierre).
Discrepancia (a) de `docs/ESTADO.md`.
**Decisión (del dueño):** en `/` queda solo la franja. `BarraVentaConectada` sale de `app/page.tsx`
y **sigue** en `/vehiculos` y en la ficha, sin cambios.
**Qué llevaba la barra y dónde quedó:** «Remate en curso» y el tiempo al primer cierre → el reloj;
sede → la línea del lote en la franja; «N lotes cierran hoy» → el conteo del hero y (paso 5) la
línea del tablero; el enlace a `/vehiculos` → el botón fantasma del hero. La barra **no** llevaba
botón de WhatsApp ni ninguna acción propia: no hay nada que conservar. Lo único que no pasó es
`fechaSubasta` (la fecha en texto que escribe el CRM); la hora de cierre la dice el tablero.
**Consecuencia medida:** la barra aparecía al hidratar y empujaba el hero: CLS de la home 0,10 en
móvil y 0,03 en escritorio antes; 0,0013 y 0,002 con la franja, que viene en el HTML.

## 2026-10-09 — El reloj hace su primer render con el "ahora" del servidor y recibe su contenido ya escrito

**Contexto:** la franja está en el shell cacheado. Un reloj que calcule con `Date.now()` en su
primer render no coincide con el HTML servido (error de hidratación); uno que nazca vacío y aparezca
al montar mueve la primera pantalla (es lo que hacía la barra de venta).
**Decisión:** `RelojFranja` (`secciones/home/reloj-franja.tsx`, 2.008 B, 1.085 con gzip) recibe los
instantes absolutos de cierre (hasta tres) y el `ahoraMs` con que se armó la página; su primer
render usa ese instante, y al montar corrige contra `Date.now()` y sigue cada segundo. El lote y el
precio de cada cierre, y la franja con lote en stock, llegan como nodos ya renderizados por el
servidor (`lote`, `precio`, `sinCierres`): el cliente elige cuál mostrar, no redacta copy. Al vencer
un cierre pasa al siguiente; sin ninguno devuelve `sinCierres`. Los segundos se redondean hacia
arriba: nunca se pinta `00:00:00`.
**Alternativas:** toda la franja como componente cliente (como la barra) — copy en el cliente y
aparición tardía. `suppressHydrationWarning` con `Date.now()` — React no corrige el texto hasta el
primer tic.
**Consecuencias:** (1) hasta que hidrata, el reloj muestra el valor del momento en que se generó la
página (medido: 40 s de atraso con la página recién regenerada; como mucho una hora para el primer
visitante tras un rato sin tráfico). Sin JavaScript queda ese valor fijo. (2) El respaldo en stock
viaja **sin foto** cuando hay cierres: React precarga todo `<img>` que renderiza el servidor aunque
no llegue al DOM, y esa foto (83 KB) le costaba 410 ms de LCP a la del hero en móvil. (3) Con más de
tres subastas abiertas, si las tres primeras vencen antes de que la página se regenere (un minuto),
la franja muestra el lote en stock aunque quede una cuarta abierta.

## 2026-10-09 — La primera pantalla de la home mide `100svh` menos la cabecera, con `--alto-cabecera` fijo

**Contexto:** la ficha pide que cabecera + hero + franja ocupen `min-height: 100svh`. La cabecera
vive en `layout.tsx`, fuera de la página.
**Decisión:** el contenedor de hero y franja lleva `min-h-[calc(100svh-var(--alto-cabecera))]`, y
`--alto-cabecera` es el alto medido de la cabecera: 72 px bajo `md:` y 111 px desde `md:`.
**Alternativas:** mover la cabecera adentro de un contenedor flex de la página — toca `layout.tsx`
y todas las rutas.
**Consecuencia:** si cambia el alto de la cabecera hay que actualizar el token (un `e2e` lo vigila).
Es un mínimo, no un tope: con el titular de la ficha el contenido pasa de una pantalla a 375, 768 y
1280 × 800 (la maqueta también); entra justo a 1920 × 1080.

## 2026-10-09 — Tablero «Subastas abiertas»: hora de cierre fija, sin número de lote, y reemplaza a «Cierran hoy»

**Contexto:** la maqueta dibuja cada fila con una cuenta regresiva viva y «Lote 56013837 · Houston,
TX». La dirección de arte dice que el reloj es uno solo por página, el pedido que el reloj es el
único componente cliente nuevo, y el número de lote no se publica desde el 2026-09-14.
**Decisión:**

- **La fila dice la hora de cierre en La Paz, no una cuenta regresiva:** «Hoy 23:11» (rojiza, con
  punto), «Mañana 01:01» o «mar 13 oct 00:09» (`horaCierreEnLaPaz`, UTC−4 fijo como
  `finDeHoyEnLaPaz`). Es Server Component: cero JS.
- **Sin número de lote:** bajo el nombre van el año y la sede de la subasta.
- **Sale del mismo cálculo cacheado que el hero** (`portadaHome`), no de `connection()`: el «N
  lotes» del tablero y el «N subastas abiertas» del hero no pueden contradecirse, y la sección
  queda en el shell (sin hueco de Suspense que empuje lo de abajo). Costo: una subasta que cierra
  sigue en la tabla hasta que la página se regenera (un minuto con tráfico).
- **Las marcas de condición y de título llevan su propio color al 24 % de fondo**, las tres iguales
  (la maqueta usaba 28 %, 24 % y 12 %, y `--color-rojo` de fondo para el NO). Peor caso medido
  (primera fila con hover): ✓ 5,31:1, título 5,47:1, ✕ 4,73:1. «Sin dato» va en `--sobre-tinta` con
  borde.
- **La tira «Cierran hoy» se elimina** (`secciones/home/cierran-hoy.tsx` y su composición): el
  tablero muestra esos mismos lotes, con más datos.
- **Bajo 900 px cada fila es una tarjeta** (rejilla CSS sobre la misma `<table>`, con `role`
  explícitos para que la semántica sobreviva al cambio de `display`); el `thead` queda para lectores
  de pantalla y daño, título y condición llevan su rótulo en la celda.
- **«Ver todas las subastas» va a `/vehiculos?origen=usa`:** `orden=cierre` es el orden por defecto
  del catálogo y no se escribe en la URL.
  **Alternativas:** cuenta regresiva por fila — otro componente cliente, o filas que mienten con la
  página cacheada.
  **Consecuencia:** el filete rojo de la primera fila es un degradado de fondo de 3 px, no
  `box-shadow` (las sombras son tres) ni un borde que corra el contenido.

## 2026-10-09 — Los respaldos de Archivo nombran también Liberation Sans

**Contexto:** las cinco caras `Archivo Fallback*` de `design/tokens.css` solo decían `local(Arial)`.
Donde no hay Arial (Linux, Android) `local()` falla, la cara no existe y el texto se arma en
`sans-serif` sin `size-adjust`. No se notaba hasta que el hero usó el titular condensado: a 1280 px
ocupaba 5 renglones con el respaldo y 4 con Archivo, y el salto daba CLS 0,11.
**Decisión:** sumar `local('Liberation Sans')` y `local('Liberation Sans Bold')`, que tienen la
métrica de Arial, así valen los mismos `size-adjust`. Medido: con el 70 % que ya estaba, el titular
corta igual que con Archivo en 81 anchos de 320 a 1920 px; CLS de la home 0,002.
**Alternativas:** `font-display: optional` — sin salto, pero el titular condensado no aparecería en
la primera visita con red lenta. Recalcular `size-adjust` — el valor ya era correcto.
**Consecuencia:** Android (Roboto) sigue sin respaldo ajustado. Roboto tiene otra métrica: sumarlo
exige medirlo y darle su propio `size-adjust`, en un dispositivo o con la fuente a mano.

## 2026-10-09 — La franja del reloj entra en la primera pantalla: el hero cede con el alto de la ventana

**Contexto:** el reloj es el truco de la dirección y quedaba bajo el pliegue en todo menos 1920 × 1080:
la franja terminaba en 942 px a 1280 × 720 y 1280 × 800, 979 a 1366 × 768 y 1440 × 900, 1299 a
768 × 1024, 1319 a 375 × 812 y 1330 a 390 × 844. El hero medía por ancho (titular a 7,4vw en cuatro
renglones, foto 16:9 a todo el ancho de su columna) y no miraba el alto.
**Decisión:** se ajusta el hero, no el reloj ni la franja, y no se quita nada de la ficha.

- **Titular limitado por alto:** `min(7.6rem, max(clamp(2.25rem, 11.5vw - .25rem, 3rem), min(7.4vw,
18.3svh - 4.75rem)))`. La recta `18.3svh - 4.75rem` pasa por 55,8 px a 720 de alto y por 7.6rem a
  1080: una ventana alta no cambia. El piso fluido del teléfono es el tamaño más grande que entra en
  dos renglones (a 3rem eran tres).
- **Aire del hero:** `clamp(16px, min(4vw, 3.4svh), 56px)` (antes `clamp(28px, 4vw, 56px)`); entre
  texto y plano, 20 px (antes 40); márgenes internos 12 / 16 / 20 px (antes 16 / 24 / 28).
- **Foto del plano con tope de alto desde 1024 px:** `100svh` menos la cabecera, menos `9.75vw` (el
  alto del reloj) y menos 240 px (aire de la franja y del hero, rótulos y pie). Se recorta
  (`object-cover`), no se angosta: 660 × 244 a 1280 × 720, 660 × 324 a 1280 × 800, sin recorte desde
  1440 × 900.
- **Bajo 1024 px el plano de respaldo es una ficha compacta:** foto a la izquierda (42 %, 4:3),
  rótulos a la derecha en 12 px, pie bajo la foto.

**Medido** (Chromium, build de producción, base demo; fin de la franja / alto de ventana): 720 / 720,
800 / 800, 768 / 768, 900 / 900 y 1080 / 1080 en los cinco tamaños de escritorio del objetivo; también
864 / 864 a 1536 × 864, 900 / 900 a 1600 × 900 y 1024 / 1024 a 768 × 1024. Teléfono: 989 / 812 (1,22)
a 375 × 812, 999 / 844 (1,18) a 390 × 844, 979 / 800 (1,22) a 360 × 800. CLS 0,0007 móvil y 0,001
escritorio (antes 0,0013 y 0,002).
**Alternativas, medidas en el teléfono:** foto en recorte bajo a todo el ancho (343 × 114) con la lista
debajo — 1079 / 812 (1,33) y 1074 / 844 (1,27), no llega a 1,25 ni con la lista a 12 px; la lista en
dos columnas no ahorra nada a 375 px (cada rótulo parte en más renglones: cinco en total, igual que en
una). Un `min(7.4vw, X svh)` solo — para entrar a 720 de alto achica también el titular de 1920 × 1080,
que ya entraba.
**Consecuencias:**

- **En el teléfono el reloj no se ve sin desplazar:** su borde inferior queda en 863 px a 375 × 812
  (la ventana mide 812). Verlo entero exige quitar algo del hero (unos 56 px: la lista de rótulos, el
  pie del plano o la bajada), y eso es decisión del dueño.
- **El elemento LCP del teléfono pasa a ser la bajada** (texto), porque la foto ahora ocupa 144 × 108:
  LCP móvil 876 ms con red de 1,6 Mbps y CPU ×4, pero la foto termina de llegar a los 4,0 s. En
  escritorio el LCP sigue siendo la foto (1016 ms).
- **El tope de la foto depende de tres medidas ajenas** (alto de la cabecera, alto del reloj, alto de
  rótulos y pie). Si cambia alguna, el e2e de la primera pantalla avisa.
- **Fuera del objetivo y sin resolver:** a 1024 × 768 la franja termina en 876 px (el reloj sí se ve
  entero, el precio baja a su renglón), y a 360 × 640 y 320 × 568 pasa de 1,5. El **modo con puntos**
  del plano (foto de perfil, hoy nunca activo) no se tocó: con sus rótulos arriba y abajo mide más y
  hay que volver a medirlo cuando el CRM marque la foto de perfil.

## 2026-10-09 — Hoja de condición: seis celdas fijas por origen, y el sello se calcula por request

**Contexto:** la maqueta dibuja la hoja con seis celdas (entre ellas «Airbags», que `web.vehiculos`
no publica), el lote como «Lote 56013837» y un sello que corre en el cliente («3 h 12 min»). La
dirección dice que el reloj es uno solo por página y que la hoja no agrega JavaScript.
**Decisión:**

- **Las celdas salen de `hojaCondicion` (`entities/vehiculo/hoja-condicion.ts`), seis por origen y
  siempre en el mismo orden.** Subasta: daño principal y secundario, código de título, enciende y
  anda, tiene llave, y **motor** en el lugar de «Airbags». Oficina: kilometraje, transmisión,
  combustible, tracción, negociable, acepta permuta. China: kilometraje, transmisión, combustible,
  tracción, motor, categoría. Un dato ausente dice «Sin dato»; la celda nunca se omite (dentro de un
  origen los campos no se mueven de lugar) y nunca lleva guion.
- **Sin número de lote** (no se publica desde el 2026-09-14): la cabecera dice origen y sede.
- **El sello es un Server Component.** El de una subasta se calcula por request tras `connection()`
  dentro de `<Suspense>` (`app/_composicion/sello-hoja.tsx`), igual que el badge de cierre de las
  tarjetas; el `fallback` es el mismo sello calculado con el "ahora" de la página cacheada, que ocupa
  el mismo lugar. El de un lote en stock no depende de la hora y va en el shell.
- **Formato del tiempo:** «3h 12m», el de `formatearTiempoRestante`, no «3 h 12 min».
- **«Cierra hoy» es el día de La Paz**; si no cierra hoy, día y hora de La Paz («Cierra dom 11 oct ·
  01:42»), con «(hora de La Paz)» para lectores de pantalla. Una subasta que cerró entre que se
  cacheó la página y el request dice «Subasta · Cerrada» en neutro, nunca un contador en cero.
- **El botón de contacto usa la misma acción que el del hero**: la hoja presenta siempre el lote del
  hero (`destacado ?? enStock`), con `fuente: 'boton_general'`, `vehiculoId` y `origen`.

**Medido** (Chromium, base demo y casos forzados por `UPDATE` en la base local): el sello es
`position: static` y `rotate: none` a 375 y 599 px, y `absolute` con `rotate: -5deg` desde 600; no
tapa ningún dato a 375, 600, 640, 700, 768, 1280 ni 1920 (con «Santa Cruz — Patio central», la
ciudad más larga de la demo); ninguna celda desborda ni recorta a 375; contraste mínimo de la
sección 5,34:1 (`✓` sobre `#E7F3ED`), rótulos 5,57:1, apoyo sobre tinta 6,42:1. JS de la home:
57 530 B con la hoja y 57 530 B sin ella. CLS 0,0007 móvil y 0,001 escritorio.
**Alternativas:** calcular el sello con el "ahora" cacheado — con la página servida vieja (hasta una
hora para el primer visitante tras un rato sin tráfico) diría un plazo falso. Un segundo componente
cliente — la dirección lo prohíbe. Omitir la celda sin dato — los campos cambiarían de lugar entre
lotes, que es justo lo que la sección promete que no pasa.
**Consecuencias:**

- El sello no avanza con la pestaña abierta (como el badge de las tarjetas); el reloj de la franja sí.
- **La hoja no sigue al reloj cuando este pasa al siguiente cierre** con la página cacheada: la hoja
  es del lote con que se armó la página, hasta que se regenera (un minuto con tráfico).
- El valor de un sello verde va a 17 px y el de uno rojo a 20: una ciudad larga a 20 px medía 346 px,
  más que la hoja de un teléfono.
- Sin subastas abiertas el título sigue diciendo «Cada subasta, con su hoja» sobre un lote de oficina
  o de catálogo. La tabla de tokens de la ficha la llama «Cada lote, con su hoja»; cuál va en ese caso
  es decisión del dueño.

## 2026-10-09 — Inventario sin remate: seis tarjetas compactas en el orden del listado, y la sección no se dibuja hasta acercarse

**Contexto:** «Lotes destacados» mostraba los seis primeros lotes del listado, subastas incluidas, con
la tarjeta grande, y necesitaba la hora por request para sus badges (`connection()`). La dirección
pide el inventario sin remate aparte, más chico y después de las subastas.
**Decisión:**

- **Selección** (`entities/vehiculo/inventario-sin-remate.ts`): solo oficina y catálogo China, en el
  orden en que llega el listado (`destacado`, después `publicado_en` descendente: el mismo que usaba
  «Lotes destacados»), hasta **seis** tarjetas, sin el lote en stock que ya presenta la hoja. La
  línea de conteo cuenta todo el stock, no las tarjetas.
- **Seis y no ocho:** dos filas completas a 1280 px (tres columnas), tres a 768 (dos columnas); con
  ocho, a 1280 px la última fila quedaba con dos. En el teléfono son seis tarjetas, 1380 px.
- **La tarjeta compacta es una variante de `TarjetaVehiculo`** (`variante="compacta"`), no un
  componente aparte: comparte el tipo `LoteVehiculo`, la línea de contexto y las reglas de precio.
  `LoteVehiculo` gana `detalle`, opcional, que solo lee esta variante.
- **Sale de `portadaHome`** (`stock`), sin `connection()`: el stock no tiene cierre, ningún badge
  depende de la hora, y la sección queda en el shell. La home pierde un hueco dinámico.
- **`content-visibility: auto` en la sección** (`.inventario-sin-remate`, `globals.css`), con
  `contain-intrinsic-size` en el alto medido (1380 / 790 / 670 px). Las fotos son `lazy`, pero Chrome
  precarga toda imagen `lazy` a menos de ~3000 px de la ventana: en un teléfono entraban cuatro (226
  KB) y en escritorio las seis. Sin dibujar la sección, no se piden.

**Medido** (Chromium, build de producción, base demo; móvil 375 × 812 con 1,6 Mbps, 750 kbps, 150 ms
y CPU ×4; escritorio 1280 × 800 con 10 Mbps y 40 ms; mediana de 5, caché vacío):

| Estado                              | LCP móvil      | Foto del hero, móvil | Imágenes, móvil | LCP escritorio | Imágenes, escritorio |
| ----------------------------------- | -------------- | -------------------- | --------------- | -------------- | -------------------- |
| Antes de esta tanda (`8312903`)     | 3572 ms (foto) | 3551 ms              | 4               | 1112 ms (foto) | 8                    |
| Con el reloj en la primera pantalla | 876 ms (texto) | 4016 ms              | 5               | 1016 ms (foto) | 8                    |
| Con la hoja, antes del inventario   | 928 ms (texto) | 2927 ms              | 4 · 224 KB      | 1052 ms (foto) | 8 · 443 KB           |
| Inventario compacto, solo `lazy`    | 904 ms (texto) | 3747 ms              | 6 · 360 KB      | 992 ms (foto)  | 10 · 476 KB          |
| Inventario con `content-visibility` | **900 ms**     | **2441 ms**          | 2 · 133 KB      | **820 ms**     | 4 · 137 KB           |

CLS 0,0007 móvil y 0,001 escritorio en todas las filas desde el paso 1, y 0 al desplazar la página
entera de a 300 px en los cuatro anchos. JS de la home: 57 530 B, sin cambio.
**Lo que dice y lo que no dice el LCP móvil:** bajó de 3,6 s a 0,9 s porque **cambió el elemento**:
desde que el plano es una ficha compacta en el teléfono, lo más grande de la primera pantalla es la
bajada (texto), no la foto. La foto del hero sigue siendo `eager` y de prioridad alta, y termina a
los 2,4 s: 124 KB de JPEG (el sitio sirve la URL del lote tal cual, sin variantes) a 200 KB/s son
0,6 s por sí solos; el resto es lo que baja a la vez (107 KB de fuentes, 57 KB de JS, CSS y HTML).
Para bajarla de ahí hace falta una miniatura del lote (una de 320 × 240 en WebP pesa unos 15 KB) o
fotos más livianas en origen; ninguna de las dos se resuelve en este repositorio.
**Alternativas:** el criterio de `enStock` (oficina antes que China) para ordenar las tarjetas — con
14 unidades en oficina la demo no mostraría ninguna de China, y el título promete las dos. Ocho
tarjetas — fila incompleta a 1280 px. Cargar las fotos con un `IntersectionObserver` propio — otro
componente cliente. Dejar solo `lazy` — la foto del hero terminaba 0,8 s más tarde que antes.
**Consecuencias:**

- Con `content-visibility` el navegador busca dentro de la sección (Ctrl+F) y la lee el lector de
  pantalla igual; lo que cambia es que su alto es una estimación hasta que se dibuja. Un navegador
  que no la conoce dibuja la sección siempre.
- En la base demo las cuatro unidades de China tienen la misma fecha de publicación: su orden entre
  ellas no es estable de una carga a otra.
- El chip de una unidad en oficina con un patio largo («Oficina · Santa Cruz — Patio central») se
  recorta a 340 px de tarjeta; queda entero en `title`.
- `secciones/home/lotes-destacados.tsx` y su composición se borraron.

## 2026-10-09 — La hoja se llama según el lote que muestra (decisión del dueño)

**Contexto:** el título de la hoja de condición decía siempre «Cada subasta, con su hoja», también
cuando, sin subastas abiertas, mostraba un lote de oficina o de catálogo China con su sello verde.
La ficha (`design/ficha-hoja-de-remate.md`) tenía «Cada lote, con su hoja» en su tabla de tokens y
`design/direccion-de-arte.md` el otro: se contradecían.
**Decisión (del dueño):** con un lote de subasta (`origen === 'usa'`) el título es «Cada subasta, con
su hoja»; con un lote en stock (oficina o China), «Cada lote, con su hoja». La línea de apoyo no
menciona subastas («Los mismos campos en todos los lotes, en el mismo lugar.») y queda igual en los
dos casos. La ficha y la dirección de arte dicen ahora lo mismo.
**Alternativas:** un solo título «Cada lote, con su hoja» siempre — pierde la palabra que el
visitante busca cuando sí hay subastas. Decidir por «hay subastas abiertas» y no por el origen del
lote — el lote que presenta la hoja es el del reloj o, sin él, el de stock; el origen es lo que la
hoja muestra de verdad.
**Consecuencia:** el e2e `home-hoja.spec.ts` sigue afirmando el título de subasta (la base demo
trae subastas); el título de stock lo cubre el test de componente.

## 2026-10-10 — Respaldo de Archivo sobre Roboto para Android, con su propio `size-adjust`

**Contexto:** Android no tiene Arial ni Liberation Sans. `local(Arial)` y `local('Liberation Sans')`
fallan, la cara de respaldo no existe y el titular se arma en `sans-serif` (Roboto) sin ajuste: al
llegar Archivo cambia de renglones. Medido en Chromium forzando ese caso con Roboto como respaldo
sin ajuste (`size-adjust: 100%`): CLS 0,12 (peor de 13 anchos de 320 a 1920 px).
**Decisión:** cinco caras gemelas (`Archivo Fallback Roboto` regular y negrita, y `Archivo Fallback
62 / 80 / 108 Roboto`) con `local('Roboto')` / `local('Roboto Bold')`, los mismos
`ascent-override`/`descent-override`/`line-gap-override` de Archivo, y su propio `size-adjust`. Van
**antes** de las de Arial en cada pila: si el sistema tiene Roboto, cuenta la métrica de Roboto aun
si un alias le responde a `Arial`; sin Roboto la cara no existe y la pila sigue como estaba.
**Medido** (Chromium; Roboto 5.3.0 de `@fontsource/roboto` obtenido en un directorio temporal, sin
tocar `package.json`; ancho a 100 px, media de ocho frases del sitio, y entre paréntesis el titular
«El daño, el título y el precio, antes de que pujes.»):

| Cara (ancho / peso)        | Archivo     | Roboto Bold / Regular | Razón (titular) | `size-adjust` |
| -------------------------- | ----------- | --------------------- | --------------- | ------------- |
| 62 % / 760 (titular)       | 1200 (1540) | 1648 (2124)           | 0,729 (0,725)   | **73 %**      |
| 62 % / 800 (títulos)       | 1215 (1553) | 1648 (2124)           | 0,738 (0,731)   | 73 %          |
| 80 % / 800 (título hoja)   | 1497 (1917) | 1648 (2124)           | 0,910 (0,903)   | **91 %**      |
| 108 % / 800 (precio ancla) | 1961 (2515) | 1648 (2124)           | 1,191 (1,184)   | **119 %**     |
| 100 % / 400–500 (cuerpo)   | 1626–1651   | 1623                  | 1,002–1,018     | **101 %**     |
| 100 % / 600–800 (negrita)  | 1675–1818   | 1648                  | 1,017–1,105     | **105 %**     |

El 73 % es la razón del titular redondeada y quedó en el centro de lo que se probó: variando el
valor de 68 a 76 %, el corte de renglones difiere de Archivo en 1 de 81 anchos con 72–73 %, y en 2 a
7 con el resto. El 105 % es la razón de 700 (el medio de 600–800), como el 97,5 % de la cara de
Arial. **CLS del titular al pasar de Roboto a Archivo:** 0,0015 como peor de 13 anchos (320, 360,
375, 390, 412, 480, 600, 768, 1024, 1280, 1366, 1440, 1920 px); 0,0005–0,0015 en todos.
**Lo que no queda cerrado:** entre 1108 y 1120 px de ancho el respaldo con Roboto necesita un renglón
más que Archivo (121 px contra 61) y el CLS es 0,14. Ningún `size-adjust` entre 70 y 76 % cierra esa
ventana: solo la corre (a 71,6 % pasa a 1080–1104 px). Es el mismo tipo de ventana que ya tiene el
respaldo de Liberation con su 70 %: 10 de 41 anchos entre 1108 y 1144 px, y a 1024 y 390 px el CLS
medido con el mismo método fue 0,14 y 0,03.
**Cómo se midió:** la página real, con el titular forzado por CSS a una cara de prueba con los
mismos descriptores (Roboto servido como archivo, porque `local('Roboto')` no existe en este equipo),
y luego quitando el forzado con Archivo ya cargado; el CLS son los `layout-shift` de ese cambio. No
se midió en un teléfono: `local('Roboto')` y `local('Roboto Bold')` no se probaron con el nombre real
de la fuente de Android.
**Alternativas:** sumar `local('Roboto')` a las listas de las caras de Arial — le aplicaría el 70 %
de Arial a Roboto (4 % más angosto de lo que debe). `font-display: optional` — sin salto, pero el
titular condensado no aparecería en la primera visita con red lenta.
**Consecuencias:** `size-adjust` de 80 y 108 por Roboto salen de la medición de anchos, no de una
prueba de cortes de renglón: la hoja y el precio ancla no se renderizan en la base local vacía.

## 2026-10-10 — El reloj entra entero en la primera pantalla del teléfono (decisión del dueño)

**Contexto:** el borde inferior del reloj quedaba en 863 px a 375 × 812 y en 873 a 390 × 844, 51 y 29
px bajo el pliegue (`docs/DECISIONES.md`, «La franja del reloj entra en la primera pantalla»). El
dueño decidió que el reloj se vea entero sin desplazar, sin tocar copy, colores ni jerarquía.
**Decisión:** bajo 600 px, y en este orden, midiendo cada recorte (borde inferior del reloj menos el
alto de la ventana; positivo es lo que falta):

| Recorte (acumulado)                                                               | 360 × 740 | 375 × 812 | 390 × 844 |
| --------------------------------------------------------------------------------- | --------- | --------- | --------- |
| Sin cambios                                                                       | +113,5    | +51,5     | +29,5     |
| (a) quitar el pie del plano                                                       | +76,2     | +9,5      | −17,3     |
| (a) + (b) aire: hero 10 px, entre columnas 12, titular 8, bajada 12, botones 16/8 | +30,2     | −36,5     | −63,3     |
| (a) + (b) + (c) bajada en su primera frase                                        | **−27,6** | −36,5     | −115,5    |

Se aplicó (a)+(b)+(c): el pie del plano (`figcaption`, «Así se publica cada lote · Foto: …») no se
dibuja, el aire vertical del hero baja de 16 a 10 px y el de la franja de 16 a 12 (y 18 a 12 entre
sus bloques), y la bajada se queda en «Cada lote se publica con lo que importa marcado sobre el
vehículo.». La segunda frase sigue en el HTML, con `display: none` bajo 600 px. De 600 px para arriba
nada cambia.
**Medido** (Chromium, build de producción; borde inferior del reloj / alto de ventana):
360 × 740 712 / 740 (antes 854); 375 × 812 718 / 812 (antes 864); 390 × 844 729 / 844 (antes 874);
412 × 915 800 / 915 (antes 860); 768 × 1024 899 / 1024 (igual); 1280 × 720 695 / 720, 1280 × 800
775 / 800, 1366 × 768 743 / 768, 1440 × 900 875 / 900, 1920 × 1080 1055 / 1080 (iguales: la franja
sigue entrando con 25 px de holgura). CLS bajo la red y la CPU de siempre (mediana de 5): 0,0008 a
375 × 812 y 0,0010 a 1280 × 800 y a 360 × 740; con los mismos datos y antes del cambio daba 0,0009,
0,0010 y 0,0010. JS de la home 56 KB, sin cambio.
**Alternativas:** (a)+(c) sin (b) — a 360 × 740 faltaban 18,4 px. (a)+(b) sin (c) — faltaban 30,2.
Un (b) más fuerte en lugar de (c) — no hay más aire que quitar sin juntar los botones.
**Consecuencias:**

- **«Puesto en Bolivia» y el enlace a la ficha quedan bajo el pliegue a 360 × 740** (la franja
  termina en 828 px; a 375 × 812 en 833, también pasa). El objetivo era el reloj, y se cumple.
- El plano ya no dice, en el teléfono, que «así se publica cada lote» ni de qué lote es la foto; el
  `alt` de la foto y los rótulos numerados siguen. Desde 600 px el pie se dibuja.
- **Cómo se midió:** la base local estaba vacía (`public.vehicles` con 0 filas, no se tocó `../crm`),
  así que se midió contra un PostgREST de mentira fuera del repositorio con 4 subastas, 14 lotes en
  oficina y 8 de China (26 lotes). Reproduce a la décima los números que ya se habían medido con la
  base de demostración (854, 864 y 874 px antes del cambio), pero no es esa base.
- El CLS de la home con esos datos ya era 0,0009 a 375 × 812 antes del cambio, no 0,0007: el
  desplazamiento es el cambio de fuente del titular (6 px), el mismo antes y después.

## 2026-10-10 — El precio es un rango o un precio único, según lo que publica el CRM (revierte la del 2026-09-01)

**Contexto:** la decisión del 2026-09-01 («El precio se muestra siempre como rango, calculado en
código») fijaba −10 % / +12 % en `shared/precio.ts` y excluía a propósito una configuración en base
de datos. Desde entonces el CRM pasó a sellar el rango (2026-09-17: `precio_usd` es el piso y
`precio_hasta_usd` el techo, en USD y en Bs) y, el 2026-10-10 (`../crm`, commit `b6c8e1c0`, sin
migración), dejó la «Holgura del rango» configurable por origen en `/configuracion/sitio-web`. Con
holgura 0 publica `hasta = desde` = el piso de la base en la grilla 100/500/1.000. En producción
China ya está en 0. Ver `../crm/docs/precio-publico.md` §4 y `../crm/docs/DECISIONES.md` (2026-10-10).
Con la regla vieja, un lote de China de `$us 14.500` fijo se leía `$us 14.500 – 14.500`.
**Decisión:** el rango se configura en el CRM, por origen, y el sitio lo pinta tal cual.
`formatearPrecioUsd`/`formatearPrecioBob` resuelven en este orden: piso NULL, 0 o que redondea a 0
→ «Consultar precio» (Bs: `null`, nunca `$us 0`); techo mayor que el piso → rango; techo igual →
**un solo número** (`$us 14.500`, `Bs 100.920`); techo menor (dato inválido) → el piso solo, nunca un
rango invertido; techo NULL → el respaldo −10 / +12 %, que es lo que se ve mientras
`web_settings.show_price_ranges` esté apagado. Piso y techo se comparan ya redondeados al entero.
Las constantes `MARGEN_INFERIOR` y `MARGEN_SUPERIOR` **se quedan**, ahora como respaldo.
**Alternativas:** (a) retirar el respaldo cuando se prenda el interruptor — descartado: es la red de
seguridad de un vehículo cuyo sello no coincide, y sacarla deja una tarjeta sin precio por un dato
que el CRM puede volver a dejar en NULL. (b) Pintar un precio único con la leyenda «Desde» —
descartado: el CRM ya decidió que 0 significa «este es el número», y agregar una palabra es
interpretar un dato que el sitio no es dueño de interpretar. (c) Decidir la igualdad en cada
componente — descartado: son once lugares que pintan precio y todos pasan por `shared/precio.ts`;
es la razón por la que ese módulo existe.
**Consecuencias:**

- Con holgura 0 el número publicado es el **piso** de la base, no un precio comprometido. La
  política de cuánto prometer es del CRM (`precio-publico.md` §4); el sitio no la corrige.
- Un precio único es más angosto que un rango: todo ancho medido para el rango (columna de la Tabla,
  tarjeta, hoja) sobra. No hace falta tocar ningún layout.
- El filtro de precio no cambia: `entities/vehiculo/filtro-precio.ts` ya trataba piso = techo como un
  punto (ahora con test: 18.000–18.000 entra con «hasta 18.000» y con «desde 18.000», y no con
  «desde 18.100»).
- Copy público que decía «nunca un precio fijo» (`como-funciona`, etapa 01) y «rango de precio» en
  la descripción por defecto de la ficha se ajustó. **Quedan con la palabra «rango»**
  `app/layout.tsx` (descripción del sitio) y `shared/etapas-proceso.ts` (texto validado con el
  dueño, uno por uno): no son falsos en general y el segundo no se toca sin él.
- Un precio entre 1 y 49 con el techo NULL todavía sale como «$us 0 – 100» (el respaldo no
  cambió). No existe en el inventario; se deja anotado.

## 2026-12-20 — La base de un carril es la foto del CRM, cargada como la única migración (un enlace)

**Contexto:** desde W01, un carril y el CI levantan la foto del esquema que publica el CRM
(`.proyecto/contratos/web-base.sql`) y, encima, el seed de la web. La CLI fijada (2.109.1) manda el
seed en un lote con caché de sentencias: prepara cada `INSERT` antes de que corra el DDL. La foto
cargada como seed cae con `relation "public.quote_depreciation_factors" does not exist
(SQLSTATE 42P01)`. La misma foto entra limpia por `psql`, que es como la carga el CRM, así que el
defecto no es de la foto. Tampoco sirve cargarla por `psql` después del arranque, con migraciones y
seed apagados: el arranque espera a PostgREST, que expone el esquema `web` y responde 503 mientras
ese esquema no exista. El arranque cae.
**Decisión:** `supabase/migrations/00000000000000_foto-del-crm.sql` es un enlace simbólico a
`../../.proyecto/contratos/web-base.sql`. `[db.migrations]` está prendido y `[db.seed]` apunta solo a
`./seed.sql`. Las migraciones corren sentencia por sentencia y antes del chequeo de salud. Así, la
foto entra antes de que PostgREST la busque y el seed después. `scripts/guardas/migraciones.test.ts`
exige que el enlace sea lo único de la carpeta, que apunte a la foto y que el seed no traiga DDL. El
hook de edición bloquea escribir ahí.
**Alternativas:** (a) la foto como seed: cae por el lote. (b) un script que la cargue por `psql`:
cae por el 503. (c) copiar la foto a una migración propia: deja dos copias que se desincronizan, y
sería una migración escrita en la web, que es justo lo que la tarea saca.
**Consecuencias:**

- Una versión nueva de la foto no toca `supabase/`: el enlace la sigue.
- La foto figura en `schema_migrations` como `00000000000000_foto-del-crm`. No es una migración de
  la web, que sigue sin escribirlas (`.claude/rules/migraciones.md`).
- Si una CLI futura manda el seed sin caché, la foto puede volver a cargarse como seed y el enlace
  se borra.

## 2026-12-20 — Las fotos del seed son SVG embebidos

**Contexto:** varios specs piden que la foto de un lote cargue (`naturalWidth > 0`): `home`,
`home-inventario` y `comparador`. Con una URL externa (picsum, como en la base demo del CRM), el CI
sale a internet por datos de prueba, y la foto puede caer o tardar sin aviso. El sitio pinta las
fotos de los lotes con un `<img>` simple, y el mapper no valida la URL.
**Decisión:** cada foto del seed es una URI `data:image/svg+xml` con su ancho y su alto, armada en el
mismo `INSERT`. El Nissan Frontier va sin foto a propósito: es el caso «Sin foto».
**Alternativas:** (a) imágenes en `public/`: suman al presupuesto de imágenes y viajan al sitio de
producción. (b) servirlas desde el storage de la pila local: más piezas para lo mismo.
**Consecuencia:** si las fotos de los lotes pasan algún día a `next/image`, una `data:` no entra en
`remotePatterns`, y hay que revisar este seed.

## 2026-12-20 — El e2e corre en el puerto del e2e del carril, no en el de la app

**Contexto:** el manifiesto (`.proyecto/proyecto.yaml`, bloque 6) da a cada carril un puerto para la
app y otro para el e2e (en el carril a, 9100 y 9310). La build lleva su URL adentro
(`NEXT_PUBLIC_SITE_URL`: canónica, sitemap, OG). Playwright no adopta un servidor ajeno
(`reuseExistingServer: false`).
**Decisión:** `pnpm test:e2e` compila con la URL del puerto del e2e y levanta `next start` ahí.
`pnpm dev` sigue en el puerto de la app. Es como lo hace el CRM, de donde viene
`scripts/test-e2e.mjs`. El CI hace lo mismo con el puerto del e2e de la principal.
**Alternativas:** el puerto de la app, como sugería la spec de W01. Se descartó porque, con un
`pnpm dev` abierto, Playwright aborta por puerto ocupado, y la build quedaría con la URL de
desarrollo adentro.
**Consecuencia:** en un carril se puede tener el sitio abierto en desarrollo mientras corre la suite.

## 2026-12-20 — `pnpm contrato` corre solo contra la base del carril

**Contexto:** `scripts/verificar-contrato.mjs` comparaba las firmas de los RPC con la base de
`SUPABASE_DB_URL`, que en la principal puede ser producción. W01 saca de la web todo lo que habla
con la base remota.
**Decisión:** `pnpm contrato` corre solo en un carril o en el CI. Lee la base con `psql`, dentro del
contenedor del carril, y antes dice contra cuál corre. Se niega si `SUPABASE_DB_URL` apunta a otra.
`pnpm superficie` sigue leyendo la base de `SUPABASE_DB_URL`, porque es el chequeo de antes de
desplegar. Ahora imprime contra qué base corre, sin las credenciales.
**Alternativas:** dejar `contrato` contra `SUPABASE_DB_URL` con un aviso. Se descartó porque el
contrato es lo que promete el `main` del CRM, y la foto del carril es eso mismo.
**Consecuencia:** la web verifica la foto que publica el CRM. Lo que corre en producción lo despliega
el CRM.

## 2026-12-20 — `scripts/` sin las medidas de tamaño del lint

**Contexto:** `scripts/` (carriles, candado, CI, contratos y guardas) viene del kit a través del CRM.
Varias piezas pasan las 300 líneas o la complejidad que el lint de la web le exige a `src/`.
**Decisión:** en `scripts/**/*.{ts,mts}` se apagan `complexity`, `max-lines` y
`max-lines-per-function`. Las reglas que atrapan bugs siguen.
**Alternativas:** partir los archivos. Se separarían de su origen, y cada actualización del kit sería
un merge a mano.
**Consecuencia:** la regla de `CLAUDE.md` «si pasa de 300 líneas, se parte» rige en `src/`, no en
`scripts/`.

## 2026-12-20 — El e2e corre sin reintentos y con un solo worker, también en el CI

**Contexto:** los specs del portal escriben en la base (intentos fallidos, bloqueos, cambio de
clave), y toda la suite comparte una base, la del carril o la de cada bloque del CI. Con
reintentos, un spec que cae de vez en cuando pasa en verde y esconde un fallo real.
**Decisión:** `retries: 0` y `workers: 1`. En el CI, el paralelismo sale de partir la suite en
bloques, cada uno con su runner y su base.
**Alternativas:** varios workers con un acceso de portal por worker. Habría más datos sembrados, y el
seed quedaría atado a la cantidad de workers.
**Consecuencia:** en un carril, la suite completa tarda más. En el CI se reparte en cuatro bloques.

## 2026-12-20 — La copia web del manifiesto declara `consume: [web@1]`

**Contexto:** `.proyecto/proyecto.yaml` es copia del CRM, y su comentario dice que el `consume` de
la web lo escribe ella al fijar su copia.
**Decisión:** la copia de la web dice `consume: [web@1]` en su repositorio. Es la única diferencia
con la del CRM.
**Consecuencia:** cuando el CRM sincronice su copia, trae esa línea. `pnpm contrato:usar` verifica que
`src/**/infra` llame solo lo que fija `web@1`.

## 2026-12-20 — La build del CI levanta su propia pila

**Contexto:** con `cacheComponents`, la build prerenderiza páginas con datos, así que lee la base.
Sin base, el prerender sale vacío y el e2e probaría otro sitio.
**Decisión:** el job `build` levanta la pila (la foto y el seed), compila con las `NEXT_PUBLIC_*` de
esa pila y en el puerto del e2e, y empaqueta la build con su `.env`. Cada bloque del e2e levanta su
propia pila con el mismo seed, y el job falla si sus `NEXT_PUBLIC_*` no son las de la build.
**Alternativas:** compilar en cada bloque, con cuatro builds por corrida.
**Consecuencia:** el prerender lee una base distinta de la que mira el e2e (otra pila, minutos
antes). Por eso las fechas del seed son relativas a `now()` y quedan a horas o días de distancia.

## 2026-12-20 — El seed prende `show_price_ranges`

**Contexto:** con `show_price_ranges` apagado, que es el valor por defecto de la foto, las vistas
dan `precio_usd = public_price_usd` y el sitio pinta el respaldo −10/+12 %. Así no se verían ni el
precio único ni el «hasta» que publica el CRM.
**Decisión:** el seed prende `show_price_ranges` y siembra, en cada lote con precio, el piso, el
techo y el sello: el dólar paralelo y el oficial iguales a los de `app_settings`. Hay precio único,
rango y «Consultar precio».
**Consecuencia:** el respaldo −10/+12 % lo prueban los tests de `shared/precio.ts`, no el e2e.

## 2026-12-21 · El flujo de la web sale del que ya adaptó el CRM

El kit no tiene la cola de integración ni lo que ip necesitó; el CRM sí, y sale del mismo commit del
kit (`.kit/version`). Se trae de `cli-ip-crm` y se recorta: sin migraciones, sin demo, sin e2e de la
noche (`.kit/omitir` dice cada cosa). Las capturas entran al portal con los accesos del seed en vez
de con cuentas.

## 2026-12-21 — El asesor del perfil viaja en la URL de la ficha (`?asesor=`)

**Contexto:** quien abre un vehículo desde `/a/<handle>` vino por esa persona, y el botón de la ficha
lo mandaba a la cola.
**Decisión:** las tarjetas del inventario del perfil enlazan a la ficha con `?asesor=<handle>`, y con
él el contacto es directo (`es_directo`). Lo conservan «Lotes parecidos» y el comparador de la
ficha; cualquier otro enlace lo pierde. El enlace compartido lo conserva. Un handle que no se publica
se ignora sin aviso, y la ficha declara como canónica la URL limpia. `source_path` y la medición
guardan la ruta sin el parámetro: el asesor ya va en la solicitud.
**Alternativas:** cookie o `Referer` — descartados: cambian la ficha sin que se vea en la URL, y la
cookie seguiría atando al visitante cuando llega por otro lado.
**Consecuencia:** un enlace nuevo a una ficha se arma con `shared/ruta-ficha.ts`; si sale de una
pantalla que tiene asesor, se le pasa.
