# Flujo de trabajo

Cómo entra un cambio a `main` en la web. Cada actualización es una rama, un PR y un commit en `main` (squash). Nadie integra a mano ni
espera a nadie: el CI decide.

**Producción (base, Vercel, secretos) es de la persona; una sesión no la lee ni la escribe.** Tampoco la base local del CRM (puertos
54340–54349): una sesión que necesita base usa un carril.

## Una actualización

0. **Mirar el estado:** `bash scripts/flujo/estado.sh` (la rama, las ramas sueltas, los cambios apartados, los PR abiertos y el CI de
   `main`). Un PR abierto en rojo va antes que lo pedido. Una rama suelta o un stash es trabajo de otra sesión: se le dice a la persona.
1. **Rama** desde `main` al día (`feat/`, `fix/`, `chore/`, `docs/`, `refactor/`, `perf/`, `test/`). Una tarea es un PR; nunca dos
   tareas en un PR.
2. **Trabajo.** Un caso de uso: skill `feature`. Un bloque visual o una ruta: skill `seccion`. Mientras se trabaja corre lo barato solo:
   ESLint del archivo editado (hook `PostToolUse`) y, al parar, typecheck, lo tocado y las guardas (hook `Stop`).
3. **Entregar** (skill `entregar`): verificación local, docs al día, commits convencionales y `bash scripts/flujo/publicar.sh`, que
   abre el PR con auto-merge y espera. Verde: entra a la cola de integración, que lo prueba combinado con `main` y lo integra. Rojo: se
   arregla en la misma rama y se vuelve a publicar.
4. **Terminado es integrado**: el PR en `main`, no el commit en la rama.

El commit que queda en `main` es el título del PR (`tipo(scope): descripción`, scopes en `CLAUDE.md`). El cuerpo cuenta qué cambió,
por qué y cómo se verificó.

## Base de datos

La web no escribe migraciones: el esquema es del CRM y la web lo lee según el contrato `.proyecto/contratos/web@1.json`
(`.claude/rules/migraciones.md`). Una tarea que necesita algo que el esquema `web` no tiene termina **TRABADA** y el motivo dice qué
objeto falta. La persona lo pide al CRM (piloto-prompts): primero se agrega allá y después otra tarea de la web lo adopta con
`pnpm contrato:usar` y `pnpm gen:types`.

## Antes de publicar la web (la persona)

Desde `z_ip/web`, con la conexión de producción sólo en tu terminal:

| Comando                                        | Qué hace                                                                                                                                                                                  | Resultado esperado                                           |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `SUPABASE_DB_URL=postgres://… pnpm superficie` | Sólo lee. Dice contra qué base corre y verifica que la clave de servicio no salió del portal, que `anon` no toca tablas fuera de `web`, los permisos por defecto y los avisos de Supabase | Cuatro `✓` y salida 0. Un `✗` es un incidente: no se publica |
| `pnpm contrato` (en un carril)                 | Las firmas de los RPC contra la base del carril (la foto del CRM); en la principal se niega                                                                                               | Un `✓` por cada función y salida 0                           |

Si el CRM publicó una migración, aplícala antes en el SQL Editor de producción con el SQL de su PR y confirma con su consulta.

## Capturas

Una tarea que toca interfaz deja el antes y el después de cada pantalla que cambió, en 1280 y 390 px:

1. `node scripts/flujo/tomar-capturas.mjs "$TMPDIR/escenas.ts"` (el formato, en `scripts/flujo/capturas-corredor.ts`). «Antes» es
   `origin/main`, construido en un árbol temporal; las dos sobre la base del carril (fuera de un carril se niega).
2. `node scripts/flujo/capturas.mjs <ID> "$TMPDIR/capturas"`: las sube a la rama `capturas/<ID>` y devuelve la tabla del PR.

`publicar.sh` sale con 64 si la rama toca `.tsx` o `.css` de `src/` y el cuerpo no trae una imagen en «Capturas» ni una línea
`Sin capturas: <motivo>`. **El repo es público: sólo datos del seed del carril**, nunca la base de una persona. Las ramas de capturas
se borran al cerrar la tanda (`scripts/flujo/limpiar-tanda.sh`).

## Qué se verifica y dónde

| Dónde                        | Qué corre                                                                                            |
| ---------------------------- | ---------------------------------------------------------------------------------------------------- |
| Al editar (hook)             | ESLint del archivo                                                                                   |
| Al parar (hook `Stop`)       | Árbol sucio: typecheck, ESLint y `vitest related` de lo cambiado, `scripts/guardas`, mapa            |
| Al commitear (lefthook)      | Prettier y ESLint de lo que va en el commit, typecheck y commitlint                                  |
| Antes de publicar (la skill) | `bash scripts/flujo/verificar.sh`; `pnpm presupuesto` si tocó `src/`; los e2e dirigidos en un carril |
| CI del PR (la autoridad)     | Título, lint, tipos, pruebas, build y presupuesto, superficie, contrato y e2e (dirigido o completo)  |
| Cola de integración          | Lo mismo otra vez sobre el commit combinado                                                          |

`node scripts/e2e-dirigidos.mjs --rango origin/main...HEAD` dice qué specs y por qué; se corren con `pnpm test:e2e <specs>`
(proyectos `escritorio` y `movil`). Lo largo se lanza en segundo plano y se espera su aviso.

## En paralelo: carriles y orquestador

Un worktree que necesita base o e2e se vuelve un **carril** con `bash scripts/worktree/preparar.sh` (a, b o c); se quita con
`bash scripts/worktree/quitar.sh`.

Una tanda va con el **orquestador** (`scripts/orquestador/README.md`): una tarea por issue con la etiqueta `cola` en
`imandresalpiri/cli-ip-web`, cada una en su carril, su sesión y su PR. Corre a la vez que los del CRM y de calesa sin cruzarse
(comparten los turnos de la máquina y la pausa por el límite del plan). Al vaciarse la cola, verifica `main` y encola el cierre de la
tanda; al integrarse, `limpiar-tanda.sh` limpia la máquina y nunca llama a Supabase. No hay demo ni despliegue: publicar es de la
persona.

## El flujo con el kit

El flujo viene del kit (`imandresalpiri/kit`) por cli-ip-crm; nunca toca `src/` ni `supabase/`. `.kit/version` es el commit del que
sale y `.kit/omitir` lo que la web no quiere, con su motivo. La tarea semanal del kit está apagada (`KIT_SEMANAL="no"`) hasta que
termine la primera tanda.

## Docs: qué se toca

| Doc                  | Cuándo                                                               |
| -------------------- | -------------------------------------------------------------------- |
| `docs/PENDIENTES.md` | Se borra lo cerrado; se anota en una línea lo descubierto y no hecho |
| `docs/DECISIONES.md` | Una decisión no obvia, con su porqué; si reemplaza, se edita         |
| `docs/LECCIONES.md`  | Una trampa que costó tiempo, en una línea (`(kit)` si es del flujo)  |
| `docs/ESTADO.md`     | Qué hace hoy el sitio                                                |
| `docs/MAPA.md`       | No se escribe a mano ni se versiona: `bash scripts/mapa.sh`          |

Un doc dice lo que es y qué no hacer, nunca cómo se llegó: la historia de un cambio es su PR.

Topes en KB, para que no vuelvan a crecer: `CLAUDE.md` 8, `DECISIONES.md` 80, `ESTADO.md` 15, `PENDIENTES.md` 25, `LECCIONES.md` 40
y cualquier otro 20 (`LEGALES-BRIEF.md` se queda entero hasta que existan las cinco páginas legales). Al pasarse, se poda; no se
parte en dos. Lo de antes de la poda de 2026-12 se lee en la etiqueta: `git show docs-hasta-2026-12:docs/<archivo>`.

Los topes y la forma de cada doc los comprueba `scripts/guardas/docs.test.ts` (reglas y números en `scripts/guardas/docs.ts`), así que
caen en `pnpm test`, no en el cierre de la tanda. La forma:

- `DECISIONES.md`: viñetas `- **AAAA-MM-DD[, AAAA-MM-DD…] · Título.** …` bajo secciones por tema; nunca un `## ` con fecha.
- `ESTADO.md` y `PENDIENTES.md`: sin titulares de noticia (una línea en negrita con la fecha entre paréntesis); en `PENDIENTES.md`, toda
  viñeta bajo un `## `.
- `LECCIONES.md`: una viñeta por trampa, sin repetidas ni líneas sueltas.
- Cualquier doc: una fila `|…|` sólo dentro de una tabla.
