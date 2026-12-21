#!/usr/bin/env bash
# Anillo 1 — corre después de cada Edit/Write.
#
# Lintea SOLO el archivo tocado. No corre `tsc`: un typecheck completo por cada
# edición hace la sesión insoportable, y ese es trabajo del anillo 2 (verificar-al-terminar.sh).
#
# Si falla, escribe el error en STDERR y sale con código 2. Ese es el canal que
# Claude recibe: con exit 2, stdout se descarta y stderr vuelve al modelo. Por
# eso corrige solo, con el contexto todavía caliente — que es todo el punto de
# este hook: corregir ahora, no tres prompts después.
set -uo pipefail

# Corre en el repo de `cwd` de la entrada y no en `${CLAUDE_PROJECT_DIR}`, que no sigue a un worktree (un carril).
ENTRADA=$(cat)
CWD=$(printf '%s' "$ENTRADA" | jq -r '.cwd // empty' 2>/dev/null)
cd "${CWD:-${CLAUDE_PROJECT_DIR:-.}}" || exit 0
RAIZ_REPO=$(git rev-parse --show-toplevel 2>/dev/null) && { cd "$RAIZ_REPO" || exit 0; }
ARCHIVO=$(printf '%s' "$ENTRADA" | jq -r '.tool_input.file_path // empty' 2>/dev/null)

[ -z "$ARCHIVO" ] && exit 0
[ -f "$ARCHIVO" ] || exit 0

# Sólo lo de este repo: un archivo de afuera (el plan, el scratchpad, otro proyecto) no tiene nuestra configuración de ESLint.
# Se comparan rutas reales, para que un enlace simbólico no engañe.
RAIZ=$(pwd -P)
REAL="$(cd "$(dirname "$ARCHIVO")" 2>/dev/null && pwd -P)/$(basename "$ARCHIVO")"
case "$REAL" in
  "$RAIZ"/*) ;;
  *) exit 0 ;;
esac

bloquear() {
  # STDERR + exit 2: es lo que vuelve al modelo. Un JSON en stdout con exit 2
  # se descarta, y el bloqueo queda mudo.
  printf '%s\n' "$1" >&2
  exit 2
}

case "$ARCHIVO" in
  *.ts|*.tsx|*.mts|*.mjs|*.js|*.jsx)
    SALIDA="$(npx eslint --max-warnings 0 --no-warn-ignored --fix "$ARCHIVO" 2>&1)" || \
      bloquear "ESLint falló en $ARCHIVO. Arreglalo antes de seguir:

$SALIDA"
    ;;
  *.css)
    SALIDA="$(npx --no-install prettier --check "$ARCHIVO" 2>&1)" || \
      npx --no-install prettier --write "$ARCHIVO" >/dev/null 2>&1
    ;;
  .proyecto/contratos/* | */.proyecto/contratos/*)
    # La copia fijada del contrato y la foto del esquema son del CRM: se traen enteras con `pnpm contrato:usar` desde su main, nunca
    # se parchan acá. Si la foto no levanta, el arreglo es una tarea del CRM.
    bloquear "$ARCHIVO es la copia fijada de lo que publicó el CRM: no se edita a mano. Si hace falta otra versión, se trae del main del CRM; si la foto no levanta, el arreglo es una tarea del CRM."
    ;;
  */supabase/migrations/* | supabase/migrations/*)
    # Lo único que hay ahí es el enlace a la foto del CRM (scripts/guardas/migraciones.test.ts).
    bloquear "La web no escribe migraciones: el esquema es del CRM. Un cambio de base se pide como tarea del CRM (.claude/rules/migraciones.md). En supabase/migrations/ sólo va el enlace a la foto fijada."
    ;;
  *.sql)
    # El único .sql de la web es supabase/seed.sql, los datos de la base de un carril y del CI. Son inventados: ni un nombre, teléfono
    # o correo de una persona real, ni un VIN. La cabecera lo dice, y quien lo edite lo lee.
    if ! head -n 12 "$ARCHIVO" | grep -qi "inventad"; then
      bloquear "$ARCHIVO no dice en su cabecera que sus datos son inventados.

El seed de la web es la base de los carriles y del CI. Agregá en las primeras líneas
el comentario que dice qué siembra y que todo (nombres, teléfonos, correos, VIN) es
inventado: ningún dato de una persona real ni de producción."
    fi
    ;;
esac

exit 0
