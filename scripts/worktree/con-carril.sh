#!/usr/bin/env bash
# Corre la app o la CLI de Supabase con el stack de ESTE worktree: exporta su `.env.carril` (scripts/lib/carril.sh) y, para la app,
# PORT = PUERTO_APP. Sólo lo que el stack necesita y no pasa por el candado (el resto de `supabase` va por `pnpm db:*`):
#
#   bash scripts/worktree/con-carril.sh next dev …                (pnpm dev; en la principal, como siempre: el 3001)
#   bash scripts/worktree/con-carril.sh supabase start|stop|status …  (sólo en un carril: la principal es de la persona)
#
# `supabase start|stop|status` en la principal sale con 64: ninguna base se levanta, se para ni se escribe desde la principal. Viene de
# cli-ip-crm.
set -euo pipefail
# shellcheck source=../lib/carril.sh
source "$(dirname "${BASH_SOURCE[0]}")/../lib/carril.sh"

case "${1:-} ${2:-}" in
  "next dev") export PORT="${PORT:-${PUERTO_APP:-3001}}" ;;
  "supabase start" | "supabase stop" | "supabase status")
    exigir_carril "supabase $2"
    shift
    set -- "$(dirname "${BASH_SOURCE[0]}")/../../node_modules/.bin/supabase" "$@"
    ;;
  *)
    echo "con-carril: «$*» no es next dev ni supabase start, stop o status." >&2
    exit 64
    ;;
esac
exec "$@"
