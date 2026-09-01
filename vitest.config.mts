import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: 'jsdom',
    // Sin esto, `pnpm test` sale con 1 mientras no haya ni un test, y el hook
    // de Stop bloquea todas las sesiones desde la primera.
    passWithNoTests: true,
    setupFiles: ['./vitest.setup.ts'],
    // Vitest NO puede testear Server Components async. Esos van a Playwright:
    // es una limitación conocida y documentada, no algo que se arregle peleando.
    exclude: ['**/node_modules/**', '**/e2e/**', '**/.next/**'],
  },
})
