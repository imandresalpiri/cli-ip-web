#!/usr/bin/env bash
# Decide si corre el e2e en CI (`.github/workflows/ci.yml`, job `cambios`). Imprime una línea para $GITHUB_OUTPUT:
#
#   e2e=true|false    el e2e en bloques: el cambio toca código, la base del carril, e2e, scripts o la configuración que los mueve, y el
#                     evento lo pide (pull_request, merge_group y workflow_dispatch; no push a main, que ya pasó por la cola). Qué specs
#                     corre lo decide después scripts/e2e-dirigidos.mjs.
#
# El Nivel 1 (lint, tipos, pruebas, build y presupuesto), la superficie y el contrato corren siempre: son baratos y no dependen del diff.
#
# Entradas (variables): EVENTO (push | pull_request | merge_group | workflow_dispatch), ANTES (`github.event.before`), BASE_PR
# (`github.event.pull_request.base.sha`) y DESPUES (por defecto HEAD). La razón va a stderr, para el log del job.
#
# `merge_group` (la cola de integración) no trae la base del PR: el grupo integra con squash, así que lo que trae el PR es
# DESPUES^1...DESPUES y se decide lo mismo que pidió el PR.
#
# Ante la duda corre todo: sin commit de comparación (push de una rama nueva, `before` en ceros), con un commit que el clon no
# tiene (un clon superficial: el job pide `fetch-depth: 0`; un push forzado) o si `git diff` falla. Un `.md` no cuenta como código
# (salvo en `scripts/` y `.github/`, que el código lee al correr). Viene del kit por cli-ip-crm; se prueba en `scripts/ci-cambios.test.ts`.
set -uo pipefail

PATRON_E2E='^(src/|supabase/|e2e/|scripts/|\.github/|public/|package\.json$|pnpm-lock\.yaml$|playwright\.config\.ts$|next\.config\.ts$|tsconfig\.json$|postcss\.config\.[cm]?js$|\.nvmrc$|\.proyecto/)'
PATRON_DOCUMENTO='\.md$'
PATRON_LEIDO_AL_CORRER='^(scripts|\.github)/'
CEROS=0000000000000000000000000000000000000000
EVENTO="${EVENTO:-}"

# salir <e2e-si-el-evento-lo-pide> <motivo>
salir() {
  local e2e="$1" motivo="$2"
  if [ "$EVENTO" = push ]; then e2e=false; fi
  echo "e2e=$e2e"
  echo "cambios: e2e=$e2e ($motivo)" >&2
  exit 0
}

# Los archivos de la lista que calzan con el patrón y no son un `.md` que el código no lee.
de_codigo() {
  local codigo leidos
  codigo=$(grep -E "$1" <<<"$2" | grep -vE "$PATRON_DOCUMENTO" || true)
  leidos=$(grep -E "$1" <<<"$2" | grep -E "$PATRON_DOCUMENTO" | grep -E "$PATRON_LEIDO_AL_CORRER" || true)
  if [ -n "$codigo$leidos" ]; then echo true; else echo false; fi
}

case "$EVENTO" in
  push) desde="${ANTES:-}" ;;
  pull_request) desde="${BASE_PR:-}" ;;
  merge_group) desde=$(git rev-parse -q --verify "${DESPUES:-HEAD}^1" 2>/dev/null) ;;
  *) salir true "evento «${EVENTO:-ninguno}»: corre todo" ;;
esac
hasta="${DESPUES:-HEAD}"

if [ -z "$desde" ] || [ "$desde" = "$CEROS" ]; then
  salir true "sin commit de comparación"
fi
if ! git cat-file -e "${desde}^{commit}" 2>/dev/null; then
  salir true "el clon no tiene ${desde:0:12} (¿superficial o push forzado?)"
fi
if ! archivos=$(git diff --name-only --no-renames "${desde}...${hasta}" 2>/dev/null); then
  salir true "git diff ${desde:0:12}...${hasta} falló"
fi

salir "$(de_codigo "$PATRON_E2E" "$archivos")" "$(grep -c . <<<"$archivos" || true) archivos tocados"
