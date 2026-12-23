# Pendientes

Una línea por cosa descubierta y no hecha. «(CRM)» es trabajo del otro repositorio, con lo que tiene
que exponer. «(prod)» no se puede comprobar ni hacer desde acá: es de la persona.

## Medición y lanzamiento (fase 5)

- Banner de consentimiento con bloqueo previo real: no hay ninguno; las legales de cookies y privacidad se actualizan con él.
- GA4 y píxel de Meta con Consent Mode v2, todo denegado por defecto.
- Píxel de TikTok escrito y apagado.
- Enviar `contacto_click` y decidir `filtro_uso`: declarados en `src/entities/evento/tipos.ts`, nada los envía.
- Lighthouse móvil 90+ en cada ruta, y LCP con fotos reales en un teléfono de gama media (prod).
- Automatizar CSS crítico, familias tipográficas y LCP en `pnpm presupuesto`.
- Search Console: alta, sitemap e inspección de cada ruta (prod).
- `pnpm superficie` contra producción antes de desplegar (prod).
- Puesta en marcha según `docs/LANZAMIENTO.md`: esquema `web` expuesto, estados públicos, asesores y ajustes de la cola (prod).
- Programar `web_expire_stale_requests`: ninguna migración le pone cron, sólo corre dentro de `solicitar_asesor` (prod).
- Confirmar los cinco puntos de «Contacté», alta del acceso de cliente, disponibilidad y cola, visibles para el cliente y etiquetas del tablero: están en el código del CRM (prod).
- Con el alta de clientes como paso normal de cada venta, decidir si la etapa 04 de «Cómo funciona» vuelve a mencionar el portal (decide la persona).
- Probar la descarga de un documento real en el portal: nunca se hizo y la semilla no tiene archivos en Storage.

## Contenido y legales (fase 3)

- Sección de testimonios: la vista `web.testimonios` existe, el sitio no la lee y `/api/revalidar` no acepta esa etiqueta.
- Página de Términos: faltan P-01, P-02, P-04, P-08, P-09, P-27, P-28, P-29, P-31 y el texto del contrato (P-34) (decide la persona).
- Página de aviso legal: faltan P-27 a P-31, datos de identidad de la sociedad y del dominio (decide la persona).
- Revisión de un abogado para privacidad, cookies y accesibilidad (decide la persona).
- La política de privacidad publica «[sin verificar]» a la vista, por el país de alojamiento (P-20) y el Código de Comercio (`contenido-privacidad.tsx`) (decide la persona).
- Garantía de los vehículos de China (P-11) (decide la persona).
- Anticipo y devolución sin política escrita (P-03, P-04): la ficha no dice qué pasa si no se gana la subasta (decide la persona).
- No hay forma de borrar los datos de un `visitor_token` a pedido (P-15).
- Promesa de origen de `usa` y `oficina`, hoy en `null` en `src/shared/promesa-origen.ts` (decide la persona).
- El copy dice «rango de precio» aunque el CRM puede publicar precio único: `shared/etapas-proceso.ts` y `app/layout.tsx` (decide la persona).
- Accesibilidad: sin lector de pantalla real, zoom 200/400 %, teclado fuera del contacto ni auditoría independiente; no declarar conformidad (`docs/ACCESIBILIDAD.md`).
- Facebook y TikTok del perfil de asesor salen como texto sin enlace (`secciones/perfil-asesor/contacto-asesor.tsx`).

## Sitio

- El sitio corta el handle de un asesor en 40 caracteres (contacto y `?asesor=`) y la base admite 50: con uno más largo, el botón falla en su perfil y su ficha va a la cola.
- `calcularRangoPrecio` sin techo da «$us 0 – 0» con precios de 1 a 44 y «$us 0 – 100» de 45 a 55: choca con «nunca $0» (`src/shared/precio.ts`).
- Los `fetch` a Supabase no tienen timeout: con el backend colgado la ruta termina en 500.
- Un error de lectura queda cacheado como vacío en los repositorios `ajustes`, `guias`, `preguntas` y `vehiculos` (`asesores` ya lanza).
- `fechaSubasta` se imprime cruda (`barra-venta.tsx`, `panel-accion.tsx`).
- `/comparar`: el `thead` no queda pegado al bajar ni hay sombra de scroll (`tabla-comparacion.tsx`).
- `opengraph-image.tsx` y `public/og.png` siguen con el diseño «Hoja técnica»; además nada referencia `og.png`.
- `p { max-width: 68ch }` y `.etiqueta` fuera de `@layer` en `design/tokens.css`; por eso el guion de `badge-condicion.tsx` sale en tinta y no en tenue.
- La primera pantalla de la home no entra entera por debajo de 1024×768 ni con 320–360 px de alto; volver a medirla cuando haya foto de perfil de asesor.
- TypeScript 7: revisar con la 7.1, que es cuando vuelve la API del compilador.
- Estrechar `Asesor.whatsapp` antes de que una pieza del perfil pase a `'use client'`.
- Ningún e2e abre una guía real de la semilla (`e2e/guias.spec.ts` sólo prueba las que no existen).
- CLS del titular entre 1108 y 1120 px de ancho (medido el 2026-10-09, sin recomprobar).
- A 1024×768 la franja del reloj termina en 876 px (medido el 2026-10-09, sin recomprobar).
- Sin probar en dispositivos reales: Roboto en Android, 1024 y 390 px, y WebKit/Safari (la foto en blanco del Frontier en `/comparar` no se reprodujo).

## Herramientas

- `setup.sh` escribe un `gen:types` contra producción y su texto nombra `PENDIENTES-CRM.md`, que ya no existe.
- `.claude/agents/auditor-superficie.md` §4 audita `supabase/migrations/publico/`, que no existe.
- `scripts/verificar-superficie.sh` no lleva la consulta de funciones ejecutables por `anon` (`docs/SUPERFICIE-PUBLICA.md`): se corre a mano.
- `scripts/orquestador/limite-del-plan.test.ts` (kit) cayó una vez y pasó al repetir (PR #8): espera con pausas fijas de 1 y 3 s; sin la aserción que cayó, no hay arreglo claro.
- Comandos simples de 2 min en las sesiones de la tanda (un `sed -i` y un `python3` de T4 y T7, según el resumen): sin causa a la vista en los hooks; medir antes de tocar nada.

## CRM

- (CRM) `web.vehiculos` y `web.vehiculos_usa` publican lotes `usa` con la subasta vencida: que las vistas los excluyan (el sitio ya los oculta, pero los lee).
- (CRM) Segunda solicitud con otra unidad mientras hay una abierta: `web.solicitar_asesor` contesta con la nueva y guarda la primera.
- (CRM) Fotos con `cache-control` largo en Storage; hoy `3600` (`src/lib/images/uploads.ts` del CRM).
- (CRM) Búsqueda sin acentos: exponer en las vistas una columna normalizada (`unaccent`).
- (CRM) Confirmar el formato de las redes del asesor antes de que el sitio emita `Person.sameAs`.
- (CRM) Exponer miniaturas de las fotos para tarjetas y listas.
- (CRM) Exponer el ángulo de cada foto, para elegir la de perfil del hero (`fotoPerfil()` devuelve siempre `null`).
- (CRM) Que `web.solicitar_asesor` rechace el centinela del `visitor_token` anonimizado: cumple el formato y lo comparten muchas filas; revisarlo cada vez que se toque la función o el job.
- (CRM) Actualizar el `COMMENT` de `web_settings.tax_id`: dice «Solo para las páginas legales» y el NIT sale en el `Organization` de toda ruta.
