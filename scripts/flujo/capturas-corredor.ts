// El corredor de las escenas de captura: lo que Playwright ejecuta cuando `tomar-capturas.mjs` lo pide. Cada escena es un test que toma
// la pantalla en 1280 y 390 px, en la app de la rama («después») y en la de origin/main («antes»), contra la base del carril con su seed.
// Las imágenes de una escena se escriben sólo si salieron todas.
//
// El archivo de escenas (se escribe en `$TMPDIR` y el guion lo copia a `e2e/.capturas/escenas.ts`, así que sus imports se escriben
// desde ahí):
//
//   import type { Escena } from '../../scripts/flujo/capturas-corredor'
//
//   const escenas: Escena[] = [
//     { nombre: 'inventario', ruta: '/vehiculos' },
//     { nombre: 'expediente', ruta: '/mi-vehiculo', entrar: { codigo: 'IPV-PRUEB', clave: 'clave-de-prueba-1234' } },
//     { nombre: 'menu', ruta: '/', pasos: async (page) => { await page.getByRole('button', { name: 'Menú' }).click() } },
//   ]
//   export default escenas
//
// `preparar` y `limpiar` (opcionales, exportadas) siembran y quitan lo propio de la escena. `entrar` son accesos del seed del carril.
// Los `pasos` corren cuatro veces (dos anchos, antes y después): abren o navegan, no crean datos (eso va en `preparar`).
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { test, type Browser, type BrowserContextOptions, type Page } from '@playwright/test'

import { ANCHOS, archivoDe, revisarEscenas } from './escenas.mjs'

export type Momento = 'antes' | 'despues'
export type Ancho = '1280' | '390'

export interface Escena {
  /** Parte del nombre de la imagen: minúsculas, números y guiones. */
  nombre: string
  ruta: string | (() => string)
  /** El acceso al portal del cliente (un código y su clave del seed). Sin esto, la visita es anónima. */
  entrar?: { codigo: string; clave: string }
  /** Lo que hay que hacer con la página ya cargada (abrir un panel, elegir una pestaña). */
  pasos?: (page: Page, donde: { ancho: Ancho; momento: Momento }) => Promise<void>
  /** La pantalla no existe en main: no se toma el «antes». Una ruta que en main responde 404 se detecta sola. */
  nueva?: boolean
  /** La página entera en vez de lo que entra en la ventana. */
  entera?: boolean
}

export interface ModuloDeEscenas {
  default: Escena[]
  preparar?: () => unknown
  limpiar?: () => unknown
}

const PANTALLAS: Record<Ancho, BrowserContextOptions> = {
  '1280': { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 },
  '390': {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  },
}

function variable(nombre: string): string {
  const valor = process.env[nombre]
  if (!valor) {
    throw new Error(`falta ${nombre}: este corredor lo lanza scripts/flujo/tomar-capturas.mjs`)
  }
  return valor
}

/** Que la página termine de cargar. Es para la foto, no una aserción: si algo sigue pidiendo, se toma igual. */
async function asentar(page: Page): Promise<void> {
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => undefined)
  await page.evaluate(async () => {
    await document.fonts.ready
  })
}

export function correr(modulo: ModuloDeEscenas): void {
  const escenas = modulo.default
  const errores = revisarEscenas(escenas)
  if (errores.length > 0) {
    throw new Error(errores.join('\n'))
  }
  const salida = variable('CAPTURAS_SALIDA')
  const despues = variable('CAPTURAS_URL_DESPUES')
  // Sin «antes» (la build de main falló) no hay segundo servidor.
  const antes = process.env['CAPTURAS_URL_ANTES'] || null
  mkdirSync(salida, { recursive: true })
  writeFileSync(variable('CAPTURAS_LISTA'), JSON.stringify(escenas.map((e) => e.nombre)))

  test.beforeAll(async () => {
    await modulo.preparar?.()
  })
  test.afterAll(async () => {
    await modulo.limpiar?.()
  })

  /** La imagen, o null si la pantalla no existe en main. */
  async function tomar(
    browser: Browser,
    escena: Escena,
    donde: { ancho: Ancho; momento: Momento; base: string },
  ): Promise<Buffer | null> {
    const { ancho, momento, base } = donde
    const context = await browser.newContext({
      ...PANTALLAS[ancho],
      baseURL: base,
    })
    try {
      if (escena.entrar) {
        // El POST real del ingreso: deja la cookie en este contexto, que la página usa.
        const r = await context.request.post('/mi-vehiculo/acceso', {
          form: escena.entrar,
          maxRedirects: 0,
        })
        if (!r.headers()['set-cookie']) {
          throw new Error(`no se pudo entrar al portal con ${escena.entrar.codigo}`)
        }
      }
      const page = await context.newPage()
      const ruta = typeof escena.ruta === 'function' ? escena.ruta() : escena.ruta
      const cual = `${momento} a ${ancho} px: ${ruta}`
      const status = (await page.goto(ruta))?.status() ?? 0
      if (status === 404 && momento === 'antes') {
        return null
      }
      if (status >= 400) {
        throw new Error(`${cual} respondió ${String(status)}`)
      }
      if (escena.entrar && new URL(page.url()).pathname.startsWith('/mi-vehiculo/acceso')) {
        throw new Error(`${cual} mandó a iniciar sesión`)
      }
      await asentar(page)
      if (escena.pasos) {
        await escena.pasos(page, { ancho, momento }).catch((e: unknown) => {
          throw new Error(`fallaron los pasos en el ${cual}`, { cause: e })
        })
        await asentar(page)
      }
      return await page.screenshot({
        fullPage: escena.entera === true,
        animations: 'disabled',
        caret: 'hide',
      })
    } finally {
      await context.close()
    }
  }

  for (const escena of escenas) {
    test(`escena ${escena.nombre}`, async ({ browser }) => {
      const lados: { momento: Momento; base: string }[] = [
        { momento: 'despues', base: despues },
        ...(antes && !escena.nueva ? [{ momento: 'antes' as const, base: antes }] : []),
      ]
      const imagenes: { archivo: string; png: Buffer }[] = []
      for (const lado of lados) {
        for (const ancho of ANCHOS as Ancho[]) {
          const png = await tomar(browser, escena, { ...lado, ancho })
          if (png) {
            imagenes.push({
              archivo: archivoDe(lado.momento, escena.nombre, ancho),
              png,
            })
          }
        }
      }
      for (const { archivo, png } of imagenes) {
        writeFileSync(path.join(salida, archivo), png)
      }
    })
  }
}
