# Plan por fases

Regla: **una fase por sesión de trabajo**, y al terminar se para y se reporta. Construir varias
fases de corrido es cómo se acumulan errores que después cuestan tres veces más arreglar.

Cada fase tiene un criterio de terminado verificable — no «que funcione bien» sino algo que se
puede correr y ver.

---

## Fase 0 — Cimientos

Correr `setup.sh`, verificar que las cuatro barandillas funcionan de verdad (incluido provocar un
error a propósito y confirmar que el hook lo devuelve), crear la estructura de carpetas de
`docs/ARQUITECTURA.md` con un archivo índice por capa, montar `design/tokens.css` en
`app/globals.css`, cargar las dos familias con `next/font`, y dejar `metadataBase`, `sitemap.ts`,
`robots.ts` y `opengraph-image.tsx` en su sitio.

**Terminado cuando:** `pnpm lint`, `pnpm typecheck` y `pnpm test` pasan en vacío (`test` gracias a
`passWithNoTests`, que está puesto justamente para que el hook de `Stop` no bloquee desde la primera
sesión), el hook de `PostToolUse` devuelve un error provocado, `pnpm build` genera el sitemap y la
imagen de Open Graph, y el primer commit está hecho.

## Fase 1 — La home, el catálogo y la ficha

**Es la fase que decide si la dirección de arte funcionaba.** No se reparte esfuerzo: la home tiene
que verse como `design/direccion-de-arte.md`, no como una aproximación.

- `/` — cabecera con la retícula dibujada, hero con el vehículo destacado presentado como hoja
  técnica (lámina SVG + tabla de datos en mono + rango de precio + botón), bloque «cómo funciona»
  en cuatro etapas, y una tira de inventario reciente. Todo Server Components.
- `/vehiculos` — catálogo unificado de los tres orígenes desde `web.vehiculos`, con filtros por
  origen, marca, año, carrocería, combustible, transmisión y rango de precio. Los filtros van en la
  URL con `nuqs`, no en estado de cliente: una búsqueda tiene que poder compartirse por WhatsApp.
- `/vehiculos/[origen]/[slug]` — la ficha completa. Galería, tabla técnica, el bloque de subasta
  con la cuenta regresiva trazada (**el truco de la dirección, y aparece solo aquí**), el rango de
  precio, y el botón de contacto funcionando contra `web.solicitar_asesor`.
- El botón: Server Action que valida con Zod, pone el `origen` y la ruta desde el servidor, llama
  al RPC, y devuelve el enlace `wa.me` con el mensaje prearmado y el código `#WEB-XXXX`. Pantalla
  de confirmación propia, tratada como pieza de diseño — nunca una alerta del navegador.
- Medición propia: `web.registrar_evento` para `page_view`, `vehiculo_view` y `contacto_click`.
  Sin GA4 ni Meta todavía: esos llegan en la fase 5 junto con el consentimiento.

**Terminado cuando:** un visitante puede entrar a `/`, filtrar el catálogo, abrir una ficha, tocar
«Contactar asesor disponible» y terminar en un chat de WhatsApp con el asesor asignado por la cola;
dos visitantes distintos en paralelo reciben asesores distintos; `pnpm presupuesto` pasa; existe el
primer spec en `e2e/` cubriendo ese recorrido (y con eso el job de Playwright deja de saltearse); y
la inspección de URL de Search Console muestra el copy del hero en el HTML renderizado.

## Fase 2 — Asesores

`/asesores` con la lista desde `web.asesores`, y `/a/[handle]` como perfil público: foto, cargo,
bio, especialidades, desde cuándo, sus redes, y **todo el inventario de la importadora** —no lo que
ese asesor cargó—. El botón de contacto en esta ruta pasa `p_asesor_handle` y por lo tanto no
consume turno ni vence: el visitante ya eligió.

`generateStaticParams` desde los handles, `revalidateTag('asesores', 'hours')`, y datos
estructurados `Person` dentro de la `Organization`.

**Terminado cuando:** `/a/<handle>` de un asesor publicado muestra el inventario completo, su botón
devuelve siempre a esa persona con `es_directo = true`, y un handle inexistente o despublicado da
404 y no filtra que la persona existe.

## Fase 3 — Contenido y páginas legales

Guías desde `web.guias` (`/guias`, `/guias/[slug]`, HTML ya sanitizado por el CRM al guardar,
re-sanitizado e impreso, sin renderizar — ver `docs/DECISIONES.md`, 2026-09-15), `/como-funciona`
con las cuatro etapas en detalle, `/preguntas` desde `web.faqs`,
testimonios desde `web.testimonios`, y las cinco páginas legales como archivos del repositorio:
términos de uso, política de privacidad, política de cookies, accesibilidad y aviso legal.

Datos estructurados `Article` y `BreadcrumbList`. **Sin marcado `FAQPage`**: Google lo retiró en
mayo de 2026 y ya no produce nada.

**Terminado cuando:** las cinco legales existen con contenido real —razón social y NIT desde
`web.ajustes`, no inventados—, están enlazadas desde el pie, y la política de cookies enumera cada
cookie que el sitio pone de verdad, incluida la del `visitor_token`.

## Fase 4 — Acceso de cliente

`/mi-vehiculo`: formulario de código `IPV-XXXXX` + clave → route handler de servidor →
`web.portal_login` con service key → cookie JWT propia firmada con `CLIENT_SESSION_SECRET` →
`web.portal_snapshot(lead_id)` en cada request posterior.

Expediente de solo lectura: estado del vehículo con `client_label` (nunca la jerga interna), dónde
está, seguimientos marcados visibles, documentos con nombre, tipo y fecha —**nunca la URL ni el
`storage_path`**, el archivo se sirve con `createSignedUrl()` desde el servidor previa verificación
de sesión—. Cambio de clave obligatorio en el primer ingreso.

Esta fase es la de mayor riesgo del proyecto. Lee `.claude/rules/portal.md` **entera** antes de
escribir una línea.

**Terminado cuando:** un cliente entra con su código y ve solo su expediente; un código inexistente,
uno revocado y una clave incorrecta devuelven **exactamente el mismo** mensaje y el mismo tiempo de
respuesta; cinco intentos fallidos bloquean 15 minutos; y un e2e demuestra que manipular la cookie
o el `lead_id` no abre el expediente de otro.

## Fase 5 — Medición, consentimiento y lanzamiento

Banner de consentimiento con **bloqueo previo real**: GA4 y Meta Pixel no se cargan hasta que la
persona acepta, y Consent Mode v2 arranca en denegado. La medición propia (`web.registrar_evento`)
sigue funcionando sin consentimiento porque es de primera parte, agregada y sin identificar a
nadie; queda declarada como tal en la política de cookies. El pixel de TikTok queda escrito y
apagado tras un interruptor de configuración.

Cierre: auditoría de accesibilidad (contraste, foco, teclado, `prefers-reduced-motion`), Lighthouse
móvil, inspección de URL en Search Console ruta por ruta, `verificar-superficie.sh` contra
producción, y los pasos de puesta en marcha de `docs/PENDIENTES-CRM.md` coordinados con el CRM.

**Terminado cuando:** sin aceptar cookies no se dispara ni una petición a `google-analytics.com` ni
a `facebook.net` (verificado en la pestaña de red), el sitio pasa 90+ en Lighthouse móvil, y el
recorrido completo —ver, filtrar, abrir ficha, contactar, recibir el WhatsApp— funciona en un
teléfono de gama media.

---

## Fuera de alcance

Lo de `docs/PRODUCTO.md`, y en particular: carrito y pago en línea, integración con la API de
WhatsApp, contacto por correo, modo oscuro, logística en la web, cuentas de usuario, sesión
compartida con el CRM, y publicar precios calculados automáticamente por el motor de fórmulas.

Si algo de esta lista se vuelve necesario, se discute y se agrega al plan explícitamente. No se
cuela dentro de otra fase.
