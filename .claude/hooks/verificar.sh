#!/usr/bin/env bash
# Anillo 2 — corre cuando Claude cree que terminó.
#
# Typecheck completo, lint completo, tests, y la verificación de que la service
# key no se escapó del módulo del portal. Si algo falla, escribe el detalle en
# STDERR y sale con 2 — ese es el canal que vuelve al modelo — y Claude sigue
# trabajando en vez de devolver trabajo roto.
#
# Esto es lo que convierte «creo que terminé» en «verificado que terminé».
#
# ⚠️ Tope anti-bucle: si falla dos veces seguidas con exactamente el mismo error,
#    deja pasar y reporta, para que decida un humano. Un hook Stop que falla
#    siempre deja a Claude dando vueltas.
set -uo pipefail

RAIZ="${CLAUDE_PROJECT_DIR:-$(pwd)}"
cd "$RAIZ" || exit 0

MARCA="$RAIZ/.claude/.ultimo-fallo"

reportar() {
  printf '%s\n' "$1" >&2
}

FALLOS=""

# 1. Typecheck
if ! SALIDA_TS="$(pnpm run --silent typecheck 2>&1)"; then
  FALLOS="${FALLOS}
── typecheck ──
${SALIDA_TS}
"
fi

# 2. Lint completo
if ! SALIDA_LINT="$(pnpm run --silent lint 2>&1)"; then
  FALLOS="${FALLOS}
── lint ──
${SALIDA_LINT}
"
fi

# 3. Tests
if ! SALIDA_TEST="$(pnpm run --silent test 2>&1)"; then
  FALLOS="${FALLOS}
── tests ──
${SALIDA_TEST}
"
fi

# 4. Los secretos del portal no salen de su módulo (service key y la firma
#    de la cookie de sesión del cliente).
#    Es la única regla de seguridad de este repositorio que un lint no puede
#    expresar, así que vive acá.
FUGA="$(grep -rn "SERVICE_ROLE\|service_role\|SERVICE_KEY\|CLIENT_SESSION_SECRET\|sb_secret" src/ \
          --include='*.ts' --include='*.tsx' 2>/dev/null \
          | grep -v '^src/infra/supabase/portal/' || true)"
if [ -n "$FUGA" ]; then
  FALLOS="${FALLOS}
── secreto del portal fuera de src/infra/supabase/portal/ ──
${FUGA}

La clave de servicio y CLIENT_SESSION_SECRET solo pueden leerse dentro de
src/infra/supabase/portal/.
Está razonado en docs/DECISIONES.md y verificado también en CI. Movelo ahí o
resolvé el caso sin la clave.
"
fi

if [ -z "$FALLOS" ]; then
  rm -f "$MARCA"
  exit 0
fi

HUELLA="$(printf '%s' "$FALLOS" | cksum | cut -d' ' -f1)"
if [ -f "$MARCA" ] && [ "$(cat "$MARCA")" = "$HUELLA" ]; then
  rm -f "$MARCA"
  echo "⚠ La verificación falla dos veces seguidas con el mismo error. Se deja pasar para que lo mire un humano." >&2
  exit 0
fi
printf '%s' "$HUELLA" > "$MARCA"

reportar "La verificación no pasa. No está terminado todavía:
${FALLOS}"
exit 2
