import { defineConfig, devices } from '@playwright/test'

// Playwright cubre lo que Vitest no puede: Server Components async y los flujos
// completos. Los tres que no se negocian están en docs/PLAN.md — el botón de
// contacto de punta a punta, el filtrado del catálogo, y que el acceso de
// cliente no deje entrar con código ajeno.
const BASE = process.env['NEXT_PUBLIC_SITE_URL'] ?? 'http://localhost:3000'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 2 : 0,
  workers: process.env['CI'] ? 1 : undefined,
  reporter: process.env['CI'] ? [['html'], ['github']] : 'list',

  use: {
    baseURL: BASE,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
    // El tráfico de este sitio viene de Facebook y TikTok: es mayoritariamente
    // móvil. Si un flujo solo funciona en escritorio, no funciona.
    { name: 'movil', use: { ...devices['Pixel 7'] } },
  ],

  // Levanta el sitio solo si no hay uno corriendo. Sin esto, el job de CI
  // apuntaría a localhost:3000 sin que nadie lo sirva.
  webServer: {
    command: 'pnpm build && pnpm start',
    url: BASE,
    reuseExistingServer: !process.env['CI'],
    timeout: 180_000,
  },
})
