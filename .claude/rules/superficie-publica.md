---
paths:
  - 'src/infra/supabase/**'
  - 'src/entities/**'
  - 'src/features/catalogo/**'
  - 'src/infra/repositorios/**'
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
- No hace falta `@supabase/ssr` ni `proxy.ts` para leer: eso es para sitios con sesión, y cada pieza
  que sobra es superficie de error. El único `proxy.ts` está acotado a `/mi-vehiculo`.
- **La service key no se importa acá.** Vive solo en `src/infra/supabase/portal/`.

## Las vistas y qué devuelven

`web.vehiculos` (unión de `_usa`, `_china`, `_oficina`, discriminadas por `origen`), `web.asesores`,
`web.ajustes`, `web.guias`, `web.faqs` y `web.testimonios`. Las columnas y sus tipos están en el
contrato (`.proyecto/contratos/web@1.json`) y la definición de cada vista en
`.proyecto/contratos/web-base.sql`: **léelos antes de escribir la primera consulta**, no después. Qué
no sale nunca, en `docs/SUPERFICIE-PUBLICA.md`.

**Las vistas corren con los permisos de su dueño** (`security_invoker = false`): **la cláusula
`WHERE` de cada vista es la única frontera de seguridad que hay**. No hay RLS debajo que salve un
filtro mal escrito. El aviso `security_definer_view` del linter de Supabase es esperado; no lo
«arregles».

Qué tiene que cumplir una fila para salir (basta que falle una condición):

- **USA:** `vehicles.is_public` · `deleted_at is null` · su estado actual con `is_public_listing` y
  `is_active` · `web_settings.show_usa`.
- **China:** `catalog_vehicles.is_public` · `is_active` · `deleted_at is null` · categoría `is_active` ·
  `web_settings.show_china`.
- **Oficina:** `office_vehicles.is_public` · `is_active` · `deleted_at is null` · `status = 'available'` ·
  `web_settings.show_office`.
- **Asesores:** `is_public_profile` · `is_active` · `not is_blocked` · `handle` no nulo ·
  `role = 'advisor'`. Sale `public_whatsapp`, nunca `profiles.email` ni `profiles.phone`.
- **Testimonios:** `is_published` · `consent_given_by`, `consent_given_at` y `consent_channel`
  cargados · `consent_withdrawn_at` nulo. Ciudad, vehículo y foto tienen además su casilla de
  alcance, independiente. El bucket `web-testimonials` es público pero **no listable**: son caras de
  clientes reales y no tienen que poder enumerarse.

`cuerpo_html` de `web.guias` **se sanitiza dos veces**: el CRM al guardar (allowlist de edición) y el
sitio antes de imprimirlo (`src/shared/html-guia.ts`, allowlist de seguridad: nada que ejecute, sin
`class` ni `style`). El sitio no confía en el HTML que recibe y no tiene CSP. No lo quites.

Dos cosas que parecen bugs y no lo son:

- **`web.vehiculos_usa` con cero filas** es correcto hasta que alguien marque `is_public_listing`
  en los estados de vehículo. Arranca en `false` para todos a propósito. No salgas a depurar.
- **Los campos NULL de China** para lote, daño y título son correctos: un vehículo de catálogo no
  viene de un remate. La ficha se adapta al `origen`, no rellena con guiones.

`lote` y `vin_parcial` siguen en `web.vehiculos`, pero el sitio no los muestra:
`entities/vehiculo/mapper.ts` no los mapea a `Vehiculo`. Es una decisión de producto
(`docs/DECISIONES.md`, 2026-09-14): no los agregues de vuelta sin leer esa entrada.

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
`'hours'` para asesores, y `'minutes'` para catálogo y fichas: llevan subastas, y una hora de antigüedad
podría mostrar un lote que ya cerró (`docs/DECISIONES.md`, 2026-12-22). **Nunca `'seconds'`**: cualquier `expire` menor a 5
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
