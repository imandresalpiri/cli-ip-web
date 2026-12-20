# El Importador de vehículos — sitio público

Vitrina de marketing de la importadora, sobre el **mismo proyecto de Supabase** que el CRM interno.
Repositorio, dominio y despliegue propios: el CRM no se toca.

Next.js 16 · React 19 · Tailwind 4 · Supabase (solo lectura del esquema `web`) · español, modo claro.

## Arrancar en local

Se trabaja en un **carril**: un worktree con su propia pila de Supabase, sus puertos y su base, que
es la foto del esquema que publica el CRM (`.proyecto/contratos/web-base.sql`) más los datos
inventados de `supabase/seed.sql`. Necesita Docker.

```bash
git worktree add .claude/worktrees/mi-tarea -b mi-rama
cd .claude/worktrees/mi-tarea
bash scripts/worktree/preparar.sh   # elige la letra (a, b o c), levanta la pila, escribe .env y la base
pnpm dev                            # en el puerto de la app del carril (lo imprime preparar.sh)
bash scripts/worktree/quitar.sh     # al terminar: baja la pila y suelta la letra
```

El `.env` del carril se escribe por lista blanca: Supabase sale de la pila del carril y los
secretos son de prueba. Nada del `.env.local` de la principal llega ahí, y `preparar.sh` falla si
la URL de Supabase no es `127.0.0.1`.

**En la principal** (sin carril), `pnpm dev` corre en el **puerto 3001** y lee lo que diga
`.env.local` (plantilla en `.env.example`). Puede apuntar a la base local del CRM (`../crm`,
`http://127.0.0.1:54341`), que es de la persona: ningún script de la web la resetea ni le escribe.
`db:reset`, `gen:types`, `test:e2e` y `contrato` se niegan en la principal.

## Ver asesores en local

En un carril, el seed trae asesores publicados (y uno sin publicar, a propósito). Los perfiles
viven en el CRM (tabla `profiles`), no en este repositorio. Un asesor aparece en `/asesores` cuando
cumple **todas** estas condiciones. Las cinco primeras las aplica la vista `web.asesores`; la última,
el repositorio del sitio (`src/infra/repositorios/asesores.ts`):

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
lectura de `web.asesores` falló (Supabase caído, clave mal puesta, vista inexistente) y el sitio no
la guarda en caché. «Estamos completando los perfiles del equipo» es el estado vacío real. Revisá
primero la consola del servidor, que registra la causa.

## Comandos

```bash
pnpm dev            pnpm build          pnpm start
pnpm lint           pnpm typecheck      pnpm test
pnpm presupuesto        # falla si una ruta pasa el techo de JS o de imagen
pnpm contrato:usar      # src/**/infra llama sólo lo que fija el contrato web@1

# Sólo en un carril:
pnpm db:reset           # la base del carril, desde cero: la foto del CRM y supabase/seed.sql
pnpm gen:types          # tipos del esquema web, leídos de la base del carril
pnpm test:e2e [spec]    # build y Playwright (escritorio y móvil, con el portal) en el puerto del e2e
pnpm contrato           # firmas de los RPC de web, contra la base del carril

# Antes de desplegar, a mano:
pnpm superficie         # las cuatro verificaciones de seguridad; dice contra qué base corre
```

## El CI

Cada PR corre `.github/workflows/ci.yml`, **sin ningún secreto** y sin acercarse a producción: lint,
typecheck, tests, build y presupuesto; los chequeos de código de la superficie; `contrato:usar`; y
el e2e contra una base efímera levantada con la misma foto y el mismo seed que un carril (los specs
de lo tocado, o la suite completa si cambia algo compartido). Termina en un único check, **«Listo ·
todo en verde»**, que es el que exige `main`.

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
   ejecuta sus funciones, fijadas en el contrato `web@1`. Nunca una tabla de `public`. Un cambio de
   base se pide como tarea del CRM (`.claude/rules/migraciones.md`).

2. **El sitio es anónimo.** No hay sesión de Supabase ni `@supabase/ssr`. El único inicio de sesión
   es el del acceso de cliente (fase 4), y usa una cookie propia firmada; `src/proxy.ts` solo la
   renueva en `/mi-vehiculo`.

3. **La dirección de arte se decidió antes que el código y está escrita.** Si vas a construir un
   bloque que no está en `design/direccion-de-arte.md`, primero se decide cómo se ve y se anota.

## Migraciones

La web **no tiene**. El esquema es del CRM: un cambio de base se pide como tarea del CRM, que
publica una versión nueva del contrato y de la foto, y la web la adopta en una tarea propia
(`.claude/rules/migraciones.md`). Lo único que hay en `supabase/migrations/` es un enlace a la foto
fijada, para que la pila de un carril la cargue.

## Despliegue

Vercel, dominio `elimportadordevehiculos.com`. Variables de entorno según `.env.example`.
`SUPABASE_SERVICE_ROLE_KEY` y `CLIENT_SESSION_SECRET` **solo** a partir de la fase 4, y solo en
Vercel — nunca en el repositorio.
