#!/usr/bin/env bash
# Anillo 1 — corre después de cada Edit/Write.
#
# Lintea SOLO el archivo tocado. No corre `tsc`: un typecheck completo por cada
# edición hace la sesión insoportable, y ese es trabajo del anillo 2 (verificar.sh).
#
# Si falla, escribe el error en STDERR y sale con código 2. Ese es el canal que
# Claude recibe: con exit 2, stdout se descarta y stderr vuelve al modelo. Por
# eso corrige solo, con el contexto todavía caliente — que es todo el punto de
# este hook: corregir ahora, no tres prompts después.
set -uo pipefail

RAIZ="${CLAUDE_PROJECT_DIR:-$(pwd)}"
cd "$RAIZ" || exit 0

ENTRADA="$(cat)"
ARCHIVO="$(printf '%s' "$ENTRADA" | node -e '
  let s="";
  process.stdin.on("data",d=>s+=d).on("end",()=>{
    try { const j=JSON.parse(s); process.stdout.write(j?.tool_input?.file_path ?? ""); }
    catch { process.stdout.write(""); }
  });
' 2>/dev/null)"

[ -z "$ARCHIVO" ] && exit 0
[ -f "$ARCHIVO" ] || exit 0

bloquear() {
  # STDERR + exit 2: es lo que vuelve al modelo. Un JSON en stdout con exit 2
  # se descarta, y el bloqueo queda mudo.
  printf '%s\n' "$1" >&2
  exit 2
}

case "$ARCHIVO" in
  *.ts|*.tsx|*.mts|*.mjs|*.js|*.jsx)
    SALIDA="$(npx --no-install eslint --fix --max-warnings 0 "$ARCHIVO" 2>&1)" || \
      bloquear "ESLint falló en $ARCHIVO. Arreglalo antes de seguir:

$SALIDA"
    ;;
  *.css)
    SALIDA="$(npx --no-install prettier --check "$ARCHIVO" 2>&1)" || \
      npx --no-install prettier --write "$ARCHIVO" >/dev/null 2>&1
    ;;
  *.sql)
    # Las migraciones de este repositorio se aplican sobre la base de producción
    # del CRM. Una que no diga qué hace es una que nadie va a poder revisar.
    if ! head -n 12 "$ARCHIVO" | grep -qi "PRODUCCIÓN\|PRODUCCION"; then
      bloquear "La migración $ARCHIVO no lleva el aviso de producción en la cabecera.

Toda migración de supabase/migrations/publico/ se aplica sobre la base real del
CRM. Agregá en las primeras líneas el bloque de comentario que explica qué hace,
de qué otra migración depende, y el aviso de revisar antes de aplicar. Copiá el
formato de las migraciones que ya están ahí."
    fi
    ;;
esac

exit 0
