import { configDefaults, defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

// Fuera de los dos proyectos: `e2e/` son specs de Playwright; `*.test.mjs` son del kit y corren con `node --test`
// (`pnpm test:kit`); `.claude/worktrees/` y `.orquestador/` son los carriles, y cada uno corre sus propias pruebas.
const FUERA = [
  ...configDefaults.exclude,
  '**/e2e/**',
  '**/.next/**',
  '**/*.test.mjs',
  '.claude/worktrees/**',
  '.orquestador/**',
]

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    // Sin esto, `pnpm test` sale con 1 mientras no haya ni un test, y el hook
    // de Stop bloquea todas las sesiones desde la primera.
    passWithNoTests: true,
    exclude: FUERA,
    projects: [
      {
        extends: true,
        test: {
          name: 'sitio',
          // Vitest NO puede testear Server Components async. Esos van a Playwright:
          // es una limitación conocida y documentada, no algo que se arregle peleando.
          environment: 'jsdom',
          setupFiles: ['./vitest.setup.ts'],
          include: ['src/**/*.test.{ts,tsx}'],
          exclude: FUERA,
        },
      },
      {
        extends: true,
        test: {
          // Los guiones del flujo (carriles, candado, CI, contratos, hooks): node, sin DOM ni el setup del sitio.
          name: 'flujo',
          environment: 'node',
          include: ['scripts/**/*.test.ts'],
          exclude: FUERA,
        },
      },
    ],
  },
})
