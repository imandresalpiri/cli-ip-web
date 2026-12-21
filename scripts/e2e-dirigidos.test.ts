import { describe, expect, it } from 'vitest'

import {
  BLOQUES_DEL_COMPLETO,
  claveDe,
  e2eDelCambio,
  salidaDeGithub,
} from './e2e-dirigidos.mjs'
import { nivelDe } from './nivel.mjs'

// Qué e2e corre un PR (scripts/e2e-dirigidos.mjs y scripts/nivel.mjs), con un repo de mentira: unos specs de la web, sus textos y sus
// ayudas. Puro: sin git ni disco.
const TEXTOS: Record<string, string> = {
  'e2e/home.spec.ts':
    "import { ANCHOS } from './ayudas-lotes'\nawait page.goto('/')",
  'e2e/vistas-catalogo.spec.ts':
    "import { ANCHOS } from './ayudas-lotes'\nawait page.goto('/vehiculos?vista=tabla')",
  'e2e/recorrido-catalogo.spec.ts':
    "import { faceta } from './ayudas-panel-filtros'\nawait page.goto('/vehiculos')",
  'e2e/recorrido-asesor.spec.ts':
    "import { faceta } from './ayudas-panel-filtros'\nawait page.goto('/asesores')\nawait page.goto('/a/x')",
  'e2e/comparador.spec.ts': "await page.goto('/comparar?comparar=1')",
  'e2e/guias.spec.ts': "await page.goto('/guias')",
  'e2e/portal-ingreso.spec.ts':
    "import { iniciarSesionPortal } from './portal-helpers'\nawait page.goto('/mi-vehiculo')",
  'e2e/portal-bloqueo.spec.ts':
    "import { resetearAccesoPortal } from './portal-db'",
  'e2e/portal-helpers.ts': "await page.goto('/mi-vehiculo/acceso')",
  'e2e/portal-db.ts':
    "import { stackLocal } from '../scripts/lib/stack-local.mjs'",
  'e2e/ayudas-lotes.ts': 'export const ANCHOS = [390, 1280]',
}
const SPECS = Object.keys(TEXTOS).filter((a) => a.endsWith('.spec.ts'))
const leer = (a: string) => TEXTOS[a] ?? null
const elegir = (...archivos: string[]) => e2eDelCambio(archivos, SPECS, leer)

describe('nivel.mjs › la suite completa', () => {
  it.each([
    'src/shared/precio.ts',
    'src/shared/ui/boton.tsx',
    'src/infra/repositorios/vehiculos.ts',
    'src/infra/supabase/portal/repositorio.ts',
    'src/proxy.ts',
    'src/app/layout.tsx',
    'src/app/mi-vehiculo/layout.tsx',
    'src/app/globals.css',
    'src/app/_composicion/portada.ts',
    'src/secciones/global/cabecera.tsx',
    '.proyecto/contratos/web@1.json',
  ])('%s es compartido: Nivel 2', (archivo: string) => {
    expect(nivelDe([archivo]).nivel).toBe(2)
    expect(elegir(archivo).modo).toBe('completo')
  })

  it('un README, una prueba de Vitest o un bloque de una pantalla no lo son', () => {
    expect(
      nivelDe([
        'src/shared/README.md',
        'src/shared/precio.test.ts',
        'src/secciones/home/hero.tsx',
      ]).nivel,
    ).toBe(1)
  })
})

describe('e2e-dirigidos.mjs', () => {
  it('un bloque de src/secciones lleva a los specs de su pantalla: por prefijo o por la ruta que visitan', () => {
    expect(elegir('src/secciones/home/hero.tsx').specs).toEqual([
      'e2e/home.spec.ts',
    ])
    expect(elegir('src/secciones/catalogo/reticula.tsx').specs).toEqual([
      'e2e/recorrido-catalogo.spec.ts',
      'e2e/vistas-catalogo.spec.ts',
    ])
    expect(elegir('src/secciones/perfil-asesor/ficha.tsx').specs).toEqual([
      'e2e/recorrido-asesor.spec.ts',
    ])
  })

  it('un caso de uso de src/features lleva a los specs de sus pantallas', () => {
    expect(elegir('src/features/portal/acciones/ingresar.ts').specs).toEqual([
      'e2e/portal-bloqueo.spec.ts',
      'e2e/portal-ingreso.spec.ts',
    ])
    expect(
      elegir('src/features/catalogo/componentes/filtros.tsx').specs,
    ).toEqual([
      'e2e/comparador.spec.ts',
      'e2e/recorrido-catalogo.spec.ts',
      'e2e/vistas-catalogo.spec.ts',
    ])
  })

  it('una ruta de src/app lleva a los specs que la visitan; la portada, a los de home', () => {
    expect(elegir('src/app/guias/page.tsx').specs).toEqual([
      'e2e/guias.spec.ts',
    ])
    expect(elegir('src/app/a/[handle]/page.tsx').specs).toEqual([
      'e2e/recorrido-asesor.spec.ts',
    ])
    expect(elegir('src/app/page.tsx').specs).toEqual(['e2e/home.spec.ts'])
  })

  it('una ayuda de e2e lleva a los specs que la importan', () => {
    expect(elegir('e2e/portal-helpers.ts').specs).toEqual([
      'e2e/portal-ingreso.spec.ts',
    ])
    expect(elegir('e2e/ayudas-lotes.ts').specs).toEqual([
      'e2e/home.spec.ts',
      'e2e/vistas-catalogo.spec.ts',
    ])
  })

  it('un spec que cambió corre él', () => {
    expect(elegir('e2e/guias.spec.ts')).toMatchObject({
      modo: 'dirigidos',
      specs: ['e2e/guias.spec.ts'],
    })
  })
})

describe('e2e-dirigidos.mjs › el completo y ninguno', () => {
  it('un archivo de src/ o una ayuda que no lleva a ningún spec pide el completo', () => {
    for (const archivo of [
      'src/entities/vehiculo/rango.ts',
      'src/features/medicion/componentes/consentimiento.tsx',
      'src/secciones/preguntas/lista.tsx',
      'src/app/api/revalidar/route.ts',
      'e2e/ayuda-nueva.ts',
    ]) {
      expect(elegir(archivo), archivo).toMatchObject({ modo: 'completo' })
    }
  })

  it('lo que mueve a todos pide el completo: la base del carril, los expedientes del portal, el runner, el CI', () => {
    for (const archivo of [
      'supabase/seed.sql',
      'supabase/config.toml',
      'e2e/fixtures/portal/completo.json',
      'playwright.config.ts',
      'scripts/test-e2e.mjs',
      'scripts/lib/env-de-prueba.mjs',
      '.github/workflows/ci.yml',
      'pnpm-lock.yaml',
    ]) {
      expect(elegir(archivo).modo, archivo).toBe('completo')
    }
  })

  it('sólo docs, scripts o pruebas de Vitest: ninguno', () => {
    expect(
      elegir(
        'docs/ESTADO.md',
        'src/features/README.md',
        'scripts/nivel.mjs',
        'src/shared/precio.test.ts',
      ),
    ).toMatchObject({ modo: 'ninguno', specs: [] })
  })

  it('claveDe: nada que buscar para lo que no es de src/ ni una ayuda de e2e', () => {
    expect(claveDe('docs/ESTADO.md')).toBeNull()
    expect(claveDe('scripts/nivel.mjs')).toBeNull()
    expect(claveDe('e2e/home.spec.ts')).toBeNull()
  })
})

describe('e2e-dirigidos.mjs › la salida para GitHub', () => {
  it('el completo va en 4 bloques; los dirigidos, uno cada 6 specs y hasta 3', () => {
    expect(
      salidaDeGithub({ modo: 'completo', motivo: '', specs: [] }),
    ).toContain(`e2e_de=${String(BLOQUES_DEL_COMPLETO)}`)
    const siete = Array.from(
      { length: 7 },
      (_, i) => `e2e/s${String(i)}.spec.ts`,
    )
    expect(
      salidaDeGithub({ modo: 'dirigidos', motivo: '', specs: siete }),
    ).toContain('e2e_bloques=[1,2]')
    const muchos = Array.from(
      { length: 40 },
      (_, i) => `e2e/s${String(i)}.spec.ts`,
    )
    expect(
      salidaDeGithub({ modo: 'dirigidos', motivo: '', specs: muchos }),
    ).toContain('e2e_de=3')
    expect(
      salidaDeGithub({ modo: 'ninguno', motivo: '', specs: [] }),
    ).toContain('e2e_de=1')
  })
})
