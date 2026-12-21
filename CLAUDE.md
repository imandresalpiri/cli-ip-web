# El Importador de vehículos — sitio público

Vitrina de marketing de la importadora, sobre el mismo Supabase que el CRM interno. Muestra el
inventario de subasta EE. UU., China y oficina, reparte visitantes entre los asesores por turno, y
da a cada cliente acceso de solo lectura al estado de su vehículo.

Documentos: `@docs/ARQUITECTURA.md` para las capas. `docs/PLAN.md` para las fases,
`docs/ESTADO.md` para saber en qué vamos, `docs/SUPERFICIE-PUBLICA.md` para qué expone el backend,
`design/direccion-de-arte.md` para cómo se ve. **Lee `docs/ESTADO.md` al empezar cualquier sesión.**

Cómo entra un cambio a `main` (rama, PR, cola de integración, orquestador): `docs/FLUJO.md`; antes de explorar,
`docs/MAPA.md` (`bash scripts/mapa.sh`).

**Reglas por capa en `.claude/rules/`.** Ahí vive lo específico que no cabe acá, y es de lectura
obligatoria antes de tocar la capa que le toca. Si vas a trabajar en una y no la leíste, leela:

| Archivo                 | Cuándo                                                               |
| ----------------------- | -------------------------------------------------------------------- |
| `superficie-publica.md` | Cualquier consulta al backend, `src/infra/`, `src/entities/`         |
| `secciones.md`          | Cualquier bloque visual, ruta o CSS                                  |
| `acciones.md`           | Server Actions y route handlers                                      |
| `precios.md`            | Todo lo que muestre un precio                                        |
| `portal.md`             | Acceso de cliente (fase 4) — **entera, antes de escribir una línea** |
| `legales.md`            | Las cinco páginas legales                                            |
| `medicion.md`           | Analítica y consentimiento                                           |
| `migraciones.md`        | Cualquier `.sql`                                                     |

## Comandos

```bash
pnpm install          # instalar
pnpm dev              # desarrollo (en un carril, en su puerto y con su base)
pnpm test             # tests unitarios (vitest) y los del kit (node --test)
pnpm lint             # eslint
pnpm typecheck        # next typegen y tsc --noEmit
pnpm presupuesto      # falla si la ruta pasa el techo de JS o de imagen
pnpm contrato:usar    # src/**/infra llama sólo lo que fija .proyecto/contratos/web@1.json

# Sólo en un carril (un worktree con .env.carril): se niegan en la principal.
bash scripts/worktree/preparar.sh   # el carril: su pila de Supabase, su .env y su base
pnpm db:reset         # la base del carril: la foto del CRM y supabase/seed.sql
pnpm gen:types        # tipos SOLO del esquema web, leídos de la base del carril
pnpm test:e2e [spec]  # build y Playwright en el puerto del e2e del carril
pnpm contrato         # firmas de los RPC contra la base del carril
bash scripts/worktree/quitar.sh     # baja la pila y suelta la letra

pnpm superficie       # antes de desplegar: lee la base de SUPABASE_DB_URL y dice cuál es
```

## Carriles y base

Un worktree es un **carril** (a, b o c) con su propia pila de Supabase, sus puertos (bloque 6 del
manifiesto, `.proyecto/proyecto.yaml`) y su `.env` de prueba, escrito por lista blanca: nada del
`.env.local` de la principal llega ahí. Su base es la foto del esquema que publica el CRM
(`.proyecto/contratos/web-base.sql`) más los datos inventados de `supabase/seed.sql`. Todo lo que
resetea o escribe una base exige `.env.carril` y se niega en la principal. La principal puede leer
la base local del CRM (5434x) para `pnpm dev`, y nada más. El CI levanta la misma base, sin secretos.

## Este repositorio NO es el sistema interno

El CRM vive en otro repositorio, otro dominio y otro despliegue. Comparten **un solo proyecto de
Supabase** y nada más. En consecuencia:

- **No se toca ninguna tabla, política ni función, ni de `public` ni de `web`.** La web no escribe
  migraciones: todo cambio de base se pide como tarea del CRM (`.claude/rules/migraciones.md`), y
  la web lo adopta trayendo la versión nueva del contrato. Nunca habla con la base remota.
- **No se copia nada de la librería de componentes del CRM.** Comparten los colores de marca, no
  los botones. Un sitio de marketing hecho con componentes de panel se ve exactamente como eso.
- **La vitrina es anónima.** No hay sesión de Supabase y no hay `@supabase/ssr`. El único inicio
  de sesión del sitio es el del portal del cliente, y usa cookie propia firmada. Hay un
  `src/proxy.ts`, y su `matcher` empieza y termina en `/mi-vehiculo`: solo renueva esa cookie, no
  autoriza nada, y ninguna ruta pública lo atraviesa.

## Arquitectura

| Desde       | Puede importar                               |
| ----------- | -------------------------------------------- |
| `app`       | secciones, features, entities, infra, shared |
| `secciones` | entities, shared                             |
| `features`  | entities, shared                             |
| `entities`  | shared                                       |
| `infra`     | entities, shared                             |
| `shared`    | shared                                       |

`features` y `secciones` **no** pueden importar `infra`. Los casos de uso dependen de la interfaz
que declara `entities`; `app` es el composition root y decide qué implementación concreta inyecta.
El lint lo verifica: si te lo saltas, falla antes del commit.

Dónde va cada cosa:

- `src/app/` — rutas, `layout.tsx`, `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`, route handlers.
- `src/secciones/` — los bloques de la dirección de arte (hero, hoja técnica, retícula, proceso).
  Server Components. Un archivo por bloque, no un design system genérico.
- `src/features/` — casos de uso: `catalogo/`, `contacto/`, `portal/`, `medicion/`. Cada uno con
  `componentes/`, `acciones/`, `esquemas/`.
- `src/entities/` — modelo de dominio puro: `Vehiculo`, `Asesor`, `Solicitud`, y las interfaces de
  repositorio. Cero I/O, cero `import` de Supabase.
- `src/infra/supabase/` — cliente público de solo lectura, y el cliente de servicio **aislado** del
  portal (`portal/`, la única excepción de todo el repositorio).
- `src/infra/repositorios/` — las lecturas del backend, con su `'use cache'`, su `cacheTag` y su
  `cacheLife`. Implementan las interfaces que declara `entities/`.
- `src/shared/` — `ui/`, `precio.ts`, `config.ts`, `tipos/`.

## Reglas del proyecto

- Un archivo, una responsabilidad. Si pasa de 300 líneas, se parte.
- **Todo el copy sale de Server Components.** La animación solo mueve `transform` y `opacity` sobre
  HTML que ya está en la respuesta. Es a la vez la regla de SEO y la de rendimiento.
- Nada de I/O en `entities/`. Ahí solo hay tipos, reglas puras e interfaces.
- Todo dato que cruza un límite (params de ruta, formulario, respuesta de RPC) se valida con Zod
  antes de usarse. El tipo de TypeScript no es una validación.
- Los errores se modelan como valores del dominio, no se lanzan como excepciones entre capas.
- Toda función exportada de `entities/` y de `shared/precio.ts` lleva test.
- Si traes una versión nueva del contrato (`.proyecto/contratos/`), regeneras tipos en el mismo
  commit.

## Gotchas de este stack

Esto es lo que cambió después del corte de entrenamiento. Si escribes el patrón viejo, compila y
falla en producción.

- `next lint` **no existe**. El script es `eslint`. `next build` ya no lintea.
- `params`, `searchParams`, `cookies()` y `headers()` son **async**: `const { slug } = await params`.
- `middleware.ts` se llama ahora `proxy.ts`. Acá existe uno solo, acotado a `/mi-vehiculo`.
  A diferencia de `middleware.ts`, `proxy.ts` corre **siempre** en el servidor Node, así que
  `node:crypto` está disponible sin declarar `runtime`.
- `revalidateTag('catalogo')` **falla**: exige perfil como segundo argumento →
  `revalidateTag('catalogo', 'hours')`.
- `cacheComponents: true` está activo. Entonces: `export const dynamic`, `revalidate` y `fetchCache`
  son **error de build**; `new Date()`, `Date.now()` y `Math.random()` en el shell prerenderizado
  rompen el build (mételos tras `<Suspense>` con `await connection()`); `useSearchParams()` siempre
  necesita `<Suspense>`.
- `metadataBase` en el layout raíz es obligatorio: sin él, cualquier imagen relativa en `openGraph`
  es error de build.
- **La optimización AVIF de `next/image` está desactivada** por el parche de seguridad de agosto de
  2026 (`GHSA-2xp9-vwfh-vxw4`). Planifica WebP.
- Tailwind v4 **no lee `tailwind.config.js`**. Los tokens van en `@theme` dentro de `globals.css`.
- Zod 4: `z.email()` no `z.string().email()`; los errores son `{ error: ... }` no `{ message: ... }`.
- Supabase: la clave se llama **publishable key** (`sb_publishable_…`), no anon key.
- `next/og` reemplaza a `@vercel/og`. Límites que rompen el build: 500 KB por imagen, **solo
  flexbox** (`display: grid` no funciona), y fuentes `ttf`/`otf` pero **no `woff2`**.
- Vitest **no puede testear Server Components async**. Esos van a Playwright, no pierdas horas ahí.
- `animation-timeline` va **después** del atajo `animation` o no aplica.

## Presupuesto de rendimiento

Las dos primeras filas las verifica `pnpm presupuesto` y fallan el build. Las tres últimas todavía
no tienen automatización: se miden a mano antes de cada despliegue, y automatizarlas es tarea de la
fase 5. Que estén acá no significa que la máquina las esté cuidando.

|                                                    | Objetivo      | Techo  | Cómo se verifica                    |
| -------------------------------------------------- | ------------- | ------ | ----------------------------------- |
| JS por ruta (todo lo que carga, no solo lo propio) | ≤ 120 KB      | 180 KB | `pnpm presupuesto`, falla el build  |
| Imágenes de `public/`                              | ≤ 150 KB WebP | 200 KB | `pnpm presupuesto`, falla el build  |
| CSS crítico                                        | ≤ 60 KB       | 100 KB | a mano, con DevTools                |
| Familias tipográficas                              | 2             | 2      | a mano, revisando `next/font`       |
| LCP móvil (p75)                                    | ≤ 2.0 s       | 2.5 s  | Lighthouse móvil antes de desplegar |

## Commits

Conventional Commits, tipo en inglés, descripción en español, en infinitivo y minúscula.

```
feat(catalogo): agregar filtro por marca y rango de precio
fix(contacto): corregir el turno cuando ningún asesor tiene cupo
refactor(entities): extraer el cálculo del rango de precio a una función pura
```

Scopes válidos: home, catalogo, ficha, asesores, contacto, portal, guias, legales, medicion, seo,
diseno, db, ci, deps, config, docs, flujo, e2e. Un commit = un cambio coherente. Si el mensaje
necesita "y", son dos commits. El título de un PR sigue la misma forma (lo revisa el CI), y un PR se
integra solo con el check «Listo · todo en verde».

## Terminado significa

1. `pnpm lint` (que corre con `--max-warnings 0`) y `pnpm typecheck` pasan.
2. `pnpm test` pasa, y lo nuevo tiene test.
3. `pnpm presupuesto` pasa. Construye primero, así que tarda: es el precio de que el presupuesto
   sea real y no una aspiración.
4. El cambio respeta las dependencias entre capas.
5. Los docs que toca el cambio están al día (`docs/FLUJO.md` › «Docs: qué se toca»).
6. El PR quedó integrado en `main` (skill `entregar`), no sólo commiteado en la rama.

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
