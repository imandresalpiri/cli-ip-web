import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import '@testing-library/jest-dom/vitest'

// Sin `test.globals` en vitest.config.mts, el auto-cleanup de Testing Library
// no se engancha solo: cada test deja su DOM montado y el siguiente lo hereda.
afterEach(cleanup)

// El secreto de firma de la sesión del portal, para los tests que recorren el
// route handler de ingreso. Vive acá y no en el propio test a propósito: la
// guarda de secretos (hook de `Stop`, lefthook, CI y `verificar-superficie.sh`)
// falla si el nombre de esta variable aparece en cualquier archivo de `src/`
// fuera de `src/infra/supabase/portal/`, y un test no es excepción. Este archivo
// es andamiaje de pruebas en la raíz del repositorio, no código de la aplicación.
process.env['CLIENT_SESSION_SECRET'] =
  'un-secreto-de-prueba-de-64-caracteres-que-no-esta-en-ningun-lado'
