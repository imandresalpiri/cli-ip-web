/**
 * La lectura de `web.asesores` falló (red, clave, vista inexistente tras una
 * migración). Es distinto de «no hay asesores»: `listar()` lo lanza dentro de
 * `'use cache'` precisamente para que Next no guarde la falla como un `[]`
 * que dure horas. Quien consume la lista decide cómo mostrarlo.
 */
export class ErrorDeAsesores extends Error {
  constructor(detalle: string) {
    super(`No se pudo leer web.asesores: ${detalle}`)
    this.name = 'ErrorDeAsesores'
  }
}
