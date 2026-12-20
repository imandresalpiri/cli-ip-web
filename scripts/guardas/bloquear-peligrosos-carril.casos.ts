// Lo de un carril, para `bloquear-peligrosos.test.ts`: supabase con el candado y docker sobre los contenedores de cada carril.

export const EN_UN_CARRIL = {
  PASA: [
    'bash scripts/candado.sh db -- npx supabase db reset',
    'bash scripts/candado.sh db -- supabase db reset 2>&1 | tail',
    'bash scripts/candado.sh gen:types -- supabase gen types typescript --local',
    'bash scripts/candado.sh x -- supabase gen types typescript --db-url postgresql://postgres:postgres@127.0.0.1:56422/postgres --schema web',
    'bash scripts/candado.sh x -- supabase gen types typescript --db-url postgresql://postgres:postgres@127.0.0.1:${SUPABASE_DB_PORT}/postgres',
    'bash scripts/candado.sh x -- supabase status -o env',
    'bash scripts/candado.sh x -- supabase migration list --local',
    'bash scripts/candado.sh db -- npx supabase db lint --fail-on error',
    'pnpm db:reset',
    'pnpm test:e2e e2e/portal-bloqueo.spec.ts',
  ],
  BLOQUEA: [
    'supabase db reset',
    'supabase start',
    'bash scripts/candado.sh x -- supabase gen types typescript',
    'bash scripts/candado.sh x -- supabase migration list',
    'bash scripts/candado.sh x -- supabase db dump -f x.sql',
    'bash scripts/candado.sh x -- supabase db reset --linked',
    'bash scripts/candado.sh x -- supabase migration repair --status applied 1',
    'bash scripts/candado.sh x -- supabase db push',
    'bash scripts/candado.sh x -- supabase link --project-ref abc',
    'bash scripts/candado.sh x -- supabase secrets list',
    'bash scripts/candado.sh x -- supabase gen types typescript --db-url postgresql://postgres:x@db.abcd.supabase.co:5432/postgres',
    // un --db-url local que no es la base de este carril: la del CRM (la de la persona) o la de otro carril
    'bash scripts/candado.sh x -- supabase gen types typescript --db-url postgresql://postgres:postgres@127.0.0.1:54342/postgres',
    'bash scripts/candado.sh x -- supabase db reset --db-url postgresql://postgres:postgres@127.0.0.1:56522/postgres',
    'SUPABASE_PROJECT_ID=cli-ip-web bash scripts/candado.sh db -- supabase db reset',
    'SUPABASE_DB_PORT=56322 bash scripts/candado.sh db -- supabase db reset',
    'cd ../principal && bash scripts/candado.sh db -- supabase db reset',
    'bash scripts/candado.sh x -- supabase projects list',
  ],
}

// Docker desde el carril «a»: lo suyo se toca, lo de otro carril sólo se lee (es de otra tarea).
export const DOCKER_EN_UN_CARRIL = {
  PASA: [
    'docker exec supabase_db_cli-ip-web-a psql -U postgres -c "select 1"',
    'docker stop supabase_db_cli-ip-web-a',
    'docker rm -f supabase_rest_cli-ip-web-a',
    'docker cp supabase_db_cli-ip-web-a:/var/lib/x .',
    'docker ps -a --filter name=_cli-ip-web-b',
    'docker inspect supabase_db_cli-ip-web-b',
    'docker logs supabase_kong_cli-ip-web-b',
    'docker container inspect supabase_db_cli-ip-web-b',
    // copiar desde un contenedor es leerlo
    'docker cp supabase_db_cli-ip-web-b:/var/lib/x .',
  ],
  BLOQUEA: [
    'docker exec supabase_db_cli-ip-web-b psql -U postgres -c "delete from leads"',
    'docker exec -i supabase_db_cli-ip-web-c psql -U postgres < x.sql',
    'docker stop supabase_db_cli-ip-web-b',
    'docker container stop supabase_kong_cli-ip-web-b',
    'docker rm -f supabase_rest_cli-ip-web-b',
    'docker restart supabase_auth_cli-ip-web-c',
    'docker kill supabase_db_cli-ip-web-b',
    'docker cp x.sql supabase_db_cli-ip-web-b:/tmp/x.sql',
    'docker stop supabase_db_cli-ip-web-a supabase_db_cli-ip-web-b',
    'echo x | docker exec -i supabase_db_cli-ip-web-b psql -U postgres',
    // detrás de timeout o de una palabra del shell, y partido en dos líneas
    'timeout 60 docker exec supabase_db_cli-ip-web-b psql -U postgres -c "select 1"',
    'timeout -k 5 --signal=KILL 60s docker stop supabase_db_cli-ip-web-b',
    'for f in *.sql; do docker exec -i supabase_db_cli-ip-web-b psql -U postgres < "$f"; done',
    'if true; then docker stop supabase_db_cli-ip-web-b; fi',
    'until docker exec supabase_db_cli-ip-web-b pg_isready; do true; done',
    'docker exec -i \\\n  supabase_db_cli-ip-web-b psql -U postgres -c "select 1"',
  ],
}
