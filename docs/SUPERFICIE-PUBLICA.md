# Superficie pública

Qué expone el backend a internet. **La fuente es el contrato**, no este archivo:

- `.proyecto/contratos/web@1.json`: cada vista con sus columnas y cada función con su firma y quién
  la puede llamar. Si algo no está ahí, no sale.
- `.proyecto/contratos/web-base.sql`: la definición de cada vista, con las condiciones por las que
  una fila se publica.

**La regla que ordena todo lo demás:** `anon` no tiene permiso sobre ninguna tabla del esquema
`public`. Recibe `USAGE` sobre el esquema `web` (proyecciones de solo lectura) y `EXECUTE` sobre sus
funciones públicas. Las del portal son solo de `service_role`. Las reglas para leerlo están en
`.claude/rules/superficie-publica.md`.

---

## Lo que nunca sale, y por qué

| Nunca                                                                           | Razón                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `catalog_vehicles.fob_usd`, `purchase_price_china`                              | Costo de compra. Se lo llevas gratis a tu competencia                                                                                                                                                             |
| `office_vehicles.min_price_usd`                                                 | El piso de negociación. Publicarlo es negociar contra vos mismo                                                                                                                                                   |
| `office_vehicles.sold_price_usd`                                                | Margen realizado                                                                                                                                                                                                  |
| `office_vehicles.reserved_for_lead_id`                                          | Dato de una persona                                                                                                                                                                                               |
| `vehicles.vin` completo                                                         | Habilita un reporte de historial gratis a cualquiera                                                                                                                                                              |
| `office_vehicles.note`, `catalog_vehicles.note`, `*.created_by`, `*.updated_by` | Notas internas del equipo y autoría. Ojo: `vehicles.auction_note` **sí** sale (`nota_subasta`): es el texto de la casa de remate sobre el lote. Si el equipo empieza a escribir notas suyas ahí, sale de la vista |
| `vehicle_states.name`                                                           | Jerga interna: «En yarda Anai» revela con qué proveedores trabajás. Al cliente se le muestra `client_label`                                                                                                       |
| Cantidad exacta de stock                                                        | Deja leer tu rotación de ventas                                                                                                                                                                                   |
| Cualquier dato de una persona                                                   | Clientes, empleados, contactos. Sin excepciones                                                                                                                                                                   |

## Verificación antes de cada despliegue

```bash
# 1. Ningún grant a anon sobre el esquema interno
# privilege_type acotado a SELECT/INSERT/UPDATE/DELETE: son los únicos cuatro
# que permiten leer o escribir un dato. Sin ese filtro entran privilegios de
# mantenimiento de esquema que Supabase concede por plataforma (TRUNCATE,
# REFERENCES, TRIGGER, MAINTAIN) y que no son un dato leíble ni escribible.
#
# Eso no bastaba: Supabase también le da a anon SELECT/INSERT/UPDATE/DELETE de
# fábrica sobre tablas de sus propios esquemas de plataforma (storage.objects,
# realtime.messages, supabase_functions.hooks, cron.job, net.http_request,
# extensions.*, graphql_public.*) — 31 filas de ruido en la base real, todas
# ajenas al contrato de este repositorio. Se excluyen por nombre, uno por uno,
# en vez de invertir la consulta a `table_schema = 'public'`: la gracia de este
# gate es vigilar cualquier esquema nuevo que aparezca mañana (uno de negocio,
# no de plataforma), y solo la lista negra deja esa red abierta.
psql "$SUPABASE_DB_URL" -c "
  select grantee, table_schema, table_name, privilege_type
    from information_schema.role_table_grants
   where grantee = 'anon' and table_schema <> 'web'
     and table_schema not in ('storage','realtime','supabase_functions','cron','net','extensions','graphql_public')
     and privilege_type in ('SELECT','INSERT','UPDATE','DELETE');"
# Debe devolver CERO filas. Una sola fila aquí es un incidente, no un aviso.

# 2. Ninguna función del esquema interno ejecutable por anon
psql "$SUPABASE_DB_URL" -c "
  select n.nspname, p.proname
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where has_function_privilege('anon', p.oid, 'execute')
     and n.nspname not in ('web','public','pg_catalog','information_schema','graphql_public');"

# 3. Los advisors de seguridad, con gate sobre ERROR
psql "$SUPABASE_DB_URL" -f scripts/splinter.sql

# 4. Ninguna referencia a la service key fuera del módulo del portal
grep -rn "SERVICE_ROLE\|service_role\|SERVICE_KEY\|CLIENT_SESSION_SECRET\|sb_secret" src/ --include=*.ts --include=*.tsx \
  | grep -v "^src/infra/supabase/portal/"
# Debe devolver CERO líneas.
```

| Entró por `/a/<handle>`¹ | ese asesor, sin vencimiento (`es_directo`) | no |
¹ El perfil, o una ficha abierta desde él (`?asesor=<handle>`).

`pnpm superficie` (`scripts/verificar-superficie.sh`) corre la 1, la 3 y la 4, y además comprueba que
el esquema `web` no le dé privilegios por defecto a `anon`; la consulta 2 se corre a mano. Lo que lee
la base lo corre una persona antes de cada despliegue, contra producción. En el CI (job `superficie`)
solo corre lo que no necesita base: secretos del portal, esquema `public`, `FAQPage` e imágenes.
