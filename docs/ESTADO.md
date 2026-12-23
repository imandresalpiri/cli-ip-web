# Estado

Sitio público de El Importador de vehículos: vitrina del inventario (subasta EE. UU., China y oficina), contacto por turno
con un asesor y acceso de solo lectura del cliente a su expediente, sobre el Supabase del CRM. Ningún vehículo con la subasta
cerrada se muestra en ningún lado. Claude Code lo actualiza al cerrar cada tarea y `piloto-prompts` lo lee: corto y cierto, sin
historia.

## Rutas

| Ruta                                              | Qué hace                                                                                                                                                                                                                                                             |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                               | Hero, reloj y tablero de subastas, hoja de condición, stock, proceso, orígenes y equipo                                                                                                                                                                              |
| `/vehiculos`                                      | Catálogo con filtros, búsqueda, orden, tres vistas, paginación y bandeja de comparación                                                                                                                                                                              |
| `/vehiculos/[origen]/[slug]`                      | Ficha: fotos, datos técnicos, daños (EE. UU.), precio, contacto y lotes parecidos; si ya no existe, otros vehículos y un asesor. Con `?asesor=<handle>` (se abrió desde un perfil) dice «Te atiende {nombre}» y contacta directo a esa persona; sin él, va a la cola |
| `/comparar`                                       | Dos o tres lotes lado a lado (`noindex`)                                                                                                                                                                                                                             |
| `/asesores`, `/a/[handle]`                        | Asesores, y perfil con su inventario y contacto directo                                                                                                                                                                                                              |
| `/como-funciona`, `/preguntas`                    | El proceso, y las preguntas frecuentes que carga el CRM                                                                                                                                                                                                              |
| `/guias`, `/guias/[slug]`                         | Guías escritas en el CRM                                                                                                                                                                                                                                             |
| `/legales/privacidad`, `cookies`, `accesibilidad` | Las tres páginas legales publicadas                                                                                                                                                                                                                                  |
| `/mi-vehiculo` y sus rutas                        | Portal: ingreso con código y clave, cambio obligatorio de clave, expediente y documentos                                                                                                                                                                             |
| `/api/revalidar`                                  | El CRM purga el caché por etiqueta                                                                                                                                                                                                                                   |
| `sitemap.xml`, `robots.txt`, `opengraph-image`    | SEO                                                                                                                                                                                                                                                                  |

## Qué no existe

- `/legales/terminos` ni `/legales/aviso-legal`: faltan datos que sólo da el dueño (`docs/LEGALES-BRIEF.md`).
- Testimonios: el sitio no los muestra.
- Banner de consentimiento, GA4, píxel de Meta y píxel de TikTok. La única medición es la propia
  (`web.registrar_evento`), y no envía `contacto_click`.

## Fase

- 0, 1 y 2 (base, home y contacto, catálogo y ficha): hechas, salvo el evento `contacto_click` y Search Console.
- 3 (contenido): parcial; faltan testimonios, términos y aviso legal.
- 4 (portal): hecha.
- 5 (medición y lanzamiento): sin empezar, fuera de la medición propia y la auditoría de `docs/ACCESIBILIDAD.md`.

## Dónde mirar

- Lo vivo: `docs/PENDIENTES.md`.
- Por qué es así: `docs/DECISIONES.md`.
- Trampas: `docs/LECCIONES.md`.
- Capas: `docs/ARQUITECTURA.md`.
- Puesta en producción: `docs/LANZAMIENTO.md`.
- Qué expone el backend: `docs/SUPERFICIE-PUBLICA.md`.
