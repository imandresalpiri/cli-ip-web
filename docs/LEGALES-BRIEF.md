# Insumo para redactar las cinco páginas legales

Este documento **no redacta ninguna página legal**. Reúne el material para hacerlo: qué obliga a
decir lo que el sitio ya hace, qué obliga la normativa boliviana, y qué falta que solo el dueño
puede contestar.

La regla que ordena todo lo demás: **si el repositorio no lo dice, no lo sabemos, y va a la lista
de huecos.** Ni un plazo de entrega, ni una garantía, ni una política de devoluciones, ni una
condición de reserva se infiere «porque es lo razonable». Una obligación inventada es exigible
igual que una real, y cuesta lo mismo que una omitida.

Las citas con número de línea a otros docs, y las que nombran `PENDIENTES-CRM.md`, se leen en la
etiqueta `docs-hasta-2026-12` (`git show docs-hasta-2026-12:docs/<archivo>`).

## 1. Cómo se usa

| Quién         | Qué hace con esto                                                                             |
| ------------- | --------------------------------------------------------------------------------------------- |
| El dueño      | Contesta las preguntas `P-01…P-39`. De a una, en cualquier orden. La sección 11 es el tablero |
| Quien redacte | Lee 3 → 4 → 5 antes de tocar la sección 6. Escribe solo lo que tenga respaldo                 |
| El abogado    | Revisa la sección 5 y todo lo marcado `[fuera de alcance]`                                    |

Las respuestas se anotan **debajo de su pregunta, en este archivo**, con la forma
`> R 2026-09-14: 30 días.` Si viven en un chat de WhatsApp, en tres semanas hay que volver a
preguntar todo.

**Si esto choca con `.claude/rules/legales.md`, manda la regla** — salvo en los siete puntos de la
sección 4, que están ahí justamente porque la regla quedó vieja frente al código.

## 2. Fecha de corte

Auditoría hecha sobre `7fae742` (2026-09-10), fase 2 cerrada, fase 3 sin empezar.

Para rehacerla cuando el código se mueva:

```bash
grep -rn "document.cookie" src/                    # cookies que el sitio pone
grep -rn "EntradaCliente" -A3 src/features/*/esquemas/   # qué aporta el visitante
grep -rn "\.rpc(" src/infra/repositorios/          # qué escribe el sitio
grep -rn "legales\|privacidad\|cookies" src/secciones/global/pie.tsx  # enlaces del pie
```

Cada fila de evidencia de este documento lleva `archivo:línea` **más una cita literal**. Cuando las
líneas se corran, la cita se recupera con un grep; el número, no.

## 3. Los hechos: qué hace el sitio hoy

### 3.1 Qué recoge del visitante — casi nada

**Una sola cookie propia.** `visitante` (`src/shared/visitante.ts:2,17`) — «`Max-Age=${UN_ANIO_EN_SEGUNDOS}; Path=/; SameSite=Lax; Secure`». Es un
`crypto.randomUUID()` sin guiones, dura un año, **no** es `HttpOnly` (el cliente la lee para la
medición) y no está firmada. Se escribe en la primera visita a cualquier página, sin banner.

**El visitante no entrega ningún dato personal al sitio.** `EntradaCliente` lleva un solo campo, en
los dos esquemas que existen (`src/features/contacto/esquemas/solicitar-asesor.ts:19-21` y
`src/features/medicion/esquemas/registrar-evento.ts:16-18`): «`visitorToken: z.string().regex(REGEX_VISITOR_TOKEN)`».
**No hay un solo formulario en todo el sitio.** No se pide nombre, ni teléfono, ni correo. El
visitante escribe por WhatsApp desde su propio número, y ese número lo ve Meta, no el sitio.

**Dos escrituras, ambas por RPC**, sin `INSERT`/`UPDATE`/`DELETE` en ninguna parte:

| RPC                    | Qué manda                                                      | Dónde cae                     |
| ---------------------- | -------------------------------------------------------------- | ----------------------------- |
| `web.solicitar_asesor` | token, fuente, ruta, y opcionalmente vehículo, origen y asesor | `public.web_contact_requests` |
| `web.registrar_evento` | token, tipo de evento, ruta, y opcionalmente el vehículo       | `public.web_events`           |

Eventos posibles, y no hay otros: `page_view`, `vehiculo_view`, `contacto_click`, `guia_view`,
`filtro_uso`, `asesor_view`. El token además fija el mismo asesor por 30 días (`sticky_days`).

**Cero terceros.** No hay GA4, ni Meta Pixel, ni TikTok, ni Vercel Analytics: ni la dependencia ni
el script. Las variables existen vacías y son de fase 5. Las fuentes de Google las auto-hospeda
`next/font`, así que el navegador del visitante nunca le pega a Google. Único host de imágenes:
`**.supabase.co`. Cero `fetch` saliente, cero webhook, cero correo.

### 3.2 Qué publica de personas

| Quién                | Qué sale                                                                          | Nota                                                                                                                                                                                   |
| -------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Asesores (empleados) | nombre, foto, `@handle`, cargo, bio, especialidades, antigüedad, Facebook, TikTok | Su WhatsApp **no** se imprime: `src/entities/asesor/jsonld.ts:25` — «Nunca imprime `asesor.whatsapp`». Viaja solo en la respuesta de la acción                                         |
| Autores de guías     | `full_name`, `avatar_url`, `handle`                                               | Fase 3. Sin correo                                                                                                                                                                     |
| **Clientes**         | `cliente`, `ciudad`, `foto`, `vehiculo`                                           | `web.testimonios`, ya con `GRANT SELECT … TO "anon"` (`supabase/migrations/publico/20260902020000_web_grants_explicitos.sql:47`). **Ninguna ruta la consume todavía; llega en fase 3** |

### 3.3 Qué promete hoy el copy publicado

Esto es lo que ata a Términos de uso. Todo verificado, textual:

| Promesa                                                                                         | Dónde                                                                                     |
| ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| «Entre 45 y 70 días desde el remate hasta tu garaje. Si no se gana la subasta, no pagás nada.»  | `src/secciones/home/como-funciona.tsx:18`                                                 |
| «Te contacta la misma persona de punta a punta, con su nombre y su WhatsApp, no un formulario.» | `src/secciones/home/como-funciona.tsx:12`                                                 |
| «Acceso de solo lectura al estado de tu vehículo»                                               | `src/secciones/home/como-funciona.tsx:24` — **todavía no existe** (fase 4)                |
| «Publicamos el daño, el código de título y el rango puesto en Bolivia antes de que decidas.»    | `src/secciones/home/hero-hoja-tecnica.tsx:80-81`                                          |
| «Puesto en Bolivia», como único rótulo del precio                                               | `src/secciones/ficha-vehiculo/bloque-precio.tsx:16`. **La página nunca dice qué incluye** |
| «Turno reservado hasta las HH:MM»                                                               | `src/features/contacto/componentes/pantalla-confirmacion.tsx:50`                          |
| «Puede que se haya vendido o que la subasta haya cerrado.»                                      | `src/secciones/ficha-vehiculo/ficha-no-disponible.tsx` — único copy sobre disponibilidad  |

**El precio es un rango calculado, no un precio de lista.** `src/shared/precio.ts:4-5` — «`MARGEN_INFERIOR = 0.1`», «`MARGEN_SUPERIOR = 0.12`»: se aplica −10 %/+12 % sobre un
`precio_usd` único que escribe un humano en el CRM, redondeado a la centena. Sin ese dato, la
tarjeta dice «Consultar precio» (`src/shared/precio.ts:26`). En la ficha el rango va bajo «Puesto
en Bolivia»; en tarjeta de catálogo, hero e inventario reciente va **pelado, sin rótulo**. El único
matiz posible es `precioNota` (`bloque-precio.tsx:19-20`), que es opcional y se edita desde el CRM.
**No existe en ningún archivo del repositorio un texto del tipo «precio referencial» o «no
constituye oferta».**

**Los vehículos siniestrados se publican con el dato crudo.** `Daño principal`, `Daño secundario` y
`Código de título` (`src/secciones/ficha-vehiculo/tabla-tecnica.tsx:28,30`) salen tal como vienen de
la base — `Salvage`, `Rebuilt` — sin explicar qué significan para quien no conozca el mercado
estadounidense.

### 3.4 Qué no existe todavía

Banner de consentimiento (fase 5) · GA4, Meta y TikTok (fase 5) · portal del cliente y su cookie de
sesión (fase 4) · **cualquier ruta o RPC para borrar un `visitor_token` y sus eventos** ·
**cualquier mecanismo de retención o purga de `web_events` / `web_contact_requests`, en ninguno de
los dos repositorios** — el único `pg_cron` documentado (`web-publica.md` del repositorio
`ip`) vence solicitudes para reasignarlas, no borra nada · las cinco páginas legales · un solo
enlace legal en el pie.

## 4. Discrepancias entre el código y sus propias reglas

Siete, todas verificadas. Importan porque quien redacte va a leer la regla y copiarla. Las siete
están cerradas o escaladas — ver la columna Estado. Ninguna se redacta en una página legal todavía;
cerrar la discrepancia solo significa que las tres fuentes (código, regla, este brief) ya dicen lo
mismo.

| #   | La regla dice                                                                                 | El código hace                                                                                                                                                                                                                                                | Qué gana para redactar                                                                                                                                                                 | Estado                                                                                                                                                          |
| --- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D-1 | La cookie es `ipv_visitante` (`.claude/rules/legales.md:50`)                                  | Se llama `visitante` (`src/shared/visitante.ts:2`)                                                                                                                                                                                                            | **El código.** Se publica el nombre real, o se renombra la cookie antes (→ P-23)                                                                                                       | **Resuelta — código gana.** `legales.md` publica ahora una tabla con `visitante`. Responde P-23. Ver `docs/DECISIONES.md`.                                      |
| D-2 | Tabla de **cinco** cookies (`legales.md:48-54`)                                               | El sitio pone **una**                                                                                                                                                                                                                                         | **El código.** Publicar las cinco declara dos cookies propias inexistentes y dos de terceros que no se cargan — «una tabla desactualizada es una política falsa», dice la propia regla | **Resuelta — código gana.** Misma edición que D-1: la tabla se recorta a la fila real, las demás se agregan cuando existan.                                     |
| D-3 | `precio_bob` aparece «solo si `mostrar_bob` está prendido» (`.claude/rules/precios.md:27-28`) | `bloque-precio.tsx:12,18` lo muestra siempre que `precioBob` exista; `mostrarBob` se mapea y **no lo consume ningún componente**                                                                                                                              | **Hay que decidirlo** (→ sección 10; es decisión de código, no del dueño)                                                                                                              | **Resuelta — regla gana.** `bloque-precio.tsx` ahora exige `mostrarBob`, con test que cubre el caso `mostrarBob=false` con `precioBob` presente.                |
| D-4 | —                                                                                             | No hay ruta ni RPC de supresión                                                                                                                                                                                                                               | Declarar el derecho de borrado sería declarar algo que el sistema no puede cumplir (→ P-15)                                                                                            | **Escalada, sin cambio.** No hay nada que este repositorio pueda tocar sin decidir producto; ver P-15.                                                          |
| D-5 | —                                                                                             | **No hay ningún mecanismo de retención en ninguno de los dos repositorios.** El único `pg_cron` documentado (`web-publica.md` de `ip`) corre `web_expire_stale_requests()` cada 5 minutos, y vence solicitudes para reasignarlas — no borra ni anonimiza nada | No es una búsqueda pendiente en el CRM: es una ausencia real. Los plazos y la purga de P-13/P-14 son trabajo nuevo, no algo que ya exista y falte auditar                              | **Resuelta — es ausencia, no incógnita.** Respondida en P-13/P-14; la purga queda anotada en `PENDIENTES-CRM.md`.                                               |
| D-6 | —                                                                                             | `pantalla-confirmacion.tsx:60` abre `wa.me` con `rel="noopener"` **sin** `noreferrer`, y el `mensajePrearmado` lo redacta el CRM                                                                                                                              | Hay una transferencia a Meta iniciada por el sitio, y su contenido no es auditable acá (→ P-21)                                                                                        | **Parcial.** El enlace ya lleva `rel="noopener noreferrer"` (no era un compromiso comercial). El contenido del mensaje sigue sin poder auditarse acá; ver P-21. |
| D-7 | El campo se llama `visitante` (`.claude/rules/acciones.md:35`)                                | En código es `visitorToken`; la cookie es `visitante`                                                                                                                                                                                                         | Cosmético, pero la política de cookies debe nombrar **la cookie**, no el campo                                                                                                         | **Resuelta — código gana.** `acciones.md` ahora usa `visitorToken` en el ejemplo.                                                                               |

## 5. Normativa boliviana

Cada afirmación lleva su estado. Una sección donde todo se ve igual de firme es una donde no se
distingue lo comprobado de lo recordado.

- `[verificado]` — leído en fuente citada, en esta sesión.
- `[sin verificar]` — no lo pude confirmar en fuente citable. No se redacta sobre esto.
- `[fuera de alcance]` — es criterio jurídico, lo define el abogado.

### 5.1 El punto de partida: no hay ley de protección de datos

`[verificado]` **Bolivia no tiene ley de protección de datos personales en vigor.** Los
anteproyectos de AGETIC y de InternetBolivia.org siguen sin sancionarse, y no existe una autoridad
de control especializada ([CiberLATAM, 2026-09-04](https://ciberlatam.com/noticias/bolivia-sigue-ley-datos-personales)).

Consecuencia directa para la redacción: **la política de privacidad no puede citar una ley marco
que no existe, ni copiar la estructura del RGPD como si fuera derecho aplicable.** Lo que sí hay:

`[verificado]` **CPE art. 21 inc. 2** — derecho «a la privacidad, intimidad, honra, honor, propia
imagen y dignidad».

`[verificado]` **CPE art. 130 — Acción de Protección de Privacidad.** Toda persona que crea estar
«indebida o ilegalmente impedida de conocer, objetar u obtener la eliminación o rectificación de
los datos registrados por cualquier medio físico, electrónico, magnético o informático, en archivos
o bancos de datos públicos **o privados**» puede interponerla
([CPE](https://bolivia.justia.com/nacionales/nueva-constitucion-politica-del-estado/primera-parte/titulo-iv/capitulo-segundo/)).

Esto es lo más importante de toda la sección: **el derecho a conocer, rectificar y eliminar existe
a nivel constitucional aunque no haya ley de datos.** Y el sitio no tiene con qué cumplirlo (D-4).
No es un problema de redacción: es de producto.

### 5.2 Ley 453 — derechos de usuarias, usuarios y consumidores

`[verificado]` La empresa es **proveedor** en el sentido del art. 5.2: personas «que desarrollan
actividades de producción, fabricación, **importación**, suministro, distribución, comercialización
y otras … destinados directamente a … consumidores finales». No hay duda de encuadre.

Qué obliga, en este caso concreto:

| Artículo     | Qué dice `[verificado]`                                                                                                                                                                                                                                                      | Qué significa acá                                                                                                                                                                                               |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **18**       | «El proveedor deberá entregar … el producto o suministrar el servicio **en las modalidades y términos ofertados** o convenidos» y «El incumplimiento a las condiciones ofertadas, obligan a la reparación o sustitución»                                                     | **El más importante.** «Entre 45 y 70 días» publicado en la home es una condición ofertada. Publicarlo sin salvedades expone a reparación o sustitución si no se cumple                                         |
| **13**       | Derecho a información «fidedigna, veraz, completa, adecuada, gratuita y oportuna»                                                                                                                                                                                            | El sitio ya se apoya en esto como argumento comercial. Lo que falta no es decir más, es no dejar «Puesto en Bolivia» sin definir                                                                                |
| **14 d**     | «Consignar el **precio total en moneda nacional** que incluya los tributos, comisiones y cargas que correspondan»                                                                                                                                                            | Tensión real: el precio principal es en `$us`, y los Bs aparecen solo en la ficha y solo si `precio_bob` existe (D-3). `[fuera de alcance]` si esto alcanza a la publicidad en vitrina o solo al punto de venta |
| **14 i**     | «Indicar la información de las ofertas, cuando se publiciten rebajas de precios y promociones»                                                                                                                                                                               | El sitio no publicita rebajas ni promociones. **No aplica hoy**; aplicaría si se agrega una                                                                                                                     |
| **25**       | Prohíbe la publicidad engañosa o abusiva «y toda información **u omisión** sobre la naturaleza, características, calidad, cantidad, seguridad, desempeño, durabilidad, precio o garantía … que provoque error o daño económico»                                              | La palabra «omisión» es la que pesa: un rango rotulado «Puesto en Bolivia» que nunca dice qué incluye es un candidato a omisión sobre el precio                                                                 |
| **22**       | Cláusulas abusivas: excluir derechos, modificar unilateralmente, **exonerar de responsabilidad al proveedor**, tomar el silencio como aceptación, o compartir la información personal con otros proveedores. «Se tendrán por no puestas y no producirán efecto legal alguno» | Marca el techo de los Términos: una cláusula de exención total de responsabilidad no sirve de nada. Y el aviso legal no puede llevar «declaraciones de garantía que la empresa no puede sostener»               |
| **23 b**     | Práctica comercial abusiva: «Aprovecharse de la urgencia o necesidad económica de las personas»                                                                                                                                                                              | La cuenta regresiva del lote es un reloj **real**, y `docs/CONVERSION.md:56-57` ya prohíbe inventar cualquier otra urgencia. Defendible como está                                                               |
| **40 f**     | Deber de «adoptar mecanismos de seguridad apropiados y confiables que garanticen la protección del secreto, confidencialidad e intimidad de la información»                                                                                                                  | General para todo proveedor (Capítulo Cuarto, Sección II, incisos a–n). Es la base más firme para la sección de seguridad de la privacidad                                                                      |
| **40 g**     | Habilitar «medios e instrumentos adecuados y permanentes» para consultas y reclamaciones                                                                                                                                                                                     | WhatsApp es el único canal (`.claude/rules/legales.md:26`). Que sea «adecuado y permanente» exige declarar un horario y un plazo de respuesta (→ P-16)                                                          |
| **19, 40 e** | Los contratos de adhesión se remiten a la autoridad competente para su aprobación                                                                                                                                                                                            | `[fuera de alcance]` si el contrato de importación de la empresa es de adhesión. Pero si lo es y no está aprobado, es un problema anterior al sitio (→ P-06, P-07)                                              |

**Qué de Ley 453 NO aplica**, con las dos mitades:

- **Protección de datos personales.** La ley menciona «información personal» **una sola vez**, en el
  art. 22.e, y solo como cláusula abusiva dentro de un contrato; y «privacidad» una vez, en el art.
  23.f, sobre métodos de cobranza. `[verificado]` por grep sobre el texto oficial. **Ley 453 no es
  una norma de protección de datos** y la política de privacidad no debe apoyarse en ella.
- **Art. 15** (información para poblaciones vulnerables) y **arts. 27-31** (servicios básicos:
  cortes, interrupciones, devolución de pagos): el supuesto de hecho es la provisión de agua, luz,
  gas o telecomunicaciones. La empresa no provee servicios básicos. No aplica.
- **Art. 14 a-c** (composición nutricional, riesgos para la salud, productos alimenticios): el
  supuesto es el producto alimenticio. No aplica.

### 5.3 Ley 164 — telecomunicaciones y TIC

`[verificado]` **Art. 56 (Inviolabilidad y secreto de las comunicaciones):** «los **operadores de
redes públicas y proveedores de servicios de telecomunicaciones y tecnologías de información y
comunicación**, deben garantizar la inviolabilidad y secreto de las comunicaciones, al igual que la
protección de los datos personales y la intimidad de usuarias o usuarios, salvo los contemplados en
guías telefónicas, facturas y otros establecidos por norma»
([Infoleyes](https://bolivia.infoleyes.com/articulo/55665)).

**Aquí está el error que hay que no cometer.** La plantilla genérica boliviana cita Ley 164 art. 56
como si fuera la norma de protección de datos de cualquier sitio web. No lo es:

- El **sujeto obligado** son los operadores de redes públicas y los proveedores de servicios de
  telecomunicaciones y TIC. **La empresa importa y vende vehículos.** No opera una red pública ni
  presta un servicio de telecomunicaciones: es _usuaria_ de servicios de TIC, no proveedora de
  ellos. `[fuera de alcance]` la calificación definitiva, pero el texto del artículo no la alcanza
  por su propio supuesto de hecho.
- Por lo tanto: **citar Ley 164 art. 56 como fuente de las obligaciones de este sitio sería
  inventar un encuadre.** Se puede mencionar como antecedente normativo del tratamiento de datos en
  Bolivia; no como norma que obliga a la empresa.

`[sin verificar]` El Reglamento a la Ley 164 para el Desarrollo de TIC (DS 1793, 2013) y la Ley 1080
de Ciudadanía Digital contienen disposiciones sobre documento digital, firma digital y datos
personales cuyo alcance sobre un sitio comercial privado **no confirmé en esta sesión**. Si la
redacción los necesita, se verifican antes; si no, no se citan.

### 5.4 Qué no sabemos

- `[fuera de alcance]` Si la ausencia de ley de datos obliga o exime de pedir consentimiento previo
  para una cookie técnica de primera parte. **No hay en Bolivia un equivalente al art. 5.3 de la
  Directiva ePrivacy europea que yo haya podido verificar.** La posición del proyecto —cookie
  técnica, sin consentimiento— es defendible y está razonada en `docs/DECISIONES.md:117`, pero es
  una posición, no una certeza. Que la confirme el abogado.
- `[fuera de alcance]` Si «Puesto en Bolivia» sin desglose constituye omisión bajo el art. 25.
- `[fuera de alcance]` Si el art. 14.d obliga a mostrar Bs en la vitrina o solo en la venta.
- `[sin verificar]` Régimen sancionatorio y autoridad competente para reclamos de consumo en el
  rubro automotor (Ley 453 remite a «normativa específica» en varios artículos, y no rastreé cuál
  es la del sector).

## 6. Las cinco páginas

Formato de cada pregunta: **id** · `[bloqueante]` si sin ella la página no se puede publicar · la
pregunta · la forma que tiene que tener la respuesta · qué desbloquea · **y qué hace la página
mientras siga abierta**. Esa última línea es la que evita que el hueco se rellene solo: casi
siempre la salida honesta es **omitir el tema**, no suavizarlo. «No decimos nada sobre garantías»
es defendible; «las garantías se rigen por la normativa aplicable» es una cláusula inventada con
cara de neutra.

### 6.1 Términos de uso

`/legales/terminos` · plantilla base · bloqueada por P-01, P-02, P-03, P-04, P-06, P-08, P-09

**Qué tiene que decir**

- Qué es este sitio: una vitrina, no una tienda. Acá no se cierra ninguna compra ni se cobra nada.
- Qué es el precio que se muestra: un rango estimado, no una oferta en firme.
- Qué es «Puesto en Bolivia»: la lista de lo que incluye y de lo que no.
- Disponibilidad: un lote de subasta depende del remate y puede desaparecer sin aviso.
- Cómo funciona el contacto: el botón asigna un asesor por turno, da un código `WEB-XXXX` y abre
  WhatsApp. Qué es el «turno reservado» y qué **no** es.
- Qué relación crea usar el sitio, y cuál no: el contrato de importación es otra cosa, aparte.
- Propiedad intelectual del contenido, fotos de lote incluidas.
- Ley aplicable y jurisdicción en Bolivia.
- Cómo reclamar (Ley 453 art. 40 g).

**Qué ya está determinado**

| El hecho                                                          | Evidencia                                                                                                          | Qué obliga a decir                                                                                                                                  |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| El precio es un rango calculado −10 %/+12 % sobre un dato interno | `src/shared/precio.ts:4-5` — «`MARGEN_INFERIOR = 0.1`»                                                             | Que es una estimación, no una oferta en firme, y que el precio final se cierra con el asesor                                                        |
| Sin `precio_usd` la ficha dice «Consultar precio»                 | `src/shared/precio.ts:26` — «`return 'Consultar precio'`»                                                          | Que la ausencia de precio no es un error de la página                                                                                               |
| El único rótulo del precio es «Puesto en Bolivia», sin desglose   | `src/secciones/ficha-vehiculo/bloque-precio.tsx:16`                                                                | Definir el término. Ley 453 art. 25 castiga la **omisión** sobre el precio                                                                          |
| Se publica un plazo firme de 45 a 70 días                         | `src/secciones/home/como-funciona.tsx:18` — «Entre 45 y 70 días desde el remate»                                   | Ley 453 art. 18: es condición ofertada. Hay que acotar el hito inicial, el final y las causales de prórroga                                         |
| Se publica «Si no se gana la subasta, no pagás nada»              | `src/secciones/home/como-funciona.tsx:18`                                                                          | Definir qué se cobra antes del remate y qué se devuelve. Sin esto la frase es una obligación abierta                                                |
| El sitio muestra «Turno reservado hasta las HH:MM»                | `src/features/contacto/componentes/pantalla-confirmacion.tsx:50`                                                   | Decir que reserva la atención del asesor, **no** el vehículo ni el precio                                                                           |
| Un vehículo puede desaparecer del catálogo                        | `src/secciones/ficha-vehiculo/ficha-no-disponible.tsx` — «Puede que se haya vendido o que la subasta haya cerrado» | Que la publicación no garantiza disponibilidad                                                                                                      |
| Se publica daño, daño secundario y código de título crudos        | `src/secciones/ficha-vehiculo/tabla-tecnica.tsx:28,30`                                                             | Explicar qué es un código de título y que el vehículo puede ser siniestrado. Es la promesa de transparencia del sitio, y conviene que sea explícita |
| El VIN va enmascarado                                             | `supabase/migrations/publico/20260902010000_web_vistas_ficha_completa.sql:66-68`                                   | Que el VIN completo se entrega en el proceso, no en la vitrina                                                                                      |
| El único acelerador de urgencia es el reloj real del lote         | `docs/CONVERSION.md:56-57`                                                                                         | Nada que decir, pero sostiene el encuadre frente a Ley 453 art. 23 b                                                                                |

**Qué falta**

- **P-01** `[bloqueante]` ¿Desde qué hito exacto se cuentan los «45 a 70 días» y hasta cuál?
  · respuesta: dos hitos nombrados (p. ej. «desde el pago del lote ganado» → «hasta la entrega en
  oficina de Santa Cruz») · bloquea: Términos §Plazos y el copy de la home
  · mientras siga abierta: los Términos no repiten el plazo, y queda solo en la home sin respaldo.
- **P-02** `[bloqueante]` ¿Qué causales pueden extender ese plazo?
  · respuesta: lista cerrada (p. ej. paro aduanero, demora naviera, observación de aduana, caso
  fortuito) · bloquea: Términos §Plazos
  · mientras siga abierta: no se escribe ninguna causal. Inventarlas es exactamente lo prohibido.
- **P-03** `[bloqueante]` ¿El cliente paga algo **antes** del remate?
  · respuesta: un monto, un porcentaje, o «nada» · bloquea: Términos §Pagos, y valida o desmiente
  «no pagás nada» · mientras siga abierta: los Términos no mencionan anticipos ni reservas.
  > R 2026-09-10: depende del vehículo, así que no es una regla publicable con un monto o porcentaje
  > fijo: lo define el contrato de cada operación. Términos §Pagos dice eso —que la condición de
  > anticipo la fija el contrato de la operación, no un número general del sitio— en vez de inventar
  > un monto único. Abre **P-35**: qué es lo que determina, dentro de cada operación, si hay
  > anticipo o no.
- **P-04** `[bloqueante]` Si no se gana la subasta, ¿se devuelve el 100 % de lo entregado?
  · respuesta: sí / no / sí menos un concepto nombrado · bloquea: Términos §Pagos
  · mientras siga abierta: no se escribe ninguna política de devolución.
- **P-05** ¿En cuántos días se hace esa devolución? · respuesta: un número de días
  · bloquea: Términos §Pagos · mientras siga abierta: no se declara plazo.
- **P-06** `[bloqueante]` ¿Existe un contrato escrito que el cliente firma antes de importar?
  · respuesta: sí / no · bloquea: Términos §Relación contractual
  · mientras siga abierta: los Términos dicen solo que el sitio no crea relación contractual.
  > R 2026-09-10: sí, siempre hay un contrato escrito que el cliente firma antes de importar.
  > Consecuencia, anotada como tal: los Términos del sitio dejan de definir la operación comercial.
  > Rigen el uso del sitio y la etapa previa —qué es el catálogo, qué significa el rango de precio,
  > qué pasa al tocar el botón de contacto— y remiten al contrato para todo lo comercial (plazos,
  > pagos, devoluciones, garantía). Con una condición que va escrita: los Términos no pueden
  > contradecir el contrato, porque el art. 18 de la Ley 453 mira lo ofertado, y lo ofertado en
  > firme es lo que dice el contrato, no la home. Ver **P-34**: el texto del contrato todavía no
  > está disponible como insumo, así que esta remisión queda declarada pero sin poder verificarse
  > contra el documento real.
- **P-07** Si existe, ¿es un contrato de adhesión aprobado por autoridad competente?
  · respuesta: sí / no / no sé · bloquea: nada de la página; es Ley 453 arts. 19 y 40 e
  · mientras siga abierta: no se menciona. Es un pendiente de la empresa, no del sitio.
- **P-08** `[bloqueante]` ¿Qué incluye exactamente «Puesto en Bolivia»?
  · respuesta: lista cerrada, marcando sí/no en cada uno — precio del lote · comisión de subasta ·
  flete interno EE. UU. · flete marítimo · seguro/póliza · tributos de importación · desaduanaje ·
  transporte interno en Bolivia · comisión de la empresa
  · bloquea: Términos §Precio y el rótulo de la ficha
  · mientras siga abierta: la página no define el término, que es el peor de los resultados.
- **P-09** `[bloqueante]` ¿Qué queda **fuera** y lo paga el cliente aparte?
  · respuesta: lista cerrada — placas · transferencia · RUAT · inspección técnica · reparaciones ·
  otro · bloquea: Términos §Precio · mientras siga abierta: no se enumera nada.
- **P-10** ¿El rango publicado puede subir después de que el cliente decide?
  · respuesta: no / sí, por estos conceptos nombrados · bloquea: Términos §Precio
  · mientras siga abierta: se dice que es estimación, sin explicar qué la mueve.
- **P-11** ¿La empresa ofrece alguna garantía sobre el vehículo entregado?
  · respuesta: no / sí, sobre esto y por este plazo · bloquea: Términos §Garantías y Aviso legal
  · mientras siga abierta: **no se escribe la palabra garantía en ninguna de las cinco páginas.**
  > R 2026-09-10: sin decidir — la decide el dueño, y sigue abierta a propósito. Mientras siga
  > abierta, los Términos no dicen nada sobre garantía: es la posición segura, porque la Ley 453
  > tiene su propio piso (art. 18: reparación o sustitución si no se cumple lo ofertado) y el
  > silencio del sitio no lo elimina ni lo reemplaza.
- **P-12** ¿El cliente puede desistir después de ganada la subasta?
  · respuesta: no / sí, con esta consecuencia nombrada · bloquea: Términos §Desistimiento
  · mientras siga abierta: no se menciona.
- **P-34** `[bloqueante]` ¿Está disponible el texto del contrato de importación firmado, para
  usarlo como insumo directo de la redacción de Términos? · respuesta: sí / no, hoy no está
  disponible · bloquea: Términos entera — P-06 remite todo lo comercial al contrato, y sin el
  documento no hay con qué verificar que el copy publicado no lo contradiga (art. 18 mira lo
  ofertado) · mientras siga abierta: la página de Términos no se escribe.
  > R 2026-09-10: no, hoy no está disponible. El contrato firmado es insumo obligatorio de la
  > redacción de Términos, y sin él esa página no se escribe. Queda como pendiente de la empresa,
  > no del sitio: se resuelve entregando el documento, no rediscutiendo la pregunta.
- **P-35** ¿Qué determina, dentro de cada operación, si el cliente paga algo antes del remate?
  · respuesta: un criterio nombrado (p. ej. tipo de vehículo, monto de la puja, política del
  contrato) · bloquea: nada de la página; es contexto para quien redacte la remisión al contrato
  · mientras siga abierta: Términos remite genéricamente al contrato de la operación, sin nombrar
  el criterio que decide si hay anticipo. Hija de P-03.

### 6.2 Política de privacidad

`/legales/privacidad` · plantilla base + tabla de destinatarios · bloqueada por P-13, P-14, P-15, P-18

**Qué tiene que decir**

- Quién es el responsable: razón social, NIT, domicilio, y el canal (WhatsApp).
- Marco: no hay ley boliviana de datos personales; rigen la CPE art. 21 inc. 2, la Acción de
  Protección de Privacidad del art. 130, y los deberes de Ley 453 art. 40 f.
- Qué se recoge **desde el sitio**: un identificador aleatorio en cookie, y nada más.
- Qué se recoge **fuera del sitio**: lo que la persona escriba por WhatsApp, desde su número.
- Para qué: asignar y sostener el asesor, y medición agregada propia.
- Con quién se comparte: Supabase (encargado), Vercel (alojamiento), Meta (al abrir WhatsApp).
- Cuánto se conserva.
- Cómo ejercer conocer / rectificar / eliminar, por WhatsApp, y en qué plazo.
- Datos de terceros que el sitio publica: asesores y, desde fase 3, testimonios de clientes.
- Que no hay analítica de terceros hoy, y qué cambiaría si la hubiera.

**Qué ya está determinado**

| El hecho                                              | Evidencia                                                                                     | Qué obliga a decir                                                                                    |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| El visitante no entrega ningún dato personal al sitio | `src/features/contacto/esquemas/solicitar-asesor.ts:19-21` — «Lo único que aporta el cliente» | Que no se pide nombre, teléfono ni correo. Es el hecho más favorable y hay que decirlo                |
| No existe un solo formulario                          | grep sobre `src/` sin resultados                                                              | No prometer tratamiento de datos de contacto que no se recogen                                        |
| Una cookie, aleatoria, un año                         | `src/shared/visitante.ts:2,16-17` — «`crypto.randomUUID().replaceAll('-','')`»                | Declararla con su nombre real, su vida y su finalidad                                                 |
| El token fija el mismo asesor 30 días                 | `docs/SUPERFICIE-PUBLICA.md:103`                                                              | Que hay una persistencia de 30 días asociada al identificador                                         |
| Seis eventos, y solo seis                             | `src/entities/evento/tipos.ts:1-8`                                                            | Enumerarlos. Es medición de primera parte, agregada                                                   |
| Cero analítica de terceros hoy                        | sin dependencia ni script en `package.json` ni `src/`                                         | Decir que hoy no hay GA4, Meta ni TikTok, y que aparecerán solo tras consentimiento                   |
| Las fuentes se auto-hospedan                          | `src/app/layout.tsx:2` — `next/font/google`                                                   | Que el navegador no le pide nada a Google                                                             |
| Al tocar «Abrir WhatsApp» se sale a Meta              | `src/features/contacto/componentes/pantalla-confirmacion.tsx:57-60`                           | Que a partir de ahí rige la política de WhatsApp, y que Meta ve el número                             |
| El WhatsApp del asesor no se publica                  | `src/entities/asesor/jsonld.ts:25` — «Nunca imprime `asesor.whatsapp`»                        | Que el número que se publica es el laboral que el asesor eligió, no su teléfono personal              |
| El sitio no puede leer ninguna tabla de `public`      | `supabase/migrations/publico/20260902020000_web_grants_explicitos.sql:60-67`                  | Que el sitio no accede a la base del CRM: solo llama dos funciones                                    |
| No hay ruta ni RPC de borrado                         | ausencia verificada en `src/`                                                                 | **No declarar un derecho de supresión automatizado.** Si se declara, es procedimiento manual (→ P-15) |

**Qué falta**

- **P-13** `[bloqueante]` ¿Cuánto tiempo se conservan las filas de `public.web_events`?
  · respuesta: un número de días, o «indefinido» · bloquea: Privacidad §Conservación
  · mientras siga abierta: la página no declara ningún plazo. Es la peor omisión posible en una
  política de privacidad, y **la respuesta está en el repositorio del CRM, no en este**.
  > R 2026-09-10: 12 meses, y se borra (fila eliminada, no anonimizada). Es medición agregada de
  > primera parte sin valor de registro pasado ese plazo, así que no hay motivo para retenerla más.
  > La purga es un `pg_cron` que hay que crear — hoy no existe ninguno (ver nota bajo la tabla del
  > punto 3.4) — en el repositorio del CRM: anotado en el `PENDIENTES-CRM.md` de entonces.
- **P-14** `[bloqueante]` ¿Y las de `public.web_contact_requests`?
  · respuesta: un número de días, o «indefinido» · bloquea: Privacidad §Conservación
  · mientras siga abierta: ídem.
  > R 2026-09-10: acá el plazo es distinto porque el dato es distinto. No se borra ninguna fila. A
  > los 12 meses se anonimiza el `visitor_token` —y solo el token— en las solicitudes que **nunca**
  > se vincularon a un lead. Las que sí se vincularon (`link_web_contact_to_lead`) no se tocan: el
  > CRM las ata a un lead y un trigger sobre `follow_ups` (`trg_follow_ups_web_contact`, ver
  > `web-publica.md` del repositorio `ip`) las usa para confirmar el contacto solo; borrarlas o
  > anonimizarlas rompe esa cadena. Y son registro comercial, no solo medición: cuánto tiempo exige
  > conservarlas el Código de Comercio boliviano queda `[sin verificar]` — es pregunta para el
  > abogado, no una aproximación de este documento. La purga (la anonimización a los 12 meses de las
  > no vinculadas) es otro `pg_cron` a crear en el repositorio del CRM: anotado en
  > `PENDIENTES-CRM.md`.
- **P-15** `[bloqueante]` Si alguien pide por WhatsApp que se borre su `visitor_token` y sus
  eventos, ¿hay hoy forma de hacerlo? · respuesta: sí, manual / sí, automatizada / no
  · bloquea: Privacidad §Derechos, y es lo que exige la CPE art. 130
  · mientras siga abierta: **no se declara el derecho.** Declararlo sin poder cumplirlo es peor que
  no tener la página. Si la respuesta es «no», esto deja de ser redacción y pasa a ser una tarea de
  producto.
  > R 2026-09-10: sí, pero manual — la página declara un **procedimiento con responsable y plazo**,
  > no una ruta de borrado automatizada. Por qué no se construye una ruta: la cookie `visitante` no
  > es `HttpOnly` ni está firmada (`src/shared/visitante.ts:17`), así que un endpoint sin autenticar
  > que borre por el `visitor_token` que provee quien llama dejaría borrar datos ajenos con solo
  > adivinar o copiar el token de otra persona. Ese es el motivo que queda escrito en la página, para
  > que nadie lo redescubra y lo construya después. Mientras tanto la página sí puede decir dos cosas
  > ciertas sin depender de nadie: la cookie vence sola al año, y borrar las cookies del navegador
  > elimina el identificador en el acto (aunque no las filas ya escritas con ese token — esas siguen
  > el procedimiento manual). Quién ejecuta el procedimiento y en cuántos días responde quedan
  > abiertas como P-16 y P-17.
- **P-16** ¿En cuántos días hábiles se responde un pedido de este tipo?
  · respuesta: un número · bloquea: Privacidad §Derechos, y Ley 453 art. 40 g
  · mientras siga abierta: no se promete plazo.
  > R 2026-09-10: 15 días hábiles **para responder, no para resolver**. El motivo va escrito en la
  > propia página: un plazo incumplible publicado es peor que uno holgado. Que el pedido esté
  > resuelto del todo en 15 días hábiles no siempre va a ser cierto; que alguien lo haya leído y
  > respondido, sí.
- **P-17** ¿Quién lo ejecuta? · respuesta: un rol nombrado (no una persona)
  · bloquea: nada de la página; es control interno · mientras siga abierta: no se menciona.
  > R 2026-09-10: un rol, «el área de atención al cliente», no una persona con nombre. Nombrarla
  > obliga a editar la página cuando esa persona cambie, y nadie se acuerda de hacerlo.
  > R 2026-09-10 (canal): el canal para ejercer estos derechos es el WhatsApp de
  > `web.ajustes.whatsapp`, el único canal de contacto real que tiene el sitio hoy. Sin inventar un
  > correo que no existe.
- **P-18** `[bloqueante]` Los testimonios que llegan en fase 3 traen nombre, ciudad y foto de
  clientes reales. ¿Hay consentimiento escrito de cada uno para publicarlos?
  · respuesta: sí, de todos / sí, de algunos / no
  · bloquea: **la fase 3 entera, no solo esta página** — la vista ya está abierta a `anon`
  (`20260902020000_web_grants_explicitos.sql:47`) y la primera ruta que la lea publica esos datos
  · mientras siga abierta: **no se construye la sección de testimonios.**
  > R 2026-09-10: hay consentimiento, pero es verbal o por WhatsApp. Vale como consentimiento —no
  > es que falte el permiso— pero no vale como prueba: antes de publicar un testimonio tiene que
  > existir un registro guardado y fechado de ese permiso, y hoy no existe ninguno. Eso es una
  > columna nueva en el CRM (`leads` o `testimonials`, con quién autorizó y cuándo), no trabajo de
  > este repositorio: anotado en el `PENDIENTES-CRM.md` de entonces. **La guarda de CI sobre
  > `web.testimonios` no se retira con esta respuesta.** Se retira cuando esa columna exista y esté
  > llena para el testimonio que se vaya a publicar, no antes. El paso de CI y `PENDIENTES-CRM.md`
  > quedan corregidos para decir eso en vez de «cuando P-18 esté contestada» — la condición correcta
  > es «cuando exista registro guardado y fechado del consentimiento», que es un estado del CRM, no
  > de esta pregunta.
  > **Cerrada 2026-09-11.** El CRM movió la protección de un lugar que se podía saltear a uno que
  > no: el `WHERE` de `web.testimonios` ahora exige que el consentimiento esté registrado, así que
  > la propia vista deja de devolver a un cliente que no lo tiene — no importa si quien escribe la
  > consulta sabía que el problema existía. Por eso se retira la guarda de CI que grepeaba
  > `.from('testimonios')` en `src/` (`.github/workflows/ci.yml`): no porque el pendiente de la
  > columna de consentimiento se haya resuelto —sigue sin existir, ver `PENDIENTES-CRM.md`
  > punto 7—, sino porque esa columna ya no es lo único que impide publicar a alguien sin permiso.
  > Una cláusula que la base no deja saltear vale más que un grep que sí. La vista sigue devolviendo
  > cero filas hoy — no hay ningún testimonio con consentimiento registrado — y va a seguir así
  > hasta que exista la interfaz del punto 7, que es trabajo del CRM, no de este repositorio.
- **P-19** Si hay consentimiento, ¿cubre foto, nombre y ciudad juntos, y permite retirarlo?
  · respuesta: sí / no / parcial · bloquea: Privacidad §Datos de terceros
  · mientras siga abierta: ídem P-18.
  > **Resuelta 2026-09-11, por diseño, no por respuesta del dueño.** La migración
  > `20260911190000_web_testimonios_alcance_y_bucket.sql` (commit `2478379e`, `../crm`) agrega
  > `consent_scope_city`, `consent_scope_vehicle` y `consent_scope_photo` — tres casillas
  > independientes, `NOT NULL DEFAULT false` cada una — más `consent_withdrawn_at`, el retiro
  > fechado. La respuesta es: **no en bloque, por dato** — un testimonio puede autorizar el
  > vehículo y no la foto — **y sí, se puede retirar**, sin que eso borre quién autorizó
  > originalmente ni cuándo. `web.testimonios` aplica esto en el `WHERE`/`SELECT`
  > (`docs/SUPERFICIE-PUBLICA.md`): cada dato sale `NULL` si su casilla está apagada, y ninguna
  > fila sale si el consentimiento se retiró.
- **P-20** ¿En qué región están alojados el proyecto de Supabase y el despliegue de Vercel?
  · respuesta: dos nombres de región · bloquea: Privacidad §Transferencias
  · mientras siga abierta: se dice que hay proveedores en el exterior sin nombrar el país.
  > R 2026-09-10: verificada, no decidida — y sigue sin poder responderse. `supabase/config.toml`
  > de este repositorio y de `../crm` solo traen `project_id`, sin región; ninguno de los dos `.env`
  > guarda más que la URL del proyecto (que trae la referencia, no la región); no hay `vercel.json`
  > ni configuración de Vercel versionada en ningún repositorio. La región no está escrita en
  > ninguna parte a la que este documento tenga acceso. **Sigue abierta.** La página de privacidad
  > dice que Supabase y Vercel operan fuera de Bolivia, sin nombrar país ni región, y explica por
  > qué: un país equivocado en una política de privacidad es peor que el silencio. Se resuelve
  > mirando el panel de control de las dos cuentas, no leyendo código.
- **P-21** El `mensajePrearmado` lo redacta el CRM y viaja en la URL de `wa.me`. ¿Contiene algún
  dato del visitante además del código `WEB-XXXX` y el vehículo?
  · respuesta: no / sí, estos campos nombrados · bloquea: Privacidad §Qué se comparte con Meta
  · mientras siga abierta: se declara lo que sí se puede verificar acá (código y vehículo).
- **P-22** Cuando un asesor deja la empresa se le apaga el WhatsApp público y su perfil da 404
  (`docs/DECISIONES.md:281`). ¿Se le avisa que su nombre y foto estuvieron publicados y que Google
  puede tenerlos cacheados? · respuesta: sí / no · bloquea: nada de la página
  · mientras siga abierta: no se menciona. Es higiene laboral, no requisito legal conocido.

### 6.3 Política de cookies

`/legales/cookies` · **se sale de la plantilla**, ver sección 7 · P-23 respondida: se publica `visitante`

**Qué tiene que decir**

- Qué es una cookie, en dos frases.
- **La tabla de lo que el sitio pone hoy. Una fila. Nada más.**
- Que la medición propia es de primera parte, agregada, y no identifica a nadie.
- Cómo borrarla desde el navegador, y qué se pierde al hacerlo (el asesor asignado).
- Qué pasará cuando existan el banner y los píxeles — **redactado recién cuando existan**.

**Qué ya está determinado**

| El hecho                                                   | Evidencia                                                                    | Qué obliga a decir                                                            |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| El sitio pone **una** cookie                               | grep de `document.cookie` en `src/` → un solo resultado                      | La tabla tiene una fila                                                       |
| Se llama `visitante`, no `ipv_visitante`                   | `src/shared/visitante.ts:2` — «`const NOMBRE_COOKIE = 'visitante'`»          | Publicar el nombre real (D-1)                                                 |
| Un año, `Path=/`, `SameSite=Lax`, `Secure`, sin `HttpOnly` | `src/shared/visitante.ts:17`                                                 | Los atributos van tal cual                                                    |
| No es `HttpOnly` a propósito                               | `.claude/rules/acciones.md:37` — «porque el cliente la lee para la medición» | Se puede decir por qué, sin tecnicismos                                       |
| Sirve para el asesor y para medir                          | `docs/SUPERFICIE-PUBLICA.md:110-112`                                         | Las dos finalidades, no una                                                   |
| No hay banner ni cookies de terceros                       | ausencia verificada                                                          | **Decir que hoy no hay ninguna cookie de terceros.** Es verdad y es favorable |

La tabla que corresponde publicar hoy:

| Cookie      | Tipo            | Para qué                                                    | Vida  |
| ----------- | --------------- | ----------------------------------------------------------- | ----- |
| `visitante` | Técnica, propia | Que te toque el mismo asesor si volvés, y medición agregada | 1 año |

**Qué falta**

- **P-23** `[respondida]` ¿Se renombra la cookie a `ipv_visitante` antes de publicar la política, o
  se publica el nombre actual `visitante`? · respuesta: **publicar como está**, `visitante`. Es la
  misma decisión que cierra D-1/D-2 (ver `docs/DECISIONES.md`, 2026-09-10): renombrar un dato real
  para que coincida con un borrador es al revés, y publicar uno que no existe es exactamente la
  política falsa que la regla prohíbe. `.claude/rules/legales.md` ya publica `visitante`.
- **P-24** `[reformulada 2026-09-10]` ¿Puede la política de cookies nombrar un número de días fijo
  para la persistencia del asesor? · respuesta original descartada: pedía confirmar si `sticky_days`
  «sigue siendo 30», como si fuera una constante del código. No lo es: `contact_ttl_minutes`,
  `sticky_days` y `max_open_requests_default` son configuración viva en `public.web_settings`
  (verificado en `supabase/migrations/20260907123007_remote_schema.sql` del repositorio `ip`, valor
  por defecto 30 días pero editable sin desplegar código), así que un número que hoy es correcto
  puede quedar falso mañana sin que este repositorio se entere del cambio.
  · respuesta: no, la página describe la persistencia sin fijar un número («por un tiempo, para que
  te toque el mismo asesor si volvés»), o el número se lee en vivo de `web_settings` en vez de
  escribirse en el copy · bloquea: Cookies §Para qué
  · mientras siga abierta: la fila de la tabla dice «un tiempo determinado por configuración» en
  vez de un número — es, junto con la propia cookie, el único caso de este documento donde vaguear
  a propósito es correcto, porque fijar el número es precisamente lo que produce la política falsa.

Esta página genera pocas preguntas al dueño **a propósito**: su contenido lo decide el código, no
el negocio. Las filas de fases 4 y 5 (`ipv_consentimiento`, `ipv_sesion_cliente`, `_ga`, `_fbp`)
**no se escriben hasta que esas cookies existan**.

### 6.4 Accesibilidad

`/legales/accesibilidad` · **se sale de la plantilla**, ver sección 7 · no bloqueada

**Qué tiene que decir**

- El compromiso: WCAG 2.2 nivel AA.
- Qué se hizo, concreto y verificable.
- Qué se sabe que falta. Escrito en contra de uno mismo, o no vale nada.
- Cómo reportar una barrera, por WhatsApp, y en qué plazo se responde.
- Fecha de la última revisión.

**Qué ya está determinado**

| El hecho                                                                                   | Evidencia                                                                     | Qué obliga a decir                                                           |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Foco visible con anillo doble, y no se pisa con `outline: none`                            | `.claude/rules/secciones.md` §Accesibilidad                                   | Se puede afirmar                                                             |
| Contraste 4.5:1 en cuerpo y 3:1 en titulares grandes, con tokens medidos                   | ídem                                                                          | Se puede afirmar                                                             |
| `prefers-reduced-motion` reduce sin eliminar: cada elemento queda en su estado final       | ídem                                                                          | Se puede afirmar                                                             |
| Blancos de toque de 24×24 px mínimo                                                        | ídem                                                                          | Se puede afirmar                                                             |
| Nada de movimiento automático de más de 5 s sin control                                    | ídem                                                                          | Se puede afirmar                                                             |
| Todo el copy sale de Server Components: está en el HTML sin esperar JS                     | `CLAUDE.md` §Reglas                                                           | Se puede afirmar, y es una ventaja real de accesibilidad                     |
| Ningún elemento nace con `opacity: 0`                                                      | `.claude/rules/secciones.md` — «Nunca escribas `opacity: 0` como estado base» | Se puede afirmar                                                             |
| El modal de contacto es `role="dialog"` con `aria-modal` y `aria-label`                    | `src/features/contacto/componentes/pantalla-confirmacion.tsx:20-22`           | Se puede afirmar                                                             |
| El pie es un `nav` etiquetado                                                              | `src/secciones/global/pie.tsx:28`                                             | Se puede afirmar                                                             |
| **No hay auditoría automatizada de accesibilidad en CI**                                   | ausencia verificada; la fase 5 la prevé                                       | **Decir que la revisión es manual.** No afirmar conformidad WCAG certificada |
| El modal no tiene trampa de foco ni cierre con `Escape` verificables desde el código leído | `pantalla-confirmacion.tsx` completo                                          | Va a «qué falta», no a «qué se hizo»                                         |
| Facebook y TikTok en el perfil de asesor son texto plano, no enlaces                       | `src/secciones/perfil-asesor/contacto-asesor.tsx:21-22`                       | Va a «qué falta»                                                             |

**Qué falta**

- **P-25** ¿Se asume públicamente el compromiso con WCAG 2.2 AA, sabiendo que hoy no hay auditoría
  externa ni automatizada? · respuesta: sí / sí como objetivo declarado / no
  · bloquea: Accesibilidad §Compromiso
  · mientras siga abierta: se describe lo que se hizo, sin nombrar un nivel de conformidad.
  > R 2026-09-10: **sí como objetivo declarado, no como conformidad alcanzada.** La primera
  > auditoría real (`docs/ACCESIBILIDAD.md`, esta sesión, axe-core + revisión manual sobre las siete
  > rutas que existen) encontró incumplimientos que siguen abiertos a propósito —el contraste de
  > `--regla` contra 1.4.11 en los bordes de controles de interfaz, y la falta de trampa de foco en
  > el modal de contacto, entre otros— así que declarar conformidad WCAG 2.2 AA hoy sería exactamente
  > el tipo de certeza inventada que la sección 1 de este documento prohíbe. La página dice el
  > objetivo (WCAG 2.2 AA), enlaza `docs/ACCESIBILIDAD.md` como la fuente de qué se cumple y qué no
  > hoy, y no usa la palabra «conforme» en ningún lado. Cuando una auditoría futura cierre lo que
  > queda abierto, recién ahí se puede declarar conformidad — y con la misma evidencia detrás, no
  > antes.
  > R 2026-09-10 (segunda vuelta, mismo día): los tres incumplimientos que esta respuesta citaba
  > como ejemplo —contraste de los bordes de control, el comentario falso de `--tenue`, el modal sin
  > trampa de foco— ya se cerraron (`docs/ACCESIBILIDAD.md`). **La
  > respuesta no cambia igual:** «objetivo declarado» no es una etiqueta que dependa de cuántos
  > hallazgos queden abiertos, depende de que axe-core cubre una fracción de los criterios y de que
  > nadie ajeno a quien escribió el código auditó el conjunto. Esas dos condiciones siguen iguales
  > después de cerrar tres cosas, y van a seguir iguales después de cerrar la próxima — ver «Por qué
  > P-25 no cambia de respuesta» en `docs/ACCESIBILIDAD.md` para el razonamiento completo, para que
  > nadie lo reabra pensando que alcanza con seguir tachando hallazgos de una lista.
- **P-26** ¿En cuántos días se responde el reporte de una barrera?
  · respuesta: un número · bloquea: Accesibilidad §Cómo reportar
  · mientras siga abierta: se da el canal sin prometer plazo.
  > R 2026-09-10: 15 días hábiles **para responder, no para resolver** — el mismo plazo y la misma
  > razón que P-16 ya fija para los pedidos sobre datos personales: un plazo que no se puede cumplir
  > publicado es peor que uno holgado. El canal es el mismo WhatsApp de `web.ajustes.whatsapp` que
  > usa privacidad, no uno nuevo: un solo canal para todo pedido legal es más fácil de sostener que
  > dos, y es el único que la empresa tiene hoy.

Esta página casi no genera preguntas al dueño: **su contenido lo decide el código.** Lo que genera
son pendientes técnicos, y esos van a `docs/PENDIENTES.md`, no acá.

### 6.5 Aviso legal

`/legales/aviso-legal` · plantilla base, la más corta · bloqueada por P-27, P-28, P-29

**Qué tiene que decir**

- Razón social, NIT, domicilio, ciudad.
- Actividad: importación y comercialización de vehículos.
- Titular del sitio y del dominio.
- Que el contenido es informativo y no constituye oferta.
- Sin una sola declaración de garantía que la empresa no pueda sostener.

**Qué ya está determinado**

| El hecho                                                                            | Evidencia                                                                                                      | Qué obliga a decir                                                                                                       |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `razon_social` y `nit` salen de `web.ajustes`, nunca del JSX                        | `.claude/rules/legales.md:17-18` — «No los escribas a mano en el JSX»                                          | Se leen del repositorio de ajustes                                                                                       |
| Las dos columnas **arrancan en NULL y hoy siguen así**                              | `supabase/migrations/publico/20260902030000_web_settings_legal.sql:54` — «Estas dos columnas arrancan en NULL» | La página necesita el aviso visible de dato faltante. **Nunca imprimir `null`, un guion, ni una razón social inventada** |
| El NIT ya se publica como `taxID` en toda ruta                                      | `docs/DECISIONES.md:392-401`                                                                                   | Esta página no expone nada nuevo: hace legible lo que ya es legible por máquina                                          |
| `direccion`, `ciudad` y `horario` existen pero hoy no se muestran en ninguna página | `src/entities/ajustes/tipos.ts:5-7`                                                                            | Esta página es el primer lugar donde se hacen visibles                                                                   |
| No hay correo electrónico en toda la empresa de cara al sitio                       | `.claude/rules/legales.md:26` — «**No hay correo electrónico.**»                                               | El único canal es WhatsApp, y se dice explícitamente                                                                     |
| Ley 453 art. 22 c anula las cláusulas que exoneran de responsabilidad al proveedor  | ver sección 5.2                                                                                                | No escribir una exención general: no produce efecto legal alguno                                                         |

**Qué falta**

- **P-27** `[bloqueante]` ¿Cuál es la razón social exacta, tal como está inscrita?
  · respuesta: la cadena literal · bloquea: **las cinco páginas**, no solo esta
  · mientras siga abierta: la página muestra el aviso de dato faltante. Se carga en `web_settings`,
  no se escribe en el código.
  > **Nota — "Datos del negocio".** El CRM también guarda razón social y NIT en `app_settings`
  > (`company_legal_name`/`company_tax_id`), la fuente que usa para comprobantes de venta — un
  > propósito distinto al de `web_settings.legal_business_name`/`tax_id`, que alimenta estas
  > páginas legales. El formulario de `/configuracion/sitio-web` en el CRM muestra el valor de
  > `app_settings` como referencia de solo lectura junto a cada campo, con un aviso si ambos
  > existen y difieren, pero no los unifica: sigue sin quedar establecido si describen la misma
  > empresa. No cambia la respuesta a P-27/P-28 — el valor que cuenta acá es el de `web_settings`.
  > Para completar: el dueño va a responder P-27 a P-32 de una sola vez — bloque único en
  > `docs/LANZAMIENTO.md` §1 ("El bloque del aviso legal — para completar de una sola vez").
- **P-28** `[bloqueante]` ¿Cuál es el NIT? · respuesta: el número · bloquea: las cinco páginas
  · mientras siga abierta: ídem.
  > Ver la nota bajo P-27 sobre "Datos del negocio" — aplica igual a este campo. Para completar:
  > mismo bloque único de `docs/LANZAMIENTO.md` §1.
- **P-29** `[bloqueante]` ¿Cuál es el domicilio legal, y coincide con `web.ajustes.direccion`?
  · respuesta: la dirección, y sí/no · bloquea: Aviso legal §Identificación
  · mientras siga abierta: se usa `direccion` de ajustes, que es la comercial.
  > Para completar: mismo bloque único de `docs/LANZAMIENTO.md` §1.
- **P-30** ¿Hay matrícula de comercio (FUNDEMPRESA) que corresponda publicar?
  · respuesta: el número, o «no» · bloquea: Aviso legal §Identificación
  · mientras siga abierta: no se menciona.
  > Para completar: mismo bloque único de `docs/LANZAMIENTO.md` §1.
- **P-31** ¿El titular del dominio y del sitio es la misma sociedad?
  · respuesta: sí / no, es esta otra · bloquea: Aviso legal §Titular
  · mientras siga abierta: no se puede escribir la página; cae en P-27.
  > Para completar: mismo bloque único de `docs/LANZAMIENTO.md` §1.
- **P-32** ¿La empresa tiene licencia o registro de importador que Ley 453 art. 40 b haga
  publicable? · respuesta: sí, este / no / no sé · bloquea: Aviso legal §Actividad
  · mientras siga abierta: no se menciona.
  > Para completar: mismo bloque único de `docs/LANZAMIENTO.md` §1. «No sé» es una respuesta válida
  > para esta pregunta puntual.

## 7. Una plantilla o cinco formas

**Una sola plantilla para las cinco, con dos excepciones reales y una desviación de grado.**

Lo que comparten, y conviene resolver una vez y no cinco:

- Encabezado con razón social y NIT leídos de `web.ajustes`.
- **Un solo componente de aviso por dato faltante**, para cuando `razonSocial` o `nit` vienen NULL.
  Definilo una vez: es el error más fácil de cometer cinco veces distintas, y `legales.md:20-22` es
  terminante — «Una página legal publicada con datos falsos es peor que no tenerla».
- Fecha de última actualización.
- Bloque de contacto por WhatsApp, con el plazo de respuesta que salga de P-16.
- `Article` y `BreadcrumbList`. **`FAQPage` no**, ni siquiera en la de preguntas frecuentes.
- Ley aplicable en Bolivia.

**Cookies se sale de la forma.** No es prosa, es el estado de un sistema. Es la única que tiene que
cambiar **en el mismo commit** que el código que la vuelve falsa —el banner, el pixel de TikTok—, la
única que necesita dos fechas distintas (última revisión técnica y última actualización legal), y,
cuando llegue la fase 5, la única con un control interactivo dentro de la página para reabrir
preferencias. Hoy su apartado de huecos es casi vacío; en fase 5 explota.

**Accesibilidad se sale de la forma.** No declara derechos ni obligaciones de nadie: reporta el
estado del producto, incluida una lista de defectos escrita a propósito en contra de uno mismo. Su
contenido no lo decide el dueño sino el código, y se vuelve falsa con cada commit de interfaz, no
con cada cambio de negocio. Distinto ciclo de revisión y distinto responsable.

**Aviso legal desvía solo en grado:** es la más corta y la única que es 100 % datos de
`web.ajustes` — o sea, hoy quedaría casi entera bajo el aviso de dato faltante.

**Términos y Privacidad usan la plantilla sin desviarse.**

## 8. Dónde viven los enlaces

**Las cinco van en el pie, en todas las rutas.** Hoy el pie
(`src/secciones/global/pie.tsx:28-41`) tiene un `nav aria-label="Pie de página"` con exactamente
dos enlaces, `Vehículos` y `Asesores`. Las cinco entran ahí, en su propia lista, separadas de la
navegación de producto: son de otra naturaleza y mezclarlas las esconde.

Cuidado con un detalle del pie: el `©` imprime `ajustes.nombre`, que es el nombre **comercial**
(`src/secciones/global/pie.tsx:25`), mientras que el aviso legal usa `razon_social`. Son campos
distintos y no hay que mezclarlos.

Tres enlaces más, fuera del pie. **Ninguno es obligación conocida: son propuestas.**

| Dónde                                | Cuál          | Por qué                                                                                                                              |
| ------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| El modal de confirmación de contacto | Privacidad    | Es el único momento en que la persona está por entregar algo de verdad — su número, a Meta. Un enlace discreto bajo «Abrir WhatsApp» |
| El banner de consentimiento (fase 5) | Cookies       | Un banner que no enlaza la política que lo explica es decorativo                                                                     |
| Donde se reporte una barrera         | Accesibilidad | Cierra el circuito de `legales.md:59-61`                                                                                             |

Y una deuda del pie que no es un enlace: `.claude/rules/medicion.md:55` exige que la decisión de
consentimiento **se pueda cambiar desde el pie, siempre**. Es fase 5, pero el pie se toca una vez
y conviene preverlo.

## 9. Rutas y slugs

**El prefijo está decidido: `src/app/legales/`.** Lo fijan `.claude/rules/legales.md:3`
(`paths: - 'src/app/legales/**'`) y `docs/DECISIONES.md:133`. El `/legal/*` que aparece en
`docs/DECISIONES.md:403` está **dentro de un bloque «Alternativas — descartado»**: no es una
decisión contraria, es una opción que se rechazó. No hay ambigüedad que resolver.

Los cinco slugs no los fijó nadie. Propuesta, en español y sin abreviar:

| Página                 | Ruta                     |
| ---------------------- | ------------------------ |
| Términos de uso        | `/legales/terminos`      |
| Política de privacidad | `/legales/privacidad`    |
| Política de cookies    | `/legales/cookies`       |
| Accesibilidad          | `/legales/accesibilidad` |
| Aviso legal            | `/legales/aviso-legal`   |

- **P-33** ¿Se aprueban estos cinco slugs? · respuesta: sí / no, estos otros
  · bloquea: las cinco rutas y el pie · mientras siga abierta: se usan estos.
  > **R 2026-09-12:** sí, tal como están — `/legales/terminos`, `/legales/privacidad`,
  > `/legales/cookies`, `/legales/accesibilidad`, `/legales/aviso-legal`.

Las cinco entran en `src/app/sitemap.ts:12`, que hoy tiene tres estáticas. Sin `lastModified`
inventado con `new Date()`: rompería el shell prerenderizado, como ya está anotado ahí para
asesores.

## 10. Copy publicado que conviene cambiar

Las tres primeras filas ya están aplicadas (2026-09-10, `docs/DECISIONES.md`): el texto de
`como-funciona.tsx` salió de este documento y se validó con el dueño antes de escribirse, y el
array que lo respalda vive ahora en `src/shared/etapas-proceso.ts`. Lo que sigue **no se aplica en
este trabajo** y no está en el alcance de la fase 3. Se anota porque redactar los Términos sin
tocar el copy deja al sitio diciendo dos cosas distintas, y de las dos la que obliga es la de la
home: Ley 453 art. 18 mira lo ofertado, no el pie de página.

| Dónde                                        | Hoy                                                                                                                                                                   | Por qué conviene revisarlo                                                                                                                                     |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `etapas-proceso.ts`, etapa 03 — **aplicado** | «La mayoría de las unidades llega entre 45 y 70 días desde el remate. El plazo y las condiciones de pago de cada operación se acuerdan por escrito antes de ofertar.» | Ya no es una condición ofertada sin salvedad: describe lo típico y remite al contrato escrito de cada operación                                                |
| `etapas-proceso.ts`, etapa 03 — **aplicado** | Se retiró «Si no se gana la subasta, no pagás nada.»                                                                                                                  | Era falso — el anticipo depende del vehículo (P-03) — y se reemplazó por la mención al contrato escrito, que sí es universal                                   |
| `etapas-proceso.ts`, etapa 04 — **aplicado** | Se retiró «Acceso de solo lectura al estado de tu vehículo»                                                                                                           | Describía en presente algo que hoy reciben solo algunos clientes, no todos (`PENDIENTES-CRM.md`, punto 9, para cuando vuelva a mencionarse)                    |
| `bloque-precio.tsx:16`                       | «Puesto en Bolivia», sin desglose                                                                                                                                     | Art. 25 castiga la omisión sobre el precio. Con P-08 resuelto, alcanza con enlazar «qué incluye» a Términos                                                    |
| Tarjeta, hero e inventario reciente          | El rango va **sin ningún rótulo**                                                                                                                                     | Peor que en la ficha: el número aparece sin decir siquiera que es puesto en Bolivia                                                                            |
| `bloque-precio.tsx:12,18`                    | D-3 resuelta: ya exige `mostrarBob`, no solo `precioBob`                                                                                                              | Cuando se prenda `mostrar_bob`, el Bs que se muestre roza el art. 14 d, que pide el precio total en moneda nacional — revisarlo en ese momento, no antes       |
| `tabla-tecnica.tsx:30`                       | `Código de título` con el valor crudo (`Salvage`, `Rebuilt`)                                                                                                          | La transparencia es el argumento del sitio; un término que el visitante no entiende no informa. Un glosario en `/como-funciona` lo resuelve sin tocar la ficha |

### Las diez FAQ sembradas — qué afirma cada fila y qué la bloquea

`web_faqs` se sembró con `is_published DEFAULT true`, así que sus diez filas quedaron visibles en
`web.faqs` sin que nadie las revisara contra lo que este sitio puede sostener hoy —
`20260911171500_web_faqs_despublicar_y_fix_comentario_revalidate.sql` (`../crm`) las despublicó a
todas y cambió el `DEFAULT` a `false` (`docs/SUPERFICIE-PUBLICA.md`). Tabla completa, fuente
`../crm/docs/DECISIONES.md` (2026-09-11, "`web_faqs` despublicada hasta revisión..."):

| Fila(s) | Afirma                                                                       | Lo bloquea                                                                                                         |
| ------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 1, 7, 8 | Portal del cliente disponible hoy                                            | Fase 4, sin construir (§3.4/P-15); la home ya retiró esa promesa de su copy                                        |
| 6       | Garantía de fábrica (vehículos de China)                                     | P-11 — sigue sin decidir si hay garantía alguna                                                                    |
| 9       | «La garantía de participación no se pierde»                                  | P-04 — sigue sin responder si se devuelve el 100 % al perder la subasta                                            |
| 1       | «Entre 8 y 12 semanas»                                                       | P-01 — no coincide con el plazo publicado en la home («45 a 70 días»), ninguno de los dos tiene hito definido      |
| 2       | «Cotización cerrada con todo incluido»                                       | P-08/P-09 y P-10 — todavía no hay lista cerrada de qué incluye/excluye ni si puede subir                           |
| 3       | «Buena parte del parque... entra así y queda impecable después de chapería»  | **P-36**, nueva — ninguna cifra ni evidencia del repositorio respalda ese resultado general                        |
| 4       | «No hay un número escondido al final»                                        | **P-37**, nueva — garantía de transparencia que nada en el repositorio compromete ni audita                        |
| 5       | «Verificamos que el vehículo... sea importable. Es lo primero que revisamos» | **P-38**, nueva — roza P-03/P-35 (qué paga el cliente antes del remate); el orden de verificación no está definido |
| 10      | «Coordinamos la entrega en el departamento que le quede cómodo»              | **P-39**, nueva — no hay cobertura geográfica ni logística de entrega definida en el repositorio                   |

El criterio no es "choca con una P bloqueante" — es que lo que el repositorio no respalda no está
validado, tenga o no una pregunta numerada detrás. Las filas 1, 2, 6, 7, 8 y 9 ya tenían una P
abierta que las cubre; las filas 3, 4, 5 y 10 no tenían ninguna, así que se abren cuatro nuevas
desde el siguiente número libre (P-35 era la última usada — no se reciclan números):

- **P-36** (fila 3) ¿Hay alguna proporción real (aunque sea aproximada) de vehículos con daño que
  terminan en condición impecable, o hay que reformular la afirmación para no prometer un resultado
  general? · respuesta: la proporción, o reformular · bloquea: la fila 3 de `web_faqs` (`/preguntas`)
  · mientras siga abierta: esa fila sigue despublicada.
- **P-37** (fila 4) ¿La empresa puede garantizar sin excepciones que el precio final coincide
  siempre con el publicado, o la afirmación depende de qué incluye el precio (P-08/P-09) y hay que
  acotarla? · respuesta: sin excepciones / depende, así · bloquea: la fila 4 de `web_faqs`
  · mientras siga abierta: ídem.
- **P-38** (fila 5) ¿La verificación de importabilidad ocurre efectivamente antes de cualquier
  cobro al cliente (relacionado con P-03/P-35), o hay que corregir el orden que describe esta
  respuesta? · respuesta: sí, antes / no, el orden real es este otro · bloquea: la fila 5 de
  `web_faqs` · mientras siga abierta: ídem.
- **P-39** (fila 10) ¿Hay cobertura de entrega confirmada en los nueve departamentos, o hay que
  acotar la afirmación a las zonas donde realmente se coordina? · respuesta: cobertura nacional /
  estas zonas · bloquea: la fila 10 de `web_faqs` · mientras siga abierta: ídem.

## 11. Índice de preguntas

El cuerpo de la sección 6 es la fuente; esta tabla se deriva de él. Si se desincronizan, **manda el
cuerpo**. Las respuestas se anotan bajo cada pregunta en su sección, no acá.

| #    | Pregunta                                     | Página               | Bloq. | Estado     |
| ---- | -------------------------------------------- | -------------------- | ----- | ---------- |
| P-01 | Hitos exactos del plazo de 45-70 días        | Términos             | ●     | abierta    |
| P-02 | Causales que extienden ese plazo             | Términos             | ●     | abierta    |
| P-03 | Qué paga el cliente antes del remate         | Términos             | ●     | respondida |
| P-04 | Si no se gana, ¿se devuelve el 100 %?        | Términos             | ●     | abierta    |
| P-05 | Plazo de esa devolución                      | Términos             |       | abierta    |
| P-06 | ¿Hay contrato escrito?                       | Términos             | ●     | respondida |
| P-07 | ¿Es de adhesión aprobado?                    | Términos             |       | abierta    |
| P-08 | Qué incluye «Puesto en Bolivia»              | Términos             | ●     | abierta    |
| P-09 | Qué queda fuera y paga el cliente            | Términos             | ●     | abierta    |
| P-10 | ¿El rango puede subir después?               | Términos             |       | abierta    |
| P-11 | ¿Hay garantía sobre el vehículo?             | Términos             |       | abierta    |
| P-12 | ¿Puede desistir tras ganar la subasta?       | Términos             |       | abierta    |
| P-13 | Retención de `web_events`                    | Privacidad           | ●     | respondida |
| P-14 | Retención de `web_contact_requests`          | Privacidad           | ●     | respondida |
| P-15 | ¿Se puede borrar un `visitor_token`?         | Privacidad           | ●     | respondida |
| P-16 | Plazo de respuesta a un pedido de derechos   | Privacidad           |       | respondida |
| P-17 | Quién lo ejecuta                             | Privacidad           |       | respondida |
| P-18 | Consentimiento de los testimonios            | Privacidad           |       | cerrada    |
| P-19 | Alcance de ese consentimiento                | Privacidad           |       | resuelta   |
| P-20 | Región de Supabase y Vercel                  | Privacidad           |       | abierta    |
| P-21 | Qué lleva el `mensajePrearmado`              | Privacidad           |       | abierta    |
| P-22 | Aviso al asesor que se va                    | Privacidad           |       | abierta    |
| P-23 | ¿Renombrar la cookie o publicar `visitante`? | Cookies              | ●     | respondida |
| P-24 | ¿Puede la política fijar un número de días?  | Cookies              |       | abierta    |
| P-25 | ¿Se declara WCAG 2.2 AA?                     | Accesibilidad        |       | respondida |
| P-26 | Plazo de respuesta a una barrera             | Accesibilidad        |       | respondida |
| P-27 | Razón social exacta                          | Aviso legal          | ●     | abierta    |
| P-28 | NIT                                          | Aviso legal          | ●     | abierta    |
| P-29 | Domicilio legal                              | Aviso legal          | ●     | abierta    |
| P-30 | Matrícula de comercio                        | Aviso legal          |       | abierta    |
| P-31 | Titular del dominio                          | Aviso legal          | ●     | abierta    |
| P-32 | Licencia de importador                       | Aviso legal          |       | abierta    |
| P-33 | ¿Se aprueban los cinco slugs?                | Rutas                | ●     | respondida |
| P-34 | ¿Está disponible el contrato firmado?        | Términos             | ●     | respondida |
| P-35 | Qué determina el anticipo en cada operación  | Términos             |       | abierta    |
| P-36 | Evidencia de "impecable después de chapería" | Preguntas frecuentes |       | abierta    |
| P-37 | Sostener "no hay número escondido al final"  | Preguntas frecuentes |       | abierta    |
| P-38 | Orden real de la verificación de importable  | Preguntas frecuentes |       | abierta    |
| P-39 | Cobertura de entrega por departamento        | Preguntas frecuentes |       | abierta    |

`●` bloquea su página.

**Nueve bloqueantes siguen abiertas** — P-01, P-02, P-04, P-08, P-09, P-27, P-28, P-29 y P-31. Bajó
de las diez de la auditoría anterior porque **P-33 se respondió** (2026-09-12): el dueño aprobó los
cinco slugs tal como estaban propuestos, así que deja de bloquear las cinco rutas y el pie. Antes
había bajado de las doce de la auditoría previa porque P-03 y P-06 ya se respondieron en esta sesión
(2026-09-10), sumadas a P-13, P-14 y P-15 respondidas en la sesión previa. **P-18 está cerrada**
(2026-09-11): ya no bloquea nada de este documento, porque el `WHERE` de `web.testimonios` en el
CRM pasó a exigir consentimiento registrado, así que la vista misma no puede devolver a alguien sin
permiso. Que la sección de testimonios todavía no se pueda construir es un hecho aparte, de datos y
no de consentimiento — la vista devuelve cero filas hasta que exista la interfaz de carga del punto
7 de `PENDIENTES-CRM.md`, y eso queda anotado en `docs/PENDIENTES.md`, no en este índice. **P-34, nueva esta
sesión, también se respondió y sigue marcada bloqueante**: el contrato firmado es insumo
obligatorio de Términos y hoy no está disponible — la página no se escribe hasta que la empresa lo
entregue. Tres de las diez que siguen abiertas —**P-27, P-28 y P-31**— bloquean las cinco páginas a
la vez: sin razón social, NIT y titular no hay ninguna página publicable. Son también las más
fáciles de responder, así que conviene pedirlas primero y por separado.

**Los números no se reciclan.** Si una pregunta muere, queda como `descartada` con su motivo; una
nueva toma el siguiente libre aunque quede fuera de orden temático. Renumerar invalida respuestas
que van a llegar días después de escrito esto.

## 12. Antes de publicar

1. **Ninguna de las cinco pasó por abogado.** `.claude/rules/legales.md:73-76` lo exige antes del
   lanzamiento y pide que la falta quede dicha en `docs/PENDIENTES.md`. Lo que salga de la sección 5
   marcado `[fuera de alcance]` o `[sin verificar]` es exactamente lo que hay que llevarle.
2. **Cargar `legal_business_name` y `tax_id` en `public.web_settings`** antes de publicar. Hoy están
   en NULL y las cinco páginas mostrarían el aviso de dato faltante. Ya hay formulario para esto en
   el CRM (`/configuracion/sitio-web`, ver `docs/LANZAMIENTO.md` §1) — no hace falta el `UPDATE` a
   mano, aunque sigue siendo una alternativa válida.
3. **P-18 y P-19 están cerradas, y la pantalla de testimonios ya existe** —
   `/configuracion/sitio-web/testimonios`, `PENDIENTES-CRM.md` punto 7, resuelto. Lo que falta
   no es interfaz: es que alguien cargue ahí un testimonio real con su consentimiento —
   `web.testimonios` devuelve cero filas hasta entonces.
4. **Decidir P-15 como producto, no como redacción.** Si no hay forma de borrar, o se construye, o
   la política declara un procedimiento manual con un responsable y un plazo reales.
5. La política de cookies **se revisa en el mismo commit** que cualquier cambio que ponga, quite o
   cambie una cookie. Un banner nuevo sin actualizarla convierte la página en una declaración falsa.

## Lo que este documento no cubre

- El texto de las páginas. No se redactó ninguna, a propósito.
- La retención real de datos: respondida en P-13/P-14. El mecanismo que la implemente (los `pg_cron`
  nuevos) va en el repositorio del CRM, no en este — descrito en `PENDIENTES-CRM.md`. Las
  migraciones `20260901*` que este documento citaba antes ya no existen: fueron aplastadas en
  `supabase/migrations/20260907123007_remote_schema.sql`; lo que describe el esquema hoy es
  `web-publica.md`, ambos del repositorio `ip`.
- El contenido del `mensajePrearmado`, que redacta el CRM.
- Qué guarda `portal_snapshot`: devuelve `Json` opaco y el portal es fase 4.
- Los registros de IP de Vercel y Supabase. El código de la aplicación no lee ninguna IP, pero los
  proveedores registran igual. Es P-20 en parte, y criterio del abogado en el resto.
