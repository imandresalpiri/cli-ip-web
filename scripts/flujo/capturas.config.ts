// La configuración de Playwright de las capturas (scripts/flujo/tomar-capturas.mjs): la del e2e, con dos servidores sobre la app
// compilada, el de este árbol y el del árbol temporal de origin/main, contra la misma base del carril.
import path from 'node:path'
import { defineConfig } from '@playwright/test'

import base from '../../playwright.config'

const raiz = path.resolve(__dirname, '../..')
const arbolAntes = process.env['CAPTURAS_ARBOL_ANTES'] || null

const servidor = (cwd: string, url: string) => ({
  command: `node_modules/.bin/next start -p ${new URL(url).port}`,
  cwd,
  url,
  reuseExistingServer: false,
  timeout: 120_000,
})

const despues = process.env['CAPTURAS_URL_DESPUES'] ?? ''
const antes = process.env['CAPTURAS_URL_ANTES'] ?? ''

export default defineConfig({
  ...base,
  testDir: path.join(raiz, 'e2e'),
  outputDir: path.join(raiz, 'test-results', 'capturas'),
  timeout: 180_000,
  reporter: [['list']],
  use: { ...base.use, baseURL: despues },
  webServer: [servidor(raiz, despues), ...(arbolAntes ? [servidor(arbolAntes, antes)] : [])],
  projects: [
    {
      name: 'capturas',
      testDir: path.join(raiz, 'e2e', '.capturas'),
      testMatch: /tomar\.capturas\.ts$/,
    },
  ],
})
