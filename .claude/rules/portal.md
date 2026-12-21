---
paths:
  - 'src/app/mi-vehiculo/**'
  - 'src/infra/supabase/portal/**'
  - 'src/features/portal/**'
  - 'src/proxy.ts'
---

# Acceso de cliente — la parte más delicada del proyecto

Léela entera antes de escribir una línea. Acá vive la única service key del repositorio y el único
inicio de sesión del sitio.

## El flujo, y no hay otro

```
navegador
  → route handler de Next (servidor, runtime nodejs)
  → web.portal_login(codigo, clave)             [service_role]
  → si valida, Next firma SU PROPIA cookie JWT con CLIENT_SESSION_SECRET
  → en cada request posterior verifica esa cookie
  → recién ahí llama a web.portal_snapshot(lead_id)   [service_role]
```

**Por qué la cookie firmada del lado servidor es imprescindible.** `portal_snapshot` recibe el
`lead_id` **por parámetro**: cualquiera con un uuid leería el expediente ajeno. La cookie es lo
único que ata la sesión a un lead concreto. Por eso la clave de servicio nunca sale al navegador y
por eso el `lead_id` nunca viene de la URL, del formulario ni de un campo oculto — **solo del
contenido verificado de la cookie**.

## Firmas y formato

Tal como las fija el contrato (`.proyecto/contratos/web@1.json`):

| Función                  | Argumentos                                   | Devuelve                                                       |
| ------------------------ | -------------------------------------------- | -------------------------------------------------------------- |
| `portal_login`           | `p_access_code text, p_password text`        | `TABLE(lead_id uuid, nombre text, debe_cambiar_clave boolean)` |
| `portal_change_password` | `p_lead_id uuid, p_current text, p_new text` | `boolean`                                                      |
| `portal_snapshot`        | `p_lead_id uuid`                             | `jsonb`                                                        |
| `portal_document_path`   | `p_lead_id uuid, p_document_id uuid`         | `TABLE(storage_path text, tipo text)`                          |

`portal_change_password` exige la clave actual (la pantalla pide tres campos) y lanza `22023` si la
nueva tiene menos de 8 caracteres. El código de acceso es `IPV-` y 5 caracteres de un alfabeto de 32
sin `I`, `O`, `0` ni `1` (`^IPV-[2-9A-HJ-NP-Z]{5}$`).

`src/proxy.ts` solo corre en `/mi-vehiculo`: renueva la cookie y redirige, **no autoriza nada**. Las
páginas conservan su propio `redirect()`.

## Reglas que no se negocian

- `web.portal_login`, `web.portal_snapshot`, `web.portal_change_password` y
  `web.portal_document_path` están otorgadas **únicamente a `service_role`**. `anon` no puede llamarlas, y no se cambia eso.
- La clave de servicio y `CLIENT_SESSION_SECRET` se leen **solo** dentro de
  `src/infra/supabase/portal/`. Nunca en una variable `NEXT_PUBLIC_*`. Cuatro verificaciones fallan
  si alguno aparece fuera: el hook de `Stop`, `lefthook.yml`, el job `superficie` de CI y
  `scripts/verificar-superficie.sh`. Un test tampoco es excepción: el secreto de prueba vive en
  `vitest.setup.ts`, en la raíz, no en un archivo de `src/`.
- Toda ruta del portal es dinámica, corre en Node.js, y **nunca** se cachea. Un `'use cache'` acá
  serviría el expediente de una persona a otra.
  **No escribas `export const runtime = 'nodejs'`**: con `cacheComponents: true` ese export es
  error de build, igual que `dynamic`, `revalidate` y `fetchCache` (verificado en la fase 4). Y no
  hace falta — en ese modo Next no deja optar por edge en ningún segmento, así que Node.js ya es el
  runtime. El dinamismo lo dan `cookies()` y `await connection()`.
- **Los route handlers del portal viven bajo `/mi-vehiculo`, no bajo `/api`.** Lo obliga el propio
  `Path=/mi-vehiculo` de la cookie: el navegador no la manda a `/api/...`, así que el handler de
  cambio de clave nunca la vería. Es la excepción a la ubicación que sugiere `acciones.md`.
- Cookie: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/mi-vehiculo`, vida corta (2 horas) y
  renovación silenciosa mientras haya actividad.
- **`must_change_password` arranca en `true`** a propósito: el asesor eligió esa clave y la dictó
  por teléfono, así que la sabe una segunda persona. Si viene en `true`, la única pantalla
  disponible es la de cambio de clave.

## Respuestas indistinguibles

Código inexistente, acceso revocado y clave incorrecta devuelven **exactamente el mismo mensaje**
—«El código o la clave no coinciden»— y hay que cuidar que tarden **lo mismo**. Distinguirlos le
confirma a un atacante qué códigos existen, y el espacio de códigos es chico a propósito para
poder dictarlo por teléfono.

**Dos cosas que la base no resuelve sola, y que el código sí tiene que resolver:**

1. Esos tres casos devuelven cero filas, pero el **acceso bloqueado lanza una excepción con errcode
   `42501`**, y lo hace _antes_ de comparar la clave. Si esa rama sale distinta, probar seis veces
   cada código revela cuáles existen: los que se bloquean. Se mapea al mismo valor de fallo en
   `infra/supabase/portal/repositorio.ts`.
2. Los cuatro caminos tardan distinto por naturaleza —un código mal formado ni siquiera sale a la
   red, una clave incorrecta paga el bcrypt, un bloqueo corta antes—. Por eso todo intento pasa por
   un **piso de tiempo constante** (`shared/piso-de-tiempo.ts`, 700 ms) que cubre también el camino
   que no llega a la base. Medido contra la base local: los cinco caminos entre 0,702 s y 0,705 s.

Cinco intentos fallidos bloquean 15 minutos. Eso es lo que compensa el espacio chico, así que no lo
aflojes «para que sea más cómodo».

## Qué ve el cliente, y qué no

Todo pasa por un flag `is_client_visible` que arranca en `false`. Un estado, una nota o un documento
nuevo **no** aparece hasta que alguien en el CRM lo marque. Preferimos un portal que muestre de
menos.

- **Estados:** se muestra `vehicle_states.client_label`, **nunca** `name`. «En yarda Anai» o
  «Esperando título ZAC» no le dicen nada al cliente y encima revelan con qué proveedores trabaja la
  empresa. Ahí va «En camino al puerto».
- **Documentos:** nombre, tipo y fecha. **Nunca `url` ni `storage_path`.** Los buckets
  `vehicle-files` y `quote-files` son privados: el archivo se sirve con `createSignedUrl()` desde el
  servidor, con vida corta, previa verificación de la sesión.
- **Seguimientos:** solo los marcados visibles, y sin el autor.
- Nada de montos internos, ni de costo, ni de la cotización sin publicar.

## Cuando todavía no hay novedades

«Tu vehículo está en X. La próxima actualización llega cuando Y» vale más que una pantalla vacía que
parece rota. Es uno de los cuatro momentos que `docs/CONVERSION.md` pide tratar como pieza de
diseño.

## Tests obligatorios de esta fase

Playwright, y no se cierra la fase sin ellos:

1. Código válido + clave válida → entra y ve **su** expediente.
2. Código inexistente, revocado y clave incorrecta → mismo mensaje, mismo tiempo.
3. Cinco intentos fallidos → bloqueo de 15 minutos.
4. Cookie manipulada o `lead_id` cambiado a mano → no abre nada.
5. Un documento marcado como no visible → no aparece, y su URL firmada no se genera.
