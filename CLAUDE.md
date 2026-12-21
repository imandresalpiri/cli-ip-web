# El Importador de vehículos — sitio público

Vitrina de marketing de la importadora, sobre el mismo Supabase que el CRM interno. Muestra el
inventario de subasta EE. UU., China y oficina, reparte visitantes entre los asesores por turno, y
da a cada cliente acceso de solo lectura al estado de su vehículo.

**Lee `docs/ESTADO.md` al empezar.** `docs/MAPA.md` (`bash scripts/mapa.sh`) antes de explorar.
Además: `docs/ARQUITECTURA.md` (capas), `docs/PENDIENTES.md`, `docs/DECISIONES.md`,
`docs/LECCIONES.md`, `docs/SUPERFICIE-PUBLICA.md` (qué nunca sale), `docs/FLUJO.md` (cómo entra un
cambio a `main`) y `design/direccion-de-arte.md` (cómo se ve).

## Comandos

```bash
pnpm install          # instalar
pnpm dev              # desarrollo (en un carril, en su puerto y con su base)
pnpm test             # vitest y los tests del kit
pnpm lint             # eslint
pnpm typecheck        # next typegen y tsc --noEmit
pnpm presupuesto      # falla si una ruta pasa 180 KB de JS o una imagen 200 KB
pnpm contrato:usar    # src/**/infra llama sólo lo que fija .proyecto/contratos/web@1.json
pnpm superficie       # antes de desplegar: lee la base de SUPABASE_DB_URL y dice cuál es

# Sólo en un carril (un worktree con .env.carril): se niegan en la principal.
bash scripts/worktree/preparar.sh   # su pila de Supabase, su .env y su base
pnpm db:reset         # la base del carril: la foto del CRM y supabase/seed.sql
pnpm gen:types        # tipos SOLO del esquema web
pnpm test:e2e [spec]  # build y Playwright en el puerto del e2e del carril
pnpm contrato         # firmas de los RPC contra la base del carril
bash scripts/worktree/quitar.sh     # baja la pila y suelta la letra
```

## Carriles y base

Un worktree es un **carril** (a, b o c) con su pila de Supabase, sus puertos y un `.env` de prueba;
nada del `.env.local` de la principal llega ahí. Todo lo que resetea o escribe una base exige
`.env.carril`. La principal puede leer la base local del CRM (5434x) para `pnpm dev`, y nada más.

## Este repositorio NO es el sistema interno

El CRM vive en otro repositorio, otro dominio y otro despliegue. Comparten un proyecto de Supabase y
nada más.

- **Solo el esquema `web`.** Ninguna tabla de `public` se consulta ni se toca; ninguna política ni
  función, ni de `public` ni de `web`. La web no escribe migraciones: un cambio de base se pide como
  tarea del CRM. Nunca habla con la base remota.
- **No se copia nada de la librería de componentes del CRM.** Comparten los colores de marca.
- **La vitrina es anónima.** Sin sesión de Supabase ni `@supabase/ssr`. El único inicio de sesión es
  el del portal del cliente, con cookie propia firmada. El `matcher` de `src/proxy.ts` empieza y
  termina en `/mi-vehiculo`: renueva esa cookie, no autoriza nada.
- **La service key vive solo en `src/infra/supabase/portal/`.**

## Arquitectura

| Desde       | Puede importar                               |
| ----------- | -------------------------------------------- |
| `app`       | secciones, features, entities, infra, shared |
| `secciones` | entities, shared                             |
| `features`  | entities, shared                             |
| `entities`  | shared                                       |
| `infra`     | entities, shared                             |
| `shared`    | shared                                       |

`features` y `secciones` **no** pueden importar `infra`: los casos de uso dependen de la interfaz que
declara `entities`, y `app` (composition root) inyecta la implementación. El lint lo verifica. Qué va
en cada carpeta: `docs/ARQUITECTURA.md`.

## Reglas por capa (`.claude/rules/`)

Lectura obligatoria antes de tocar la capa que les toca.

| Archivo                 | Cuándo                                                           |
| ----------------------- | ---------------------------------------------------------------- |
| `stack.md`              | Todo `src/`: gotchas de Next, Tailwind y Zod, y presupuesto      |
| `superficie-publica.md` | Cualquier consulta al backend, `src/infra/`, `src/entities/`     |
| `secciones.md`          | Cualquier bloque visual, ruta o CSS                              |
| `acciones.md`           | Server Actions y route handlers                                  |
| `precios.md`            | Todo lo que muestre un precio                                    |
| `portal.md`             | Acceso de cliente y `proxy.ts` — **entera, antes de tocar nada** |
| `legales.md`            | Las páginas legales                                              |
| `medicion.md`           | Analítica y consentimiento                                       |
| `migraciones.md`        | Cualquier `.sql` y los contratos                                 |

## Reglas del proyecto

- Un archivo, una responsabilidad. Si pasa de 300 líneas, se parte.
- **Todo el copy sale de Server Components.** La animación solo mueve `transform` y `opacity`.
- Nada de I/O en `entities/`. Solo tipos, reglas puras e interfaces.
- Todo dato que cruza un límite (params, formulario, respuesta de RPC) se valida con Zod.
- Los errores se modelan como valores del dominio, no se lanzan entre capas.
- Toda función exportada de `entities/` y de `shared/precio.ts` lleva test.
- Una versión nueva del contrato (`.proyecto/contratos/`) regenera tipos en el mismo commit.

## Commits

Conventional Commits, tipo en inglés, descripción en español, en infinitivo y minúscula. Scopes:
home, catalogo, ficha, asesores, contacto, portal, guias, legales, medicion, seo, diseno, db, ci,
deps, config, docs, flujo, e2e. Un commit = un cambio coherente: si el mensaje necesita «y», son dos.
El título de un PR sigue la misma forma y se integra solo con el check «Listo · todo en verde».

## Terminado significa

1. `pnpm lint`, `pnpm typecheck` y `pnpm test` pasan, y lo nuevo tiene test.
2. `pnpm presupuesto` pasa.
3. El cambio respeta las dependencias entre capas.
4. Los docs que toca el cambio están al día (`docs/FLUJO.md` › «Docs: qué se toca»).
5. El PR quedó integrado en `main` (skill `entregar`), no sólo commiteado en la rama.

## Nunca

- `git commit --no-verify`. Si un hook falla, el problema es el código.
- La service key en una variable `NEXT_PUBLIC_*`, o importada fuera de `src/infra/supabase/portal/`.
- Consultar una tabla del esquema `public` desde el sitio. Solo vistas y RPC del esquema `web`.
- Publicar costo, margen, proveedor, stock exacto, VIN (completo o parcial) ni dato de una persona.
- Calcular o inventar un precio en el sitio. Rango, o precio único cuando el CRM lo publica;
  siempre desde `shared/precio.ts`, nunca `$0`, nunca oculto.
- Un elemento del hero que nazca con `opacity: 0`, ni un canvas como elemento LCP.
- Integrar la API de WhatsApp. El contacto es un enlace `wa.me` al número del asesor, y punto.
- Marcado `FAQPage`: Google lo retiró en mayo de 2026. El contenido sí, el marcado no.
- Dos tareas en un PR: una tarea es un PR.
