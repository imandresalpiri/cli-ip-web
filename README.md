# El Importador de vehículos — sitio público

Vitrina de marketing de la importadora, sobre el **mismo proyecto de Supabase** que el CRM interno.
Repositorio, dominio y despliegue propios: el CRM no se toca.

Next.js 16 · React 19 · Tailwind 4 · Supabase (solo lectura del esquema `web`) · español, modo claro.

## Arrancar en local

```bash
bash setup.sh                     # scaffolding con las versiones del día
cp .env.example .env.local        # y completar
pnpm gen:types                    # tipos del esquema web (contra producción; ver abajo)
pnpm dev
```

**Antes de que el sitio vea algo**, alguien tiene que hacer el paso 0 de
[`docs/PENDIENTES-CRM.md`](docs/PENDIENTES-CRM.md): exponer el esquema `web` en PostgREST, marcar
qué estados de vehículo son vitrina, publicar a los asesores con su WhatsApp, y llenar
`web_settings`. Hasta entonces las vistas existen pero devuelven cero filas — **eso es correcto, no
es un bug**.

**Puerto 3001, no 3000.** `pnpm dev` y `pnpm start` bindean `-p 3001`: el CRM (`../ip`) corre su
propio dev server en el 3000, y sin fijar el puerto Playwright terminaba reusando ese servidor
ajeno en vez de levantar este sitio. `playwright.config.ts` y `.env.local` (`NEXT_PUBLIC_SITE_URL`)
tienen que coincidir con eso.

## Ver asesores en local

Los perfiles de asesor viven en el CRM (`../ip`, tabla `profiles`), no en este repositorio, y la
semilla por defecto (`supabase/seed`) **no trae ninguno**: sobre esa base `/asesores` muestra el
estado vacío, y eso es correcto. Para verlos, en `../ip`:

```bash
pnpm db:reset:demo    # migraciones + supabase/seed-demo/; resetea la base LOCAL
supabase db reset     # (después) vuelve a la semilla por defecto
```

Un asesor aparece en `/asesores` cuando cumple **todas** estas condiciones. Las cinco primeras las
aplica la vista `web.asesores`; la última, el repositorio del sitio (`src/infra/repositorios/asesores.ts`):

| Condición                                 | Dónde                |
| ----------------------------------------- | -------------------- |
| `is_public_profile` (opt-in explícito)    | vista `web.asesores` |
| `is_active`                               | vista `web.asesores` |
| no bloqueado (`NOT is_blocked`)           | vista `web.asesores` |
| `handle` (la URL `/a/<handle>`)           | vista `web.asesores` |
| `role = 'advisor'` (dueño/admin no salen) | vista `web.asesores` |
| `public_whatsapp` (llega como `whatsapp`) | filtro del sitio     |

Sin `public_whatsapp`, `/a/<handle>` da 404 (`docs/DECISIONES.md`, 2026-09-10).

**En producción** se activan desde el CRM: Configuración → Equipo → persona → «Perfil público del
sitio». El refresco del sitio tras ese cambio depende de los secretos `web_revalidate_url` y
`web_revalidate_secret` en Vault de Supabase; sin ellos el trigger no avisa y el sitio muestra la
lista anterior hasta que expire la caché (`hours`).

**Si `/asesores` dice «No pudimos cargar al equipo en este momento»** no es un dato faltante: la
lectura de `web.asesores` falló (Supabase caído, clave mal puesta, vista inexistente tras una
migración) y el sitio no la guarda en caché. «Estamos completando los perfiles del equipo» es el
estado vacío real. Revisá primero la consola del servidor, que registra la causa.

## Comandos

```bash
pnpm dev            pnpm build          pnpm start
pnpm lint           pnpm typecheck
pnpm test           pnpm test:e2e
pnpm presupuesto        # falla si una ruta pasa el techo de JS o de imagen
pnpm superficie         # las cuatro verificaciones de seguridad
pnpm contrato           # nombres y orden de parámetros de los RPC de web, contra SUPABASE_DB_URL
pnpm gen:types          # tipos del esquema web, contra el proyecto de PRODUCCIÓN (requiere login del CLI)
pnpm gen:types:local    # lo mismo, contra la base LOCAL del CRM (requiere SUPABASE_DB_URL exportada)
pnpm test:e2e:portal    # los cinco Playwright de .claude/rules/portal.md, de punta a punta — ver abajo
```

### `pnpm test:e2e:portal` — los cinco tests del portal, reproducibles

Encadena, en un solo comando, lo que antes se hacía a mano en dos repositorios: `supabase db reset`
y `pnpm seed:storage` en el CRM, después los cinco Playwright de `.claude/rules/portal.md` acá,
contra esa base ya limpia.

**Prerrequisitos, además de lo que ya pide `pnpm dev`** (el comando los verifica antes de tocar
nada, así que si falta alguno se entera sin haber borrado la base):

- **`psql` en el PATH.** Lo usa `e2e/portal-db.ts` (tests 3 y 5) para leer y escribir la base local
  directo. Si tu sistema no trae cliente de Postgres, `postgresql-client` (Debian/Ubuntu) o, sin
  permisos de administrador, `brew install libpq` + agregar `$(brew --prefix libpq)/bin` al PATH
  (libpq queda keg-only en Homebrew/Linuxbrew, no se symlinkea solo).
- **Los navegadores de Playwright instalados** (`npx playwright install chromium`, o
  `npx playwright install` para los tres).

```bash
pnpm test:e2e:portal                            # busca el CRM en ../ip
RUTA_CRM=/otra/ruta/ip pnpm test:e2e:portal      # o donde esté clonado
pnpm test:e2e:portal -- --si                     # salta la confirmación interactiva
```

`supabase db reset` **borra**. El comando primero resuelve la base real del CRM con
`supabase status` y aborta si su host no es `127.0.0.1`/`localhost` — sin excepción, sin bandera
que lo salte. Después imprime qué va a destruir y pide escribir `si` a mano antes de tocar nada;
`--si` existe solo para saltar ese paso interactivo cuando ya se decidió, nunca el chequeo de host.
Detalle y por qué se eligió confirmación interactiva y no solo una bandera, en el encabezado de
`scripts/portal-e2e.mjs`.

No corre los `recorrido-*.spec.ts`: `recorrido-contacto.spec.ts` escribe contra Supabase real (no
tiene sentido en un runner que resetea la base local) y `recorrido-asesor.spec.ts` está roto por
una deuda preexistente sin relación con el portal (`docs/ESTADO.md`, "Encontrado de paso, sin
tocar"). CI sigue sin correr esto — ver `docs/LANZAMIENTO.md` §8.

## Por dónde empezar a leer

| Archivo                                                      | Qué responde                                           |
| ------------------------------------------------------------ | ------------------------------------------------------ |
| [`CLAUDE.md`](CLAUDE.md)                                     | Comandos, capas, gotchas del stack, qué nunca se hace  |
| [`docs/ESTADO.md`](docs/ESTADO.md)                           | En qué vamos ahora mismo — **léelo primero**           |
| [`docs/PLAN.md`](docs/PLAN.md)                               | Las cinco fases y el criterio de terminado de cada una |
| [`docs/SUPERFICIE-PUBLICA.md`](docs/SUPERFICIE-PUBLICA.md)   | Qué expone el backend y por qué cada columna está o no |
| [`design/direccion-de-arte.md`](design/direccion-de-arte.md) | Cómo se ve el sitio, con los tokens                    |
| [`docs/CONVERSION.md`](docs/CONVERSION.md)                   | Qué objeción responde cada sección y qué se mide       |
| [`docs/PENDIENTES-CRM.md`](docs/PENDIENTES-CRM.md)           | Lo que falta **en el otro repositorio**                |

## Las tres cosas que hay que entender antes de tocar código

1. **Este repositorio no es dueño de nada de la base.** El sitio lee vistas del esquema `web` y
   ejecuta tres funciones. Nunca una tabla de `public`. Las migraciones de
   `supabase/migrations/publico/` se copian al repositorio del CRM y se aplican desde ahí.

2. **El sitio es anónimo.** No hay sesión de Supabase, no hay `@supabase/ssr`, no hay `proxy.ts`.
   El único inicio de sesión es el del acceso de cliente (fase 4), y usa una cookie propia firmada.

3. **La dirección de arte se decidió antes que el código y está escrita.** Si vas a construir un
   bloque que no está en `design/direccion-de-arte.md`, primero se decide cómo se ve y se anota.

## Migraciones

`supabase/migrations/publico/` tiene cuatro migraciones que **se aplican sobre la base de producción
del CRM**. Revisarlas antes, ensayar con `--dry-run`, y aplicarlas desde el repositorio del CRM, que
es el dueño del esquema. El detalle está al final de `docs/PENDIENTES-CRM.md`.

## Despliegue

Vercel, dominio `elimportadordevehiculos.com`. Variables de entorno según `.env.example`.
`SUPABASE_SERVICE_ROLE_KEY` y `CLIENT_SESSION_SECRET` **solo** a partir de la fase 4, y solo en
Vercel — nunca en el repositorio.
