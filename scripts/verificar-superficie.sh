#!/usr/bin/env bash
# Las cuatro verificaciones de docs/SUPERFICIE-PUBLICA.md.
# Es un test de seguridad, no de código. La primera no necesita base y la corre también el CI (el job
# `superficie`). Las otras tres leen la base de SUPABASE_DB_URL y no corren en el CI, que no tiene
# secretos: las corre una persona antes de cada despliegue, contra producción. Sólo leen. Antes de
# empezar dicen contra qué base corren (servidor, puerto y base, sin la clave).
#
# Uso:  SUPABASE_DB_URL=postgres://... bash scripts/verificar-superficie.sh
set -uo pipefail

FALLOS=0
rojo()  { printf '\033[1;31m✗ %s\033[0m\n' "$1"; FALLOS=1; }
verde() { printf '\033[1;32m✓ %s\033[0m\n' "$1"; }

# ── 1. Los secretos del portal no salieron de su módulo ─────────────────────
# Esta no necesita base de datos, así que corre siempre.
FUGA="$(grep -rn "SERVICE_ROLE\|service_role\|SERVICE_KEY\|CLIENT_SESSION_SECRET\|sb_secret" src/ \
          --include='*.ts' --include='*.tsx' 2>/dev/null \
          | grep -v '^src/infra/supabase/portal/' || true)"
if [ -n "$FUGA" ]; then
  rojo "Un secreto del portal aparece fuera de src/infra/supabase/portal/:"
  echo "$FUGA"
else
  verde "Los secretos del portal están donde tienen que estar"
fi

# ── Las tres que sí necesitan la base ───────────────────────────────────────
if [ -z "${SUPABASE_DB_URL:-}" ]; then
  echo "⚠ SUPABASE_DB_URL no está definida: se omiten las verificaciones contra la base."
  echo "  Son obligatorias antes de un despliegue a producción."
  exit "$FALLOS"
fi
BASE_LEGIBLE="$(printf '%s' "$SUPABASE_DB_URL" | sed -E 's#^[a-z]+://([^@/]*@)?([^/?]*)(/[^?]*)?.*#\2\3#')"
echo "Contra la base: $BASE_LEGIBLE (de SUPABASE_DB_URL). Sólo lee."

# ── 2. anon no toca ninguna tabla fuera del esquema web ─────────────────────
# privilege_type se acota a SELECT/INSERT/UPDATE/DELETE: son los únicos cuatro
# que permiten leer o escribir un dato. TRUNCATE/REFERENCES/TRIGGER/MAINTAIN
# (las letras D/x/t/m del ACL de Postgres) son privilegios de mantenimiento de
# esquema que Supabase concede por plataforma sobre sus propios schemas
# internos — sin ese filtro, esta consulta devolvía decenas de falsos
# positivos que no eran un dato leíble ni escribible por anon.
#
# Eso no bastaba: Supabase también le da a anon SELECT/INSERT/UPDATE/DELETE de
# fábrica sobre tablas de sus propios esquemas de plataforma (storage.objects,
# realtime.messages, supabase_functions.hooks, cron.job, net.http_request,
# extensions.*, graphql_public.*) — 31 filas de ruido en la base real, todas
# ajenas al contrato de este repositorio. Se excluyen por nombre, uno por uno,
# en vez de invertir la consulta a `table_schema = 'public'`: la gracia de este
# gate es vigilar cualquier esquema nuevo que aparezca mañana (uno de negocio,
# no de plataforma), y solo la lista negra deja esa red abierta.
GRANTS="$(psql "$SUPABASE_DB_URL" -tA -c "
  select grantee || ' → ' || table_schema || '.' || table_name || ' (' || privilege_type || ')'
    from information_schema.role_table_grants
   where grantee = 'anon' and table_schema <> 'web'
     and table_schema not in ('storage','realtime','supabase_functions','cron','net','extensions','graphql_public')
     and privilege_type in ('SELECT','INSERT','UPDATE','DELETE');" 2>&1)"
if [ -n "$GRANTS" ]; then
  rojo "anon tiene permisos fuera del esquema web. Esto es un incidente, no un aviso:"
  echo "$GRANTS"
else
  verde "anon no toca ninguna tabla fuera del esquema web"
fi

# ── 3. El privilegio por defecto del esquema web sigue revocado ─────────────
DEFACL="$(psql "$SUPABASE_DB_URL" -tA -c "
  select defaclacl::text
    from pg_default_acl
   where defaclnamespace = 'web'::regnamespace;" 2>&1)"
if echo "$DEFACL" | grep -q "anon=r"; then
  rojo "ALTER DEFAULT PRIVILEGES le devuelve SELECT a anon sobre toda tabla futura de web."
  rojo "Lo arregla el CRM (el esquema es suyo): pedilo como tarea del CRM (.claude/rules/migraciones.md)."
else
  verde "Sin privilegio por defecto para anon en el esquema web"
fi

# ── 4. Advisors de seguridad de Supabase ────────────────────────────────────
# No existe comando CLI oficial (la petición se cerró como "not planned"),
# así que splinter.sql por psql es la única forma de tenerlo en CI.
if [ -f scripts/splinter.sql ]; then
  # splinter.sql devuelve una fila por hallazgo. Con -tA -F'|' las columnas salen
  # separadas por '|', y el NIVEL es una columna, no el principio de la línea:
  # por eso hay que buscar '|ERROR|' y no '^ERROR', que solo matchearía un error
  # de psql y dejaría pasar todos los hallazgos reales.
  #
  # security_definer_view se excluye a propósito y con razón escrita: es el
  # patrón elegido para el esquema web (ver docs/DECISIONES.md). Sin esa
  # exclusión el job quedaría rojo para siempre, que es la forma más rápida de
  # que un gate deje de leerse.
  ADV="$(psql "$SUPABASE_DB_URL" -tA -F'|' -f scripts/splinter.sql 2>/dev/null \
          | grep '|ERROR|' \
          | grep -v 'security_definer_view' || true)"
  if [ -n "$ADV" ]; then
    rojo "Los advisors reportan errores de nivel ERROR:"
    echo "$ADV"
  else
    verde "Advisors sin errores (security_definer_view excluido: es el patrón elegido)"
  fi
else
  echo "⚠ scripts/splinter.sql no está. Descargalo con:"
  echo "  curl -fsSL https://raw.githubusercontent.com/supabase/splinter/main/splinter.sql -o scripts/splinter.sql"
fi

exit "$FALLOS"
