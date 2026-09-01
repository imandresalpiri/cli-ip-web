import { describe, expect, it } from 'vitest'
import { FUENTES_SOLICITUD, type FuenteSolicitud } from './tipos'

describe('FUENTES_SOLICITUD', () => {
  it('son exactamente las seis fuentes que acepta web.solicitar_asesor', () => {
    expect(FUENTES_SOLICITUD).toEqual([
      'boton_general',
      'ficha_vehiculo',
      'perfil_asesor',
      'listado',
      'guia',
      'portal_cliente',
    ])
  })
})

// No es un test de Vitest, es un test de compilación: `pnpm typecheck` falla si
// esta línea deja de necesitar el @ts-expect-error, es decir, si algún día un
// literal fuera de la lista fuera asignable a FuenteSolicitud sin que nadie lo
// haya decidido.
// @ts-expect-error 'campana_google' no está en FUENTES_SOLICITUD
const fuenteInvalida: FuenteSolicitud = 'campana_google'
void fuenteInvalida
