# Lanzamiento

Todo lo que tiene que ser cierto antes del primer despliegue, en el orden en que hay que
resolverlo. Este documento es una lista, no una ejecución: nada de lo de abajo se corrió desde
acá. Cada ítem dice cómo comprobar que quedó hecho — un paso sin verificación es un paso que
alguien va a marcar como hecho sin haberlo hecho.

Lo que no se pudo comprobar desde este repositorio ni desde `../ip` queda marcado
**[sin verificar]**, en vez de darlo por bueno.

---

## Orden de ejecución

1. [Pedir los cuatro datos de identidad](#1-datos-de-identidad-pedirlos-ya) — es lo que más tarda
   (depende del dueño) y bloquea tres páginas a la vez.
2. [Los cuatro pasos del lado de la base](#2-configuración-del-lado-de-la-base) — sin esto el
   sitio ve cero filas en todos lados.
3. [Variables de entorno en Vercel](#3-variables-de-entorno)
4. [Verificar el contenido mínimo](#4-contenido-mínimo-por-ruta) — las tres rutas dinámicas que
   podían romper el build entero por un catálogo vacío ya están cerradas con código y con test; lo
   que queda es contenido, no riesgo.
5. [Verificación previa al despliegue](#5-verificación-previa-al-despliegue) — lo que corre en
   esta máquina antes de tocar Vercel.
6. [Verificación posterior al despliegue](#6-verificación-posterior-al-despliegue) — lo que solo
   se puede comprobar contra la URL real.
7. [Lo que queda sin poder lanzarse](#7-lo-que-queda-sin-poder-lanzarse)

---

## 1. Datos de identidad — pedirlos ya

`web.ajustes.razon_social` y `web.ajustes.nit` están en NULL en la base real (migración
`20260902030000_web_settings_legal.sql` los agregó vacíos). Mientras sigan así, **las tres
páginas legales que ya existen** (`/legales/cookies`, `/legales/privacidad`,
`/legales/accesibilidad`) muestran el mismo aviso, no el dato:

> Falta cargar razón social y NIT en la configuración. Esta página se completa cuando ese dato
> exista.

(`src/secciones/legales/identidad-legal.tsx:19-22`, la misma plantilla en las tres páginas.) Es lo
primero de esta lista porque una sola respuesta destraba tres páginas al mismo tiempo, y porque
depende del dueño, no de un comando: conviene pedirla mientras se hace el resto.

Datos a pedir, y qué desbloquean:

| Dato                | Bloquea                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------- |
| Razón social exacta | El aviso de las tres páginas de arriba, y (parcial) el aviso legal                          |
| NIT                 | Ídem                                                                                        |
| Domicilio legal     | El aviso legal (además hay que decir si coincide con `web.ajustes.direccion`, la comercial) |
| Titular del dominio | El aviso legal completo                                                                     |

**SQL para cargarlos** (correr desde el repositorio del CRM, sobre `web_settings`, después de que
el dueño responda):

```sql
update public.web_settings
   set legal_business_name = '...',   -- razón social exacta
       tax_id               = '...'   -- NIT
 where id = 1;
```

**Verificación:** con la razón social y el NIT cargados, `web.ajustes.razon_social` y
`web.ajustes.nit` dejan de ser NULL. Confirmarlo sin acceso a la base de producción es posible
contra la API pública, con la publishable key real (no es secreta):

```bash
curl -s "https://<project-ref>.supabase.co/rest/v1/ajustes?select=razon_social,nit" \
  -H "apikey: <publishable-key>" -H "Accept-Profile: web"
```

Debe devolver ambos campos no nulos. Después, abrir `/legales/cookies` en producción y confirmar
que ya no aparece el aviso de dato faltante — es la comprobación visual final, y la más rápida de
hacer mal si se salta.

El domicilio legal y el titular del dominio no tienen una columna donde cargarse todavía (el
aviso legal ni siquiera está escrito, ver [§7](#7-lo-que-queda-sin-poder-lanzarse)); son
respuestas para tener listas, no SQL para correr hoy.

---

## 2. Configuración del lado de la base

`../ip/docs/web-publica.md` lista cuatro pasos obligatorios después de aplicar las migraciones de
`supabase/migrations/publico/`. Ninguno es código: son configuración de la nube y `UPDATE`s sobre
la base de producción, que solo se corren desde el repositorio del CRM (`../ip`), nunca desde acá.

**No hay forma de comprobar desde ninguno de los dos repositorios si estos cuatro pasos ya se
hicieron en la nube.** Ni `elimportador-web` ni `ip` guardan el estado de la base de producción:
no hay `SUPABASE_DB_URL` de producción en ningún `.env` versionado (por diseño — es un secreto de
despliegue, no del repositorio), y ninguno de los scripts de este repositorio (`verificar-superficie.sh`,
`verificar-contrato.mjs`) apunta a producción por defecto. Los cuatro pasos siguientes quedan
**[sin verificar]** hasta que alguien con el `SUPABASE_DB_URL` real de producción (o acceso al
Dashboard) corra las consultas de la izquierda, o hasta que el sitio ya esté desplegado y se pueda
usar el `curl` de la derecha con la publishable key real.

### a) Exponer el esquema `web` en PostgREST

Sin esto las vistas existen pero el sitio recibe 404 de la API en cada lectura.

- **Nube:** Dashboard de Supabase › Settings › API › _Exposed schemas_ → agregar `web`.

**Verificación** (después del despliegue, con la publishable key real):

```bash
curl -s -o /dev/null -w '%{http_code}\n' \
  "https://<project-ref>.supabase.co/rest/v1/ajustes?select=nombre&limit=1" \
  -H "apikey: <publishable-key>" -H "Accept-Profile: web"
```

`200` → expuesto. `404` (PostgREST responde `PGRST106`, "schema must be one of the following...")
→ todavía no. [sin verificar] hoy: no hay credenciales de producción disponibles en esta sesión.

### b) Decidir qué estados de vehículo son vitrina

```sql
update public.vehicle_states
   set is_public_listing = true
 where name in ('Disponible', 'En subasta');   -- ajustar a los estados reales del CRM
```

`is_public_listing` arranca en `false` para **todos**, incluidos los que ya existen. Mientras esta
tabla no se toque, `web.vehiculos_usa` devuelve cero filas — correcto, no un bug, pero sin esto la
vitrina de EE. UU. no tiene nada que mostrar el día del lanzamiento.

**Verificación:**

```sql
select count(*) from public.vehicle_states where is_public_listing;
```

debe ser mayor que cero, **y** contra la base real (no solo la de estados) al menos un vehículo
tiene que cumplir el resto de sus condiciones (`vehicles.is_public`, `deleted_at is null`,
`web_settings.show_usa`) para que `web.vehiculos_usa` deje de estar vacía —
`docs/SUPERFICIE-PUBLICA.md` tiene la tabla completa de condiciones por origen. Vía API pública:

```bash
curl -s "https://<project-ref>.supabase.co/rest/v1/vehiculos_usa?select=id&limit=1" \
  -H "apikey: <publishable-key>" -H "Accept-Profile: web"
```

Un arreglo no vacío confirma que al menos un vehículo de EE. UU. es visible. [sin verificar] hoy.

### c) Publicar a los asesores

```sql
update public.profiles
   set is_public_profile = true,
       public_title      = 'Asesor de importación',
       public_whatsapp   = '5917XXXXXXX'
 where handle = 'ana';
```

Hasta esta sesión, publicar cero asesores con `whatsapp` rompía el build de `/a/[handle]` además
de dejar el equipo vacío — ese riesgo ya se cerró con código y test, ver [§4](#4-contenido-mínimo-por-ruta),
«`/a/[handle]`». Este paso sigue haciendo falta igual: es contenido, no relleno de un bug.

**Verificación:**

```sql
select handle, public_whatsapp is not null as tiene_whatsapp
  from public.profiles
 where is_public_profile and is_active and not is_blocked
   and handle is not null and role = 'advisor';
```

Al menos una fila con `tiene_whatsapp = true`. Vía API pública (después del despliegue):

```bash
curl -s "https://<project-ref>.supabase.co/rest/v1/asesores?select=handle,whatsapp" \
  -H "apikey: <publishable-key>" -H "Accept-Profile: web"
```

[sin verificar] hoy — no hay acceso a la base de producción desde esta sesión.

### d) Llenar `web_settings`

```sql
update public.web_settings
   set whatsapp_fallback         = '5917XXXXXXX',
       office_address             = '...',
       office_city                = 'Santa Cruz de la Sierra',
       office_hours               = 'Lunes a sábado, 8:30 a 18:30',
       contact_ttl_minutes        = 30,
       sticky_days                = 30,
       max_open_requests_default  = 3
 where id = 1;
```

**`whatsapp_fallback` es el único que no puede quedar vacío.** Es lo que `web.solicitar_asesor`
devuelve cuando nadie tiene cupo (`es_respaldo = true`), y la pantalla de confirmación lo presenta
como una asignación normal — si el campo está vacío, esa rama del botón de contacto entrega un
enlace de WhatsApp roto (`wa.me/` sin número) al primer visitante que la dispare, sin que nada en
el sitio lo detecte: `ajustesRepositorio.obtener()` no valida `whatsapp` con `campoRequerido()`
(`src/entities/ajustes/mapper.ts`), a propósito, porque es nullable en la práctica hasta hoy.

**Verificación:**

```sql
select whatsapp_fallback from public.web_settings where id = 1;
```

no nulo ni cadena vacía. Vía API pública, el mismo campo sale como `whatsapp` en `web.ajustes` (es
el WhatsApp «de respaldo», ver `docs/SUPERFICIE-PUBLICA.md`):

```bash
curl -s "https://<project-ref>.supabase.co/rest/v1/ajustes?select=whatsapp" \
  -H "apikey: <publishable-key>" -H "Accept-Profile: web"
```

Y la prueba de verdad, ya con el sitio arriba: disparar el botón de contacto en una sesión sin
cookie de visitante hasta agotar el cupo de todos los asesores (o, más simple, con cero asesores
publicados) y confirmar que la pantalla de confirmación muestra un WhatsApp real, no un enlace
vacío. [sin verificar] hoy.

---

## 3. Variables de entorno

Cada una que el código lee, hoy. Las de fase 4 (portal) y fase 5 (analítica) no las lee ningún
archivo de `src/` todavía — confirmado por `grep -rn "process.env" src/` — así que no bloquean
este lanzamiento aunque estén en `.env.example`.

| Variable                               | Pública / secreta                   | Dónde se lee                                                                                                                                                                                                               | Qué pasa hoy si falta                                                                                                                                                                                                                                                                                                                              | Valor esperado en producción                                                                                          | ¿Bloquea el despliegue?                                                                                                                                                |
| -------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Pública                             | `src/infra/supabase/publico.ts:5`                                                                                                                                                                                          | `createClient(undefined!, …)`: el SDK lanza `supabaseUrl is required` en la primera lectura. Con `cacheComponents`, esa primera lectura pasa en build time → **build roto**                                                                                                                                                                        | `https://<project-ref>.supabase.co` del proyecto compartido con el CRM                                                | **Sí**                                                                                                                                                                 |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Pública                             | `src/infra/supabase/publico.ts:6`                                                                                                                                                                                          | Mismo mecanismo, `supabaseKey is required` → **build roto**                                                                                                                                                                                                                                                                                        | `sb_publishable_…` del mismo proyecto                                                                                 | **Sí**                                                                                                                                                                 |
| `NEXT_PUBLIC_SITE_URL`                 | Pública                             | `src/shared/config.ts` (`resolverUrlSitio` → `urlSitio`) → `layout.tsx` (`metadataBase`, `Organization`), `sitemap.ts`, `robots.ts`, y el `@id`/`url` de `Person`, `Article` y `BreadcrumbList` en toda ruta que los emite | **Ya no falla en silencio.** `resolverUrlSitio` lanza si `NODE_ENV === 'production'` y la variable no está — **build roto**, mismo tratamiento que las dos de Supabase (arreglado en esta sesión, ver `src/shared/config.test.ts`). Fuera de un build de producción (`pnpm dev`, `pnpm test`) sigue cayendo a `http://localhost:3000`, a propósito | `https://elimportadordevehiculos.com` (sin barra final)                                                               | **Sí, y ahora avisa sola** — si falta, `pnpm build`/`pnpm presupuesto` no terminan.                                                                                    |
| `SUPABASE_PROJECT_ID`                  | Ni pública ni secreta (project ref) | Solo `package.json` → script `gen:types`. Ningún archivo de `src/` lo lee                                                                                                                                                  | `pnpm gen:types` falla; el sitio desplegado no se entera                                                                                                                                                                                                                                                                                           | El ref del proyecto, para quien corra `gen:types`                                                                     | No                                                                                                                                                                     |
| `REVALIDATE_SECRET`                    | Secreta                             | `src/app/api/revalidar/route.ts:17`                                                                                                                                                                                        | `esperado` es `undefined` → `!esperado` siempre `true` → el endpoint devuelve `401` a cualquier request, incluso con la cabecera correcta. El sitio sirve lo que ya cacheó (`cacheLife` por perfil), pero un cambio nuevo en el CRM no llega hasta que ese cache venza                                                                             | Un secreto generado con `openssl rand -hex 32`, puesto también en el webhook de Supabase que llama a `/api/revalidar` | No rompe nada visible el día 1, pero sin esto ningún cambio posterior en el CRM se refleja a tiempo — ponerlo antes de anunciar el sitio como "ya actualizado en vivo" |
| `SUPABASE_SERVICE_ROLE_KEY`            | Secreta                             | Reservada a `src/infra/supabase/portal/` — **ese directorio no existe todavía** (fase 4 sin construir)                                                                                                                     | Nada: no hay código que la lea                                                                                                                                                                                                                                                                                                                     | Vacía hasta la fase 4                                                                                                 | No — ponerla ahora es riesgo sin ningún beneficio                                                                                                                      |
| `CLIENT_SESSION_SECRET`                | Secreta                             | Mismo destino que la anterior, fase 4                                                                                                                                                                                      | Nada                                                                                                                                                                                                                                                                                                                                               | Vacía hasta la fase 4                                                                                                 | No                                                                                                                                                                     |
| `NEXT_PUBLIC_GA4_ID`                   | Pública                             | Ningún archivo de `src/` la lee todavía (fase 5)                                                                                                                                                                           | Nada                                                                                                                                                                                                                                                                                                                                               | Vacía hasta la fase 5                                                                                                 | No                                                                                                                                                                     |
| `NEXT_PUBLIC_META_PIXEL_ID`            | Pública                             | Ídem                                                                                                                                                                                                                       | Nada                                                                                                                                                                                                                                                                                                                                               | Vacía hasta la fase 5                                                                                                 | No                                                                                                                                                                     |
| `NEXT_PUBLIC_TIKTOK_PIXEL_ID`          | Pública                             | Ídem                                                                                                                                                                                                                       | Nada                                                                                                                                                                                                                                                                                                                                               | Vacía hasta la fase 5                                                                                                 | No                                                                                                                                                                     |

**Verificación de las tres que rompen el build si faltan** (`NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`): ninguna necesita un `curl` a mano.
Si falta cualquiera, `pnpm build`/`pnpm presupuesto` no terminan, localmente o en CI, antes de
llegar a Vercel — es el tipo de falla más difícil de pasar por alto. `NEXT_PUBLIC_SITE_URL` se
sumó a este grupo en esta sesión (`src/shared/config.ts`, `resolverUrlSitio`): antes caía a
`localhost:3000` sin decir nada.

**Lo que ese `throw` no puede detectar** es un valor **presente pero equivocado** — un typo, la
URL de un entorno de staging, `http://` en vez de `https://`. Eso sigue siendo posible y sigue sin
avisar solo, así que la comprobación después del despliegue sigue haciendo falta para ese caso
puntual, no para el de "falta":

```bash
curl -s https://elimportadordevehiculos.com/robots.txt | grep Sitemap
curl -s https://elimportadordevehiculos.com/sitemap.xml | grep -o 'localhost' | head -1
curl -s https://elimportadordevehiculos.com/ | grep -o '"@id":"[^"]*"' | head -3
```

La primera debe apuntar al dominio real; la segunda no debe imprimir nada; la tercera debe mostrar
`@id` con el dominio real. Las tres son posteriores al despliegue — no se pueden correr antes.

**Ninguna otra variable de la tabla tiene esa misma forma —silenciosa y corruptiva— de falla.**
Se revisaron las nueve, no solo `NEXT_PUBLIC_SITE_URL`:

- `REVALIDATE_SECRET` faltante no es silenciosa: el endpoint devuelve `401` a **toda** request, lo
  que queda visible en los reintentos fallidos del webhook de Supabase, y no corrompe nada que ya
  esté servido — el sitio sigue mostrando datos correctos, solo desactualizados hasta que el cache
  vence solo. No necesita un `throw`.
- `SUPABASE_PROJECT_ID`, `SUPABASE_SERVICE_ROLE_KEY`, `CLIENT_SESSION_SECRET` y las tres de
  analítica no tienen ningún código en `src/` que las lea todavía: no hay una falla que corregir
  porque no hay una ruta de falla.

---

## 4. Contenido mínimo por ruta

Qué muestra cada ruta con la base vacía hoy, y qué hace falta para que no abra en ese estado. Las
rutas dinámicas por `handle`/`slug` (la ficha de vehículo, el perfil de asesor, el detalle de
guía) no tienen "estado vacío" propio — dependen de que exista la fila que las genera.

| Ruta                         | Con la base vacía hoy                                                                                                                                                                                              | Qué hace falta para no verse abandonado                                                                                 | Riesgo de build                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                          | Hero cae a `LaminaVacia`: «Catálogo en preparación — escribinos y te avisamos apenas publiquemos». El resto (cómo funciona) es contenido fijo                                                                      | Al menos **1** vehículo publicado (`destacado=true` o el más reciente) para que el hero muestre una ficha real el día 1 | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/vehiculos`                 | `CatalogoVacio`: «Todavía no hay vehículos publicados… Contactá a un asesor»                                                                                                                                       | Ídem — recomendado más de uno por origen para que los filtros tengan sentido, no es obligatorio                         | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/vehiculos/[origen]/[slug]` | No aplica: la ruta solo existe si hay una fila con ese `origen`/`slug`                                                                                                                                             | —                                                                                                                       | **Ninguno, confirmado contra el código fuente de Next 16.3.4** (`node_modules/next/dist/build/static-paths/app.js`): el error `E898` solo puede lanzarlo un segmento que define `generateStaticParams` (la función se salta enteramente si el segmento no la tiene). Esta ruta no la tiene — a propósito, usa `export const instant = false` porque el inventario cambia seguido y puede estar vacío — así que un `web.vehiculos` con cero filas nunca puede romper el build, solo hacer que cada ficha responda 404 hasta que exista. No necesitaba el parche de guías/asesores porque nunca tuvo este riesgo.                                                                                                                                                               |
| `/asesores`                  | `AsesoresVacio`: «Estamos completando los perfiles del equipo… el botón te asigna al asesor con turno disponible»                                                                                                  | Al menos **1** asesor publicado con `whatsapp`, idealmente todo el equipo real                                          | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/a/[handle]`                | Perfil de un asesor puntual — no tiene estado "vacío" propio                                                                                                                                                       | Al menos **1** asesor publicado con `whatsapp`, para que el equipo no se vea vacío el día 1                             | **Cerrado en esta sesión.** `generateStaticParams` (`src/app/a/[handle]/page.tsx`) tenía el mismo bug que tuvo `/guias/[slug]`: si `asesorRepositorio.listar()` (que ya excluye a quien no tiene `whatsapp`) devuelve `[]`, Next con `cacheComponents: true` tiraba `E898` y `next build` fallaba completo. Ahora usa `paramsOValorInexistente` (`src/shared/params-estaticos.ts`, extraído de la solución que ya tenía `/guias/[slug]`): con la lista vacía devuelve `[{ handle: 'sin-asesores-publicados' }]`, un handle que no existe de verdad, cae a `notFound()` como cualquier otro inexistente, y `sitemap.ts` y `/asesores` nunca lo enlazan porque leen el repositorio directo, no esta función — fijado con `sitemap.test.ts` y `e2e/asesor-handle-falso.spec.ts`. |
| `/como-funciona`             | Contenido fijo (`src/shared/etapas-proceso.ts`), no depende de ninguna tabla                                                                                                                                       | Nada — siempre completo                                                                                                 | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/preguntas`                 | `PreguntasVacio`: «Todavía no publicamos preguntas frecuentes… el botón te asigna al asesor con turno disponible»                                                                                                  | Puede lanzarse vacía sin verse abandonada — el copy ya asume ese estado. No bloquea                                     | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/guias`, `/guias/[slug]`    | `GuiasVacio` en el listado; el detalle usa el slug falso `sin-guias-publicadas` internamente y da 404 a cualquiera que lo pida                                                                                     | Puede lanzarse vacía — mismo criterio que `/preguntas`. No bloquea                                                      | Ninguno (ya tiene el parche del slug falso)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `/legales/cookies`           | Contenido real completo **excepto** `IdentidadLegal`, que muestra el aviso de dato faltante mientras `razon_social`/`nit` sean NULL                                                                                | Los datos de [§1](#1-datos-de-identidad-pedirlos-ya)                                                                    | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/legales/privacidad`        | Ídem, más la sección de derechos: si `web.ajustes.whatsapp` es NULL, muestra un aviso en vez de un canal (no depende de `whatsapp_fallback` estar vacío para verse mal, ya lo cubre [§2d](#d-llenar-web_settings)) | Ídem + `whatsapp_fallback` cargado                                                                                      | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/legales/accesibilidad`     | Contenido real completo excepto `IdentidadLegal`, mismo aviso                                                                                                                                                      | Los datos de [§1](#1-datos-de-identidad-pedirlos-ya)                                                                    | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/legales/terminos`          | **No existe** — la ruta ni está construida                                                                                                                                                                         | Ver [§7](#7-lo-que-queda-sin-poder-lanzarse)                                                                            | —                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `/legales/aviso-legal`       | **No existe**                                                                                                                                                                                                      | Ver [§7](#7-lo-que-queda-sin-poder-lanzarse)                                                                            | —                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `/api/revalidar`             | Responde `401` a todo mientras falte `REVALIDATE_SECRET`                                                                                                                                                           | El secreto de [§3](#3-variables-de-entorno)                                                                             | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

**Ya no hay ningún ítem en esta sección que pueda romper el build.** Hasta esta sesión,
`/a/[handle]` sí podía —`pnpm build` no terminaba si, al momento de construir, cero asesores
publicados tenían `public_whatsapp`— y era el único de las tres rutas dinámicas con ese riesgo: se
revisaron las tres (`/vehiculos/[origen]/[slug]`, `/a/[handle]`, `/guias/[slug]`) contra el código
fuente de Next, no por analogía. Sigue valiendo la pena correr `pnpm build` (o `pnpm presupuesto`)
contra la base de producción real después del [paso 2c](#c-publicar-a-los-asesores) — ya no para
evitar que el build reviente, sino para confirmar que al menos un asesor real quedó publicado y el
equipo no se ve vacío el día 1.

---

## 5. Verificación previa al despliegue

Lo que corre en esta máquina (o en CI) antes de tocar Vercel, con las variables de producción
reales — no con `.env.local` apuntando a la base local del CRM.

1. **`pnpm gen:types`** contra el proyecto de producción (`SUPABASE_PROJECT_ID` real, requiere
   login del CLI de Supabase). Verificación: el diff de `src/shared/tipos/web.ts` es nulo o
   esperado — si cambia una forma de columna que el mapper no contempla, `pnpm typecheck` lo va a
   marcar antes de llegar a producción.
2. **`pnpm lint && pnpm typecheck && pnpm test`**. Verificación: exit code `0` en los tres.
3. **`pnpm presupuesto`** (construye con `next build` y mide). Verificación: exit code `0`. Las
   tres rutas dinámicas (`/vehiculos/[origen]/[slug]`, `/a/[handle]`, `/guias/[slug]`) ya no pueden
   romperlo por un catálogo vacío (§4) — si este paso falla con `E898`, es que una ruta dinámica
   **nueva** se agregó sin `paramsOValorInexistente` (`src/shared/params-estaticos.ts`).
4. **`pnpm superficie`** con `SUPABASE_DB_URL` apuntando a producción. Verificación: los cuatro
   checks en verde, en particular el primero (grants de `anon` fuera de `web`) devolviendo cero
   filas — una sola fila ahí es, textualmente, un incidente.
5. **`pnpm contrato`** contra la misma `SUPABASE_DB_URL`. Verificación: exit code `0` — confirma
   que los nombres de parámetro de `solicitar_asesor`/`registrar_evento` en producción siguen
   siendo los que el código espera.

---

## 6. Verificación posterior al despliegue

Lo que solo se puede comprobar contra la URL real, ya en Vercel.

1. **Los tres `curl` de `NEXT_PUBLIC_SITE_URL`** en [§3](#3-variables-de-entorno).
2. **JSON-LD real:** pegar `https://elimportadordevehiculos.com/` y `/a/<un-handle-real>` en
   [validator.schema.org](https://validator.schema.org) — el mismo método que ya se usó en
   `docs/ESTADO.md` durante la fase 2. Cero errores, cero advertencias.
3. **El botón de contacto de punta a punta** contra producción: un visitante nuevo termina en un
   chat de WhatsApp real, con un asesor real o con el número de respaldo si no hay cupo — nunca un
   `wa.me/` sin número.
4. **Lighthouse móvil** sobre `/` y una ficha real. Objetivo LCP p75 ≤ 2.0 s, techo 2.5 s
   (`CLAUDE.md`, presupuesto de rendimiento) — hoy sin automatizar, se mide a mano.
5. **Inspección de URL en Search Console**, ruta por ruta, cuando el dominio esté verificado ahí —
   confirma que Google ve el HTML ya renderizado, no una cáscara vacía.

---

## 7. Lo que queda sin poder lanzarse

Esto no es trabajo de código pendiente: son insumos que faltan, y nadie los destraba escribiendo
más líneas en este repositorio.

- **`/legales/aviso-legal` no existe.** Bloqueada por P-27 (razón social), P-28 (NIT) y P-31
  (titular del dominio) de `docs/LEGALES-BRIEF.md` — las tres son insumos que solo el dueño puede
  dar. P-29 (domicilio legal) y P-30 (matrícula FUNDEMPRESA) también la afectan pero no son
  bloqueantes por sí solas.
- **`/legales/terminos` no existe.** Bloqueada por P-34: el contrato de compraventa firmado
  todavía no está disponible como insumo para redactar a qué remite el texto en lo comercial (más
  P-01, P-02, P-04, P-08, P-09, P-27, P-28, P-29 y P-31, del mismo brief).
- **Las tres páginas legales que sí existen no pasaron por abogado.** `.claude/rules/legales.md`
  lo exige antes de publicar, y `docs/ESTADO.md` ya deja anotado que ninguna de las tres pasó esa
  revisión. `/legales/privacidad` además tiene dos afirmaciones marcadas `[sin verificar]` en el
  propio texto, a la espera de esa revisión (el país exacto de alojamiento, y si el Código de
  Comercio boliviano exige retener las solicitudes de contacto más de lo que la página describe).
- **Los testimonios siguen bloqueados por un registro que no existe en el CRM.** P-18 de
  `docs/LEGALES-BRIEF.md` ya está respondida (hay consentimiento, verbal o por WhatsApp), pero eso
  vale como permiso y no como prueba — falta una columna en el CRM que guarde quién autorizó,
  cuándo y por qué canal (`docs/PENDIENTES-CRM.md`, punto 7). Mientras no exista, el job
  `superficie` de CI (`.github/workflows/ci.yml`) sigue fallando si aparece cualquier consulta a
  `testimonios` en `src/` — es una guarda deliberada, no un bug de CI, y no se retira cuando P-18
  cambie de estado sino cuando ese registro exista y esté lleno para el testimonio que se vaya a
  publicar. El `GRANT SELECT` a `anon` sobre `web.testimonios` sigue activo en la base mientras
  tanto; revocarlo es una migración en el repositorio del CRM, no en este.
