import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

// Playwright cubre lo que Vitest no puede: Server Components async y los flujos
// completos. Los tres que no se negocian están en docs/PLAN.md — el botón de
// contacto de punta a punta, el filtrado del catálogo, y que el acceso de
// cliente no deje entrar con código ajeno.

// A diferencia de `next dev`/`next build`, el CLI de Playwright NO carga
// `.env.local` solo — este archivo lo ejecuta directamente, sin el loader de
// entorno de Next. Sin esto, BASE caía siempre al valor por defecto de abajo y
// `reuseExistingServer` terminaba reusando lo que sea que responda en ese
// puerto (en este equipo, el CRM), en vez de levantar el sitio real. En CI no
// hay `.env.local`: las variables llegan por `env:` del job y esto no hace nada.
if (existsSync('.env.local')) process.loadEnvFile('.env.local')

// 3001, no 3000: el CRM (../ip) ocupa el 3000 en desarrollo local.
const BASE = process.env['NEXT_PUBLIC_SITE_URL'] ?? 'http://localhost:3001'

// El job `e2e` de CI corre contra el proyecto de Supabase REAL (su `env:` en
// .github/workflows/ci.yml usa secrets.NEXT_PUBLIC_SUPABASE_URL), no contra
// una base local reseteada. Los siete códigos de prueba del portal (IPV-PRUEB
// y compañía) y los fixtures que arma e2e/portal-db.ts por psql
// (SUPABASE_DB_URL) solo existen en la base local: `../ip/supabase/seed/
// 08_web_publica.sql` corre nada más que en un `supabase db reset` local, y
// a propósito nunca en producción (`CLAUDE.md`: nunca correr un seed ahí).
// Hasta que el job `e2e` tenga su propia base efímera, estos specs solo
// pueden correr en local — en CI se excluyen en vez de fallar siempre por
// datos que no pueden existir del otro lado.
const SPECS_PORTAL_SERVIDOR = [
  '**/portal-ingreso-fallido.spec.ts',
  '**/portal-cookie-manipulada.spec.ts',
  '**/portal-bloqueo.spec.ts',
]
const SPECS_PORTAL_TODOS = [
  '**/portal-ingreso.spec.ts',
  '**/portal-documento-oculto.spec.ts',
  ...SPECS_PORTAL_SERVIDOR,
]
const SOLO_LOCAL = process.env['CI'] ? SPECS_PORTAL_TODOS : []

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
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] }, testIgnore: SOLO_LOCAL },
    // El tráfico de este sitio viene de Facebook y TikTok: es mayoritariamente
    // móvil. Si un flujo solo funciona en escritorio, no funciona.
    {
      name: 'movil',
      use: { ...devices['Pixel 7'] },
      // SPECS_PORTAL_SERVIDOR siempre (verifican comportamiento de servidor
      // con el request context de Playwright, no render — correrlos también
      // acá no agrega cobertura real, solo duplica intentos de login contra
      // los mismos accesos sembrados) + SOLO_LOCAL en CI.
      testIgnore: [...new Set([...SOLO_LOCAL, ...SPECS_PORTAL_SERVIDOR])],
    },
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
