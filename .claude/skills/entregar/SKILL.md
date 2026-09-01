---
name: entregar
description: Corre las cuatro verificaciones, actualiza el estado y la bitácora, y commitea.
---

# Entregar

En este orden, y si algo falla se para y se arregla antes de seguir:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm presupuesto
```

Si tocaste `supabase/` o `src/infra/supabase/`, además:

```bash
bash scripts/verificar-superficie.sh
```

La primera consulta —grants de `anon` fuera del esquema `web`— **debe devolver cero filas**. Una
sola fila ahí es un incidente: se para todo y se avisa.

Después:

1. Actualizá `docs/ESTADO.md`: qué quedó funcionando, qué descubriste que el plan no preveía, qué
   quedó pendiente. La sección **«Descubierto sobre la marcha» es la más valiosa del archivo** — es
   lo que evita que el próximo prompt repita un supuesto que ya sabemos falso.
2. Si tomaste una decisión no obvia, agregala a `docs/DECISIONES.md` con contexto, alternativas y
   consecuencia.
3. Una línea en `docs/BITACORA.md`: `AAAA-MM-DD — qué se hizo — qué sigue`.
4. Commiteá con Conventional Commits: tipo en inglés, descripción en español, infinitivo,
   minúscula, sin punto final, máximo 72 caracteres.

```
feat(catalogo): agregar filtro por marca y rango de precio
```

Scopes válidos: home, catalogo, ficha, asesores, contacto, portal, guias, legales, medicion, seo,
diseno, db, ci, deps, config, docs.

**Nunca `--no-verify`.** Si un hook falla, el problema es el código.
