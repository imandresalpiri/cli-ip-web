import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import '@testing-library/jest-dom/vitest'

// Sin `test.globals` en vitest.config.mts, el auto-cleanup de Testing Library
// no se engancha solo: cada test deja su DOM montado y el siguiente lo hereda.
afterEach(cleanup)

// jsdom no implementa <dialog>: sin este shim, cualquier componente que
// llame showModal()/close() (shared/ui/drawer.tsx, pantalla-confirmacion.tsx)
// revienta en cualquier test que lo monte. Alcanza para que `open` y el
// evento nativo `close` se muevan — no da foco, fondo inerte ni Escape, que
// Vitest no puede ejercitar de todas formas (Playwright sí, ver
// .claude/rules/secciones.md).
HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
  this.setAttribute('open', '')
}
HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
  this.removeAttribute('open')
  this.dispatchEvent(new Event('close'))
}

// El secreto de firma de la sesión del portal, para los tests que recorren el
// route handler de ingreso. Vive acá y no en el propio test a propósito: la
// guarda de secretos (hook de `Stop`, lefthook, CI y `verificar-superficie.sh`)
// falla si el nombre de esta variable aparece en cualquier archivo de `src/`
// fuera de `src/infra/supabase/portal/`, y un test no es excepción. Este archivo
// es andamiaje de pruebas en la raíz del repositorio, no código de la aplicación.
process.env['CLIENT_SESSION_SECRET'] =
  'un-secreto-de-prueba-de-64-caracteres-que-no-esta-en-ningun-lado'
