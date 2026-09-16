# Pendientes en el CRM

**Este documento no es trabajo de este repositorio.** Es la lista de lo que hay que construir en el
repositorio del sistema interno (`ip`) para que la web pública funcione de punta a punta. La base
de datos ya lo soporta todo; falta la interfaz.

**Cómo usarlo:** abre una sesión de Claude Code **en el repositorio del CRM** y pega la tarea que
toque, una por sesión. No mezcles con trabajo de la web: son dos repositorios y dos contextos.

---

## 0. Puesta en marcha (antes que cualquier código)

Sin esto, el sitio no ve nada. No requiere programar.

```sql
-- a) Exponer el esquema web en PostgREST
--    Local: supabase/config.toml → [api] schemas = ["public", "graphql_public", "web"]
--    Nube:  Dashboard › Settings › API › Exposed schemas › agregar «web»

-- b) Decidir qué estados de vehículo son vitrina.
--    Arranca en false para TODOS a propósito: hasta que alguien lo decida,
--    ningún vehículo sale a internet.
update public.vehicle_states
   set is_public_listing = true
 where name in ('Disponible', 'En subasta');   -- ajustar a los estados reales

-- c) Publicar a los asesores. Sin public_whatsapp NO entran en la cola:
--    un turno asignado a alguien sin número deja al visitante sin a quién escribir.
update public.profiles
   set is_public_profile = true,
       public_title      = 'Asesor de importación',
       public_whatsapp   = '5917XXXXXXX'
 where handle = 'ana';

-- d) Llenar web_settings. whatsapp_fallback es el único que no puede quedar vacío:
--    es lo que se muestra cuando la cola no puede asignar a nadie.
--    Ya no hace falta este UPDATE para whatsapp_fallback, office_address, office_city,
--    office_hours, facebook_url, tiktok_url, legal_business_name ni tax_id: los nueve se
--    cargan hoy desde /configuracion/sitio-web en el CRM, con el WhatsApp exigiendo "+"
--    y código de país. Lo que sigue siendo solo SQL, a propósito y sin UI, es la
--    política de cola:
update public.web_settings
   set contact_ttl_minutes       = 30,
       sticky_days               = 30,
       max_open_requests_default = 3
 where id = 1;

-- e) Programar el barrido de solicitudes vencidas
select cron.schedule('web-expirar', '*/5 * * * *',
                     $$select public.web_expire_stale_requests(200)$$);
```

> La función también corre acotada a 20 filas al principio de cada `web.solicitar_asesor`, así que
> el mecanismo funciona aunque `pg_cron` esté caído: en una web con tráfico, el propio tráfico barre
> la cola. El cron es el respaldo, no el mecanismo.

> **Falta un fixture en el seed local para probar el tercer caso de 404 de `/a/<handle>`.**
> `ip/supabase/seed/08_web_publica.sql` publica a `sofia-ramos`, `ricardo-suarez` y `diego-vargas`,
> los tres con `public_whatsapp`. `elimportador-web/e2e/recorrido-asesor.spec.ts` necesita, además,
> un asesor con `is_public_profile = true` y `public_whatsapp = NULL` para ejercitar el caso
> «publicado pero sin whatsapp» (indistinguible del despublicado y del inexistente por diseño, pero
> hoy no hay ningún dato que recorra esa rama: `web.asesores` no filtra por whatsapp, ese filtro
> vive entero en `asesorRepositorio` del sitio). Agregar una cuarta fila al `UPDATE` de esa sección
> con `public_whatsapp` en `NULL` (o sin tocarlo) resuelve esto. Mientras no exista, ese caso del
> spec se salta solo con un mensaje explícito — no es un fallo silencioso.

> **Falta un fixture en el seed local para ejercitar «Consultar precio» y la casilla «Incluir
> lotes sin precio publicado» de punta a punta.** Hoy, tras un `supabase db reset` local, los 26
> lotes publicados del catálogo (8 `usa`, 4 `china`, 14 `oficina`) tienen `precio_usd` no nulo —
> confirmado contra la base local, 2026-09-16 (`web.vehiculos`, `precio_usd=is.null` → cero filas).
> `elimportador-web/e2e/recorrido-catalogo.spec.ts` necesita al menos un lote publicado con
> `precio_usd` en `NULL` para probar dos cosas de punta a punta: que la tarjeta muestra «Consultar
> precio» (no `$0` ni un guion) y que destildar «Incluir lotes sin precio publicado» de verdad saca
> ese lote de los resultados. Mientras no exista, los dos casos se saltan solos con un mensaje
> explícito — no es un fallo silencioso. La cobertura de que «Consultar precio» se calcula y se
> pinta bien ya existe a nivel de componente (`shared/precio.test.ts`,
> `shared/ui/tarjeta-vehiculo.test.tsx`), que sí simulan `precioUsd: null`; lo que falta es el dato
> real para la vuelta completa por HTTP.

> **`/api/revalidar` ya no depende de un webhook de Supabase configurado a mano.** El aviso lo manda
> un trigger propio del CRM (`public.notify_web_content_revalidate()`, `FOR EACH STATEMENT`, con
> `EXCEPTION WHEN OTHERS` para no abortar la escritura que lo disparó) sobre `web_settings`,
> `web_faqs` y `web_articles`, usando la URL y el secreto guardados en el `vault`
> (`web_revalidate_url`/`web_revalidate_secret`). Siempre manda un cuerpo con la etiqueta que
> corresponde a la tabla que cambió — `web_settings` → `["ajustes","catalogo"]`, `web_faqs` →
> `["preguntas"]`, `web_articles` → `["guias"]` — nunca las tres/cinco genéricas. `web_testimonials`
> queda afuera a propósito: el sitio todavía no declara `testimonios` en
> `elimportador-web/src/app/api/revalidar/esquemas/entrada.ts`. El endpoint sigue aceptando un
> request sin cuerpo como retrocompatibilidad (revalida todas las etiquetas), pero no es lo que este
> trigger manda.

> **Ya construido en el CRM:** los cuatro editores en `/configuracion/sitio-web` — ajustes
> generales (`web_settings`), preguntas (`web_faqs`), guías con portada (`web_articles`) y
> testimonios con consentimiento (`web_testimonials`) — más el aviso de revalidación automático de
> arriba. Ver el punto 7 más abajo para el detalle de testimonios.

---

## 1. Botón «Contacté» en la notificación 🔴 bloqueante del lanzamiento

**Dónde:** la campanita, que ya recibe notificaciones de tipo `web_contact_assigned`.
**Qué:** dos acciones sobre la notificación — un botón «Contacté» que llama
`confirm_web_contact(ref_code)`, y un selector de lead que llama
`link_web_contact_to_lead(ref_code, lead_id)`.

**Por qué es lo primero.** Sin esto, ningún asesor puede cerrar una solicitud. A los tres o cuatro
visitantes cada asesor llega a su cupo de 3, sale de la rueda, y la web empieza a devolver el
número de respaldo a todo el mundo. La cola se atasca sola en cuestión de días.

**Terminado cuando:** un asesor con una notificación de web puede confirmarla en dos toques desde
el teléfono, y `public.web_queue_status` refleja el cambio.

## 2. Interruptor de disponibilidad del asesor

**Dónde:** `/perfil`.
**Qué:** un interruptor sobre `web_advisor_queue.is_available`. La política ya permite que cada
asesor cambie **solo su propia fila** — no hace falta tocar RLS.

**Por qué importa:** un asesor de vacaciones que sigue recibiendo turnos es la forma más cara de
perder clientes, porque el visitante nunca sabe que escribió a alguien que no va a contestar.

**Terminado cuando:** el asesor se apaga, deja de recibir asignaciones nuevas, y sus solicitudes
abiertas siguen siendo suyas.

## 3. Tablero de la cola

**Dónde:** `/configuracion`, visible para dueño y admin.
**Qué:** una tabla sobre la vista `public.web_queue_status`.

**La columna que importa es `tasa_contacto_pct`.** Un asesor con 40 asignados y 12 contactados está
dejando ir clientes, y eso no se ve en ninguna otra pantalla de la empresa. Debajo, el conteo de
filas `status = 'unassigned'` por día: cada una es un visitante que casi se pierde.

**Terminado cuando:** el dueño puede ver, en una pantalla, quién está convirtiendo el tráfico de la
web y quién no.

## 4. Alta del acceso de cliente

**Dónde:** la ficha del lead.
**Qué:** un botón que llama `grant_lead_portal_access(lead_id, clave)` y muestra el código
`IPV-XXXXX` en grande para dictarlo por WhatsApp. Y `revoke_lead_portal_access(lead_id)` al lado.

**Detalles que no son opcionales:** el código usa un alfabeto de 32 símbolos sin `I`, `O`, `0` ni
`1` para que se pueda dictar por teléfono sin ambigüedad. `must_change_password` arranca en `true`
a propósito: el asesor eligió esa clave y la dictó, así que la sabe una segunda persona.

**Terminado cuando:** un asesor puede dar acceso a su cliente en menos de treinta segundos sin
salir de la ficha del lead.

## 5. Casillas de «visible para el cliente»

**Dónde:** configuración de estados, y las fichas de seguimiento y de documentos.
**Qué:** exponer los flags `is_client_visible` en `vehicle_states` (con su `client_label`),
`vehicle_follow_ups` y `vehicle_documents`.

**`client_label` es la pieza importante.** Traduce la jerga interna: «En yarda Anai» o «Esperando
título ZAC» no le dicen nada al cliente y encima revelan con qué proveedores trabaja la empresa. Ahí
va «En camino al puerto».

Todo arranca en `false`. Un estado, una nota o un documento nuevo **no** aparece en el acceso de
cliente hasta que alguien lo marque. Preferimos un portal que muestre de menos.

**Terminado cuando:** cada estado del flujo tiene su `client_label` escrito, y un seguimiento
interno nuevo no aparece en el portal sin que alguien lo decida.

## 6. Guiar la carga del avatar del asesor a un encuadre cuadrado

**Dónde:** el formulario donde se sube `avatar` (`profiles.avatar_url`), hoy sin ninguna guía de
encuadre.

**Qué:** advertir al asesor (o recortar automáticamente) para que la foto que sube sea
aproximadamente cuadrada y con la cara en el tercio superior — un recorte simple en el cliente antes
de subir alcanza, no hace falta reconocimiento facial.

**Por qué importa:** el sitio público (`/asesores` y `/a/<handle>`) recorta ese `avatar` a un círculo
con `object-position: center top`. Es la red de contención, no la solución
(`design/direccion-de-arte.md`, «El avatar — la única curva del sitio»): un retrato de cuerpo entero
o muy panorámico puede terminar con la cara cortada en el círculo de 88px o 160px.

**Terminado cuando:** el flujo de carga de avatar en el CRM guía o recorta hacia un encuadre cuadrado
antes de guardar, y un asesor nuevo no necesita que alguien le retoque la foto a mano.

## 7. Registro guardado y fechado del consentimiento de testimonios ✅ resuelto

**Cerrado 2026-09-11.** `/configuracion/sitio-web/testimonios` (commit `e810ef5f`) administra
`public.web_testimonials` con el trío quién/cuándo/canal (`consent_given_by`/`consent_given_at`/
`consent_channel`) bloqueado tras la primera carga, más el alcance granular por dato
(`consent_scope_city`/`consent_scope_vehicle`/`consent_scope_photo`, commit `2478379e`, cada uno
`NOT NULL DEFAULT false` y solo pueden apagarse en un `UPDATE`, nunca prenderse desde cero sin
volver a autorizar) y el retiro fechado (`consent_withdrawn_at`), idempotente y que no borra la
evidencia original. Apagar `consent_scope_photo` fuerza `photo_url = null` y borra el objeto del
bucket `web-testimonials`. Responde P-18 y P-19 de `docs/LEGALES-BRIEF.md` (ambas cerradas).

El `WHERE` de `web.testimonios` exige las tres columnas del trío cargadas y `consent_withdrawn_at`
nulo — `elimportador-web` ya retiró la guarda de CI que grepeaba `testimonios` en `src/`, porque la
protección se mudó a una cláusula que no se puede saltear. **La vista sigue devolviendo cero filas
hoy** — no por falta de interfaz, sino porque todavía nadie cargó un testimonio real con
consentimiento a través de ella. Ver la nota más abajo, «Grant abierto».

## 8. Purga de `web_events` y anonimización de `web_contact_requests` ✅ resuelto

**Cerrado 2026-09-11.** Existen dos `pg_cron` además de `web_expire_stale_requests()`: uno borra
(fila completa) las filas de `public.web_events` con más de 12 meses, y otro anonimiza —solo el
`visitor_token`, sin tocar el resto de la fila— las de `public.web_contact_requests` con más de 12
meses **que nunca se vincularon a un lead**. Las que sí se vincularon (`link_web_contact_to_lead`)
no se tocan: el trigger `trg_follow_ups_web_contact` las necesita intactas, y además son registro
comercial. `docs/LEGALES-BRIEF.md` §Conservación (P-13/P-14) y `/legales/privacidad` ya citan el
mecanismo real.

El plazo de conservación que exige el Código de Comercio boliviano para registros comerciales sigue
`[sin verificar]` en `docs/LEGALES-BRIEF.md` — es criterio del abogado, no de esta lista.

> **Verificación pendiente para la próxima vez que se toque el CRM: el centinela de
> `visitor_token` anonimizado.** Las solicitudes que este job anonimiza comparten un mismo
> `visitor_token` centinela fijo (en vez de dejar `NULL` o generar uno nuevo por fila). Ese mismo
> campo es el que `web.solicitar_asesor` usa para reconocer a un visitante que vuelve dentro de
> `sticky_days` y para detectar si ya tiene una solicitud abierta. Antes de dar esto por cerrado del
> todo hay que confirmar dos cosas **mirando la base, no razonando desde el código**: que ese valor
> centinela no sea presentable ni reconstruible por nadie fuera del CRM, y que `solicitar_asesor` no
> lo trate como el token de un visitante real — un valor que muchas filas anonimizadas comparten
> podría hacer que la consulta de "solicitud abierta" o de "asesor pegado" matchee muchas filas a la
> vez en lugar de ninguna. No es una sospecha de que haya un bug: es la clase de cosa que un cambio
> futuro en `solicitar_asesor` podría romper sin que nadie lo note, así que queda anotado para
> revisarse cada vez que se toque esa función o el job de anonimización.

## 9. Volver a mencionar el acceso de solo lectura en la etapa 04 de «Cómo funciona»

**Dónde:** `src/shared/etapas-proceso.ts`, etapa `04`, en el repositorio de la web — no hay nada que
construir acá en el CRM salvo el punto 4 de este mismo documento.

**Qué:** la etapa 04 decía «Acceso de solo lectura al estado de tu vehículo» y se retiró
(`docs/DECISIONES.md`, 2026-09-10) porque hoy ese acceso lo reciben solo algunos clientes
(el punto 4 de este documento) y la home lo prometía a todos. Cuando `grant_lead_portal_access` se
use de forma sistemática — es decir, cuando darlo sea el paso normal al cerrar una venta y no una
excepción — la etapa puede volver a mencionarlo.

**Terminado cuando:** alguien decida en el CRM que el acceso de cliente se otorga a todo comprador
por defecto, y entonces se edite `src/shared/etapas-proceso.ts` en la web para agregarlo de vuelta.

---

## Lo que este repositorio sí aporta al CRM

Cuatro migraciones en `supabase/migrations/publico/`, que hay que copiar al repositorio del CRM y
aplicar desde ahí — **el CRM es el dueño del esquema**, esta web solo lo consume:

| Migración                                      | Qué hace                                                                         |
| ---------------------------------------------- | -------------------------------------------------------------------------------- |
| `20260902000000_web_marca_modelo.sql`          | Agrega `brand`/`model` a `public.vehicles` con backfill desde `name`             |
| `20260902010000_web_vistas_ficha_completa.sql` | Reescribe las tres vistas para exponer marca, modelo y la ficha técnica de China |
| `20260902020000_web_grants_explicitos.sql`     | Revoca el `ALTER DEFAULT PRIVILEGES` y pasa a grants por vista                   |
| `20260902030000_web_settings_legal.sql`        | Agrega `legal_business_name` y `tax_id` para el aviso legal                      |

> **Pendiente menor:** el `COMMENT ON COLUMN "public"."web_settings"."tax_id"` de esa migración dice
> «Solo para las páginas legales», pero la fase 2 terminó imprimiendo el NIT en el `Organization` de
> toda ruta (`docs/DECISIONES.md`, «El NIT se queda en `Organization` de toda ruta»). No amerita una
> migración propia: la próxima que toque `web_settings` de todos modos, actualizá ese `COMMENT` para
> que diga lo que el dato realmente es hoy — público, no acotado a lo legal.

Se aplican **sobre la base de producción**. Revisarlas antes, y correr `supabase db push --dry-run`
primero.

> **Grant abierto sobre `web.testimonios`, pero ya no depende de una guarda de CI.**
> `20260902020000_web_grants_explicitos.sql` le da a `anon` `SELECT` sobre `web.testimonios`.
> `docs/LEGALES-BRIEF.md` P-18 y P-19 están **cerradas** (2026-09-11): el `WHERE` de la vista ahora
> exige el trío de consentimiento cargado y `consent_withdrawn_at` nulo, y cada dato de alcance
> (ciudad/vehículo/foto) sale `NULL` si su casilla está apagada — el grant abierto ya no puede
> devolver a un cliente sin permiso ni más de lo que autorizó. `elimportador-web` retiró la guarda
> de CI que grepeaba `testimonios` en `src/` (`.github/workflows/ci.yml`, job `superficie`) porque
> la protección se mudó a una cláusula que no se puede saltear en vez de a un grep que sí. La
> interfaz del punto 7 ya existe (`/configuracion/sitio-web/testimonios`, resuelto); lo que sigue
> faltando es que alguien cargue ahí un testimonio real con consentimiento — hasta entonces la vista
> sigue en cero filas, un bloqueo de datos, no de consentimiento ni de interfaz.
