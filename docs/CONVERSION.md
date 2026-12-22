# Conversión

La promesa, las objeciones, el embudo, y qué mide el éxito. Si una sección del sitio no aparece en
este documento, hay que preguntarse por qué existe.

## La promesa

> Te mostramos el daño, el título y el rango puesto en Bolivia **antes** de que pujes.

## Las cinco objeciones reales, y dónde se responde cada una

Nadie deja de comprar un auto importado porque el sitio no le insistió. Deja de comprar por una de
estas cinco. El sitio entero está organizado alrededor de responderlas **antes** de que haga falta
preguntar.

| Objeción                         | Cómo suena en la cabeza del visitante        | Dónde se responde                                                                                                                                                                   |
| -------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Miedo al fraude**              | «Mando veinte mil dólares y ¿si no aparece?» | Perfil de asesor con nombre, foto y antigüedad · testimonios con ciudad y vehículo real · dirección y horario de oficina visibles · vehículos en oficina que se pueden ir a ver hoy |
| **Miedo al estado del vehículo** | «Es de remate, ¿qué le pasó?»                | La ficha completa: daño principal y secundario, código de título, si enciende y anda, si tiene llave, todas las fotos del lote. **La transparencia es la venta**                    |
| **Miedo al costo oculto**        | «Me dicen 20 y termino pagando 30»           | El rango puesto en Bolivia, siempre, con `precio_nota` diciendo qué incluye · la página de cómo funciona con los costos enumerados                                                  |
| **Miedo al plazo**               | «¿Y si tarda un año?»                        | «45 a 70 días desde el remate hasta tu garaje», dicho con esos números y no con «rápido» · el acceso de cliente, que convierte la espera en algo que se puede mirar                 |
| **No entiende el proceso**       | «¿Yo qué tengo que hacer?»                   | `/como-funciona` en cuatro etapas · las guías · la ficha del asesor que va a acompañarlo                                                                                            |

## El embudo

**Sutil a propósito.** No hay ventana emergente, no hay descuento por tiempo limitado, no hay
formulario que interrumpa la lectura. La estrategia es enseñar hasta que la compra sea la
conclusión obvia.

```
Facebook / TikTok / Google
        ↓
  guía · home · ficha compartida por WhatsApp
        ↓
  /vehiculos  ← acá se decide si el sitio le interesa
        ↓
  ficha de un vehículo   (vehiculo_view)
        ↓
  «Contactar asesor disponible»   (contacto_click)
        ↓
  WhatsApp con el asesor asignado, con código #WEB-XXXX
        ↓
  el asesor confirma el contacto  →  lead en el CRM
        ↓
  compra → acceso de cliente → testimonio → recomendación
```

**Un solo llamado a la acción en todo el sitio**, siempre con la misma etiqueta: «Contactar asesor
disponible». Aparece en el hero, en cada ficha, en cada perfil de asesor y al final de cada guía.
Que sea siempre el mismo botón es lo que hace que no se lea como presión.

**Las excepciones declaradas** son dos. Donde se elige una persona (perfil y tarjetas de asesor) la
etiqueta es «Contactar a `<Nombre>`», porque el RPC responde `es_directo`; en el catálogo vacío es
«Buscalo por mí». Razonado en `docs/DECISIONES.md`.

**El único acelerador legítimo** es el reloj de cierre del lote de subasta, porque la subasta cierra
de verdad a esa hora. Ninguna otra urgencia es real y ninguna otra se inventa.

## Los cuatro momentos que hay que tratar como pieza de diseño

Son los que casi siempre se descuidan, y donde se pierde gente que ya había decidido:

1. **La confirmación después de tocar el botón.** Es la última impresión del sitio antes de irse a
   WhatsApp. Muestra a quién le va a escribir, con foto y nombre, y el código de referencia. Nunca
   una alerta del navegador.
2. **El catálogo sin resultados.** Un filtro que no devuelve nada tiene que ofrecer la salida —
   quitar el filtro más restrictivo, o contactar a un asesor para buscar ese modelo. Nunca una
   pantalla vacía.
3. **El enlace viejo.** Un vehículo vendido, despublicado o de subasta cerrada se sigue compartiendo
   por WhatsApp durante meses. Esa página dice que ya no está y ofrece vehículos disponibles y a un
   asesor, no un callejón.
4. **El acceso de cliente cuando todavía no hay novedades.** «Tu vehículo está en X, la próxima
   actualización llega cuando Y» vale más que una pantalla vacía que parece rota.

## Qué se mide

Todo sale de `public.web_funnel_diario` y `public.web_queue_status`, que ya existen. Sin
herramientas nuevas.

**Las tres del negocio:**

1. **Contactos confirmados por semana.** Cuántos visitantes terminaron hablando con un asesor de
   verdad. Es la única métrica que le importa al dueño.
2. **`tasa_contacto_pct` por asesor.** Un asesor con 40 asignados y 12 contactados está dejando ir
   clientes, y eso no se ve en ninguna otra pantalla de la empresa.
3. **Filas `status = 'unassigned'`.** Cada una es un visitante que casi se pierde porque nadie tenía
   cupo. Si aparecen seguido: faltan asesores disponibles, o sobra tráfico para el equipo que hay.

**Las dos del sitio:**

4. **Fichas vistas por visitante.** Si baja de 2, el catálogo no invita a seguir mirando.
5. **Lectores de guía que después ven una ficha.** Si es cercano a cero, el contenido trae tráfico
   que rebota y hay que replantear los temas, no escribir más.

## Qué no se mide, y por qué

- **Tiempo en página.** En un sitio de fichas técnicas, mucho tiempo puede significar interés o
  confusión. No sirve para decidir nada.
- **Tasa de rebote.** Alguien que entra por una guía, la lee entera y se va habiendo entendido cómo
  funciona la importación, no es un fracaso.
- **Cualquier cosa que exija identificar a una persona** más allá del `visitor_token` anónimo.
