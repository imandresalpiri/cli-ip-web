---
paths:
  - 'src/features/medicion/**'
  - 'src/app/**/layout.tsx'
---

# Medición y consentimiento

Tres capas, y **solo una corre sin permiso**.

## 1. Medición propia — siempre activa

`web.registrar_evento(...)` sobre `public.web_events`. Es de primera parte, agregada, y no
identifica a nadie: el `visitor_token` es un uuid sin relación con ninguna persona hasta que esa
persona decide escribir por WhatsApp. Se declara como **cookie técnica** en la política de cookies,
y por eso no necesita consentimiento.

Eventos válidos, y no hay otros — el RPC descarta en silencio lo que no esté en la lista:
`page_view`, `vehiculo_view`, `contacto_click`, `guia_view`, `filtro_uso`, `asesor_view`.

Nunca bloquees la interfaz esperando a que responda. Si la analítica falla, la página igual
funciona; esa es la jerarquía correcta y está escrita en el propio comentario del RPC.

Alimenta `public.web_funnel_diario`, que agrupa en `America/La_Paz` y no en UTC — importa: en UTC−4
un día "cierra" a las 20:00 hora local y los números de la tarde se irían al día siguiente.

## 2. GA4 y Meta Pixel — solo con consentimiento, con bloqueo previo real

**No se cargan hasta que la persona acepta.** No basta con no enviar eventos: el script no se
inserta. Consent Mode v2 arranca con todo en `denied`:

```ts
gtag('consent', 'default', {
  ad_storage: 'denied',
  analytics_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
})
```

El criterio de terminado de la fase 5 es literal: **sin aceptar, la pestaña de red no muestra ni una
petición a `google-analytics.com` ni a `facebook.net`.** Si aparece una, el banner es decorativo y
la política de cookies es mentira.

## 3. Pixel de TikTok — escrito y apagado

Detrás de un interruptor de configuración, en `off`. Cuando se prenda, entra en la tabla de la
política de cookies **en el mismo commit**.

## El banner

- Tres opciones con el mismo peso visual: **Aceptar**, **Rechazar**, **Elegir**. Rechazar no puede
  costar más clics que aceptar.
- Sin muro: el sitio se usa entero sin aceptar nada.
- La decisión se guarda en `ipv_consentimiento` (6 meses) y se puede cambiar desde el pie, siempre.
- No tapa el contenido en móvil ni bloquea el primer scroll. Es lo primero que ve el visitante y la
  dirección de arte también aplica acá: mismos tokens de color, radios y sombras que el resto del
  sitio — nada propio.
- No cuenta para el presupuesto de JS como excusa: si el banner pesa 40 KB, algo se hizo mal.

## Lo que no se mide

Tiempo en página y tasa de rebote no entran: en un sitio de fichas técnicas no distinguen interés de
confusión y no sirven para decidir nada. Está razonado en `docs/CONVERSION.md`.
