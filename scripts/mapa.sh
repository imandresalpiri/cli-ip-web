#!/usr/bin/env bash
# Genera docs/MAPA.md: el índice del proyecto que la IA lee ANTES de explorar con grep. Viene del kit (por cli-ip-crm), adaptado a las
# capas de la web (CLAUDE.md › «Arquitectura»): las rutas de `src/app`, las secciones, los casos de uso de `src/features`, las
# entidades y lo que cada repositorio de `src/infra` lee del contrato con el CRM.
#
#   bash scripts/mapa.sh           regenera docs/MAPA.md
#   bash scripts/mapa.sh --check   lo regenera también, y falla (exit 1) si un repositorio lee una vista o un RPC que el contrato
#                                  `.proyecto/contratos/web@1.json` no publica, o si una regla de CLAUDE.md no existe en .claude/rules/
#
# docs/MAPA.md no se versiona (está en .gitignore): dos PR en paralelo lo cambiarían y chocarían. Lo regeneran el hook Stop de
# Claude Code (verificar-al-terminar.sh), scripts/flujo/verificar.sh (--check) y la sesión que lo necesite.
# No escribe fechas a propósito: la salida es determinista.
set -euo pipefail
export LC_ALL=C
cd "$(dirname "$0")/.."

SALIDA="docs/MAPA.md"
CONTRATO=".proyecto/contratos/web@1.json"
MODO="${1:-generar}"

TMPD=$(mktemp -d)
trap 'rm -rf "$TMPD"' EXIT
: >"$TMPD/avisos"
# Los avisos van a un archivo porque muchas funciones corren dentro de $(...), en un subshell.
avisar() { echo "- $1" >>"$TMPD/avisos"; }

# `a`, `b`, `c` en una línea.
en_linea() { sed 's/.*/`&`/' | paste -sd, - | sed 's/,/, /g'; }

# Los archivos de código de una carpeta, sin tests ni fixtures, sin extensión y relativos a ella.
archivos_de() {
  [ -d "$1" ] || return 0
  find "$1" -type f \( -name '*.ts' -o -name '*.tsx' \) ! -name '*.test.*' ! -name '*.fixtures.*' | sed "s#^$1/##" |
    sed -E 's/\.tsx?$//' | sort
}

carpetas() { # raíz título
  local d l
  [ -d "$1" ] || return 0
  printf '## %s (`%s/`)\n\n' "$2" "$1"
  for d in "$1"/*/; do
    [ -d "$d" ] || continue
    d=${d%/}
    l=$(archivos_de "$d" | en_linea)
    echo "- \`$(basename "$d")\`: ${l:-sin archivos}"
  done
  echo
}

rutas() {
  [ -d src/app ] || return 0
  printf '## Rutas (`src/app`)\n\n'
  find src/app -type f \( -name 'page.tsx' -o -name 'route.ts' \) | sort | while IFS= read -r f; do
    tipo="página"
    case "$f" in */route.ts) tipo="route handler" ;; esac
    ruta=$(echo "$f" | sed -E 's#^src/app##; s#/(page\.tsx|route\.ts)$##; s#/\([^)]*\)##g')
    echo "- \`${ruta:-/}\` — $tipo"
  done | sort
  echo
}

publicado() { # nombre
  [ -f "$CONTRATO" ] || return 0
  grep -qE "\"nombre\": *\"$1\"" "$CONTRATO"
}

# Lo que cada repositorio (y el portal) lee del esquema `web`.
lecturas() {
  printf '## Lo que lee del backend (esquema `web`)\n\n'
  local f nombres n
  find src/infra -type f \( -name '*.ts' -o -name '*.tsx' \) ! -name '*.test.*' | sort | while IFS= read -r f; do
    nombres=$(grep -ohE "(\.|^ *\.)(from|rpc)\('[a-z0-9_]+'" "$f" | sed -E "s/.*\('//; s/'$//" | sort -u || true)
    [ -n "$nombres" ] || continue
    while IFS= read -r n; do
      publicado "$n" || avisar "\`$f\` lee \`$n\`, que \`$CONTRATO\` no publica"
    done <<<"$nombres"
    echo "- \`${f#src/infra/}\`: $(en_linea <<<"$nombres")"
  done
  echo
}

reglas() {
  [ -d .claude/rules ] || return 0
  printf '## Reglas por capa (`.claude/rules`)\n\n'
  local f
  for f in .claude/rules/*.md; do
    [ -f "$f" ] && echo "- \`$f\`"
  done
  # Las que CLAUDE.md manda leer y no están.
  { grep -oE '^\| `[a-z0-9-]+\.md`' CLAUDE.md 2>/dev/null || true; } | tr -d '|` ' | while IFS= read -r f; do
    [ -f ".claude/rules/$f" ] || avisar "CLAUDE.md nombra \`.claude/rules/$f\`, que no existe"
  done
  echo
}

generar() {
  echo "# Mapa del proyecto"
  echo
  echo "<!-- Generado por scripts/mapa.sh. No editar a mano. -->"
  echo
  echo "Léelo antes de buscar con grep. Las capas y lo que puede importar cada una, en \`CLAUDE.md\` › «Arquitectura»."
  echo
  rutas
  carpetas src/secciones "Secciones"
  carpetas src/features "Casos de uso"
  carpetas src/entities "Entidades"
  lecturas
  reglas
  if [ -s "$TMPD/avisos" ]; then
    printf '## ⚠️ Pendientes del mapa\n\n'
    sort -u "$TMPD/avisos"
  fi
}

generar >"$TMPD/mapa.md"

mkdir -p docs
cp "$TMPD/mapa.md" "$SALIDA"

AVISOS_TXT=$(sort -u "$TMPD/avisos")
if [ "$MODO" = "--check" ]; then
  if [ -n "$AVISOS_TXT" ]; then
    echo "✗ El mapa tiene pendientes:" >&2
    echo "$AVISOS_TXT" >&2
    exit 1
  fi
  exit 0
fi

echo "✓ $SALIDA ($(wc -l <"$SALIDA" | tr -d ' ') líneas)"
[ -n "$AVISOS_TXT" ] && echo "$AVISOS_TXT" >&2
exit 0
