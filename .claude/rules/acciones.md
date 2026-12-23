---
paths:
  - 'src/features/**/acciones/**'
  - 'src/features/**/esquemas/**'
  - 'src/app/api/**'
---

# Server Actions y route handlers

El sitio escribe en exactamente tres lugares. No hay un cuarto, y si aparece uno, se discute antes.

| Qué                             | Cómo                                                            |
| ------------------------------- | --------------------------------------------------------------- |
| Pedir asesor                    | `web.solicitar_asesor(...)` — Server Action                     |
| Registrar un evento de medición | `web.registrar_evento(...)` — Server Action, sin bloquear la UI |
| Ingresar al acceso de cliente   | `web.portal_login(...)` — route handler, ver `portal.md`        |

## Reglas

- **Una action = un caso de uso.** Si necesita dos, son dos actions.
- **Toda entrada se valida con Zod al entrar.** El tipo de TypeScript no es una validación: el dato
  viene del navegador.
- **Lo que el cliente no debe elegir, lo pone el servidor.** El `origen`, la ruta (`p_source_path`),
  el momento. Nunca los aceptes del formulario.
- El schema vive en `../esquemas/`, nunca inline en la action.
- Nada de `supabasePublico` con la service key. Esa clave solo existe en el módulo del portal.
- Los errores se devuelven como valor (`{ ok: false, motivo: 'sin_asesores' }`), no se lanzan a
  través de la capa de UI.

## El botón de contacto

```ts
'use server'
const Entrada = z.object({
  visitorToken: z.string().regex(/^[A-Za-z0-9_-]{16,64}$/), // el RPC lo exige, y lanza si no cumple
  vehiculoId: z.guid().optional(), // guid, no uuid: Postgres no exige versión RFC 4122
  origen: z.enum(['usa', 'china', 'oficina']).optional(),
  asesorHandle: z.string().min(1).max(40).optional(), // en /a/<handle> y en la ficha con ?asesor=
})
```

Cuatro salidas posibles del RPC, y las cuatro tienen su pantalla — ninguna es un error:

| Situación                       | Qué mostrar                                                                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Asesor asignado                 | Su foto, su nombre y el código `#WEB-XXXX`, y el enlace a WhatsApp                                                             |
| Ya tenía una solicitud abierta  | El mismo asesor, sin decir «ya pediste»: para el visitante es la misma acción                                                  |
| Contacto directo (`es_directo`) | Ese asesor, sin cuenta regresiva                                                                                               |
| `es_respaldo = true`            | El WhatsApp de respaldo, presentado como normal. **Nunca** «no hay asesores disponibles»: eso es información interna y espanta |

Consumen turno de la cola «asesor asignado» por primera vez y quien vuelve dentro de `sticky_days`
(30, con el mismo asesor). No consumen: la solicitud ya abierta, el contacto directo ni el respaldo.
La llamada se hace **solo desde una Server Action**, nunca desde el navegador.

La **pantalla de confirmación es una pieza de diseño**, no una alerta del navegador: es la última
impresión del sitio antes de que la persona se vaya a WhatsApp.

**Zod 4:** `z.email()` no `z.string().email()`; los errores son `{ error: … }` no `{ message: … }`;
`z.record()` exige dos argumentos. Configurá el locale una vez: `z.config(z.locales.es())`.

## El `visitor_token`

Se genera en el cliente con `crypto.randomUUID().replaceAll('-','')` (32 caracteres, cumple el
`^[A-Za-z0-9_-]{16,64}$` que exige el RPC), se guarda en una cookie propia de primera parte
`SameSite=Lax`, `Secure`, un año, **no `HttpOnly`** porque el cliente la lee para la medición.

Es una **cookie técnica** y va declarada como tal en la política de cookies. No identifica a nadie:
es lo que hace que el mismo visitante caiga con el mismo asesor si vuelve.

## Freno contra bots

La base ya frena: 12 solicitudes por hora y por visitante caen al número de respaldo sin consumir
turno ni ensuciar la métrica. Encima de eso, límite por IP en el route handler. Si el spam pasa
igual, se agrega Turnstile **solo en el acceso de cliente**, nunca delante del botón de contacto:
una fricción ahí cuesta más clientes de los que ahorra.
