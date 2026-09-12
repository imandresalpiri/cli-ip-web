/**
 * Lo único que el sitio sabe de un cliente con sesión abierta. Sale de
 * `web.portal_login` y viaja dentro de la cookie firmada: el `leadId` nunca
 * llega de la URL, del formulario ni de un campo oculto — `.claude/rules/portal.md`.
 */
export type SesionPortal = {
  leadId: string
  nombre: string
  debeCambiarClave: boolean
}

/**
 * Una sola forma de fallar, a propósito. Código inexistente, acceso revocado,
 * clave incorrecta y acceso bloqueado colapsan acá en el mismo valor: cualquier
 * diferencia visible convierte seis intentos contra cada código en un oráculo
 * de qué códigos existen, y el espacio de códigos es chico para poder dictarlo
 * por teléfono.
 */
export type ResultadoIngreso = { ok: true; sesion: SesionPortal } | { ok: false }

/**
 * Acá sí se distinguen los motivos: la sesión ya está abierta y quien cambia la
 * clave es el dueño del expediente, así que un mensaje preciso no le confirma
 * nada a nadie de afuera.
 */
export type MotivoCambioRechazado =
  'clave_actual_incorrecta' | 'clave_nueva_invalida' | 'no_coinciden'

export type ResultadoCambioClave = { ok: true } | { ok: false; motivo: MotivoCambioRechazado }
