# Superficie pública

Qué expone el backend a internet, columna por columna, y por qué. Este documento es la
justificación de cada dato que sale del Supabase de la empresa. Si una columna no está aquí, no
sale.

**La regla que ordena todo lo demás:** `anon` no tiene permiso sobre ninguna tabla del esquema
`public`. Lo que recibe es `USAGE` sobre el esquema `web` (proyecciones de solo lectura) y
`EXECUTE` sobre dos funciones. Nada más.

Las vistas de `web` corren **con los permisos de su dueño** (`security_invoker = false`). Eso
significa que **la cláusula `WHERE` de cada vista es la única frontera de seguridad que hay**. No
hay RLS debajo que salve un filtro mal escrito. Trátalas como código de seguridad.

> El linter de Supabase marca estas vistas con el aviso `security_definer_view`. Es esperado en
> este patrón. Está anotado en `docs/DECISIONES.md` para que nadie lo "arregle" dentro de seis
> meses y rompa el sitio.

---

## Lectura

### `web.vehiculos` — la vitrina unificada

`UNION ALL` de `web.vehiculos_usa`, `web.vehiculos_china` y `web.vehiculos_oficina`, discriminadas
por la columna `origen` (`usa` | `china` | `oficina`).

**No filtra por asesor, y esa ausencia es la garantía del producto:** el perfil de cada asesor
muestra todo el inventario de la casa, no lo que ese asesor cargó.

| Columna                                                                                             | De dónde sale                                                                  | Por qué es pública                                                                                                                                                                                                                                                            |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `origen`                                                                                            | literal de cada vista                                                          | Es el eje de navegación del catálogo                                                                                                                                                                                                                                          |
| `id`, `slug`                                                                                        | `public_slug`, con índice único                                                | El slug es la URL; el id solo se usa para pasarlo a `solicitar_asesor`                                                                                                                                                                                                        |
| `titulo`, `anio`, `marca`, `modelo`                                                                 | `name` / `model` / `title`, `year`, `brand`                                    | Es lo que la gente busca                                                                                                                                                                                                                                                      |
| `color`, `km`, `transmision`, `combustible`, `carroceria`, `traccion`, `motor`, `cilindros`, `tipo` | ficha técnica                                                                  | Es la comparación que el visitante viene a hacer                                                                                                                                                                                                                              |
| `precio_usd`                                                                                        | `public_price_usd` / `price_usd`                                               | **Lo escribe un humano.** No se calcula desde el costo                                                                                                                                                                                                                        |
| `precio_bob`                                                                                        | `price_bob`, solo oficina y solo si `web_settings.show_prices_bob`             | Interruptor del negocio                                                                                                                                                                                                                                                       |
| `precio_nota`                                                                                       | `public_price_note`                                                            | Aclara qué incluye el precio                                                                                                                                                                                                                                                  |
| `compra_inmediata_usd`, `valor_mercado_usa_usd`                                                     | `buy_now_price`, `estimated_retail_value`                                      | Son precios **de la subasta**, públicos en Copart/IAAI. No revelan margen                                                                                                                                                                                                     |
| `destacado`                                                                                         | `public_highlight`                                                             | Curaduría editorial                                                                                                                                                                                                                                                           |
| `lote`, `ubicacion`, `fecha_subasta`, `fin_subasta_utc`, `estado_subasta`, `banderas_subasta`       | subasta                                                                        | Ya son públicos en el sitio de la subasta. Publicarlos es la prueba de transparencia del sitio                                                                                                                                                                                |
| `dano_principal`, `dano_secundario`, `codigo_titulo`, `enciende_y_anda`, `tiene_llave`              | subasta                                                                        | **Es el argumento de venta.** Desarma el miedo con datos, que es toda la tesis del sitio                                                                                                                                                                                      |
| `vin_parcial`                                                                                       | `left(vin,3) ‖ '·····' ‖ right(vin,4)`                                         | Suficiente para que el cliente confirme que es _su_ vehículo; insuficiente para que un tercero corra un reporte de historial gratis                                                                                                                                           |
| `nota_subasta`                                                                                      | `vehicles.auction_note`                                                        | **No es una nota interna.** Es el texto que publica la propia casa de remate sobre el lote, y ya está a la vista en Copart/IAAI. Aun así conviene revisar el criterio de carga del scraper: si alguien empieza a escribir ahí notas del equipo, esta columna sale de la vista |
| `imagen`, `imagenes`                                                                                | bucket público de Storage                                                      |                                                                                                                                                                                                                                                                               |
| `categoria`, `descripcion`, `condicion`, `negociable`, `acepta_permuta`                             | catálogo                                                                       |                                                                                                                                                                                                                                                                               |
| `publicado_en`, `actualizado_en`                                                                    | `created_at` (en oficina, `coalesce(published_at, created_at)`) y `updated_at` | `lastModified` del sitemap                                                                                                                                                                                                                                                    |

**Las tres condiciones que un vehículo cumple para aparecer** (y basta que falle una para que no
salga):

| Origen  | Condiciones                                                                                                                    |
| ------- | ------------------------------------------------------------------------------------------------------------------------------ |
| USA     | `vehicles.is_public` · `deleted_at is null` · su estado actual con `is_public_listing` y `is_active` · `web_settings.show_usa` |
| China   | `catalog_vehicles.is_public` · `is_active` · categoría `is_active` · `web_settings.show_china`                                 |
| Oficina | `office_vehicles.is_public` · `is_active` · `status = 'available'` · `web_settings.show_office`                                |

`is_public_listing` arranca en `false` para **todos** los estados, incluidos los que ya existían.
Mientras nadie toque `vehicle_states`, `web.vehiculos_usa` devuelve cero filas. **Eso es correcto,
no es un error.**

### `web.asesores`

`id`, `handle`, `nombre`, `avatar`, `cargo`, `bio`, `whatsapp`, `especialidades`, `desde`,
`facebook`, `tiktok`, `orden`.

Cinco condiciones a la vez: `is_public_profile` · `is_active` · `not is_blocked` · `handle` no nulo
· `role = 'advisor'`. Un dueño o un admin no aparece aunque prenda su `is_public_profile`: la web
publica a quien vende.

**Nunca sale** `profiles.email` ni `profiles.phone`. El WhatsApp público es una columna aparte
(`public_whatsapp`) que el asesor decide, no su teléfono personal del CRM.

### `web.ajustes`

`nombre`, `lema`, `whatsapp` (el de respaldo), `direccion`, `ciudad`, `horario`, `facebook`,
`tiktok`, `mostrar_bob`, y —añadidos por este repositorio— `razon_social` y `nit` para el aviso
legal.

Deja fuera a propósito los parámetros de la cola (`contact_ttl_minutes`, `sticky_days`,
`max_open_requests_default`): son política interna y no le incumben al navegador.

### `web.guias`

```sql
CREATE VIEW web.guias AS
 SELECT a.slug,
    a.title AS titulo,
    a.excerpt AS resumen,
    a.body_md AS cuerpo,
    a.cover_url AS portada,
    a.category AS categoria,
    a.reading_minutes AS minutos,
    a.seo_title,
    a.seo_description,
    a.published_at AS publicado_en,
    a.sort_order AS orden,
    p.full_name AS autor,
    p.avatar_url AS autor_avatar,
    p.handle AS autor_handle
   FROM public.web_articles a
     LEFT JOIN public.profiles p ON p.id = a.author_id
  WHERE a.is_published;
```

Confirmado contra la definición real (`pg_get_viewdef`) en la base local del CRM, no contra la
migración fuente — igual que `web.faqs`, `20260901030000_web_contenido.sql` (`../ip`) quedó
aplastada en `supabase/migrations/20260907123007_remote_schema.sql` de ese mismo repositorio.

| Columna           | De dónde sale         | Por qué es pública / nota                                                                                                                                                                                                                                     |
| ----------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slug`            | `web_articles.slug`   | La URL. Formato forzado por `web_articles_slug_format_chk` (`^[a-z0-9]+(-[a-z0-9]+)*$`)                                                                                                                                                                       |
| `titulo`          | `title`               | —                                                                                                                                                                                                                                                             |
| `resumen`         | `excerpt`             | Nullable. Bajada para el listado                                                                                                                                                                                                                              |
| `cuerpo`          | `body_md`             | **Es Markdown, no texto plano ni HTML.** Ver «Freno» abajo                                                                                                                                                                                                    |
| `portada`         | `cover_url`           | Nullable                                                                                                                                                                                                                                                      |
| `categoria`       | `category`            | `guia` \| `proceso` \| `costos` \| `legal` \| `noticia` (`web_articles_category_chk`). Sí se muestra: identifica de qué trata cada guía en el listado y en su propio detalle, a diferencia de `categoria` en `web.faqs`, que solo organiza la carga en el CRM |
| `minutos`         | `reading_minutes`     | Nullable, entero. Tiempo de lectura declarado al cargar la guía, no calculado                                                                                                                                                                                 |
| `seo_title`       | `seo_title`           | Nullable. Para `generateMetadata`, no para el cuerpo visible                                                                                                                                                                                                  |
| `seo_description` | `seo_description`     | Nullable. Ídem                                                                                                                                                                                                                                                |
| `publicado_en`    | `published_at`        | No nulo si `is_published` (`web_articles_publicado_chk`). `lastModified` del sitemap                                                                                                                                                                          |
| `orden`           | `sort_order`          | Orden de aparición en el listado. No hay `ORDER BY` en la vista — lo pone la consulta del repositorio                                                                                                                                                         |
| `autor`           | `profiles.full_name`  | La firma es parte del contenido editorial                                                                                                                                                                                                                     |
| `autor_avatar`    | `profiles.avatar_url` | Ídem                                                                                                                                                                                                                                                          |
| `autor_handle`    | `profiles.handle`     | Ídem — nunca su email ni su teléfono, que no están en esta vista                                                                                                                                                                                              |

`author_id` es `LEFT JOIN`: una guía sin autor asignado en el CRM igual sale, con las tres columnas
de autor en `NULL`.

**Condición de publicación:** una sola — `web_articles.is_published`. Igual que `web.faqs`, sin
condición de fecha adicional (`published_at` ya está garantizado no nulo por el check constraint
cuando `is_published` es verdadero).

**`cuerpo` es Markdown, confirmado, no HTML crudo.** El comentario de la propia tabla en el
repositorio del CRM lo declara sin ambigüedad:

> `COMMENT ON TABLE "public"."web_articles"`: _"Guías del sitio. body_md es Markdown, se renderiza
> en el servidor de Next."_

La base local tiene la tabla vacía (`select count(*) from web_articles` → 0), así que no hubo una
fila real para confirmar visualmente qué sintaxis de Markdown usa el CRM, pero el nombre de columna,
el comentario de la tabla y el alias de la vista coinciden en lo mismo. Esto activó el freno de la
skill `seccion` sobre dependencias nuevas (no el de HTML crudo: no hay riesgo de ejecutar en el
navegador lo que alguien escriba en el CRM, es la elección de librería para convertir Markdown a
HTML lo que el proyecto no agrega sin discutirlo). Se reportó, el dueño delegó la elección
(«decidilo tu»), y `cuerpo` se renderiza con `micromark` (`shared/markdown.ts`) — ver
`docs/DECISIONES.md`.

### `web.testimonios`

```sql
CREATE VIEW web.testimonios AS
 SELECT client_name AS cliente,
    city AS ciudad,
    quote AS texto,
    vehicle_label AS vehiculo,
    photo_url AS foto,
    sort_order AS orden
   FROM public.web_testimonials t
  WHERE is_published;
```

Confirmado contra `pg_get_viewdef` en la base local, documentado ahora junto con `guias` porque
ninguna de las dos estaba en este archivo — no se construyó ninguna sección nueva sobre esta vista,
sigue bloqueada por P-18 (consentimiento, `docs/LEGALES-BRIEF.md`) y por la guarda de CI que falla
si aparece una consulta a `testimonios` en `src/` (`docs/ESTADO.md`, «Guarda nueva en CI»).

| Columna    | De dónde sale                  | Por qué es pública / nota                                                     |
| ---------- | ------------------------------ | ----------------------------------------------------------------------------- |
| `cliente`  | `web_testimonials.client_name` | Dato de una persona real — es lo que P-18 tiene que confirmar antes de leerse |
| `ciudad`   | `city`                         | Ídem                                                                          |
| `texto`    | `quote`                        | —                                                                             |
| `vehiculo` | `vehicle_label`                | Texto libre, no un FK a `web.vehiculos`                                       |
| `foto`     | `photo_url`                    | Nullable                                                                      |
| `orden`    | `sort_order`                   | Sin `ORDER BY` en la vista                                                    |

**Condición de publicación:** una sola — `web_testimonials.is_published`.

### `web.faqs`

```sql
CREATE VIEW web.faqs AS
 SELECT question AS pregunta, answer AS respuesta, category AS categoria, sort_order AS orden
   FROM public.web_faqs
  WHERE is_published;
```

Confirmado contra la definición real (`pg_get_viewdef`) en la base local del CRM, no contra la
migración fuente — `20260901030000_web_contenido.sql` (`../ip`) quedó aplastada en
`supabase/migrations/20260907123007_remote_schema.sql` de ese mismo repositorio.

| Columna     | De dónde sale | Por qué es pública / nota                                                                                                             |
| ----------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `pregunta`  | `question`    | El texto de la pregunta                                                                                                               |
| `respuesta` | `answer`      | El texto de la respuesta                                                                                                              |
| `categoria` | `category`    | `general` \| `usa` \| `china` \| `oficina` \| `pagos` \| `legal`. Sí se muestra: agrupa el TOC de `/preguntas` (`docs/DECISIONES.md`) |
| `orden`     | `sort_order`  | Orden de aparición. No hay `ORDER BY` en la vista — lo pone la consulta del repositorio                                               |

**Condición de publicación:** una sola — `web_faqs.is_published`. No hay condición de fecha ni de
rol: a diferencia de `web.guias` (que exige autor publicado) o `web.testimonios` (bloqueada por
P-18), una FAQ publicada sale sin más filtro.

La vista corre con los permisos de su dueño, igual que el resto de `web` — ver la nota al principio
de este documento. `anon` tiene `SELECT` directo, verificado contra `information_schema` en la base
local.

---

## Escritura

El sitio no tiene `INSERT`, `UPDATE` ni `DELETE` sobre nada. Escribe llamando a dos funciones.

### `web.solicitar_asesor(...)` → `anon`

Es el botón «Contactar asesor disponible». Devuelve el asesor asignado, su WhatsApp, el mensaje
prearmado y el código de referencia `#WEB-XXXX`. Cuatro salidas posibles:

| Situación                           | Devuelve                                   | Consume turno |
| ----------------------------------- | ------------------------------------------ | ------------- |
| Ya tiene una solicitud abierta      | la misma, con el reloj en cero             | no            |
| Volvió dentro de `sticky_days` (30) | el mismo asesor de la vez pasada           | sí            |
| Entró por `/a/<handle>`             | ese asesor, sin vencimiento (`es_directo`) | no            |
| Nadie con cupo                      | el WhatsApp de respaldo, fila `unassigned` | no            |

**Llámala solo desde una Server Action**, nunca desde el navegador: el `origen` y la ruta los pone
el servidor, no el cliente.

El `visitor_token` debe cumplir `^[A-Za-z0-9_-]{16,64}$` o la función lanza excepción. Se genera en
el cliente con `crypto.randomUUID()` sin guiones, se guarda en una cookie propia de primera parte
con `SameSite=Lax` y un año de vida, y **se declara en la política de cookies como cookie técnica**.

### `web.registrar_evento(...)` → `anon`

Medición propia. Eventos válidos: `page_view`, `vehiculo_view`, `contacto_click`, `guia_view`,
`filtro_uso`, `asesor_view`. Descarta en silencio lo inválido en vez de lanzar — si la analítica
falla, la página igual funciona, y esa es la jerarquía correcta.

### `web.portal_login` y `web.portal_snapshot` → **solo `service_role`**

`anon` no puede llamarlas. El flujo obligatorio está en `.claude/rules/portal.md`.

---

## Lo que nunca sale, y por qué

| Nunca                                                                           | Razón                                                                                                                    |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `catalog_vehicles.fob_usd`, `purchase_price_china`                              | Costo de compra. Se lo llevas gratis a tu competencia                                                                    |
| `office_vehicles.min_price_usd`                                                 | El piso de negociación. Publicarlo es negociar contra vos mismo                                                          |
| `office_vehicles.sold_price_usd`                                                | Margen realizado                                                                                                         |
| `office_vehicles.reserved_for_lead_id`                                          | Dato de una persona                                                                                                      |
| `vehicles.vin` completo                                                         | Habilita un reporte de historial gratis a cualquiera                                                                     |
| `office_vehicles.note`, `catalog_vehicles.note`, `*.created_by`, `*.updated_by` | Notas internas del equipo y autoría. Ojo: `vehicles.auction_note` **sí** sale, y es distinto — ver `nota_subasta` arriba |
| `vehicle_states.name`                                                           | Jerga interna: «En yarda Anai» revela con qué proveedores trabajás. Al cliente se le muestra `client_label`              |
| Cantidad exacta de stock                                                        | Deja leer tu rotación de ventas                                                                                          |
| Cualquier dato de una persona                                                   | Clientes, empleados, contactos. Sin excepciones                                                                          |

## Verificación antes de cada despliegue

```bash
# 1. Ningún grant a anon sobre el esquema interno
# privilege_type acotado a SELECT/INSERT/UPDATE/DELETE: son los únicos cuatro
# que permiten leer o escribir un dato. Sin ese filtro entran privilegios de
# mantenimiento de esquema que Supabase concede por plataforma (TRUNCATE,
# REFERENCES, TRIGGER, MAINTAIN) y que no son un dato leíble ni escribible.
#
# Eso no bastaba: Supabase también le da a anon SELECT/INSERT/UPDATE/DELETE de
# fábrica sobre tablas de sus propios esquemas de plataforma (storage.objects,
# realtime.messages, supabase_functions.hooks, cron.job, net.http_request,
# extensions.*, graphql_public.*) — 31 filas de ruido en la base real, todas
# ajenas al contrato de este repositorio. Se excluyen por nombre, uno por uno,
# en vez de invertir la consulta a `table_schema = 'public'`: la gracia de este
# gate es vigilar cualquier esquema nuevo que aparezca mañana (uno de negocio,
# no de plataforma), y solo la lista negra deja esa red abierta.
psql "$SUPABASE_DB_URL" -c "
  select grantee, table_schema, table_name, privilege_type
    from information_schema.role_table_grants
   where grantee = 'anon' and table_schema <> 'web'
     and table_schema not in ('storage','realtime','supabase_functions','cron','net','extensions','graphql_public')
     and privilege_type in ('SELECT','INSERT','UPDATE','DELETE');"
# Debe devolver CERO filas. Una sola fila aquí es un incidente, no un aviso.

# 2. Ninguna función del esquema interno ejecutable por anon
psql "$SUPABASE_DB_URL" -c "
  select n.nspname, p.proname
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where has_function_privilege('anon', p.oid, 'execute')
     and n.nspname not in ('web','public','pg_catalog','information_schema','graphql_public');"

# 3. Los advisors de seguridad, con gate sobre ERROR
psql "$SUPABASE_DB_URL" -f scripts/splinter.sql

# 4. Ninguna referencia a la service key fuera del módulo del portal
grep -rn "SERVICE_ROLE\|service_role\|SERVICE_KEY" src/ --include=*.ts --include=*.tsx \
  | grep -v "^src/infra/supabase/portal/"
# Debe devolver CERO líneas.
```

Los cuatro corren en CI (`.github/workflows/ci.yml`, job `superficie`).
