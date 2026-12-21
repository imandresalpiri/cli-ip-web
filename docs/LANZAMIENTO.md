# Lanzamiento

Lo que tiene que ser cierto antes del primer despliegue, en el orden en que se resuelve. **Todo esto
es de la persona: producción (base, Vercel, secretos) no la lee ni la escribe una sesión.** Cada paso
dice cómo comprobar que quedó hecho. Desde los repositorios no se puede saber el estado de la base de
producción: nada de acá se da por hecho sin su verificación.

1. [Datos de identidad](#1-datos-de-identidad) (lo que más tarda: depende del dueño).
2. [La base](#2-configuración-de-la-base).
3. [Variables de entorno](#3-variables-de-entorno).
4. [Contenido mínimo](#4-contenido-mínimo-por-ruta).
5. [Antes de desplegar](#5-antes-de-desplegar).
6. [Después de desplegar](#6-después-de-desplegar).
7. [Lo que no se puede lanzar todavía](#7-lo-que-no-se-puede-lanzar-todavía).
8. [Comprobaciones del CRM](#8-comprobaciones-del-crm).

---

## 1. Datos de identidad

Mientras `web.ajustes.razon_social` y `web.ajustes.nit` estén en NULL, las tres páginas legales que
existen muestran un aviso de dato faltante en vez del dato. Se cargan en `/configuracion/sitio-web`
del CRM, o con SQL:

```sql
update public.web_settings
   set legal_business_name = '...',   -- razón social exacta
       tax_id               = '...'   -- NIT
 where id = 1;
```

**Verificación:** el `curl` devuelve los dos campos no nulos, y `/legales/cookies` en producción ya no
muestra el aviso. (El CRM guarda además razón social y NIT en `app_settings`, para comprobantes: estas
páginas leen solo `web_settings`.)

```bash
curl -s "https://<project-ref>.supabase.co/rest/v1/ajustes?select=razon_social,nit" \
  -H "apikey: <publishable-key>" -H "Accept-Profile: web"
```

### El bloque del aviso legal — para completar de una sola vez

`/legales/aviso-legal` espera seis respuestas (P-27 a P-32 de `docs/LEGALES-BRIEF.md`) que el dueño
responde juntas. El domicilio y el titular no tienen columna en la base: van en el texto de la página.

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

## 2. Configuración de la base

Sobre la base de producción, desde el repositorio del CRM o el Dashboard. En los `curl`, la
publishable key real (no es secreta).

### a) Exponer el esquema `web`

Dashboard › Settings › API › _Exposed schemas_ → agregar `web`. Sin esto toda lectura da 404.

```bash
curl -s -o /dev/null -w '%{http_code}\n' \
  "https://<project-ref>.supabase.co/rest/v1/ajustes?select=nombre&limit=1" \
  -H "apikey: <publishable-key>" -H "Accept-Profile: web"
```

`200` → expuesto. `404` (`PGRST106`) → todavía no.

### b) Decidir qué estados de vehículo son vitrina

```sql
update public.vehicle_states
   set is_public_listing = true
 where name in ('Disponible', 'En subasta');   -- ajustar a los estados reales del CRM
```

Arranca en `false` para todos. **Verificación:**
`select count(*) from public.vehicle_states where is_public_listing;` mayor que cero, y al menos un
vehículo cumple además el resto de las condiciones (`.claude/rules/superficie-publica.md`):

```bash
curl -s "https://<project-ref>.supabase.co/rest/v1/vehiculos_usa?select=id&limit=1" \
  -H "apikey: <publishable-key>" -H "Accept-Profile: web"
```

### c) Publicar a los asesores

```sql
update public.profiles
   set is_public_profile = true,
       public_title      = 'Asesor de importación',
       public_whatsapp   = '5917XXXXXXX'
 where handle = 'ana';
```

Sin `public_whatsapp` no entran en la cola ni salen en el sitio. **Verificación:** al menos una fila
con `tiene_whatsapp = true`.

```sql
select handle, public_whatsapp is not null as tiene_whatsapp
  from public.profiles
 where is_public_profile and is_active and not is_blocked
   and handle is not null and role = 'advisor';
```

### d) Llenar `web_settings`

WhatsApp de respaldo, dirección, ciudad, horario y redes se cargan en `/configuracion/sitio-web`. La
política de la cola es solo SQL:

```sql
update public.web_settings
   set contact_ttl_minutes        = 30,
       sticky_days                = 30,
       max_open_requests_default  = 3
 where id = 1;
```

**`whatsapp_fallback` no puede quedar vacío:** es lo que se muestra cuando nadie tiene cupo; vacío,
el botón entrega un enlace `wa.me/` sin número y nada en el sitio lo detecta. Cargarlo con `+` y
código de país (la base deja pasar un número local que no abre).

```sql
select whatsapp_fallback from public.web_settings where id = 1;
```

No nulo ni vacío. Con el sitio arriba, disparar el botón sin cupo disponible y ver un número real.

### e) Programar el barrido de solicitudes vencidas

```sql
select cron.schedule('web-expirar', '*/5 * * * *',
                     $$select public.web_expire_stale_requests(200)$$);
```

`solicitar_asesor` también barre al entrar: el cron es el respaldo. **Verificación:**
`select jobname from cron.job where jobname = 'web-expirar';`.

### f) Secretos de revalidación (después de desplegar)

Un trigger del CRM avisa a `POST /api/revalidar` cuando cambian `web_settings`, `web_faqs` o
`web_articles`. Sin estos dos secretos no manda nada (y no falla). Desde el SQL editor de producción,
nunca en una migración ni en el seed:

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

**Verificación:** guardar un cambio en el CRM y ver una fila reciente con `status_code = 200` en
`select status_code, created from net._http_response order by created desc limit 1;`.

---

## 3. Variables de entorno

| Variable                               | Secreta | Si falta                                            | ¿Bloquea? |
| -------------------------------------- | ------- | --------------------------------------------------- | --------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | no      | el build falla                                      | sí        |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | no      | el build falla                                      | sí        |
| `NEXT_PUBLIC_SITE_URL`                 | no      | el build de producción falla                        | sí        |
| `REVALIDATE_SECRET`                    | sí      | `/api/revalidar` da 401: los cambios llegan tarde   | no        |
| `SUPABASE_SERVICE_ROLE_KEY`            | sí      | solo cae `/mi-vehiculo`, con un error que lo dice   | portal    |
| `CLIENT_SESSION_SECRET`                | sí      | ídem; mínimo 32 caracteres; rotarla cierra sesiones | portal    |
| `NEXT_PUBLIC_GA4_ID`                   | no      | nada: nadie la lee todavía (fase 5)                 | no        |
| `NEXT_PUBLIC_META_PIXEL_ID`            | no      | ídem                                                | no        |
| `NEXT_PUBLIC_TIKTOK_PIXEL_ID`          | no      | ídem                                                | no        |

`NEXT_PUBLIC_SITE_URL` va sin barra final (`https://elimportadordevehiculos.com`).
`REVALIDATE_SECRET` se genera con `openssl rand -hex 32` y es el mismo valor que
`web_revalidate_secret` (§2f).

Una variable **presente pero equivocada** (otro entorno, `http://`) no avisa. Después de desplegar:

```bash
curl -s https://elimportadordevehiculos.com/robots.txt | grep Sitemap              # el dominio real
curl -s https://elimportadordevehiculos.com/sitemap.xml | grep -o 'localhost' | head -1   # nada
curl -s https://elimportadordevehiculos.com/ | grep -o '"@id":"[^"]*"' | head -3   # el dominio real
```

---

## 4. Contenido mínimo por ruta

Ninguna ruta rompe el build con la base vacía. Una ruta dinámica **nueva** con
`generateStaticParams` necesita `paramsOValorInexistente` (`src/shared/params-estaticos.ts`).

| Ruta                                    | Para no verse abandonada                                |
| --------------------------------------- | ------------------------------------------------------- |
| `/`, `/vehiculos`                       | al menos un vehículo publicado; mejor varios por origen |
| `/asesores`, `/a/[handle]`              | al menos un asesor publicado con WhatsApp               |
| `/preguntas`, `/guias`                  | pueden abrir vacías: el copy ya lo asume                |
| `/legales/cookies`, `privacidad`        | razón social, NIT y `whatsapp_fallback`                 |
| `/legales/accesibilidad`                | razón social y NIT                                      |
| `/legales/terminos`, `aviso-legal`      | no existen (§7)                                         |
| `/como-funciona`, ficha, `/mi-vehiculo` | nada propio                                             |

---

## 5. Antes de desplegar

1. `pnpm lint && pnpm typecheck && pnpm test` en verde, o el CI de `main`.
2. `pnpm presupuesto` en verde.
3. `pnpm superficie` con `SUPABASE_DB_URL` de producción, en verde. Una fila de `anon` fuera de `web`
   es un incidente, no un aviso.
4. Los tipos y las firmas de los RPC se comprueban contra la foto del contrato, en un carril o en el
   CI (`pnpm contrato`): confirmar que la base de producción tiene lo que publica esa foto (las
   migraciones del CRM aplicadas).

## 6. Después de desplegar

1. Los tres `curl` de [§3](#3-variables-de-entorno).
2. JSON-LD de `/` y de un `/a/<handle>` real en [validator.schema.org](https://validator.schema.org):
   cero errores.
3. El botón de contacto de punta a punta: llega a un WhatsApp real (asesor o respaldo), nunca a
   `wa.me/` sin número.
4. Lighthouse móvil en `/` y una ficha: LCP p75 ≤ 2.0 s, techo 2.5 s.
5. Inspección de URL en Search Console, ruta por ruta.
6. Una guía con portada: `/guias/[slug]` la muestra.
7. Cambiar algo desde el CRM y ver que el sitio lo refleja sin esperar al vencimiento de la caché.

---

## 7. Lo que no se puede lanzar todavía

Son insumos que faltan, no código.

- **`/legales/aviso-legal` no existe:** la bloquean P-27, P-28 y P-31; P-29 y P-30 también la tocan.
- **`/legales/terminos` no existe:** la bloquea P-34 (el contrato de compraventa firmado), más P-01,
  P-02, P-04, P-08, P-09, P-27, P-28, P-29 y P-31.
- **Las tres páginas legales que existen no pasaron por abogado**, y `.claude/rules/legales.md` lo
  exige. `/legales/privacidad` tiene además dos puntos sin verificar: el país de alojamiento y si el
  Código de Comercio obliga a retener las solicitudes de contacto más de lo que la página dice.
- **No hay sección de testimonios.** El registro de consentimiento ya existe en el CRM; acá faltan la
  sección y su etiqueta de revalidación (`src/app/api/revalidar/esquemas/entrada.ts`).

---

## 8. Comprobaciones del CRM

No son de este repositorio, pero el lanzamiento es un solo evento.

- **`GRANT UPDATE` sobre `public.tasks` en producción, acotado a cuatro columnas.** La forma de tabla
  entera es escalada de privilegios (`assignee_id` participa en la policy de lectura). Debe listar
  exactamente `title, description, due_at, status` por rol:

  ```sql
  select grantee, string_agg(column_name, ', ') as columnas
    from information_schema.column_privileges
   where table_schema = 'public' and table_name = 'tasks' and privilege_type = 'UPDATE'
   group by grantee;
  ```

- **La service role key nunca entró al historial del CRM:**
  `git log --all --full-history -- .env .env.local .env.production` sin salida. Si hay salida, la key
  está comprometida y se rota.
- **La fila de `role_permissions` `logistics.state_config.write` del rol admin existe** (la migración
  la crea por `roles.key = 'admin'` y no falla si no lo encuentra). Debe devolver una fila:

  ```sql
  select rp.*
    from public.role_permissions rp
    join public.roles r on r.id = rp.role_id
   where r.key = 'admin' and rp.permission = 'logistics.state_config.write';
  ```

- **La service role key está en el entorno de producción del CRM** (se sacó de su `.env` local):
  variable presente y una operación que la requiera funcionando.
