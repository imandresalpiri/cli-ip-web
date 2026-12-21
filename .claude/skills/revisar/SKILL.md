---
name: revisar
description: Revisión adversarial del diff actual de la web contra las reglas del proyecto antes de commitear.
context: fork
model: sonnet
allowed-tools: Read, Grep, Glob, Bash
---

# /revisar

Revisa `git diff` y `git diff --staged` buscando lo que los lints **no** atrapan. No edites nada:
reporta. Para cada hallazgo: archivo y línea, qué está mal, por qué importa, severidad
(bloquea / debería / menor). Las reglas que valen son las de `CLAUDE.md` y las de `.claude/rules/`
de cada capa tocada.

Busca en este orden:

1. **Superficie**: una lectura de `public` en vez de `web`; la service key fuera de
   `src/infra/supabase/portal/`; costo, margen, proveedor, stock, VIN o datos de una persona en una
   respuesta, un log o una URL; una migración o SQL de esquema (la web no los escribe).
2. **Portal**: autorización decidida en el proxy o en el cliente; respuestas que distinguen los
   fallos de ingreso; cookie sin firmar o sin verificar (`portal.md`).
3. **Precios**: calculado o inventado en el sitio, `$0`, oculto, o fuera de `shared/precio.ts`.
4. **Capas y entrada**: `features` o `secciones` que importan `infra`; I/O en `entities/`; un dato
   externo sin Zod.
5. **Rendimiento y SEO**: copy que nace en el cliente, `opacity: 0` en el hero, JS que sube la ruta
   (`pnpm presupuesto`), `'use client'` de más.
6. **Estados no felices** y **memoria**: pantalla sin vacío o error; `docs/ESTADO.md` o
   `docs/DECISIONES.md` sin lo que cambió; un pendiente cerrado que sigue en `docs/PENDIENTES.md`.

Termina con un veredicto de una línea: **listo para commitear** o **no todavía** y por qué.
