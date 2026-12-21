---
paths:
  - 'src/infra/supabase/**'
  - 'src/entities/**'
  - 'src/features/catalogo/**'
---

# Leer del backend

El sitio consulta **solo el esquema `web`**. Nunca una tabla de `public`, ni siquiera para "una
consulta rápida". Si el dato que necesitás no está en una vista de `web`, la solución es pedirlo
como tarea del CRM (`.claude/rules/migraciones.md`), no una consulta lateral. Lo que se puede llamar
está fijado en `.proyecto/contratos/web@1.json`, y `pnpm contrato:usar` (también en el CI) revisa
que `src/**/infra` no llame otra cosa: siempre con `.schema('web')` encadenado y nombres literales.

```ts
// src/infra/supabase/publico.ts — el ÚNICO cliente del 99 % del sitio
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/shared/tipos/web'

export const supabasePublico = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  { db: { schema: 'web' }, auth: { persistSession: false } },
)
```

- `persistSession: false` porque el sitio es anónimo y no hay sesión que guardar.
- La clave se llama **publishable key** (`sb_publishable_…`), no anon key. Las heredadas se deprecan
  a fines de 2026.
- No hace falta `@supabase/ssr` ni `proxy.ts`. Eso es para sitios con sesión: acá sobra, y cada
  pieza que sobra es superficie de error.
- **La service key no se importa acá.** Vive solo en `src/infra/supabase/portal/`.

## Las vistas y qué devuelven

`web.vehiculos` (unión de `_usa`, `_china`, `_oficina`, discriminadas por `origen`), `web.asesores`,
`web.ajustes`, `web.guias`, `web.faqs`, `web.testimonios`. El detalle columna por columna está en
`docs/SUPERFICIE-PUBLICA.md` — **léelo antes de escribir la primera consulta**, no después.

Dos cosas que parecen bugs y no lo son:

- **`web.vehiculos_usa` con cero filas** es correcto hasta que alguien marque `is_public_listing`
  en los estados de vehículo. Arranca en `false` para todos a propósito. No salgas a depurar.
- **Los campos NULL de China** para lote, daño y título son correctos: un vehículo de catálogo no
  viene de un remate. La ficha se adapta al `origen`, no rellena con guiones.

`lote` y `vin_parcial` siguen en `web.vehiculos` — nadie tocó la migración —, pero desde 2026-09-14
el sitio no los muestra: `entities/vehiculo/mapper.ts`, el único archivo que conoce estos nombres de
columna, ya no los mapea a `Vehiculo`. Es una decisión de producto (`docs/DECISIONES.md`), no un
hueco de la vista ni una migración pendiente — no los agregues de vuelta sin volver a leer esa
entrada.

## Caché

Toda lectura del catálogo va detrás de `'use cache'` con su etiqueta y su perfil:

```ts
export async function listarVehiculos(filtros: Filtros) {
  'use cache'
  cacheTag('catalogo')
  cacheLife('hours')
  const { data, error } = await supabasePublico.from('vehiculos').select('*')
  if (error) throw new ErrorDeCatalogo(error.message)
  return data.map(aVehiculo)
}
```

Perfiles: `'max'` para legales, home y cómo funciona · `'days'` para guías y testimonios ·
`'hours'` para catálogo, fichas y asesores. **Nunca `'seconds'`**: cualquier `expire` menor a 5
minutos saca la ruta del prerender y convierte la vitrina en una página dinámica sin que nadie se
entere.

La revalidación llega por webhook de Supabase a `/api/revalidar`, que exige la cabecera secreta y
llama `revalidateTag('catalogo', 'hours')` — **con el segundo argumento**, o falla en Next 16.

## Mapeo

`secciones/` y `features/` reciben **entidades del dominio**, nunca filas de Supabase. El mapeo vive
en `entities/<x>/mapper.ts` y es la única función de todo el repositorio que conoce los nombres de
columna. Cuando la vista cambie una columna, se toca un archivo.

## Tipos

```bash
pnpm gen:types   # en un carril: los tipos de --schema web, leídos de la base del carril
```

La base del carril es la foto fijada del CRM, nunca producción ni la base de la persona: `gen:types`
se niega fuera de un carril.

**Solo `--schema web`.** Generar los tipos del esquema interno mete en este repositorio el mapa
completo de la base de datos de la empresa, y no lo necesita.
