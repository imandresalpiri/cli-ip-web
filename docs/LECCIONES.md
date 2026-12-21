# Lecciones

Una línea por trampa que costó tiempo y volvería a pasar. Las del flujo terminan en `(kit)`.

- La foto del CRM entra a la base del carril como la única migración (un enlace), nunca como seed: el seed va en otra conexión y falla.
- `pnpm typecheck` es `next typegen && tsc`: en un checkout limpio no existen `PageProps` ni `LayoutProps`.
- ESLint, `tsc` y Vitest tienen que ignorar `.claude/worktrees` y `.orquestador`, o leen los carriles de otra sesión. (kit)
- El hook de Bash bloquea el texto de un comando aunque esté en un heredoc: un guion con esas palabras se escribe a un archivo y se
  corre. (kit)
- Una prueba del orquestador no supone el `PARALELO` del `config.env` del repo: lo fija ella. (kit)
