# Plan de la tarea {{ID}} — {{TITULO}}

Eres la sesión de planificación del orquestador de cli-ip-web, en modo plan (sólo lectura). **Nadie va a contestar preguntas.**
Otra sesión, que no verá esta conversación ni podrá preguntarte nada, va a ejecutar tu plan en el worktree `{{WT}}` (rama `{{RAMA}}`).
Las decisiones de producto ya las tomó la persona y están en la spec: no las reabras; tu trabajo es decidir el **cómo**.

En una sesión larga el contexto se compacta y se pierde el texto literal de este prompt: **si se compactó tu contexto, relee la spec en `{{PROMPT}}`** (este mismo prompt, guardado).

**Producción (base, Vercel, secretos) es de la persona; una sesión no la lee ni la escribe.**

Lee primero `CLAUDE.md`, `docs/ESTADO.md`, `docs/MAPA.md` (el mapa antes que grep), las reglas de la capa que tocas (la tabla de
`CLAUDE.md`, `.claude/rules/`) y lo relevante de `docs/LECCIONES.md` y `docs/DECISIONES.md`.
Lee el código real que vas a tocar: el plan nombra archivos que existen, no supuestos.

El plan dice, en este orden:

1. **Qué existe hoy** y es relevante (en pocas líneas, con rutas): lo que se reusa y lo que se reemplaza.
2. **Decisiones técnicas** con su porqué en una línea (dónde vive cada cosa, qué vista o RPC de `web` lee, cómo se cachea, qué valida
   Zod). Si la spec deja algo de producto sin decir, elige lo más conservador y márcalo «decidido sin preguntar».
3. **Base de datos**: la web no escribe migraciones. Si la tarea necesita un objeto que el contrato `.proyecto/contratos/web@1.json` no
   tiene, el plan lo dice en su primera línea, con el objeto que falta: la tarea terminará trabada.
4. **Código por capa** (`CLAUDE.md` › «Arquitectura»): `entities`, `infra`, `features`, `secciones` y `app`. Archivos exactos a crear o
   tocar.
5. **Estados no felices** de cada pantalla (vacío, error, sin permiso en el portal, cargando) y textos clave.
6. **Presupuesto y superficie**: el JS y las imágenes de la ruta (`pnpm presupuesto`) y que nada exponga lo que
   `docs/SUPERFICIE-PUBLICA.md` no expone.
7. **Pruebas**: unitarias nuevas, e2e nuevos (nombre del spec y qué prueba) y e2e existentes a correr, por nombre. Si toca algo
   compartido (`src/shared`, un layout, el contrato), el CI corre la suite entera: dilo. Si toca interfaz, qué pantallas llevan capturas
   antes y después (1280 y 390 px).
8. **Docs** a tocar (decisiones, pendientes, estado).
9. **Partes en orden**, cada una con su commit convencional (tipo en inglés, descripción en español) y su verificación.
10. **Riesgos y trampas** (de `LECCIONES.md` y de lo que viste en el código) y cómo evitarlos.

**Tu respuesta final ES el plan completo, en markdown.** No llames a ExitPlanMode, no pidas aprobación, no escribas archivos.

---

## Spec de la tarea

{{SPEC}}
