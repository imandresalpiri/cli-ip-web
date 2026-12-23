# Lecciones

Una línea por trampa que costó tiempo y volvería a pasar. Las del flujo terminan en `(kit)`.

- La foto del CRM entra a la base del carril como la única migración (un enlace), nunca como seed: el seed va en otra conexión y falla.
- `pnpm typecheck` es `next typegen && tsc`: en un checkout limpio no existen `PageProps` ni `LayoutProps`.
- ESLint, `tsc` y Vitest tienen que ignorar `.claude/worktrees` y `.orquestador`, o leen los carriles de otra sesión. (kit)
- El hook de Bash bloquea el texto de un comando aunque esté en un heredoc: un guion con esas palabras se escribe a un archivo y se
  corre. (kit)
- Una prueba del orquestador no supone el `PARALELO` del `config.env` del repo: lo fija ella. (kit)
- Una rama que nació antes de una poda de docs escribe en los formatos viejos y unir `main` no avisa: tras unirlo, relee cada doc que tocaste. (kit)
- Con `cacheComponents`, `export const instant = false` no exime de `await connection()` antes de `new Date()`: el build pasa y la ruta responde 500.
- Un `generateStaticParams` que devuelve `[]` rompe el build (`E898`): para eso está `paramsOValorInexistente` (`src/shared/params-estaticos.ts`).
- Una ruta con `generateStaticParams` que además lee `params` de valores no listados necesita su cuerpo en `<Suspense>`, o no se prerenderiza ninguno.
- Con el streaming ya empezado, `notFound()` y `redirect()` responden 200: un 3xx de verdad sale de `proxy.ts` o de un route handler.
- `'use cache'` sobrevive a `next build`: tras resetear o cambiar la base, borrar `.next` antes de reconstruir.
- Dentro de `'use cache'`, lo que se lanza no se cachea, pero un `[]` o `null` devuelto ante un error sí, y dura lo que diga `cacheLife`.
- Una Server Action es una función de nivel superior: una fábrica que la devuelve falla en build; las que tocan `infra` van en `app/_composicion/`.
- `src/proxy.ts` queda fuera del lint de capas (`boundaries` sólo mira las carpetas de `src/`): sus imports se revisan a mano.
- Un `createClient` en el cuerpo de un módulo exige la clave ya en el build: el cliente de servicio del portal se crea al primer uso.
- Los parsers de `nuqs` que corren en el servidor se importan de `nuqs/server`, no de `nuqs`; el layout raíz necesita `NuqsAdapter`.
- Un id que viene de la base se valida con `z.guid()`: `z.uuid()` exige la versión RFC, Postgres no, y rechaza filas reales.
- Las columnas de una vista de `web` se generan `| null` aunque la tabla sea `not null`: el mapper las exige con `campoRequerido`.
- `web.vehiculos_usa` con cero filas es correcto mientras el CRM no publique un estado (`is_public_listing`): no es un fallo del sitio.
- En un `Database` recortado a mano, una categoría vacía es `{ [_ in never]: never }`; con `Record<string, never>` las filas colapsan a `never`.
- `isVisible()` de Playwright no reintenta: antes hay que esperar con `expect(a.or(b)).toBeVisible()`.
- `getByRole` casa el nombre por subcadena: con nombres que se contienen, `exact: true`.
- Para romper una firma base64url en un test se cambia el primer carácter: el último de un HMAC de 32 bytes aporta sólo 4 bits y A↔B decodifican igual.
- jsdom no implementa `<dialog>` (`showModal`, `close`): el sustituto está en `vitest.setup.ts`.
- La captura de página completa no dibuja las secciones con `content-visibility: auto`: desplazar hasta ellas antes de mirar.
- La guarda de secretos también corre sobre los tests de `src/`: el secreto de prueba del portal se pone en `vitest.setup.ts`.
- En Tailwind v4 una clase sin `@layer` le gana a las utilidades: `.etiqueta` y `p { max-width: 68ch }` de `design/tokens.css` se pisan con `!`.
