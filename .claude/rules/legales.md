---
paths:
  - 'src/app/legales/**'
---

# Páginas legales

Cinco, todas como archivos del repositorio: **términos de uso**, **política de privacidad**,
**política de cookies**, **accesibilidad** y **aviso legal**. Enlazadas desde el pie en todas las
rutas.

Están en git y no en base de datos a propósito: un texto legal necesita historial y revisión por
diff, que es lo que git da y un CMS no.

## Datos reales, nunca inventados

La razón social, el NIT, la dirección, la ciudad y el horario salen de `web.ajustes`
(`razon_social`, `nit`, `direccion`, `ciudad`, `horario`). **No los escribas a mano en el JSX.**

Si `razon_social` o `nit` vienen en NULL —arrancan así—, la página muestra un aviso visible de que
falta completar ese dato en la configuración. **Nunca imprimas `null`, un guion, ni una razón social
inventada.** Una página legal publicada con datos falsos es peor que no tenerla.

## Canal de contacto

**No hay correo electrónico.** El único canal es WhatsApp, con el número de `web.ajustes.whatsapp`.
Eso incluye el ejercicio de derechos sobre datos personales: se dice explícitamente que la vía es
WhatsApp y en cuánto tiempo se responde.

Redes: solo **Facebook** y **TikTok**, con las URLs de `web.ajustes`.

## Qué tiene que decir cada una

**Términos de uso** — qué es el sitio (una vitrina, no una tienda: no se cierra ninguna compra
acá), que los precios son **estimaciones en rango** y no ofertas en firme, que la disponibilidad de
un vehículo de subasta depende del remate y puede cambiar sin aviso, cómo funciona el contacto con
un asesor, propiedad intelectual del contenido, y ley aplicable en Bolivia.

**Política de privacidad** — quién es el responsable (razón social y NIT), qué se recoge
(el `visitor_token` anónimo, y lo que la persona entrega voluntariamente al escribir por WhatsApp),
para qué, con quién se comparte (Supabase como encargado, Vercel como alojamiento, Google y Meta si
aceptó cookies), cuánto se conserva, y cómo ejercer derechos. Marco boliviano: Constitución art. 21
inc. 2 y la acción de protección de privacidad; si al escribirla hay una ley de protección de datos
vigente en Bolivia, **verificala** y citala; si no la hay, decilo sin inventar una norma.

**Política de cookies** — la tabla real de lo que el sitio pone, y solo eso:

| Cookie               | Tipo              | Para qué                                                    | Vida    |
| -------------------- | ----------------- | ----------------------------------------------------------- | ------- |
| `ipv_visitante`      | Técnica, propia   | Que te toque el mismo asesor si volvés, y medición agregada | 1 año   |
| `ipv_consentimiento` | Técnica, propia   | Recordar qué elegiste en el banner                          | 6 meses |
| `ipv_sesion_cliente` | Técnica, propia   | Tu sesión en el acceso de cliente                           | 2 horas |
| `_ga`, `_ga_*`       | Analítica, Google | Estadísticas de uso                                         | 2 años  |
| `_fbp`               | Publicidad, Meta  | Medición de campañas                                        | 3 meses |

Las dos últimas **solo existen si aceptaste**. Si se agrega el pixel de TikTok, entra en esta tabla
en el mismo commit. Una tabla desactualizada es una política falsa.

**Accesibilidad** — el compromiso con WCAG 2.2 nivel AA, qué se hizo (contraste medido, foco
visible, navegación por teclado, `prefers-reduced-motion`, alternativas de texto), qué se sabe que
falta, y cómo reportar una barrera (por WhatsApp).

**Aviso legal** — razón social, NIT, domicilio, actividad, y el titular del sitio. Sin
declaraciones de garantía que la empresa no puede sostener.

## Marcado

`Article` y `BreadcrumbList` sí. **`FAQPage` no**: Google lo retiró en mayo de 2026, dejó de
producir resultados enriquecidos y en agosto salió de la API de Search Console. El contenido de
preguntas frecuentes se mantiene visible en HTML —sigue alimentando fragmentos y resúmenes de IA—
pero el marcado se borra.

## Advertencia

Estas páginas las redacta la IA como **borrador para revisión**. Que las mire un abogado antes del
lanzamiento, y que quede dicho en `docs/ESTADO.md` si todavía no pasó por esa revisión.
