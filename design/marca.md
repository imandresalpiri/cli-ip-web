# Marca

## Nombre

Se escribe **El Importador de vehículos**. En textos corridos, «El Importador» a partir de la
segunda mención. Nunca «el importador» en minúscula, nunca «EIDV», nunca «El Importador SRL» fuera
de las páginas legales.

## Logotipo

El original viene del CRM (`public/img/logo-text.png` de ese repositorio). De ahí se midieron los
colores que están en `design/tokens.css` — no son aproximaciones.

En este repositorio, ya listos para usar:

| Archivo en `public/`                          | Qué es                                        | Dónde va                                    |
| --------------------------------------------- | --------------------------------------------- | ------------------------------------------- |
| `logo.png` (760 px) · `logo@2x.png` (1600 px) | Imagotipo horizontal completo                 | Cabecera y pie                              |
| `marca.png`                                   | La estrella en su caja, cuadrada              | Avatar en redes, sello en la lámina técnica |
| `icon-16/32/48/192/512.png`, `favicon.ico`    | Íconos derivados de la marca cuadrada         | Pestaña e íconos de app                     |
| `apple-touch-icon.png` (180, fondo opaco)     | iOS no respeta el alfa                        | `apple-touch-icon`                          |
| `icon-512-maskable.png`                       | Marca al 60 % dentro de la zona segura        | Manifiesto, `purpose: maskable`             |
| `og.png` (1200×630)                           | Imagen social, en la dirección «Hoja técnica» | Respaldo estático de `opengraph-image.tsx`  |

**Aire mínimo:** la altura de la «E» de «El» por los cuatro lados. En la cabecera se traduce en
`padding-block: 1.35rem` con el logotipo a 34px de alto.

**Se puede:** apoyarlo sobre `--papel` o sobre blanco puro; usarlo a una sola tinta cuando el
soporte lo obligue.

**No se puede:** cambiarle el tono al azul ni al rojo; ponerlo sobre una fotografía sin un velo
sólido debajo; deformarlo; rotarlo; agregarle sombra, contorno o degradado; reconstruirlo con otra
tipografía; encerrarlo en una caja de color que no sea la suya.

**Falta y hay que pedirlo:** el **vectorial**. Hoy solo hay PNG. Los íconos de este repositorio se
generaron desde el PNG a 5430×1473, que alcanza de sobra para todos los tamaños necesarios, pero
para impresión y para cualquier pieza grande hace falta el SVG o el AI original.

## Voz

Cómo suena el sitio, que es donde la marca se juega más que en el logotipo.

**Directa, técnica y sin adornos.** El argumento del negocio es la transparencia: se publica el
daño, el título y el rango de precio antes de que el cliente se comprometa. Esa transparencia tiene
que oírse en cómo está escrito, no solo en qué se dice.

Español de Bolivia, tratamiento de «vos» en llamados a la acción cortos y neutro en el resto.
Montos en dólares con separador de miles con punto: `$us 21.500 – 24.500`.

| Se dice                                                                        | No se dice                                |
| ------------------------------------------------------------------------------ | ----------------------------------------- |
| «Daño frontal leve. Título salvage, reparable.»                                | «Excelente oportunidad, unidad impecable» |
| «Entre 45 y 70 días desde el remate hasta tu garaje.»                          | «Entrega rápida y garantizada»            |
| «El plazo y las condiciones de pago se acuerdan por escrito antes de ofertar.» | «¡Sin riesgo! ¡100 % seguro!»             |
| «Consultar precio»                                                             | «Precio a convenir — ¡escribinos ya!»     |
| «Contactar asesor disponible»                                                  | «¡Hablá con un experto AHORA!»            |

El ejemplo de la tercera fila reemplaza a «Si no se gana la subasta, no pagás nada», retirado el
2026-09-11: afirmaba dos cosas que el repositorio no puede sostener — P-04 (`docs/LEGALES-BRIEF.md`)
sigue `[bloqueante]` y sin contestar, y P-03 se respondió con «depende del vehículo, lo fija el
contrato de cada operación», no con un monto o una regla general. No se vuelve a escribir en el
sitio ni en este manual mientras P-04 siga abierta; el reemplazo usa el texto ya validado de
`shared/etapas-proceso.ts` (etapa 03), que sí es universal.

**Sin signos de exclamación** en la interfaz. Ni uno. Sin mayúsculas sostenidas fuera de las
etiquetas técnicas. Sin emojis. Sin urgencia inventada: la única urgencia real del sitio es la hora
de cierre del lote, y esa se muestra con un reloj, no con un adjetivo.

Los precios se dicen **en rango, o como un solo número cuando el CRM lo publica así** (holgura 0
del origen). «$us 21.500 – 24.500, puesto en Bolivia.» o «$us 21.500, puesto en Bolivia.» Nunca un
precio inventado en el sitio: el rango o el número salen del CRM, y el −10 / +12 % solo rige
mientras el CRM no publique techo. Cuando no hay precio cargado, «Consultar precio» — nunca «$0»
ni «—».

## Redes y contacto

Solo **Facebook** y **TikTok**. Las URLs salen de `web.ajustes`, no se escriben a mano en el código.

**No hay contacto por correo electrónico.** Todo el contacto es por WhatsApp, con enlaces `wa.me`
al número de cada asesor. En las páginas legales, el canal de ejercicio de derechos también es
WhatsApp, no un buzón.

**No hay integración con la API de WhatsApp de Meta y no se planea.** El botón abre un chat con un
mensaje prearmado que incluye el código de referencia (`#WEB-4F2K`). Nada más.
