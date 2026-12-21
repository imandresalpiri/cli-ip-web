---
paths:
  - 'supabase/**'
  - '.proyecto/contratos/**'
---

# Migraciones

**La web no escribe migraciones.** El esquema, `public` y `web`, es del CRM (`../crm`). Lo que la web
puede leer está fijado en el contrato `.proyecto/contratos/web@1.json`. La base con la que levanta
sus carriles y su CI es la foto que publica el CRM: `.proyecto/contratos/web-base.sql`.

## Si hace falta un cambio de base

Una vista, una columna, un RPC, un permiso o un índice: **se pide como tarea del CRM**, nunca se
escribe acá. El CRM lo hace en su repositorio. Si el cambio toca la superficie `web`, publica una
versión nueva del contrato y regenera la foto. Después, la web trae las dos desde el `main` del CRM
en una tarea propia, con `pnpm contrato:usar` en verde y `pnpm gen:types` en el mismo commit.

Antes de pedirla, hay que revisar `.proyecto/contratos/web@1.json`. Casi siempre el dato ya está en
una vista de `web` y lo que falta es leerlo bien.

## Lo que hay en `supabase/`

- `migrations/00000000000000_foto-del-crm.sql` es un **enlace** a la foto fijada, no una migración
  de la web. Está ahí para que `supabase start` y `db reset` carguen la foto antes que el seed. La
  razón está en `supabase/config.toml`. `scripts/guardas/migraciones.test.ts` exige que sea lo
  único que hay en esa carpeta, y el hook de edición bloquea escribir ahí.
- `seed.sql` tiene los datos **inventados** de los carriles y del CI. Solo siembra filas: no crea,
  cambia ni borra esquema, permisos ni políticas, y lo verifica la misma guarda. Ni un nombre,
  teléfono, correo ni VIN de una persona real o de producción.

## Si la foto no levanta

El arreglo es una **tarea del CRM**: allá se regenera (`pnpm contrato:foto`) y acá se vuelve a
fijar. La copia de `.proyecto/contratos/` no se parcha a mano, y el hook de edición lo bloquea. La
tarea de la web que lo encontró queda trabada con el error exacto: está en el
`supabase-start.log` del git del worktree o en la salida de `pnpm db:reset`.

## Nunca

- `supabase db push`, `link`, `--linked`, `--project-ref`, un `--db-url` que no sea la base del
  carril, `migration new|repair` ni `secrets`: el hook de Bash los bloquea. La web no habla con la
  base remota.
- Resetear o escribir una base fuera de un carril. `pnpm db:reset` exige `.env.carril` y se niega
  en la principal. La base local del CRM (5434x) es de la persona: la web la puede leer en
  `pnpm dev` y nada más.
