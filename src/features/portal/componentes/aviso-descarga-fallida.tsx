/**
 * Lo que ve el cliente cuando `/mi-vehiculo/documentos/[id]` no pudo servir el
 * archivo — id inexistente, documento de otro lead, no visible, tipo fuera de
 * la allowlist, o un fallo real de Storage: los cinco caminos redirigen acá
 * con `?d=1` (`route.ts` los colapsa a todos a la misma respuesta, ver su
 * comentario). Mismo estilo `border-aviso`/`bg-[#FDF7EE]` que ya usa
 * `FormularioIngreso` para «El código o la clave no coinciden»: es el tono
 * establecido del portal para «no pudimos hacer esto ahora», ni alarma ni
 * silencio.
 */
export function AvisoDescargaFallida() {
  return (
    <p className="etiqueta border-aviso text-aviso border bg-[#FDF7EE] px-4 py-3">
      No pudimos abrir ese documento ahora. Volvé a intentarlo en un momento, o escribile a tu
      asesor si el problema sigue.
    </p>
  )
}
