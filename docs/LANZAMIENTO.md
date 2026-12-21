# Lanzamiento

Todo lo que tiene que ser cierto antes del primer despliegue, en el orden en que hay que
resolverlo. Este documento es una lista, no una ejecución: nada de lo de abajo se corrió desde
acá. Cada ítem dice cómo comprobar que quedó hecho — un paso sin verificación es un paso que
alguien va a marcar como hecho sin haberlo hecho.

Lo que no se pudo comprobar desde este repositorio ni desde `../crm` queda marcado
**[sin verificar]**, en vez de darlo por bueno.

---

## Orden de ejecución

1. [Pedir los cuatro datos de identidad](#1-datos-de-identidad-pedirlos-ya) — es lo que más tarda
   (depende del dueño) y bloquea tres páginas a la vez.
2. [Los pasos del lado de la base](#2-configuración-del-lado-de-la-base) — los cuatro primeros
   (`a`-`d`), sin esto el sitio ve cero filas en todos lados; el quinto (`e`) es posterior al
   despliegue y solo afecta qué tan rápido se reflejan los cambios futuros del CRM.
3. [Variables de entorno en Vercel](#3-variables-de-entorno)
4. [Verificar el contenido mínimo](#4-contenido-mínimo-por-ruta) — las tres rutas dinámicas que
   podían romper el build entero por un catálogo vacío ya están cerradas con código y con test; lo
   que queda es contenido, no riesgo.
5. [Verificación previa al despliegue](#5-verificación-previa-al-despliegue) — lo que corre en
   esta máquina antes de tocar Vercel.
6. [Verificación posterior al despliegue](#6-verificación-posterior-al-despliegue) — lo que solo
   se puede comprobar contra la URL real.
7. [Lo que queda sin poder lanzarse](#7-lo-que-queda-sin-poder-lanzarse)
8. [Pendientes de las últimas sesiones, sin escribir en ningún lado](#8-pendientes-de-las-últimas-sesiones-sin-escribir-en-ningún-lado)
   — tres son del CRM, no de este repositorio, pero el lanzamiento es un solo evento y van todos
   acá.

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

**El `UPDATE` de arriba ya no es el único camino.** El CRM tiene una pantalla —
`/configuracion/sitio-web` — que edita `legal_business_name`/`tax_id` (y de paso
`whatsapp_fallback`, `office_address`, `office_city`, `office_hours`, `facebook_url`,
`tiktok_url`, ver [§2d](#d-llenar-web_settings)) sin tocar SQL. El `UPDATE` sigue siendo válido
como alternativa.

El CRM también guarda razón social y NIT en `app_settings` («Datos del negocio», la fuente para
comprobantes de venta) — dos columnas físicas distintas, en dos tablas, con el mismo significado
de negocio pero un propósito distinto cada una. La pantalla de `/configuracion/sitio-web` muestra
ese valor de `app_settings` como referencia de solo lectura junto a `legal_business_name`/`tax_id`,
con un aviso si ambos existen y difieren, pero no los unifica: sigue sin quedar establecido si
describen la misma empresa. Lo que responde a P-27/P-28 de `docs/LEGALES-BRIEF.md` es el valor de
`web_settings`, que es el que alimenta estas páginas — el de `app_settings` es solo referencia.

### El bloque del aviso legal — para completar de una sola vez

`/legales/aviso-legal` (§7 más abajo) está bloqueada por seis preguntas de
`docs/LEGALES-BRIEF.md` — P-27 a P-32 — que el dueño va a responder juntas, al final, no una por
una. Este es el único lugar para llenarlas; no hay nada completado abajo, ni un ejemplo que
parezca una respuesta real.

| #    | Qué se pide                                                                                           | Formato de la respuesta                                             | Qué desbloquea                                                                                                | Dónde se carga después                                                              |
| ---- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| P-27 | Razón social exacta, tal como está inscrita                                                           | La cadena literal                                                   | Las cinco páginas legales (el aviso de dato faltante de las tres que ya existen, más el aviso legal completo) | `web_settings.legal_business_name`, formulario del CRM (`/configuracion/sitio-web`) |
| P-28 | NIT                                                                                                   | El número                                                           | Las cinco páginas legales                                                                                     | `web_settings.tax_id`, mismo formulario del CRM                                     |
| P-29 | Domicilio legal, y si coincide con la dirección comercial ya publicada (`web.ajustes.direccion`)      | La dirección, y sí/no                                               | Aviso legal §Identificación                                                                                   | Texto de `/legales/aviso-legal` — no tiene columna propia en la base hoy            |
| P-30 | Si hay matrícula de comercio (FUNDEMPRESA) que corresponda publicar                                   | El número, o «no corresponde»                                       | Aviso legal §Identificación                                                                                   | Texto de `/legales/aviso-legal`                                                     |
| P-31 | Si el titular del dominio y del sitio es la misma sociedad de P-27, o es otra                         | Sí, o el nombre de esa otra sociedad                                | Aviso legal §Titular                                                                                          | Texto de `/legales/aviso-legal`                                                     |
| P-32 | Si la empresa tiene una licencia o registro de importador que la Ley 453 art. 40 b obligue a publicar | Sí (el dato) / no / **no sé** — las tres son respuestas válidas acá | Aviso legal §Actividad                                                                                        | Texto de `/legales/aviso-legal`                                                     |

**Respuestas** (una línea por pregunta, se completa acá y se copia a `docs/LEGALES-BRIEF.md` cuando
lleguen):

- P-27:
- P-28:
- P-29:
- P-30:
- P-31:
- P-32:

---

## 2. Configuración del lado de la base

`../crm/docs/web-publica.md` lista cuatro pasos obligatorios después de aplicar las migraciones de
`supabase/migrations/publico/`, más un quinto ([e](#e-cargar-los-secretos-de-revalidación-después-de-desplegar))
que solo tiene sentido después de desplegar el sitio. Ninguno es código: son configuración de la
nube y `UPDATE`s (o pantallas del CRM) sobre la base de producción, que solo se corren desde el
repositorio del CRM (`../crm`) o desde su interfaz, nunca desde acá.

**No hay forma de comprobar desde ninguno de los dos repositorios si estos pasos ya se
hicieron en la nube.** Ni `elimportador-web` ni `ip` guardan el estado de la base de producción:
no hay `SUPABASE_DB_URL` de producción en ningún `.env` versionado (por diseño — es un secreto de
despliegue, no del repositorio), y ninguno de los scripts de este repositorio (`verificar-superficie.sh`,
`verificar-contrato.mjs`) apunta a producción por defecto. Los pasos `a`-`d` quedan
**[sin verificar]** hasta que alguien con el `SUPABASE_DB_URL` real de producción (o acceso al
Dashboard) corra las consultas de la izquierda, o hasta que el sitio ya esté desplegado y se pueda
usar el `curl` de la derecha con la publishable key real. El paso `e` directamente no se puede
verificar antes de desplegar: necesita la URL real del sitio.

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

**Ya no hace falta este `UPDATE` para la mayoría de los campos.** `whatsapp_fallback`,
`office_address`, `office_city`, `office_hours`, `facebook_url` y `tiktok_url` se cargan hoy desde
`/configuracion/sitio-web` en el CRM (junto con `legal_business_name`/`tax_id`, ver
[§1](#1-datos-de-identidad-pedirlos-ya)). El formulario exige que el WhatsApp lleve `+` y código de
país — más estricto que el `CHECK` de la base (`web_settings_whatsapp_chk`), que deja pasar un
número local de 8 dígitos sin `+` aunque ese número arme un enlace `wa.me` que no abre. Lo que
sigue siendo solo SQL, a propósito y sin UI, es la política de cola:

```sql
update public.web_settings
   set contact_ttl_minutes        = 30,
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

### e) Cargar los secretos de revalidación (después de desplegar)

Este paso no puede hacerse antes: necesita la URL real del sitio ya desplegado. `../crm` agregó un
trigger de base (`public.notify_web_content_revalidate()`, migración
`20260911163000_web_revalidate_webhook.sql`) que avisa a `POST /api/revalidar` cada vez que cambia
`web_settings`, `web_faqs` o `web_articles` — sin los dos secretos de `vault` cargados, el trigger
no hace nada (no falla, simplemente no manda el aviso). Primero aplicar las migraciones `20260911*`
de `../crm` si todavía no están en producción, y después, desde el Dashboard/SQL editor de
producción del CRM (nunca en una migración ni en el seed):

```sql
select vault.create_secret(
  'https://elimportadordevehiculos.com/api/revalidar',
  'web_revalidate_url',
  'Endpoint de revalidación del sitio público'
);
select vault.create_secret(
  '<el mismo valor que REVALIDATE_SECRET en el entorno de producción del sitio>',
  'web_revalidate_secret',
  'Debe coincidir con REVALIDATE_SECRET del sitio público'
);
```

**Verificación:** guardar cualquier cambio en `web_settings`, `web_faqs` o `web_articles` desde el
CRM y confirmar, contra la base de producción:

```sql
select status_code, created from net._http_response order by created desc limit 1;
```

Debe mostrar una fila reciente con `status_code = 200`. [sin verificar] hoy — no hay acceso a la
base de producción desde esta sesión, y el sitio todavía no está desplegado.

---

## 3. Variables de entorno

Cada una que el código lee, hoy. Las de fase 5 (analítica) no las lee ningún archivo de `src/`
todavía — confirmado por `grep -rn "process.env" src/` — así que no bloquean este lanzamiento
aunque estén en `.env.example`. Las dos de fase 4 **sí se leen desde la primera parte del acceso de
cliente**, pero solo dentro de `/mi-vehiculo`: sin ellas el resto del sitio construye y sirve igual.

| Variable                               | Pública / secreta                   | Dónde se lee                                                                                                                                                                                                               | Qué pasa hoy si falta                                                                                                                                                                                                                                                                                                                              | Valor esperado en producción                                                                                                                                                                                                                                                                              | ¿Bloquea el despliegue?                                                                                                                                                |
| -------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Pública                             | `src/infra/supabase/publico.ts:5`                                                                                                                                                                                          | `createClient(undefined!, …)`: el SDK lanza `supabaseUrl is required` en la primera lectura. Con `cacheComponents`, esa primera lectura pasa en build time → **build roto**                                                                                                                                                                        | `https://<project-ref>.supabase.co` del proyecto compartido con el CRM                                                                                                                                                                                                                                    | **Sí**                                                                                                                                                                 |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Pública                             | `src/infra/supabase/publico.ts:6`                                                                                                                                                                                          | Mismo mecanismo, `supabaseKey is required` → **build roto**                                                                                                                                                                                                                                                                                        | `sb_publishable_…` del mismo proyecto                                                                                                                                                                                                                                                                     | **Sí**                                                                                                                                                                 |
| `NEXT_PUBLIC_SITE_URL`                 | Pública                             | `src/shared/config.ts` (`resolverUrlSitio` → `urlSitio`) → `layout.tsx` (`metadataBase`, `Organization`), `sitemap.ts`, `robots.ts`, y el `@id`/`url` de `Person`, `Article` y `BreadcrumbList` en toda ruta que los emite | **Ya no falla en silencio.** `resolverUrlSitio` lanza si `NODE_ENV === 'production'` y la variable no está — **build roto**, mismo tratamiento que las dos de Supabase (arreglado en esta sesión, ver `src/shared/config.test.ts`). Fuera de un build de producción (`pnpm dev`, `pnpm test`) sigue cayendo a `http://localhost:3000`, a propósito | `https://elimportadordevehiculos.com` (sin barra final)                                                                                                                                                                                                                                                   | **Sí, y ahora avisa sola** — si falta, `pnpm build`/`pnpm presupuesto` no terminan.                                                                                    |
| `SUPABASE_PROJECT_ID`                  | Ni pública ni secreta (project ref) | Solo `package.json` → script `gen:types`. Ningún archivo de `src/` lo lee                                                                                                                                                  | `pnpm gen:types` falla; el sitio desplegado no se entera                                                                                                                                                                                                                                                                                           | El ref del proyecto, para quien corra `gen:types`                                                                                                                                                                                                                                                         | No                                                                                                                                                                     |
| `REVALIDATE_SECRET`                    | Secreta                             | `src/app/api/revalidar/route.ts:17`                                                                                                                                                                                        | `esperado` es `undefined` → `!esperado` siempre `true` → el endpoint devuelve `401` a cualquier request, incluso con la cabecera correcta. El sitio sirve lo que ya cacheó (`cacheLife` por perfil), pero un cambio nuevo en el CRM no llega hasta que ese cache venza                                                                             | Un secreto generado con `openssl rand -hex 32`, cargado también como `web_revalidate_secret` en el `vault` de Supabase — lo usa el trigger `notify_web_content_revalidate` del CRM, no un webhook de Supabase configurado a mano (ver [§2e](#e-cargar-los-secretos-de-revalidación-después-de-desplegar)) | No rompe nada visible el día 1, pero sin esto ningún cambio posterior en el CRM se refleja a tiempo — ponerlo antes de anunciar el sitio como "ya actualizado en vivo" |
| `SUPABASE_SERVICE_ROLE_KEY`            | Secreta                             | `src/infra/supabase/portal/cliente.ts` (`clientePortal()`, perezoso). Ningún otro archivo de `src/` puede leerla: cuatro verificaciones fallan si aparece fuera                                                            | Todo el sitio funciona. `/mi-vehiculo` lanza un error explícito al primer intento de ingreso, en vez de fallar en silencio                                                                                                                                                                                                                         | Obligatoria desde la fase 4                                                                                                                                                                                                                                                                               | Sí, antes de anunciar el acceso de cliente                                                                                                                             |
| `CLIENT_SESSION_SECRET`                | Secreta                             | `src/infra/supabase/portal/cookie.ts` (`secretoSesion()`). Firma la cookie de sesión del portal; mínimo 32 caracteres, verificado en tiempo de ejecución                                                                   | Igual que la anterior: solo se cae `/mi-vehiculo`, y con un error que dice qué falta                                                                                                                                                                                                                                                               | Obligatoria desde la fase 4                                                                                                                                                                                                                                                                               | Sí. Rotarla cierra todas las sesiones abiertas del portal, nada más                                                                                                    |
| `NEXT_PUBLIC_GA4_ID`                   | Pública                             | Ningún archivo de `src/` la lee todavía (fase 5)                                                                                                                                                                           | Nada                                                                                                                                                                                                                                                                                                                                               | Vacía hasta la fase 5                                                                                                                                                                                                                                                                                     | No                                                                                                                                                                     |
| `NEXT_PUBLIC_META_PIXEL_ID`            | Pública                             | Ídem                                                                                                                                                                                                                       | Nada                                                                                                                                                                                                                                                                                                                                               | Vacía hasta la fase 5                                                                                                                                                                                                                                                                                     | No                                                                                                                                                                     |
| `NEXT_PUBLIC_TIKTOK_PIXEL_ID`          | Pública                             | Ídem                                                                                                                                                                                                                       | Nada                                                                                                                                                                                                                                                                                                                                               | Vacía hasta la fase 5                                                                                                                                                                                                                                                                                     | No                                                                                                                                                                     |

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
  que queda visible en el `raise warning` que deja `notify_web_content_revalidate` en los logs de
  Postgres del CRM (nunca aborta la transacción que lo disparó — tiene `EXCEPTION WHEN OTHERS`), y
  no corrompe nada que ya esté servido — el sitio sigue mostrando datos correctos, solo
  desactualizados hasta que el cache vence solo. No necesita un `throw`.
- `SUPABASE_PROJECT_ID` y las tres de analítica no tienen ningún código en `src/` que las lea
  todavía: no hay una falla que corregir porque no hay una ruta de falla.
- Las dos del portal sí se leen desde la fase 4, y las dos fallan ruidosamente y acotado: el cliente
  de servicio se construye perezosamente y el secreto de firma se valida al usarse, así que lo único
  que se rompe sin ellas es `/mi-vehiculo`, con un mensaje que dice qué falta. El resto del sitio
  construye, despliega y sirve sin ninguna de las dos.

---

## 4. Contenido mínimo por ruta

Qué muestra cada ruta con la base vacía hoy, y qué hace falta para que no abra en ese estado. Las
rutas dinámicas por `handle`/`slug` (la ficha de vehículo, el perfil de asesor, el detalle de
guía) no tienen "estado vacío" propio — dependen de que exista la fila que las genera.

| Ruta                         | Con la base vacía hoy                                                                                                                                                                                                                                                                                                                                                                                                | Qué hace falta para no verse abandonado                                                                                                                                           | Riesgo de build                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                          | Hero cae a `LaminaVacia`: «Catálogo en preparación — escribinos y te avisamos apenas publiquemos». El resto (cómo funciona) es contenido fijo                                                                                                                                                                                                                                                                        | Al menos **1** vehículo publicado (`destacado=true` o el más reciente) para que el hero muestre una ficha real el día 1                                                           | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/vehiculos`                 | `CatalogoVacio`: «Todavía no hay vehículos publicados… Contactá a un asesor»                                                                                                                                                                                                                                                                                                                                         | Ídem — recomendado más de uno por origen para que los filtros tengan sentido, no es obligatorio                                                                                   | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/vehiculos/[origen]/[slug]` | No aplica: la ruta solo existe si hay una fila con ese `origen`/`slug`                                                                                                                                                                                                                                                                                                                                               | —                                                                                                                                                                                 | **Ninguno, confirmado contra el código fuente de Next 16.3.4** (`node_modules/next/dist/build/static-paths/app.js`): el error `E898` solo puede lanzarlo un segmento que define `generateStaticParams` (la función se salta enteramente si el segmento no la tiene). Esta ruta no la tiene — a propósito, usa `export const instant = false` porque el inventario cambia seguido y puede estar vacío — así que un `web.vehiculos` con cero filas nunca puede romper el build, solo hacer que cada ficha responda 404 hasta que exista. No necesitaba el parche de guías/asesores porque nunca tuvo este riesgo.                                                                                                                                                               |
| `/asesores`                  | `AsesoresVacio`: «Estamos completando los perfiles del equipo… el botón te asigna al asesor con turno disponible»                                                                                                                                                                                                                                                                                                    | Al menos **1** asesor publicado con `whatsapp`, idealmente todo el equipo real                                                                                                    | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/a/[handle]`                | Perfil de un asesor puntual — no tiene estado "vacío" propio                                                                                                                                                                                                                                                                                                                                                         | Al menos **1** asesor publicado con `whatsapp`, para que el equipo no se vea vacío el día 1                                                                                       | **Cerrado en esta sesión.** `generateStaticParams` (`src/app/a/[handle]/page.tsx`) tenía el mismo bug que tuvo `/guias/[slug]`: si `asesorRepositorio.listar()` (que ya excluye a quien no tiene `whatsapp`) devuelve `[]`, Next con `cacheComponents: true` tiraba `E898` y `next build` fallaba completo. Ahora usa `paramsOValorInexistente` (`src/shared/params-estaticos.ts`, extraído de la solución que ya tenía `/guias/[slug]`): con la lista vacía devuelve `[{ handle: 'sin-asesores-publicados' }]`, un handle que no existe de verdad, cae a `notFound()` como cualquier otro inexistente, y `sitemap.ts` y `/asesores` nunca lo enlazan porque leen el repositorio directo, no esta función — fijado con `sitemap.test.ts` y `e2e/asesor-handle-falso.spec.ts`. |
| `/como-funciona`             | Contenido fijo (`src/shared/etapas-proceso.ts`), no depende de ninguna tabla                                                                                                                                                                                                                                                                                                                                         | Nada — siempre completo                                                                                                                                                           | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/preguntas`                 | `PreguntasVacio`: «Todavía no publicamos preguntas frecuentes… el botón te asigna al asesor con turno disponible». En local es lo que se ve hoy: la migración `20260911171500_web_faqs_despublicar_y_fix_comentario_revalidate.sql` despublicó las diez FAQ sembradas (confirmado contra la base local compartida: `0` de `10` publicadas), y siguen así hasta que el dueño las revise (`docs/LEGALES-BRIEF.md` §10) | Puede lanzarse vacía sin verse abandonada — el copy ya asume ese estado. No bloquea. En producción probablemente las diez sigan publicadas hasta que esa migración se aplique ahí | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/guias`, `/guias/[slug]`    | `GuiasVacio` en el listado; el detalle usa el slug falso `sin-guias-publicadas` internamente y da 404 a cualquiera que lo pida                                                                                                                                                                                                                                                                                       | Puede lanzarse vacía — mismo criterio que `/preguntas`. No bloquea                                                                                                                | Ninguno (ya tiene el parche del slug falso)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `/legales/cookies`           | Contenido real completo **excepto** `IdentidadLegal`, que muestra el aviso de dato faltante mientras `razon_social`/`nit` sean NULL                                                                                                                                                                                                                                                                                  | Los datos de [§1](#1-datos-de-identidad-pedirlos-ya)                                                                                                                              | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/legales/privacidad`        | Ídem, más la sección de derechos: si `web.ajustes.whatsapp` es NULL, muestra un aviso en vez de un canal (no depende de `whatsapp_fallback` estar vacío para verse mal, ya lo cubre [§2d](#d-llenar-web_settings))                                                                                                                                                                                                   | Ídem + `whatsapp_fallback` cargado                                                                                                                                                | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/legales/accesibilidad`     | Contenido real completo excepto `IdentidadLegal`, mismo aviso                                                                                                                                                                                                                                                                                                                                                        | Los datos de [§1](#1-datos-de-identidad-pedirlos-ya)                                                                                                                              | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/legales/terminos`          | **No existe** — la ruta ni está construida                                                                                                                                                                                                                                                                                                                                                                           | Ver [§7](#7-lo-que-queda-sin-poder-lanzarse)                                                                                                                                      | —                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `/legales/aviso-legal`       | **No existe**                                                                                                                                                                                                                                                                                                                                                                                                        | Ver [§7](#7-lo-que-queda-sin-poder-lanzarse)                                                                                                                                      | —                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `/api/revalidar`             | Responde `401` a todo mientras falte `REVALIDATE_SECRET`                                                                                                                                                                                                                                                                                                                                                             | El secreto de [§3](#3-variables-de-entorno)                                                                                                                                       | Ninguno                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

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
6. **Una guía con portada, contra producción.** No se puede verificar en local: la URL de Storage
   del bucket `web-articles` en desarrollo no es `*.supabase.co`, y el CI prohíbe agregar hosts
   nuevos a `remotePatterns` de `next.config.ts` (`next.config.test.ts`). Cargar una guía con
   `cover_url` desde `/configuracion/sitio-web/guias` en el CRM y confirmar que `/guias/[slug]`
   sirve la portada sin error de `next/image`.
7. **La revalidación de punta a punta.** Cambiar algo en `web_settings`, `web_faqs` o
   `web_articles` desde el CRM y confirmar que el sitio ya desplegado refleja el cambio sin esperar
   a que venza el `cacheLife` de esa etiqueta — la verificación por `net._http_response` de
   [§2e](#e-cargar-los-secretos-de-revalidación-después-de-desplegar) confirma que el aviso salió,
   esta confirma que además surtió efecto.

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
- **Los testimonios ya no están bloqueados por falta de registro, pero sigue sin haber sección que
  mostrarlos.** P-18 y P-19 de `docs/LEGALES-BRIEF.md` están cerradas: el CRM construyó el registro
  de consentimiento (quién autorizó, cuándo, por qué canal) y su alcance granular por dato
  (`consent_scope_city`/`consent_scope_vehicle`/`consent_scope_photo`) más el retiro fechado
  (`consent_withdrawn_at`), con pantalla propia en `/configuracion/sitio-web/testimonios`
  (`docs/PENDIENTES-CRM.md`, punto 7, resuelto). La guarda de CI que fallaba ante cualquier consulta
  a `testimonios` en `src/` ya se retiró (el `WHERE` de `web.testimonios` hace ahora ese trabajo, no
  puede saltearse). Lo que falta es de este repositorio: no hay ninguna sección construida que lea
  `web.testimonios`, y esa vista no tiene etiqueta de revalidación —a propósito, `web_testimonials`
  queda afuera del trigger del CRM porque el sitio no declara `testimonios` en
  `src/app/api/revalidar/esquemas/entrada.ts`—, así que construirla exige agregar esa etiqueta
  primero.

---

## 8. Pendientes de las últimas sesiones, sin escribir en ningún lado

Salieron de trabajo reciente y no quedaron anotados en ningún documento. Tres son del CRM
(`../crm`), no de este repositorio — se marcan como tal — pero el lanzamiento es un solo evento y
este es el documento que se lee antes de soltarlo, así que van todos acá. Ninguno de los seis está
resuelto: lo que sigue es la descripción del problema y cómo comprobar que se cerró, no una
confirmación de que ya se cerró.

### Bloquean el push

- **El job `e2e` de CI correrá contra el proyecto de Supabase real — cuando corra, sale de CI
  entero, no solo el portal.** Hoy es un riesgo latente, no uno activo: este repositorio no tiene
  remoto configurado (`git remote -v` no devuelve nada) y el job `e2e` de
  `.github/workflows/ci.yml` solo se dispara con `if: github.event_name == 'pull_request'` — sin
  remoto no hay PR posible, así que el job **nunca corrió ni puede correr todavía**. Eso no lo saca
  de esta lista: en cuanto exista el remoto, el primer PR lo dispara. Cuando corra,
  `e2e/recorrido-contacto.spec.ts` hará clic en «Contactar asesor disponible» y afirmará sobre una
  referencia `#WEB-`, lo que significa que `web.solicitar_asesor` se ejecutará de verdad contra el
  proyecto que apunten `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` en los
  secrets de CI (`.github/workflows/ci.yml`, job `e2e`) — el mismo proyecto que usa producción.
  Cada corrida meterá un lead de contacto falso, con asesor asignado, en el CRM real, más los
  eventos de `web.registrar_evento` que ensuciarán la atribución. Excluir solo los specs del portal
  no alcanza, porque `recorrido-contacto.spec.ts` no es del portal. Hasta que exista una base de
  Supabase efímera para este job, tiene que salir de CI entero — y eso hay que resolverlo antes de
  configurar el remoto, no después de que el primer PR ya haya escrito en producción.
  **Verificación:** el job `e2e` ya no aparece en `.github/workflows/ci.yml`, o corre contra un
  proyecto que no es el compartido con el CRM.

- **[CRM] Confirmar que el `GRANT UPDATE` sobre `public.tasks` en el proyecto remoto es el
  acotado a cuatro columnas, no la forma ancha de tabla entera.** En local apareció dos veces por
  fuera de toda migración versionada (`title`, `description`, `due_at`, `status` es la forma que
  debería estar). Si en el proyecto remoto quedó la forma de tabla entera, es escalada de
  privilegios viva: `assignee_id` participa en la policy "tasks: leer", así que poder escribirla
  permite auto-asignarse una tarea para abrirse el acceso al lead que esa tarea referencia.
  **Verificación** (desde el repositorio del CRM, contra `SUPABASE_DB_URL` de producción):

  ```sql
  select grantee, string_agg(column_name, ', ') as columnas
    from information_schema.column_privileges
   where table_schema = 'public' and table_name = 'tasks' and privilege_type = 'UPDATE'
   group by grantee;
  ```

  Debe listar exactamente `title, description, due_at, status` por rol — cualquier otra columna
  presente (o un `GRANT UPDATE ON public.tasks` sin lista de columnas) es el problema.

- **[CRM] Correr `git log --all -- .env` para confirmar que la service role key del proyecto
  hosted nunca entró al historial antes de que `.env*` quedara en `.gitignore`.** Si el comando
  devuelve algún commit, esa key hay que darla por comprometida y rotarla en el Dashboard de
  Supabase, no solo quitarla del working tree.
  **Verificación:** `git log --all --full-history -- .env .env.local .env.production` (ajustar a
  los nombres reales que haya usado el repo) sin salida. Si hay salida, revisar ese commit con
  `git show <hash>:.env` antes de decidir si hace falta rotar.

### Se verifica después de desplegar

- **[CRM] Confirmar a mano que la fila de `role_permissions` con `logistics.state_config.write`
  para el rol admin quedó creada.** La migración que la agrega resuelve el rol por
  `roles.key = 'admin'` — si en producción la clave del rol admin es otra, el `JOIN` no devuelve
  filas, la migración corre limpia (no falla) y el admin se queda sin el permiso sin que nada lo
  avise.
  **Verificación** (contra `SUPABASE_DB_URL` de producción, después de aplicar la migración):

  ```sql
  select rp.*
    from public.role_permissions rp
    join public.roles r on r.id = rp.role_id
   where r.key = 'admin' and rp.permission = 'logistics.state_config.write';
  ```

  Una fila. Cero filas significa que el `JOIN` no encontró el rol admin por esa clave y hay que
  revisar `roles.key` en producción antes de volver a correr el `insert`.

- **Los cinco Playwright que exige `.claude/rules/portal.md` ya corren reproducibles con un solo
  comando, pero siguen excluidos de CI.** `pnpm test:e2e:portal` (`scripts/portal-e2e.mjs`, esta
  sesión) encadena `supabase db reset` y `pnpm seed:storage` del CRM con los cinco specs contra esa
  base ya limpia — antes era una secuencia manual en dos repositorios que nadie dejaba escrita.
  Verificado en esta sesión: dos corridas seguidas desde cero, 11/11 en verde las dos veces. Eso
  resuelve la reproducibilidad, no la barandilla de CI: los cinco specs siguen fuera de
  `.github/workflows/ci.yml` y van a seguir así hasta que exista la base efímera para el job `e2e`
  (mismo problema de fondo que el primer ítem de esta sección, que a su vez espera a que este
  repositorio tenga remoto). Que corran reproducibles cuando alguien se acuerda de teclear el
  comando no es lo mismo que un test que protege cada PR — no anotar esto como resuelto en
  `docs/ESTADO.md`.
  **Verificación:** `pnpm test:e2e:portal` corre limpio, dos veces seguidas, contra una base recién
  reseteada. Que los cinco specs aparezcan en la corrida de CI del repositorio (no solo local) sigue
  pendiente.

- **La service role key del proyecto remoto se sacó del `.env` local del CRM.** Antes de dar el
  punto anterior de git-history por descartado ahí, falta confirmar que esa key existe en el
  entorno del proyecto ya desplegado (Vercel, o donde corra el CRM en producción) — sacarla del
  `.env` local no sirve de nada si el CRM desplegado dependía de leerla de ese archivo y hoy no
  tiene de dónde tomarla.
  **Verificación:** en el panel de variables de entorno del entorno de producción del CRM,
  `SUPABASE_SERVICE_ROLE_KEY` (o el nombre que use ese repositorio) está presente con el valor
  vigente, y una operación del CRM que la requiera funciona contra producción después del
  despliegue.
