# infra

Implementaciones concretas: `supabase/` (cliente público de solo lectura, y `supabase/portal/`
aislado con la service key) y `repositorios/` (implementan las interfaces de `entities/`). Importa
de `entities/` y `shared/`.
