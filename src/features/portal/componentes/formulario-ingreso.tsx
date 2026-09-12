import { CLASE_BOTON, CLASE_CAMPO } from './lamina-portal'

/**
 * Un solo mensaje para código inexistente, acceso revocado, clave incorrecta y
 * acceso bloqueado. Distinguirlos le confirma a un atacante qué códigos existen
 * — `.claude/rules/portal.md`. El tiempo también es el mismo: lo garantiza el
 * piso de `features/portal/acciones/ingresar.ts`.
 */
export const MENSAJE_INGRESO_FALLIDO = 'El código o la clave no coinciden'

/**
 * `<form method="post">` plano contra un route handler, sin una línea de
 * JavaScript: el portal no carga bundle propio y el formulario funciona igual
 * con el JS del navegador apagado.
 *
 * La acción apunta **dentro** de `/mi-vehiculo` a propósito: la cookie de sesión
 * lleva `Path=/mi-vehiculo` y el navegador no la mandaría a `/api/...`.
 */
export function FormularioIngreso({ hayError }: { hayError: boolean }) {
  const describe = hayError ? 'error-ingreso' : undefined

  return (
    <form method="post" action="/mi-vehiculo/acceso" className="flex flex-col gap-5">
      {hayError && (
        <p
          id="error-ingreso"
          className="etiqueta border-aviso text-aviso border bg-[#FDF7EE] px-4 py-3"
        >
          {MENSAJE_INGRESO_FALLIDO}
        </p>
      )}

      <label className="etiqueta flex flex-col gap-2">
        Código de acceso
        <input
          name="codigo"
          required
          maxLength={9}
          autoComplete="username"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="IPV-XXXXX"
          aria-invalid={hayError || undefined}
          aria-describedby={describe}
          className={CLASE_CAMPO}
        />
      </label>

      <label className="etiqueta flex flex-col gap-2">
        Clave
        <input
          type="password"
          name="clave"
          required
          maxLength={200}
          autoComplete="current-password"
          aria-invalid={hayError || undefined}
          aria-describedby={describe}
          className={CLASE_CAMPO}
        />
      </label>

      <button type="submit" className={`${CLASE_BOTON} self-start`}>
        Entrar
      </button>

      <p className="dato text-(--tenue)">
        El código y la clave te los da tu asesor por WhatsApp. Si no los tenés a mano, escribile a
        él: desde acá no se pueden recuperar.
      </p>
    </form>
  )
}
