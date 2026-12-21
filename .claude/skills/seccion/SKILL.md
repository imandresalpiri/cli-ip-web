---
name: seccion
description: Construye una sección o una ruta completa del sitio siguiendo la dirección de arte, con sus datos, sus tests y el estado actualizado.
argument-hint: <ruta o nombre de la sección>
---

# Construir una sección

Argumento: `$1` — la ruta (`/vehiculos`) o el nombre del bloque (`hero-hoja-tecnica`).

Antes de escribir nada, en este orden:

1. `docs/ESTADO.md` — qué hace hoy el sitio; `docs/LECCIONES.md` — las trampas que ya costaron.
2. `design/direccion-de-arte.md` — **cómo se ve esto**. Si el bloque que te piden no está descrito
   ahí, primero decidís cómo se ve, lo escribís en ese archivo, y después construís. Improvisar un
   diseño genérico tira a la basura el trabajo de dirección de arte.
3. `.proyecto/contratos/web@1.json` — qué columnas existen de verdad. No supongas ninguna.
4. `docs/CONVERSION.md` — qué objeción responde esta sección. Si no responde ninguna y no es
   navegación, preguntá por qué existe antes de construirla.

Después:

- Entidad y mapper en `entities/` si el dato es nuevo, con su test.
- Lectura en `infra/repositorios/`, con `'use cache'`, su `cacheTag` y su `cacheLife`.
- El bloque en `secciones/`, Server Component salvo que haya interacción real.
- La ruta en `app/`, con su `generateMetadata` y su `BreadcrumbList`.
- Copy real, en la voz de `design/marca.md`. Sin lorem, sin signos de exclamación.
- Estados vacío, de error y de carga. El vacío del catálogo y el 404 son piezas de diseño, están en
  `docs/CONVERSION.md`.
- Tests: Vitest para lo puro, Playwright si es un flujo. Vitest **no puede** testear Server
  Components async — no pierdas tiempo intentándolo.

Al terminar: `pnpm lint && pnpm typecheck && pnpm test && pnpm presupuesto`, actualizá
`docs/ESTADO.md`, y entregá con la skill `entregar` (el final es un PR integrado, no un commit). **Una tarea es un PR; nunca dos
tareas en un PR.** Si el pedido son tres secciones distintas, hacés la primera y reportás.
