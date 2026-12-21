// ESLint 10 — flat config. eslintrc ya no existe.
// Las reglas de abajo no son estilo: son SOLID hecho verificable. Lo que un lint
// puede comprobar no se escribe en prosa en CLAUDE.md, porque un párrafo que pide
// buenas prácticas se cumple a veces y una regla se cumple siempre.
import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import boundaries from 'eslint-plugin-boundaries'
import prettier from 'eslint-config-prettier/flat'

export default defineConfig([
  ...nextVitals,
  ...nextTs,

  {
    files: ['**/*.{ts,tsx,mts}'],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@next/next/no-img-element': 'off',
      // --- lo que atrapa bugs reales que la IA comete seguido ---

      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/require-await': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unnecessary-condition': 'warn',
      // agregar un origen al union rompe la compilación en todos los switch que
      // hay que actualizar. Con tres orígenes de vehículo, esta regla se paga sola.
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],

      // --- responsabilidad única, medida ---
      complexity: ['error', { max: 12 }],
      'max-depth': ['error', 4],
      'max-params': ['error', { max: 4, countVoidThis: false }],
      'max-lines': ['warn', { max: 300, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['warn', { max: 80, skipBlankLines: true, skipComments: true }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },

  // --- inversión de dependencias, forzada ---
  // La regla más valiosa del archivo: 'secciones' y 'features' no pueden tocar
  // 'infra'. Los casos de uso dependen de la interfaz que declara 'entities', y
  // 'app' inyecta lo concreto. Si un componente intenta llamar al cliente de
  // Supabase directamente, el lint lo detiene antes del commit.
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { boundaries },
    settings: {
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app/*' },
        { type: 'secciones', pattern: 'src/secciones/*' },
        { type: 'features', pattern: 'src/features/*' },
        { type: 'entities', pattern: 'src/entities/*' },
        { type: 'infra', pattern: 'src/infra/*' },
        { type: 'shared', pattern: 'src/shared/*' },
      ],
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          // Sintaxis "policies" de eslint-plugin-boundaries v7 (la v6 "rules" con
          // selectores planos quedó deprecada). Ver docs/DECISIONES.md.
          policies: [
            {
              // app→app también se permite: las rutas de src/app/**/page.tsx
              // importan el composition root src/app/_composicion/acciones.ts.
              from: { element: { type: 'app' } },
              allow: [
                { to: { element: { type: 'app' } } },
                { to: { element: { type: 'secciones' } } },
                { to: { element: { type: 'features' } } },
                { to: { element: { type: 'entities' } } },
                { to: { element: { type: 'infra' } } },
                { to: { element: { type: 'shared' } } },
              ],
            },
            {
              from: { element: { type: 'secciones' } },
              allow: [
                { to: { element: { type: 'entities' } } },
                { to: { element: { type: 'shared' } } },
              ],
            },
            {
              from: { element: { type: 'features' } },
              allow: [
                { to: { element: { type: 'entities' } } },
                { to: { element: { type: 'shared' } } },
              ],
            },
            {
              from: { element: { type: 'entities' } },
              allow: [{ to: { element: { type: 'shared' } } }],
            },
            {
              // infra→infra sí se permite: `infra/repositorios/*` implementa las
              // interfaces de `entities/` llamando a `infra/supabase/publico.ts`,
              // tal como lo muestra el diagrama de `docs/ARQUITECTURA.md`. La
              // frontera que importa es que `secciones`/`features` nunca toquen
              // `infra`, no que los módulos de infra estén aislados entre sí.
              from: { element: { type: 'infra' } },
              allow: [
                { to: { element: { type: 'infra' } } },
                { to: { element: { type: 'entities' } } },
                { to: { element: { type: 'shared' } } },
              ],
            },
            {
              from: { element: { type: 'shared' } },
              allow: [{ to: { element: { type: 'shared' } } }],
            },
            // `sanitize-html` es la última red antes de `dangerouslySetInnerHTML`
            // (`shared/html-guia.ts`, ver docs/DECISIONES.md). Que solo `shared`
            // pueda importarla evita una segunda instancia con su propio
            // allowlist en otra capa — hay una sola frontera de seguridad, no una
            // por componente que la necesite.
            {
              from: { element: { type: '!shared' } },
              disallow: [{ to: { module: { origin: 'external', source: 'sanitize-html' } } }],
            },
          ],
        },
      ],
    },
  },

  // --- la regla de seguridad del repositorio ---
  // Apunta a los secretos por nombre exacto, no a `process.env` entero:
  // `process.env` se usa legítimamente para la URL y la publishable key, y una
  // regla que grita en cada uso legítimo se termina desactivando.
  // El complemento (que el archivo esté fuera del módulo del portal) lo verifican
  // el hook de Stop y el job `superficie` de CI, porque depende de la ruta.
  //
  // Cada secreto necesita DOS selectores, uno por notación. `tsconfig.json` tiene
  // `noPropertyAccessFromIndexSignature`, que obliga a escribir
  // `process.env['X']`: ahí la propiedad del AST es un Literal (`.value`), no un
  // Identifier (`.name`). Con solo la variante `.name` —como estuvo hasta la
  // fase 4— esta regla no disparaba nunca en este repositorio.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/infra/supabase/portal/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...[
          {
            patron: 'SERVICE_ROLE|SERVICE_KEY|CLIENT_SESSION_SECRET',
            message:
              'La clave de servicio y el secreto de firma de la sesión solo se leen dentro de src/infra/supabase/portal/. Ver docs/DECISIONES.md y .claude/rules/portal.md.',
          },
          {
            patron: '^NEXT_PUBLIC_.*(SERVICE|SECRET)',
            message:
              'Una clave de servicio o un secreto en una variable NEXT_PUBLIC_* se publica en el navegador. Nunca.',
          },
        ].flatMap(({ patron, message }) =>
          ['name', 'value'].map((prop) => ({
            selector: `MemberExpression[object.object.name='process'][object.property.name='env'][property.${prop}=/${patron}/]`,
            message,
          })),
        ),
      ],
    },
  },

  // --- los guiones del flujo, que vienen del kit ---
  // scripts/ (carriles, candado, CI, contratos, guardas y sus pruebas) viene del kit por cli-ip-crm y viaja en los dos sentidos
  // (docs/DECISIONES.md): se mantiene igual a su origen, y partirlo acá para las medidas de tamaño de la web lo separaría del kit.
  // Las reglas que atrapan bugs le siguen aplicando.
  {
    files: ['scripts/**/*.{ts,mts}'],
    rules: {
      complexity: 'off',
      'max-lines': 'off',
      'max-lines-per-function': 'off',
    },
  },
  // La base de ejemplo de las pruebas del contrato implementa una interfaz async con datos en memoria.
  {
    files: ['scripts/contratos/fixtures/**/*.ts'],
    rules: { '@typescript-eslint/require-await': 'off' },
  },

  prettier,
  globalIgnores([
    // Los carriles (worktrees de .claude/worktrees) y los datos del orquestador: cada uno se revisa en el suyo.
    '.claude/worktrees/**',
    '.orquestador/**',
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    '**/*.gen.ts',
    'src/shared/tipos/web.ts',
  ]),
])
