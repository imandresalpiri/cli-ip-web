---
paths:
  - 'src/**'
  - 'next.config.ts'
---

# El stack y el presupuesto de rendimiento

## Gotchas de este stack

Esto es lo que cambió después del corte de entrenamiento. Si escribes el patrón viejo, compila y
falla en producción. Ante la duda, `node_modules/next/dist/docs/`.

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

Las dos primeras filas las verifica `pnpm presupuesto` y fallan el build. **Las tres últimas no
tienen automatización**: se miden a mano antes de cada despliegue. Que estén acá no significa que la
máquina las esté cuidando.

|                                                    | Objetivo      | Techo  | Cómo se verifica                    |
| -------------------------------------------------- | ------------- | ------ | ----------------------------------- |
| JS por ruta (todo lo que carga, no solo lo propio) | ≤ 120 KB      | 180 KB | `pnpm presupuesto`, falla el build  |
| Imágenes de `public/`                              | ≤ 150 KB WebP | 200 KB | `pnpm presupuesto`, falla el build  |
| CSS crítico                                        | ≤ 60 KB       | 100 KB | a mano, con DevTools                |
| Familias tipográficas                              | 2             | 2      | a mano, revisando `next/font`       |
| LCP móvil (p75)                                    | ≤ 2.0 s       | 2.5 s  | Lighthouse móvil antes de desplegar |
