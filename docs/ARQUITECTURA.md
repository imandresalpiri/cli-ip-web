# Arquitectura

## Las capas

```
src/
├── app/         rutas, layouts, sitemap.ts, robots.ts, opengraph-image.tsx, route handlers.
│                Composition root: es el único sitio donde se inyecta infra.
├── secciones/   los bloques de la dirección de arte. Server Components, un archivo por bloque.
├── features/    casos de uso: catalogo/, contacto/, portal/, medicion/.
├── entities/    modelo de dominio + INTERFACES de repositorio + mappers. Cero I/O.
├── infra/       implementaciones concretas: clientes de Supabase, adaptadores.
└── shared/      ui/, precio.ts, config.ts, tipos/. No importa de nadie hacia arriba.
```

| Desde       | Puede importar                               |
| ----------- | -------------------------------------------- |
| `app`       | secciones, features, entities, infra, shared |
| `secciones` | entities, shared                             |
| `features`  | entities, shared                             |
| `entities`  | shared                                       |
| `infra`     | entities, shared                             |
| `shared`    | shared                                       |

`features` y `secciones` **no** pueden importar `infra`. Esa regla —y solo esa— es la inversión de
dependencias: los casos de uso dependen de la interfaz que declara `entities`, y `app` decide qué
implementación concreta inyecta. Si un componente intenta llamar al cliente de Supabase
directamente, `eslint-plugin-boundaries` lo detiene antes del commit.

**Por qué `secciones/` existe y no es una carpeta de `shared/ui/`.** Los bloques de la dirección de
arte no son componentes reutilizables: son piezas de una composición concreta. Meterlos en un
design system genérico es exactamente cómo un sitio de marketing termina viéndose como un panel de
administración. Viven aparte, se leen de arriba abajo, y no se generalizan hasta que un bloque se
use tres veces de verdad.

**Por qué `shared/ui/` existe.** Ahí van piezas de presentación puras (sin fetch, sin `entities/`)
que un bloque de `secciones/` necesitó en un **segundo consumidor real**, no antes —
`AvatarAsesor` (listado y perfil de asesor), `LaminaTecnica`, y `<JsonLd>` (el `<script>` que
renderiza los tres tipos de dato estructurado, reusado por el layout raíz y por cuatro rutas).
Mover algo ahí en el primer uso es adivinar qué se va a repetir.

**Por qué `shared/config.ts` existe.** Valores de todo el sitio (`urlSitio`, `idOrganizacion`) que
`secciones/` necesita y no puede leer de `infra/`. Ningún archivo relee
`NEXT_PUBLIC_SITE_URL` por su cuenta: `layout.tsx`, `sitemap.ts` y cada ruta que arma un
`BreadcrumbList` los importan de acá.

## Cómo entra un dato

```
web.vehiculos (vista, esquema web)
  └─ infra/supabase/publico.ts        cliente anónimo, solo lectura, schema: 'web'
       └─ infra/repositorios/vehiculos.ts   implementa entities/vehiculo/repositorio.ts
            └─ app/vehiculos/page.tsx       Server Component: inyecta el repositorio
                 └─ secciones/rejilla-vehiculos.tsx   recibe entidades, no filas
```

`secciones/` y `features/` reciben **entidades del dominio**, nunca filas de Supabase. El mapeo
fila → entidad vive en `entities/<x>/mapper.ts` y es la única función que conoce los nombres de
columna. Cuando la vista cambie una columna, se toca un archivo.

## Caché y revalidación

El catálogo cambia poco y se lee mucho: caché agresiva, revalidación por evento.

| Contenido                            | Perfil              |
| ------------------------------------ | ------------------- |
| Legales, cómo funciona, home         | `'max'`             |
| Guías, testimonios, FAQ              | `'days'`            |
| Asesores                             | `'hours'`           |
| Catálogo y fichas (llevan subastas)  | `'minutes'`         |
| Acceso de cliente, botón de contacto | sin caché, dinámico |

```ts
// src/infra/repositorios/vehiculos.ts
export async function listarVehiculos() {
  'use cache'
  cacheTag('catalogo')
  cacheLife('hours')
  // …
}
```

Un trigger del CRM avisa a `/api/revalidar` con una cabecera secreta. El cuerpo acepta una lista
opcional de etiquetas (`{ "etiquetas": ["ajustes"] }`), validada con Zod contra las de
`src/app/api/revalidar/esquemas/entrada.ts` (`catalogo`, `asesores`, `ajustes`, `preguntas`,
`guias`): una fuera de la lista da 400. **Sin cuerpo, revalida todas.** El secreto es la única
autorización; si es inválido, la ruta ni siquiera lee el cuerpo.

⚠️ **Cuidado con `'seconds'`**: cualquier `expire` menor a 5 minutos o `stale` menor a 30 segundos
saca la ruta del prerender y convierte la vitrina en una página dinámica sin que nadie se dé
cuenta.

**Realtime queda apagado** para el esquema `web`. Una vitrina no necesita websockets, y cada
conexión abierta es costo y superficie.

## Los dos clientes de Supabase

**`src/infra/supabase/publico.ts`** — el único cliente que toca el 99 % del sitio. Publishable key,
`db: { schema: 'web' }`, `auth: { persistSession: false }`. No hace falta `@supabase/ssr` ni
`proxy.ts`: eso es para sitios con sesión, y aquí sobra. Cada pieza que sobra es superficie de
error.

**`src/infra/supabase/portal/`** — el módulo aislado del acceso de cliente, y la **única excepción**
a la regla de que este repositorio no tiene service key. Está aislado a propósito: un solo
directorio, con su propia regla en `.claude/rules/portal.md` y un job de CI que falla si alguien
importa la clave desde fuera de ahí. La razón está en `docs/DECISIONES.md`.

## Testing

- **Vitest** para lo puro: `entities/`, `shared/precio.ts`, mappers, formateo. Colocado al lado
  (`precio.test.ts` junto a `precio.ts`).
- **Playwright** para todo lo demás. Vitest **no puede testear Server Components async** — no
  pierdas horas peleando con eso. Los flujos que sí o sí llevan e2e: el botón de contacto de punta
  a punta, el filtrado del catálogo, y que el acceso de cliente no deje entrar con código ajeno.
- **`scripts/verificar-superficie.sh`** en CI: es un test de seguridad, no de código. Corre las
  verificaciones de `docs/SUPERFICIE-PUBLICA.md` (en CI, las que no leen la base).
