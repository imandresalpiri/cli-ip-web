# Producto

## Qué es

La vitrina pública de El Importador de vehículos: la importadora de vehículos más grande de
Bolivia. Muestra el inventario real —subasta de EE. UU., catálogo de China y unidades en oficina
listas para compra directa—, reparte a cada visitante nuevo entre los asesores por turno, y le da a
cada cliente una ventana de solo lectura al estado de su vehículo.

Es una **vitrina, no un producto nuevo**. El CRM ya sabe qué hay, cuánto cuesta y cómo se entrega.
Aquí solo hay que enseñarlo de forma que dé ganas, y devolverle al CRM la intención de compra.

## Para quién

**El visitante frío.** Alguien que está averiguando si importar le conviene. No sabe qué es un
título salvage, no sabe cuánto tarda, y le da miedo mandar dinero por un auto que no vio. Viene de
Facebook, de TikTok o de buscar «importar auto de USA a Bolivia» en Google. Es el 90 % del tráfico
y no compra hoy.

**El visitante caliente.** Ya decidió que va a importar y está comparando quién. Busca precio,
modelos disponibles y motivos para confiar. Convierte en días.

**El cliente del asesor.** Le pasaron el enlace `/a/<handle>` por WhatsApp. Ya eligió con quién
comprar; solo quiere ver el inventario y escribirle a esa persona.

**El cliente en curso.** Ya compró y quiere saber dónde está su vehículo. Entra a `/mi-vehiculo`
con el código que le dio su asesor.

## La promesa

> Te mostramos el daño, el título y el rango puesto en Bolivia **antes** de que pujes.

Todo el sitio existe para sostener esa frase. Cada sección que no la sostenga, sobra.

## Cómo convierte

Sin agresividad. La estrategia es **enseñar hasta que la compra sea la conclusión obvia**, no
perseguir. En orden de intensidad:

1. **Contenido que resuelve la duda real** — guías, la página de cómo funciona, preguntas
   frecuentes. Nadie deja su contacto para leer nada.
2. **La ficha del vehículo como argumento** — daño, título, si enciende, si tiene llave, VIN
   parcial, y el rango puesto en Bolivia. La transparencia es la venta.
3. **Un solo llamado a la acción, siempre el mismo** — «Contactar asesor disponible». No hay
   formulario de once campos, no hay ventana emergente, no hay descuento por tiempo limitado.
4. **La única urgencia real** — el reloj de cierre del lote de subasta. Es cierta, así que se
   muestra.

## Alcance

**Adentro:** vitrina de los tres orígenes, ficha por vehículo, perfil público por asesor con todo
el inventario, reparto de turnos, acceso de cliente de solo lectura, guías, cómo funciona,
preguntas frecuentes, testimonios, cinco páginas legales, medición propia y de campañas.

**Fuera de alcance, y no se cuela dentro de otra fase:**

- **Logística en la web.** Ninguna pantalla de seguimiento operativo fuera del acceso de cliente.
- **Carrito, pago en línea, reserva con seña.** El vehículo se cierra hablando con un asesor.
- **Integración con la API de WhatsApp de Meta.** El botón abre `wa.me`. Nada más.
- **Contacto por correo electrónico.** No hay buzón, no hay formulario de contacto con email.
- **Modo oscuro.** Decisión de producto.
- **Cuentas de usuario.** El único inicio de sesión es el del acceso de cliente, con código y
  clave que entrega el asesor.
- **Sesión compartida con el CRM.** Están en dominios distintos; intentar sincronizarlas es una
  fuente de bugs sin retorno. El enlace «soy del equipo» lleva al dominio del CRM y punto.
- **Publicar el precio calculado automáticamente.** El motor de fórmulas existe en la base, pero
  correrlo para llenar `public_price_usd` arriesga publicar el margen. Lo escribe un humano.

## Qué cuenta como éxito

En orden de importancia, todo medible desde `public.web_funnel_diario` y `public.web_queue_status`:

1. **Solicitudes de contacto confirmadas por semana.** La métrica del negocio: cuántos visitantes
   terminaron hablando con un asesor de verdad.
2. **Tasa de contacto por asesor** (`tasa_contacto_pct`). Un asesor con 40 asignados y 12
   contactados está dejando ir clientes, y eso no se ve en ninguna otra pantalla de la empresa.
3. **Filas `unassigned`.** Cada una es un visitante que casi se pierde porque nadie tenía cupo. Si
   aparecen seguido, faltan asesores disponibles o sobra tráfico para el equipo que hay.
4. **Fichas vistas por visitante.** Mide si el catálogo invita a seguir mirando.
5. **Lectores de guías que después ven una ficha.** Mide si el contenido educativo hace su trabajo
   o solo trae tráfico que rebota.
