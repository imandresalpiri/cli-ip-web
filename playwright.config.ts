import { defineConfig, devices } from '@playwright/test'
import { baseDelRepo } from './scripts/lib/stack-local.mjs'

// Playwright cubre lo que Vitest no puede: Server Components async y los flujos
// completos. Los tres que no se negocian están en docs/ARQUITECTURA.md
// («Testing») — el botón de contacto de punta a punta, el filtrado del
// catálogo, y que el acceso de cliente no deje entrar con código ajeno.

// El CLI de Playwright NO carga los `.env` solo (no pasa por el loader de
// Next). Primero el `.env.carril` del carril (scripts/worktree/preparar.sh: su
// E2E_PORT y su stack), después su `.env` de prueba (scripts/lib/env-de-prueba.mjs).
// `loadEnvFile` no pisa lo que ya está en el entorno. NUNCA `.env.local`: en la
// principal puede tener los valores de producción. En el CI no hay
// `.env.carril` y el `.env` lo escribe el job.
for (const archivo of ['.env.carril', '.env']) {
  try {
    process.loadEnvFile(archivo)
  } catch {
    // Sin el archivo: los tests que lo necesiten fallan con su propio mensaje.
  }
}

// El puerto del e2e de este stack: el del carril o, en el CI, el de la
// principal del manifiesto (bloque 6: 9210). Nunca un 3001 fijo.
const PUERTO = Number(
  process.env['E2E_PORT'] ?? baseDelRepo(process.cwd(), () => undefined).E2E_PORT,
)
const BASE = `http://localhost:${String(PUERTO)}`

// Verifican comportamiento de servidor con el request context de Playwright,
// no render: correrlos también en móvil no agrega cobertura, solo duplica
// intentos de login contra los mismos accesos sembrados.
const SPECS_PORTAL_SERVIDOR = [
  '**/portal-ingreso-fallido.spec.ts',
  '**/portal-cookie-manipulada.spec.ts',
  '**/portal-bloqueo.spec.ts',
]

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  // Sin reintentos, tampoco en CI: un spec que cae una vez de cada tantas es un fallo, no ruido. Un solo worker: los specs del portal
  // escriben en la base del carril (intentos, bloqueos, claves) y la comparten con los demás (scripts/guardas/workflows.ts).
  retries: 0,
  workers: 1,
  reporter: process.env['CI'] ? [['html'], ['github']] : 'list',

  use: {
    baseURL: BASE,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
    // El tráfico de este sitio viene de Facebook y TikTok: es mayoritariamente
    // móvil. Si un flujo solo funciona en escritorio, no funciona.
    {
      name: 'movil',
      use: { ...devices['Pixel 7'] },
      testIgnore: SPECS_PORTAL_SERVIDOR,
    },
  ],

  // El servidor propio del e2e, en su puerto y sin adoptar uno ajeno: si el
  // puerto está ocupado, Playwright aborta. Con E2E_PROD=1 la app ya está
  // compilada (`pnpm test:e2e` o el job `e2e-build` del CI); en el CI sin
  // E2E_PROD se compila acá.
  webServer: {
    command: process.env['E2E_PROD']
      ? `pnpm exec next start -p ${String(PUERTO)}`
      : `pnpm build && pnpm exec next start -p ${String(PUERTO)}`,
    url: BASE,
    reuseExistingServer: false,
    timeout: 180_000,
  },
})
