#!/usr/bin/env bash
# Scaffolding con las versiones del día. Se resuelven al correr, no se fijan en
# la semilla: así el proyecto nace con lo actual y no con lo que era actual
# cuando se generó esta carpeta.
#
# Las versiones de referencia (verificadas el 2026-09-01) están comentadas al
# lado de cada paquete que importa. Si el instalador trae otra cosa, no es un
# problema salvo en los dos casos marcados con ⚠.
set -euo pipefail

APP="elimportador-web"
GESTOR="pnpm"

azul() { printf '\033[1;34m▸ %s\033[0m\n' "$1"; }
rojo() { printf '\033[1;31m✗ %s\033[0m\n' "$1"; }

# ── Requisitos ──────────────────────────────────────────────────────────────
NODE_MAYOR="$(node -v 2>/dev/null | sed 's/v\([0-9]*\).*/\1/' || echo 0)"
if [ "$NODE_MAYOR" -lt 22 ]; then
  rojo "Node $NODE_MAYOR detectado. Este stack necesita 22.13+ o 24 LTS."
  rojo "Lo imponen ESLint 10 y commitlint 21, no Next."
  exit 1
fi
command -v git >/dev/null || { rojo "git no está instalado"; exit 1; }
command -v pnpm >/dev/null || { rojo "pnpm no está instalado: corepack enable && corepack prepare pnpm@latest --activate"; exit 1; }

azul "Node $(node -v) · pnpm $(pnpm -v)"

# ── Scaffolding ─────────────────────────────────────────────────────────────
# Se scaffoldea en un temporal y luego se funde SIN PISAR nada: CLAUDE.md,
# .claude/, docs/, design/, supabase/, public/ y las configs ya vienen resueltas
# en esta semilla y mandan sobre lo que genere create-next-app.
azul "Scaffolding de Next.js (versión del día)"
TMP="$(mktemp -d)"
npx --yes create-next-app@latest "$TMP/app" \
  --ts --tailwind --eslint --app --src-dir --turbopack \
  --import-alias "@/*" --use-pnpm --skip-install --disable-git --yes

azul "Fundiendo el scaffold con la semilla (la semilla manda)"
cp -rn "$TMP/app/." . 2>/dev/null || true
rm -rf "$TMP"

# ── Dependencias ────────────────────────────────────────────────────────────
azul "Instalando dependencias base"
pnpm install

azul "Dependencias del proyecto"
# Sin @supabase/ssr: el sitio es anónimo y no hay sesión que refrescar.
# Sin next-safe-action: son tres acciones, y hay presupuesto de JS que defender.
pnpm add \
  @supabase/supabase-js \
  zod \
  nuqs                      # los filtros del catálogo van en la URL, no en estado

azul "Herramientas de desarrollo"
# ⚠ typescript@^6 y NO 7: TS 7 no expone la API del compilador y rompe el typed
#   linting (no-floating-promises y compañía), que es la parte del andamiaje que
#   más bugs de async atrapa. typescript-eslint declara peer `<6.1.0`.
#   Revisar cuando salga TS 7.1. Está razonado en docs/DECISIONES.md.
pnpm add -D "typescript@^6" \
  eslint typescript-eslint eslint-config-next eslint-plugin-boundaries eslint-config-prettier \
  prettier \
  vitest @vitejs/plugin-react vite-tsconfig-paths jsdom \
  @testing-library/react @testing-library/dom @testing-library/jest-dom \
  @playwright/test \
  lefthook @commitlint/cli @commitlint/config-conventional @commitlint/types \
  supabase

# create-next-app deja husky o nada; acá manda lefthook.
pnpm remove husky lint-staged 2>/dev/null || true

# ── Scripts de package.json ─────────────────────────────────────────────────
azul "Escribiendo los scripts de package.json"
node --input-type=module - <<'NODE'
import { readFileSync, writeFileSync } from 'node:fs'
const p = JSON.parse(readFileSync('package.json', 'utf8'))
p.name = 'elimportador-web'
p.private = true
p.packageManager = p.packageManager ?? 'pnpm@11.2.2'
p.engines = { node: '>=22.13.0', pnpm: '>=11' }
p.scripts = {
  ...p.scripts,
  dev: 'next dev',
  build: 'next build',
  start: 'next start',
  // `next lint` fue eliminado en Next 16. --max-warnings 0 porque CLAUDE.md
  // exige "sin warnings" y varias reglas de arquitectura están en nivel warn.
  lint: 'eslint . --max-warnings 0',
  'lint:fix': 'eslint . --fix',
  format: 'prettier --write .',
  typecheck: 'tsc --noEmit',
  test: 'vitest run',
  'test:watch': 'vitest',
  'test:e2e': 'playwright test',
  // El presupuesto necesita el manifiesto del build, así que construye primero.
  // En CI, que ya construyó, se llama al script directo.
  presupuesto: 'next build && node scripts/presupuesto.mjs',
  superficie: 'bash scripts/verificar-superficie.sh',
  'gen:types': 'supabase gen types typescript --project-id "$SUPABASE_PROJECT_ID" --schema web > src/shared/tipos/web.ts && prettier --write src/shared/tipos/web.ts',
  preinstall: 'npx only-allow pnpm',
}
writeFileSync('package.json', JSON.stringify(p, null, 2) + '\n')
NODE

# ── Configuración ───────────────────────────────────────────────────────────
azul "Inicializando el repositorio e instalando los hooks de git"
# git init ANTES de lefthook: create-next-app corre con --disable-git, así que
# sin esto lefthook escribiría en un .git que no existe y el anillo de pre-commit
# quedaría sin instalar en silencio.
git init -q 2>/dev/null || true
npx lefthook install || rojo "lefthook install falló: corré 'npx lefthook install' a mano"

azul "Inicializando Supabase local"
npx supabase init 2>/dev/null || true

azul "Descargando splinter.sql (advisors de seguridad para CI)"
mkdir -p scripts
curl -fsSL https://raw.githubusercontent.com/supabase/splinter/main/splinter.sql \
  -o scripts/splinter.sql 2>/dev/null || echo "  (no se pudo descargar: el job de CI lo reintenta)"

chmod +x .claude/hooks/*.sh scripts/*.sh 2>/dev/null || true

mkdir -p src/shared/tipos
[ -f .env.local ] || cp .env.example .env.local

# ── Verificación ────────────────────────────────────────────────────────────
azul "Verificando que las barandillas funcionan"
FALLOS=0
pnpm run lint      >/dev/null 2>&1 || { rojo "lint falla en vacío"; FALLOS=1; }
pnpm run typecheck >/dev/null 2>&1 || { rojo "typecheck falla en vacío"; FALLOS=1; }
pnpm run test      >/dev/null 2>&1 || { rojo "test falla en vacío (¿passWithNoTests?)"; FALLOS=1; }
for h in .claude/hooks/*.sh; do
  bash -n "$h" || { rojo "$h no es bash válido"; FALLOS=1; }
  [ -x "$h" ]   || { rojo "$h no es ejecutable"; FALLOS=1; }
done

echo
if [ "$FALLOS" -eq 0 ]; then
  azul "Listo. Todo verde."
else
  rojo "Terminó con avisos: revisalos antes del primer commit."
fi

cat <<'FIN'

Siguiente paso:

  1. Completá .env.local con la URL y la publishable key del MISMO proyecto de
     Supabase que usa el CRM (formato sb_publishable_…, no la anon key vieja).
     SUPABASE_SERVICE_ROLE_KEY y CLIENT_SESSION_SECRET pueden quedar vacías
     hasta la fase 4.

  2. Antes de que el sitio vea algo, alguien tiene que exponer el esquema `web`
     en PostgREST y publicar estados y asesores. Está en docs/PENDIENTES-CRM.md,
     paso 0. Sin eso, las vistas existen pero devuelven cero filas y no es un bug.

  3. pnpm gen:types

  4. Abrí Claude Code:   claude --model sonnet --effort high
     y pegá el PROMPT 0 que te dieron junto con esta semilla.

FIN
