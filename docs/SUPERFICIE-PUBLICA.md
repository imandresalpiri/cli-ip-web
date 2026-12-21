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

| Columna                                                                                             | De dónde sale                                                                  | Por qué es pública                                                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `origen`                                                                                            | literal de cada vista                                                          | Es el eje de navegación del catálogo                                                                                                                                                                                                                                                              |
| `id`, `slug`                                                                                        | `public_slug`, con índice único                                                | El slug es la URL; el id solo se usa para pasarlo a `solicitar_asesor`                                                                                                                                                                                                                            |
| `titulo`, `anio`, `marca`, `modelo`                                                                 | `name` / `model` / `title`, `year`, `brand`                                    | Es lo que la gente busca                                                                                                                                                                                                                                                                          |
| `color`, `km`, `transmision`, `combustible`, `carroceria`, `traccion`, `motor`, `cilindros`, `tipo` | ficha técnica                                                                  | Es la comparación que el visitante viene a hacer                                                                                                                                                                                                                                                  |
| `precio_usd`                                                                                        | `public_price_usd` / `price_usd`                                               | **Lo escribe un humano.** No se calcula desde el costo                                                                                                                                                                                                                                            |
| `precio_bob`                                                                                        | `price_bob`, solo oficina y solo si `web_settings.show_prices_bob`             | Interruptor del negocio                                                                                                                                                                                                                                                                           |
| `precio_nota`                                                                                       | `public_price_note`                                                            | Aclara qué incluye el precio                                                                                                                                                                                                                                                                      |
| `compra_inmediata_usd`, `valor_mercado_usa_usd`                                                     | `buy_now_price`, `estimated_retail_value`                                      | Son precios **de la subasta**, públicos en Copart/IAAI. No revelan margen                                                                                                                                                                                                                         |
| `destacado`                                                                                         | `public_highlight`                                                             | Curaduría editorial                                                                                                                                                                                                                                                                               |
| `ubicacion`, `fecha_subasta`, `fin_subasta_utc`, `estado_subasta`, `banderas_subasta`               | subasta                                                                        | Ya son públicos en el sitio de la subasta. Publicarlos es la prueba de transparencia del sitio                                                                                                                                                                                                    |
| `dano_principal`, `dano_secundario`, `codigo_titulo`, `enciende_y_anda`, `tiene_llave`              | subasta                                                                        | **Es el argumento de venta.** Desarma el miedo con datos, que es toda la tesis del sitio                                                                                                                                                                                                          |
| `lote`                                                                                              | subasta                                                                        | Ya es público en el sitio de la subasta, pero **el sitio dejó de consumirlo** (2026-09-14, `docs/DECISIONES.md`): `entities/vehiculo/mapper.ts` no lo mapea a `Vehiculo`. La columna sigue en la vista — nadie tocó la migración —, pero no llega al HTML ni al payload de Flight de ninguna ruta |
| `vin_parcial`                                                                                       | `left(vin,3) ‖ '·····' ‖ right(vin,4)`                                         | Enmascarado a propósito, pero **el sitio dejó de mostrarlo** (2026-09-14, `docs/DECISIONES.md`): mismo mapper, misma razón que `lote`. La columna sigue en la vista, ningún componente la recibe                                                                                                  |
| `nota_subasta`                                                                                      | `vehicles.auction_note`                                                        | **No es una nota interna.** Es el texto que publica la propia casa de remate sobre el lote, y ya está a la vista en Copart/IAAI. Aun así conviene revisar el criterio de carga del scraper: si alguien empieza a escribir ahí notas del equipo, esta columna sale de la vista                     |
| `imagen`, `imagenes`                                                                                | bucket público de Storage                                                      |                                                                                                                                                                                                                                                                                                   |
| `categoria`, `descripcion`, `condicion`, `negociable`, `acepta_permuta`                             | catálogo                                                                       |                                                                                                                                                                                                                                                                                                   |
| `publicado_en`, `actualizado_en`                                                                    | `created_at` (en oficina, `coalesce(published_at, created_at)`) y `updated_at` | `lastModified` del sitemap                                                                                                                                                                                                                                                                        |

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
    a.body_html AS cuerpo_html,
    a.cover_url AS portada,
    c.slug AS categoria,
    c.label AS categoria_etiqueta,
    a.reading_minutes AS minutos,
    a.seo_title,
    a.seo_description,
    a.published_at AS publicado_en,
    a.sort_order AS orden,
    p.full_name AS autor,
    p.avatar_url AS autor_avatar,
    p.handle AS autor_handle
   FROM (public.web_articles a
     JOIN public.web_article_categories c ON (c.id = a.category_id))
     LEFT JOIN public.profiles p ON p.id = a.author_id AND p.is_public_profile
  WHERE a.is_published;
```

Confirmado contra la definición real (`pg_get_viewdef`) en la base local del CRM, no contra la
migración fuente — igual que `web.faqs`, `20260901030000_web_contenido.sql` (`../crm`) quedó
aplastada en `supabase/migrations/20260907123007_remote_schema.sql` de ese mismo repositorio. Esta
forma sale de `20260915120000_web_articles_body_html_category_catalog.sql`, que reemplaza a la
anterior (`cuerpo` era `body_md`, `categoria` era `a.category` directo).

**El join a `profiles` exige `is_public_profile`** desde `20260911180000_web_articles_cover_storage.sql`.
Es `LEFT JOIN`, no cambia la cardinalidad: una guía con autor asignado que **deja de ser público**
sigue publicándose, solo que `autor`/`autor_avatar`/`autor_handle` salen `NULL` — el mismo
tratamiento que una guía sin autor asignado.

**El join a `web_article_categories` es `JOIN`, no `LEFT JOIN`, y es a propósito.**
`web_articles.category_id` es `NOT NULL` con FK al catálogo: la fila existe demostrablemente, así
que un inner join no puede perder una guía y la vista no necesita inventar una etiqueta con
`coalesce`. Es un caso distinto del autor, que sí es nullable.

| Columna              | De dónde sale                  | Por qué es pública / nota                                                                                                                                                                    |
| -------------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slug`               | `web_articles.slug`            | La URL. Formato forzado por `web_articles_slug_format_chk` (`^[a-z0-9]+(-[a-z0-9]+)*$`)                                                                                                      |
| `titulo`             | `title`                        | —                                                                                                                                                                                            |
| `resumen`            | `excerpt`                      | Nullable. Bajada para el listado                                                                                                                                                             |
| `cuerpo_html`        | `body_html`                    | **HTML ya sanitizado por el CRM al guardar, no Markdown.** El sitio no lo renderiza: lo vuelve a sanitizar (`shared/html-guia.ts`) y lo imprime. Ver «El sitio no renderiza, sanitiza» abajo |
| `portada`            | `cover_url`                    | Nullable                                                                                                                                                                                     |
| `categoria`          | `web_article_categories.slug`  | Clave estable del catálogo. El sitio no filtra por categoría hoy, así que el mapper no la baja al dominio (igual que `orden`) — viaja para cuando la biblioteca la necesite                  |
| `categoria_etiqueta` | `web_article_categories.label` | Lo único que el sitio muestra hoy (`cabecera-guia.tsx`, `banda-guia.tsx`). Reemplaza al mapa `ETIQUETAS` hardcodeado que vivía en `entities/guia/categoria.ts` (borrado)                     |
| `minutos`            | `reading_minutes`              | Nullable, entero. Tiempo de lectura declarado al cargar la guía, no calculado                                                                                                                |
| `seo_title`          | `seo_title`                    | Nullable. Para `generateMetadata`, no para el cuerpo visible                                                                                                                                 |
| `seo_description`    | `seo_description`              | Nullable. Ídem                                                                                                                                                                               |
| `publicado_en`       | `published_at`                 | No nulo si `is_published` (`web_articles_publicado_chk`). `lastModified` del sitemap                                                                                                         |
| `orden`              | `sort_order`                   | Orden de aparición en el listado. No hay `ORDER BY` en la vista — lo pone la consulta del repositorio                                                                                        |
| `autor`              | `profiles.full_name`           | La firma es parte del contenido editorial                                                                                                                                                    |
| `autor_avatar`       | `profiles.avatar_url`          | Ídem                                                                                                                                                                                         |
| `autor_handle`       | `profiles.handle`              | Ídem — nunca su email ni su teléfono, que no están en esta vista                                                                                                                             |

`author_id` es `LEFT JOIN`: una guía sin autor asignado en el CRM igual sale, con las tres columnas
de autor en `NULL`.

**Condición de publicación:** una sola — `web_articles.is_published`. Igual que `web.faqs`, sin
condición de fecha adicional (`published_at` ya está garantizado no nulo por el check constraint
cuando `is_published` es verdadero).

**El sitio no renderiza, sanitiza.** `cuerpo_html` llega como HTML que el CRM ya pasó por su propio
sanitizador al guardar — su allowlist es de **edición** (lo que el botón de su editor puede
producir). El sitio no confía en que ese HTML sea seguro (`service_role`, un `psql` o un bug del CRM
no pasan por el sanitizador de escritura) y no tiene CSP (`next.config.ts` no declara `headers()`),
así que vuelve a pasarlo por una allowlist propia, de **seguridad** — "nada que ejecute", no "lo que
el editor sabe producir" — antes de `dangerouslySetInnerHTML`:

```ts
// src/shared/html-guia.ts
const ALLOWED_TAGS = [...sanitizeHtml.defaults.allowedTags, 'h1', 'h2', 'img'] // sin duplicados
const ALLOWED_ATTRIBUTES = {
  ...sanitizeHtml.defaults.allowedAttributes,
  img: [...sanitizeHtml.defaults.allowedAttributes.img, 'decoding'],
}
// allowedSchemes: ['http', 'https', 'mailto', 'tel'], allowProtocolRelative: false,
// disallowedTagsMode: 'discard'. Sin `class` ni `style` en ningún tag, a propósito.
```

La invariante que sostiene esto: **allowlist de edición (ip) ⊆ allowlist de seguridad (acá)**. Como
la de acá se define por una regla («todo lo que no ejecuta») y no por una lista de features del
editor, no hay que tocarla cuando el CRM agrega un botón nuevo — si algún día el CRM se saliera del
superconjunto, el modo de falla es «una etiqueta desaparece en el sitio y no en la vista previa»:
ruidoso y visible, no un XSS silencioso. Ver `docs/DECISIONES.md` (2026-09-15) para el razonamiento
completo, incluyendo por qué no hay `<div>` envoltorio para las tablas (el desborde en móvil se
resuelve en `design/tokens.css` con un `@media`) y por qué las imágenes intercaladas no pasan por
`next/image` (son `<img>` dentro del blob de HTML — `.cuerpo-guia img { max-width: 100% }` es lo que
evita que rompan el layout).

**Las imágenes intercaladas comparten el bucket `web-articles`** con la portada — mismo dueño, misma
audiencia, mismas policies. `next.config.ts` ya las permite sin cambios: su `remotePatterns` cubre
cualquier bucket público de Storage por patrón (`**.supabase.co` + `/storage/v1/object/public/**`),
y de cualquier forma estas imágenes nunca pasan por el optimizador de `next/image` — son `<img>`
crudas dentro de `cuerpo_html`.

### `web.testimonios`

```sql
CREATE VIEW web.testimonios AS
 SELECT client_name AS cliente,
    CASE WHEN consent_scope_city THEN city ELSE NULL END AS ciudad,
    quote AS texto,
    CASE WHEN consent_scope_vehicle THEN vehicle_label ELSE NULL END AS vehiculo,
    CASE WHEN consent_scope_photo THEN photo_url ELSE NULL END AS foto,
    sort_order AS orden
   FROM public.web_testimonials t
  WHERE is_published
    AND consent_given_by IS NOT NULL
    AND consent_given_at IS NOT NULL
    AND consent_channel IS NOT NULL
    AND consent_withdrawn_at IS NULL;
```

Confirmado contra la migración fuente (`20260911190000_web_testimonios_alcance_y_bucket.sql`,
`../crm`), que reescribió esta vista para el alcance granular del consentimiento. No se construyó
ninguna sección nueva sobre esta vista: `docs/LEGALES-BRIEF.md` P-18 y P-19 (consentimiento y su
alcance) están cerradas, y la guarda de CI que fallaba ante cualquier consulta a `testimonios` en
`src/` ya se retiró (`docs/PENDIENTES-CRM.md`, punto 7). Lo que falta hoy es que exista al menos un
testimonio real cargado con consentimiento — la vista devuelve cero filas mientras tanto.

| Columna    | De dónde sale                  | Por qué es pública / nota                                                                                   |
| ---------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `cliente`  | `web_testimonials.client_name` | Sin casilla de alcance, a propósito: se publica tal como se carga (iniciales, si eso es lo que se autorizó) |
| `ciudad`   | `city`                         | `NULL` si `consent_scope_city` está apagada, aunque `city` tenga valor cargado                              |
| `texto`    | `quote`                        | Sin casilla de alcance: sin texto no hay testimonio que mostrar                                             |
| `vehiculo` | `vehicle_label`                | Texto libre, no un FK a `web.vehiculos`. `NULL` si `consent_scope_vehicle` está apagada                     |
| `foto`     | `photo_url`                    | `NULL` si `consent_scope_photo` está apagada, además de nullable en origen                                  |
| `orden`    | `sort_order`                   | Sin `ORDER BY` en la vista                                                                                  |

**Condición de publicación:** cinco a la vez — `web_testimonials.is_published`, el trío de
consentimiento cargado (`consent_given_by`/`consent_given_at`/`consent_channel`) y
`consent_withdrawn_at` nulo. `ciudad`/`vehiculo`/`foto` tienen además su propia casilla de alcance,
independiente entre sí: un testimonio puede autorizar el vehículo y no la foto.

### `web.faqs`

```sql
CREATE VIEW web.faqs AS
 SELECT question AS pregunta, answer AS respuesta, category AS categoria, sort_order AS orden
   FROM public.web_faqs
  WHERE is_published;
```

Confirmado contra la definición real (`pg_get_viewdef`) en la base local del CRM, no contra la
migración fuente — `20260901030000_web_contenido.sql` (`../crm`) quedó aplastada en
`supabase/migrations/20260907123007_remote_schema.sql` de ese mismo repositorio.

| Columna     | De dónde sale | Por qué es pública / nota                                                                                                             |
| ----------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `pregunta`  | `question`    | El texto de la pregunta                                                                                                               |
| `respuesta` | `answer`      | El texto de la respuesta                                                                                                              |
| `categoria` | `category`    | `general` \| `usa` \| `china` \| `oficina` \| `pagos` \| `legal`. Sí se muestra: agrupa el TOC de `/preguntas` (`docs/DECISIONES.md`) |
| `orden`     | `sort_order`  | Orden de aparición. No hay `ORDER BY` en la vista — lo pone la consulta del repositorio                                               |

**Condición de publicación:** una sola — `web_faqs.is_published`. No hay condición de fecha ni de
rol: a diferencia de `web.guias` (que exige autor publicado) o `web.testimonios` (cinco
condiciones), una FAQ publicada sale sin más filtro.

**`is_published` nace en `false` desde `20260911171500_web_faqs_despublicar_y_fix_comentario_revalidate.sql`**
(antes `true`, que es como se sembraron las diez FAQ de ejemplo). Una pregunta nueva no se publica
sola, mismo criterio que ya tenía `web_articles`; esa misma migración despublicó las diez filas
sembradas, que siguen así hasta que el dueño las revise (`docs/LEGALES-BRIEF.md` §10).

La vista corre con los permisos de su dueño, igual que el resto de `web` — ver la nota al principio
de este documento. `anon` tiene `SELECT` directo, verificado contra `information_schema` en la base
local.

## Storage

Dos buckets de Supabase Storage por fuera de `catalog`/`office`, ambos de 5 MB y solo
`webp`/`jpeg`/`png`:

| Bucket             | `public` | Policy `select` para `public`/`anon` | Qué guarda                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------ | -------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `web-articles`     | `true`   | Sí — listable                        | Portadas de guía (`web.guias.portada`), nombradas por hash de contenido. Bucket propio y no compartido con `catalog`/`office` para que el refcount de huérfanos de uno no borre un objeto que el otro sigue usando                                                                                                                                                                       |
| `web-testimonials` | `true`   | **No** — solo `admin`/`owner` listan | Fotos de testimonio (`web.testimonios.foto`). `public = true` en el bucket sigue sirviendo sin sesión la URL directa de un objeto conocido (necesario para `next/image`), pero sin la policy de `select` a `public`, `list()` del bucket devuelve vacío para cualquiera que no sea admin/owner — son caras de clientes reales, no material de catálogo, y no tienen que poder enumerarse |

Ambos con escritura (`insert`/`update`/`delete`) restringida a `admin`/`owner` vía
`public.get_my_role()`. Fuente: `20260911180000_web_articles_cover_storage.sql` y
`20260911190000_web_testimonios_alcance_y_bucket.sql` (`../crm`).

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
| Entró por `/a/<handle>`¹            | ese asesor, sin vencimiento (`es_directo`) | no            |
| Nadie con cupo                      | el WhatsApp de respaldo, fila `unassigned` | no            |

¹ El perfil, o una ficha abierta desde él (`?asesor=<handle>`).

**Llámala solo desde una Server Action**, nunca desde el navegador: el `origen` y la ruta los pone
el servidor, no el cliente.

El `visitor_token` debe cumplir `^[A-Za-z0-9_-]{16,64}$` o la función lanza excepción. Se genera en
el cliente con `crypto.randomUUID()` sin guiones, se guarda en una cookie propia de primera parte
con `SameSite=Lax` y un año de vida, y **se declara en la política de cookies como cookie técnica**.

### `web.registrar_evento(...)` → `anon`

Medición propia. Eventos válidos: `page_view`, `vehiculo_view`, `contacto_click`, `guia_view`,
`filtro_uso`, `asesor_view`. Descarta en silencio lo inválido en vez de lanzar — si la analítica
falla, la página igual funciona, y esa es la jerarquía correcta.

### `web.portal_login`, `web.portal_change_password` y `web.portal_snapshot` → **solo `service_role`**

`anon` no puede llamarlas. El flujo obligatorio está en `.claude/rules/portal.md`. Las firmas, tal
como están en la base (verificadas en la fase 4):

| Función                  | Argumentos                                   | Devuelve                                                       |
| ------------------------ | -------------------------------------------- | -------------------------------------------------------------- |
| `portal_login`           | `p_access_code text, p_password text`        | `TABLE(lead_id uuid, nombre text, debe_cambiar_clave boolean)` |
| `portal_change_password` | `p_lead_id uuid, p_current text, p_new text` | `boolean`                                                      |
| `portal_snapshot`        | `p_lead_id uuid`                             | `jsonb`                                                        |

Dos comportamientos que hay que conocer antes de llamarlas:

- **`portal_login` no falla de una sola forma.** Devuelve cero filas para código inexistente, acceso
  revocado, clave incorrecta y lead borrado, pero **lanza `42501`** cuando el acceso está bloqueado
  por intentos fallidos — y lo lanza antes de comparar la clave. Las dos formas tienen que salir
  iguales hacia afuera, o seis intentos por código dicen cuáles existen.
- **`portal_change_password` exige la clave actual**, así que la pantalla de cambio pide tres campos.
  Lanza `22023` si la clave nueva tiene menos de 8 caracteres.

El formato del código lo fija un CHECK de `public.lead_portal_access`:
`access_code ~ '^IPV-[2-9A-HJ-NP-Z]{5}$'` — alfabeto de 32 símbolos sin `I`, `O`, `0` ni `1`.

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
grep -rn "SERVICE_ROLE\|service_role\|SERVICE_KEY\|CLIENT_SESSION_SECRET\|sb_secret" src/ --include=*.ts --include=*.tsx \
  | grep -v "^src/infra/supabase/portal/"
# Debe devolver CERO líneas.
```

Los cuatro corren en CI (`.github/workflows/ci.yml`, job `superficie`).
