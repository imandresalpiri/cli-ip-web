import { RuleConfigSeverity } from '@commitlint/types'

// Tipos en inglés (los consumen las herramientas de changelog y semver).
// Descripción en español, infinitivo, minúscula.
const configuracion = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'subject-case': [RuleConfigSeverity.Error, 'always', 'lower-case'],
    'subject-empty': [RuleConfigSeverity.Error, 'never'],
    'subject-full-stop': [RuleConfigSeverity.Error, 'never', '.'],
    'header-max-length': [RuleConfigSeverity.Error, 'always', 72],
    'scope-enum': [
      RuleConfigSeverity.Error,
      'always',
      [
        'home', 'catalogo', 'ficha', 'asesores', 'contacto', 'portal',
        'guias', 'legales', 'medicion', 'seo', 'diseno', 'db',
        'ci', 'deps', 'config', 'docs',
        // El flujo que viene del kit (carriles, candado, hooks, guardas) y los specs de Playwright.
        'flujo', 'e2e',
      ],
    ],
  },
}

export default configuracion
