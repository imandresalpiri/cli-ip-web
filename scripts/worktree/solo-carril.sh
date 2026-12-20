#!/usr/bin/env bash
# Corre un comando sólo si este árbol es un carril (scripts/lib/carril.sh › exigir_carril): con su `.env.carril` exportado, así
# `supabase` y los scripts usan el stack del carril. En la principal sale con 64 sin correr nada: lo que resetea o lee la base del carril
# (db:reset, gen:types, contrato) nunca toca la base local del CRM, que es de la persona, ni la de config.toml. Viene de cli-ip-crm.
#
#   bash scripts/worktree/solo-carril.sh <nombre> -- <comando…>
set -euo pipefail
if [ "$#" -lt 3 ] || [ "$2" != -- ]; then
  echo "uso: bash scripts/worktree/solo-carril.sh <nombre> -- <comando…>" >&2
  exit 64
fi
NOMBRE="$1"
shift 2
# shellcheck source=../lib/carril.sh
source "$(dirname "${BASH_SOURCE[0]}")/../lib/carril.sh"
exigir_carril "$NOMBRE"
exec "$@"
