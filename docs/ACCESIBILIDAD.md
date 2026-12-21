# Accesibilidad

El insumo de `/legales/accesibilidad`. No declara conformidad: dice qué se auditó, con qué método,
qué se garantiza hoy y qué sigue incumplido. Quien toque esa página parte de acá.

## La auditoría

**2026-09-10**, sobre `/`, `/vehiculos`, una ficha, `/asesores`, un perfil de asesor,
`/legales/cookies` y `/legales/privacidad`, con datos de la semilla. **Es anterior al rediseño «Hoja
de remate»**: las pantallas, los componentes y la paleta cambiaron desde entonces, y la auditoría
completa no se repitió.

Método, en tres capas:

1. **axe-core sobre Chromium** con las reglas `wcag2a/aa`, `wcag21a/aa` y `wcag22aa` (dependencia
   temporal, no está en `package.json`).
2. **Revisión manual** de cada sección: encabezados, `<label>`, estados vacíos y de error.
   `heading-order` no está en las reglas WCAG de axe: solo esta capa lo ve.
3. **Contraste sobre el píxel renderizado**, no sobre el valor del token.

## Lo que se garantiza hoy

- **Contraste de los tokens**: `src/shared/contraste-tokens.test.ts` lo recalcula desde
  `design/tokens.css` en cada `pnpm test`. `--tenue` (texto secundario) cumple 4.5:1 y `--cota`
  (borde de controles) 3:1, con poco margen: cualquier ajuste va más oscuro. `--linea` y `--linea-2`
  son decorativas y no sirven de borde de un control.
- **Saltar al contenido**: primer elemento enfocable de todas las rutas (2.4.1).
- **Área táctil** de al menos 24×24 px (2.5.8), también en los enlaces de cabecera y pie.
- **Diálogos** (confirmación de contacto, drawer): `<dialog>` nativo con `showModal()`, que da trampa
  de foco, fondo inerte y cierre con `Escape`; el foco vuelve al botón que abrió.
- **Teclado**: el recorrido de contacto completo tiene e2e (`e2e/recorrido-contacto.spec.ts`).

Dos trampas que ya costaron una falla de contraste: `.etiqueta` fija color fuera de `@layer` y le
gana a las utilidades de Tailwind (hace falta el `!`); y un número de contraste escrito en un
comentario no es una medición.

## Incumplido o pendiente

- **Facebook y TikTok del perfil de asesor son texto, no enlaces**
  (`src/secciones/perfil-asesor/contacto-asesor.tsx`).
- **Los títulos de las tarjetas de vehículo no son encabezados.** No falla un criterio numerado (la
  lista ya comunica la agrupación), pero con encabezados se navegaría mejor con lector de pantalla.

## No evaluado

- Lectores de pantalla reales (NVDA, VoiceOver, TalkBack).
- Zoom de texto al 200 % y 400 %, y reflow (1.4.4, 1.4.10).
- Teclado de punta a punta fuera del contacto: filtros, galería, comparador y pie.
- Estados vacíos y de carga, en vivo y con axe.
- `prefers-reduced-motion` activado de verdad en un sistema operativo.
- Las rutas y los componentes posteriores al 2026-09-10.

## Por qué P-25 no cambia de respuesta

P-25 (`docs/LEGALES-BRIEF.md`) es «objetivo declarado» y no cambia al cerrar hallazgos, por dos
razones: una herramienta
automática detecta solo una parte de los problemas, y no hubo auditoría independiente (auditó quien
escribió el código). Declarar conformidad exige las dos cosas: cobertura real y un auditor que no sea
juez de su propio trabajo. Hasta entonces la página dice el objetivo (WCAG 2.2 AA), no un logro.

## Cómo se reporta una barrera

Por WhatsApp, al número de `web.ajustes.whatsapp`. Responde atención al cliente en un máximo de 15
días hábiles (responder el reporte, no necesariamente resolver la barrera): el mismo canal y plazo
que los pedidos sobre datos personales (P-16).
