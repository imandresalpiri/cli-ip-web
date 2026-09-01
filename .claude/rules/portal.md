---
paths:
  - 'src/app/mi-vehiculo/**'
  - 'src/infra/supabase/portal/**'
  - 'src/features/portal/**'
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

## Reglas que no se negocian

- `web.portal_login`, `web.portal_snapshot` y `web.portal_change_password` están otorgadas
  **únicamente a `service_role`**. `anon` no puede llamarlas, y no se cambia eso.
- La clave se lee **solo** dentro de `src/infra/supabase/portal/`. Nunca en una variable
  `NEXT_PUBLIC_*`. El hook de `Stop` y el CI fallan si aparece importada desde otro sitio.
- Toda ruta del portal es dinámica, `runtime = 'nodejs'`, y **nunca** se cachea. Un
  `'use cache'` acá serviría el expediente de una persona a otra.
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
