---
name: revisar
description: Revisión adversarial del diff actual contra las reglas del proyecto, antes de commitear.
context: fork
model: opus
---

# Revisar el diff

Corré `git diff HEAD` y `git status`. Revisá **solo lo que cambió**, buscando errores de verdad, no
estilo — de eso ya se ocupan Prettier y ESLint.

En orden de gravedad:

## 1. Fugas de datos — un hallazgo acá para la revisión

- ¿Alguna consulta toca una tabla de `public` en vez de una vista de `web`?
- ¿Sale al cliente algún campo que `docs/SUPERFICIE-PUBLICA.md` marca como interno? Costo, margen,
  proveedor, `min_price_usd`, `sold_price_usd`, VIN completo, notas, autoría, `vehicle_states.name`.
- ¿Aparece `service_role` o `SERVICE_KEY` fuera de `src/infra/supabase/portal/`?
- ¿Alguna ruta del portal quedó cacheada, o toma el `lead_id` de algo que no sea la cookie
  verificada?
- ¿Alguna migración le da a `anon` algo sobre `public`?

## 2. Corrección

- Datos de afuera usados sin validar con Zod.
- Promesas sin `await` (el lint las atrapa, pero revisá las que estén dentro de un `try` vacío).
- `revalidateTag` sin su segundo argumento.
- `params` o `searchParams` usados sin `await`.
- Casos de la ficha que solo existen en un origen: un vehículo de China no tiene lote ni daño, y la
  UI no puede asumir que sí.
- Las cuatro salidas de `web.solicitar_asesor` — ¿están todas contempladas? La de respaldo se
  olvida siempre.

## 3. Rendimiento y dirección de arte

- `'use client'` en un componente que solo pinta texto.
- Algo del hero con `opacity: 0` de base, o `loading="lazy"` en la imagen del LCP.
- Animación de `width`, `height`, `top` o `box-shadow` en vez de `transform`/`opacity`.
- Un `border-radius` o una sombra donde la dirección dice radio 0 y cero sombras. La excepción
  declarada es el anillo de foco de `design/tokens.css`: no es un hallazgo.
- El rojo usado para algo que no está vivo.
- Un revelado sin `@supports` y sin estado base legible.

## 4. Accesibilidad

Contraste, foco visible, blancos de toque de 24px, `prefers-reduced-motion`, y que el contenido
importante no dependa de una interacción para renderizarse (Googlebot no hace scroll ni clic).

---

Para cada hallazgo: **archivo, línea, qué pasa concretamente, y cómo se arregla**. Ordenados por
gravedad. Si no hay nada, decilo en una línea y no inventes hallazgos menores para justificar la
revisión.
