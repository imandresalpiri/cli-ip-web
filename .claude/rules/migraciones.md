---
paths:
  - 'supabase/**'
---

# Migraciones

**Este repositorio no es el dueño del esquema.** El CRM lo es. Lo que se escribe acá se copia al
repositorio del CRM y se aplica desde ahí.

Todo lo de `supabase/migrations/publico/` se aplica **sobre la base de datos de producción de la
empresa**, la misma que usa el sistema interno todos los días. Un error acá no rompe una web: para
la operación.

## Antes de escribir una

1. ¿De verdad hace falta? La mayoría de las veces el dato ya está en una vista de `web` y lo que
   falta es leerlo bien. Revisá `docs/SUPERFICIE-PUBLICA.md` primero.
2. ¿Toca algo de `public` que el CRM usa? Si sí, hay que avisar antes de escribirla, no después.
3. ¿Se puede hacer sin tocar ninguna política existente? Si no, parás y lo consultás.

## Reglas

- **Nunca `DROP`, `ALTER TYPE` destructivo ni `RENAME` sobre nada de `public`** que el CRM use.
- **Toda función nueva lleva `set search_path = ''`**, sea definer o no. En una `security definer`
  no es decorativo: sin eso es explotable manipulando el `search_path` de la sesión.
- `security definer` **solo cuando la función cruza una frontera de permisos** — cuando `anon` o el
  portal necesitan hacer algo que su rol no puede hacer directamente. Una función auxiliar que solo
  transforma texto no lleva definer, y en ese caso hay que darle `GRANT EXECUTE` explícito a los
  roles que la van a invocar: si la llama un trigger, la ejecuta el rol que escribe, no el dueño.
- Toda tabla nueva: RLS habilitada. Sin excepción.
- **Grant explícito por vista.** Desde `20260902020000` ya no hay privilegio por defecto en el
  esquema `web`: una vista nueva sin su `GRANT SELECT` devuelve «permission denied». Es a propósito:
  la frontera de seguridad falla cerrada.
- `anon` no recibe **nada** sobre `public`. Ni con RLS, ni «solo esta columna», ni «solo mientras
  probamos».
- Índice en toda columna que use una política o el `WHERE` de una vista pública.
- `ALTER TYPE ... ADD VALUE` **no puede** ir en la misma transacción que consume el valor nuevo. Va
  en su propia migración. Ya pasó dos veces en este esquema (`20260827020000` y `20260901005000`):
  no lo repitas.

## Cabecera obligatoria

El hook de `PostToolUse` bloquea cualquier `.sql` cuyas primeras doce líneas no mencionen
producción. La cabecera dice: qué hace, de qué migración depende, y el aviso de revisar antes de
aplicar. Copiá el formato de las que ya están.

## Aplicar

```bash
pnpm dlx supabase db push --dry-run   # SIEMPRE primero — el hook bloquea el push sin esto
# revisar la salida, línea por línea
# y recién entonces, desde el repositorio del CRM:
pnpm dlx supabase db push
```

Después de aplicar: `pnpm gen:types` en este repositorio, en el mismo commit.

## Verificar

`scripts/verificar-superficie.sh` corre las cuatro consultas de `docs/SUPERFICIE-PUBLICA.md`. La
primera —grants de `anon` fuera del esquema `web`— **debe devolver cero filas**. Una sola fila ahí
es un incidente, no un aviso.
