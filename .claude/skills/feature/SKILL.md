---
name: feature
description: Implementa un caso de uso completo de la web respetando las capas, con tests y el estado al día. Úsala cuando pidan un caso de uso o un flujo nuevo (para un bloque visual o una ruta, `seccion`).
argument-hint: '<qué tiene que poder hacer quién>'
---

# /feature $ARGUMENTS

1. **Orientarte sin explorar.** Lee `docs/ESTADO.md` y `docs/MAPA.md` (lo genera `bash scripts/mapa.sh`), y busca con grep en
   `docs/LECCIONES.md` y `docs/DECISIONES.md` lo del tipo de cambio. Recién después abre código, y sólo el que el mapa señala. Trabaja
   en una rama (`docs/FLUJO.md`).
2. **Ubicarla.** `CLAUDE.md` › «Arquitectura»: el caso de uso vive en `src/features/<feature>/` (`componentes/`, `acciones/`,
   `esquemas/`). Lee las reglas de `.claude/rules/` de cada capa que toques: son de lectura obligatoria (`portal.md`, entera).
3. **Datos.** Sólo vistas y RPC del esquema `web`, según el contrato `.proyecto/contratos/web@1.json`; qué no sale nunca, en
   `docs/SUPERFICIE-PUBLICA.md`.
   Si falta un objeto, **para**: la web no escribe migraciones; se pide como tarea del CRM.
4. **Implementar** por capas: `entities/` (tipos y reglas puras, con test) → `infra/repositorios/` (`'use cache'`, `cacheTag`,
   `cacheLife`) → `features/` (acciones con Zod) y `secciones/` → `app/`, que decide qué implementación se inyecta. Precios sólo por
   `shared/precio.ts`. Todo el copy sale de Server Components.
5. **Estados de pantalla.** Cargando, vacío, error y sin permiso (portal). Sin eso no está terminada.
6. **Memoria.** `docs/ESTADO.md` si cambió lo que el sitio hace; decisión no obvia → `docs/DECISIONES.md`; trampa → `docs/LECCIONES.md`.
7. **Cerrar** con la skill `entregar`. Reporta qué quedó, qué descubriste y qué no hiciste a propósito.
